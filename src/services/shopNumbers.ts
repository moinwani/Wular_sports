/**
 * The one set of rules behind every number in the admin panel: what counts as a
 * sale, what has been received, which orders need something done, and who didn't
 * finish paying. Every page uses these, so the same word always means the same
 * number. Pure functions: no network, no React.
 */
import { batsIn, Customer, isOldRecord, isPaid, isSale, PAID_STATUSES, paidOnline, shortBat, toDate } from './customers';
import type { AttributedOrder } from './marketing';
import { browserName } from '../lib/browserName';
import { sourceDef } from '../lib/marketing';

const DAY = 86400000;
export const timeOf = (v: any): number => toDate(v)?.getTime() || 0;
export const orderedAt = (o: any): number => timeOf(o?.createdAt);
const sum = <T,>(list: T[], of: (x: T) => number) => list.reduce((t, x) => t + of(x), 0);

/** Sold in a WhatsApp chat, not through the website's checkout */
export const isWhatsAppSale = (o: any) => o?.channel === 'whatsapp' || isOldRecord(o);
export const isAbroad = (o: any) => !!o?.customerAddress?.country && o.customerAddress.country !== 'India';

/* ───────────── Where an order stands ───────────── */

export type Stage = 'unpaid' | 'pack' | 'sent' | 'done' | 'refused' | 'cancelled';

export const STAGE_LABEL: Record<Stage, string> = {
    unpaid: 'Not paid', pack: 'To pack', sent: 'On the way', done: 'Delivered',
    refused: 'Refused at the door', cancelled: 'Cancelled',
};

export const stageOf = (o: any): Stage => {
    const failed = o?.paymentStatus === 'failed';
    if (o?.status === 'cancelled') return failed && (paidOnline(o) || isWhatsAppSale(o)) ? 'refused' : 'cancelled';
    if (!PAID_STATUSES.includes(o?.status)) return 'unpaid';
    if (failed) return 'refused';
    return o.status === 'delivered' ? 'done' : o.status === 'shipped' ? 'sent' : 'pack';
};

/**
 * Money came in, but the order doesn't say so: the amount didn't match, or it is from
 * June or July 2026, when the website saved paid orders as "pending". Only a sale once
 * the owner has looked at it.
 */
export const needsCheck = (o: any) => stageOf(o) === 'unpaid' && (!!o?.needsReview || paidOnline(o));

/* ───────────── Money ───────────── */

export interface Money {
    /** The price of the order. The post's cash on delivery fee isn't part of it */
    sale: number;
    received: number;
    /** Still to come: the cash the post collects at the door */
    due: number;
}

export const moneyOf = (o: any): Money => {
    const sale = o?.total || 0;
    const all = o?.paymentStatus === 'completed' || (o?.paymentMethod !== 'cod' && paidOnline(o));
    const booking = o?.paymentMethod === 'cod' && !isWhatsAppSale(o) ? Math.min(o.bookingAmount || 0, sale) : 0;
    const received = all ? sale : booking;
    return { sale, received, due: sale - received };
};

/** A sale with cash still to be collected or handed over */
export const cashDue = (o: any) => isSale(o) && moneyOf(o).due > 0;

export interface Totals { sales: number; orders: number; bats: number; received: number; due: number; }

export const totalsOf = (orders: any[]): Totals => {
    const sold = orders.filter(isSale);
    const money = sold.map(moneyOf);
    return {
        sales: sum(money, m => m.sale), orders: sold.length, bats: sum(sold, batsIn),
        received: sum(money, m => m.received), due: sum(money, m => m.due),
    };
};

/* ───────────── Periods: whole days, today included ───────────── */

export type PeriodId = '7d' | '30d' | '90d' | '1y' | 'all';

export const PERIODS: { id: PeriodId; label: string; days: number | null }[] = [
    { id: '7d', label: '7 days', days: 7 },
    { id: '30d', label: '30 days', days: 30 },
    { id: '90d', label: '90 days', days: 90 },
    { id: '1y', label: '1 year', days: 365 },
    { id: 'all', label: 'All', days: null },
];

export interface Period {
    id: PeriodId;
    days: number | null;
    start: number;
    end: number;
    /** The same number of days just before; null for "all" */
    before: { start: number; end: number } | null;
}

/** Midnight at the start of a day, some days away */
const midnight = (t: number, addDays = 0) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + addDays);
    return d.getTime();
};

export const periodOf = (id: PeriodId, now: number): Period => {
    const days = PERIODS.find(p => p.id === id)?.days ?? null;
    const end = midnight(now, 1);
    if (days == null) return { id, days, start: 0, end, before: null };
    const start = midnight(now, 1 - days);
    return { id, days, start, end, before: { start: midnight(now, 1 - 2 * days), end: start } };
};

export const inPeriod = <T,>(list: T[], p: { start: number; end: number }, at: (x: T) => number = orderedAt): T[] =>
    list.filter(x => { const t = at(x); return t >= p.start && t < p.end; });

const dayMonth = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const dayMonthYear = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** "29 Nov to 28 Dec", or "since 11 Aug 2026" for all time */
export const periodText = (p: Period, orders: any[]): string => {
    const last = p.end - 1;
    if (p.days == null) {
        const first = Math.min(...orders.filter(isSale).map(orderedAt).filter(t => t > 0));
        return Number.isFinite(first) ? `since ${dayMonthYear(first)}` : 'since the start';
    }
    const from = p.days > 120 ? dayMonthYear : dayMonth;
    return `${from(p.start)} to ${from(last)}`;
};

export interface Bucket { start: number; end: number; label: string; long: string; }

/** The bars of a chart over a period: one per day (up to 31), per week (up to 120 days), else per month */
export const bucketsOf = (p: Period, earliest: number): Bucket[] => {
    const first = p.days == null ? midnight(Math.min(earliest || p.end - 1, p.end - 1)) : p.start;
    const days = Math.round((p.end - first) / DAY);
    const out: Bucket[] = [];
    if (days > 120) {
        for (let s = first; s < p.end;) {
            const d = new Date(s);
            const next = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
            const january = d.getMonth() === 0;
            out.push({
                start: s, end: next,
                label: d.toLocaleDateString('en-IN', { month: 'short' }) + (january ? ` ’${String(d.getFullYear()).slice(2)}` : ''),
                long: d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
            });
            s = next;
        }
        return out;
    }
    const step = days > 31 ? 7 : 1;
    for (let s = first; s < p.end;) {
        const next = midnight(s, step);
        out.push({
            start: s, end: next, label: dayMonth(s),
            long: step === 1
                ? new Date(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
                : `${dayMonth(s)} to ${dayMonth(Math.min(next, p.end) - 1)}`,
        });
        s = next;
    }
    return out;
};

export interface SeriesPoint extends Bucket { sales: number; orders: number; }

export const salesSeries = (orders: any[], p: Period): SeriesPoint[] => {
    const sold = inPeriod(orders.filter(isSale), p);
    return bucketsOf(p, Math.min(...sold.map(orderedAt))).map(b => {
        const hits = inPeriod(sold, b);
        return { ...b, sales: sum(hits, o => o.total || 0), orders: hits.length };
    });
};

/* ───────────── Lists for the report ───────────── */

export interface Row { label: string; value: number; count: number; /** Several small ones added up */ rest?: boolean; }

/** Biggest first; anything past `top` becomes one "Other" row, so the list still adds up */
const ranked = (rows: Iterable<Row>, top: number, other: string): Row[] => {
    const all = [...rows].sort((a, b) => b.value - a.value || b.count - a.count);
    if (all.length <= top + 1) return all;
    const rest = all.slice(top);
    return [...all.slice(0, top), { label: `${other} (${rest.length})`, value: sum(rest, r => r.value), count: sum(rest, r => r.count), rest: true }];
};

const addTo = (m: Map<string, Row>, label: string, value: number, count: number) => {
    const r = m.get(label) || { label, value: 0, count: 0 };
    r.value += value;
    r.count += count;
    m.set(label, r);
};

/**
 * Bats sold and what they brought in. An order's discount (or delivery charge) is
 * shared out over its bats, so the list adds up to the sales figure.
 */
export const salesByBat = (orders: any[], products: { id: string; name: string }[]): Row[] => {
    const nameOf = new Map(products.map(p => [p.id, shortBat(p.name)]));
    const m = new Map<string, Row>();
    for (const o of orders.filter(isSale)) {
        const items: any[] = o.items || [];
        const list = sum(items, i => (i.price || 0) * (i.quantity || 1));
        let left = o.total || 0;
        items.forEach((i, n) => {
            const part = n === items.length - 1 ? left
                : Math.round((o.total || 0) * (list ? ((i.price || 0) * (i.quantity || 1)) / list : 1 / items.length));
            left -= part;
            addTo(m, nameOf.get(i.productId) || shortBat(i.productName || i.name) || 'Other bat', part, i.quantity || 1);
        });
    }
    return ranked(m.values(), 7, 'Other bats');
};

/** States in India, and other countries by name */
export const salesByPlace = (orders: any[]): Row[] => {
    const m = new Map<string, Row>();
    for (const o of orders.filter(isSale)) {
        const a = o.customerAddress || {};
        // "Jammu & Kashmir" and "Jammu and Kashmir" are the same place
        const place = isAbroad(o) ? String(a.country) : String(a.state || '').trim().replace(/\s*&\s*/g, ' and ') || 'Not written down';
        addTo(m, place, o.total || 0, 1);
    }
    return ranked(m.values(), 6, 'Other places');
};

export const salesBySource = (sold: AttributedOrder[]): Row[] => {
    const m = new Map<string, Row>();
    for (const a of sold) addTo(m, sourceDef(a.source).label, a.revenue, 1);
    return ranked(m.values(), 7, 'Other');
};

/** Sales where the owner may know what we don't: what brought the buyer */
export const isUnknownSource = (a: AttributedOrder) => a.source === 'unknown' || a.source === 'meta_untagged';

const pair = <T,>(list: T[], value: (x: T) => number, yes: [string, (x: T) => boolean], no: string): [Row, Row] => {
    const a = list.filter(yes[1]), b = list.filter(x => !yes[1](x));
    return [{ label: yes[0], value: sum(a, value), count: a.length }, { label: no, value: sum(b, value), count: b.length }];
};

export const splitsOf = (sold: AttributedOrder[]): { title: string; rows: [Row, Row] }[] => {
    const value = (a: AttributedOrder) => a.revenue;
    return [
        { title: 'How they paid', rows: pair(sold, value, ['Cash on delivery', a => a.order.paymentMethod === 'cod'], 'Paid in full') },
        { title: 'Where they ordered', rows: pair(sold, value, ['Website', a => a.via === 'website'], 'WhatsApp') },
        { title: 'New or returning', rows: pair(sold, value, ['First order', a => a.newCustomer], 'Bought before') },
    ];
};

/** Orders that didn't end as a sale after all: not in any sales figure */
export const lostOf = (orders: any[]) => {
    const lost = orders.filter(o => !isOldRecord(o) && (stageOf(o) === 'refused' || (stageOf(o) === 'cancelled' && paidOnline(o))));
    return {
        refused: lost.filter(o => stageOf(o) === 'refused').length,
        cancelled: lost.filter(o => stageOf(o) === 'cancelled').length,
        amount: sum(lost, o => o.total || 0),
    };
};

/**
 * Website buyers who tapped Pay, and how many of them did pay. Counted per
 * person: closing the payment window and trying again makes another order record.
 */
export const checkoutOf = (orders: any[], who: (o: any) => string) => {
    const site = orders.filter(o => !isWhatsAppSale(o));
    const gotThrough = (o: any) => isPaid(o) || stageOf(o) === 'refused' || needsCheck(o) || paidOnline(o);
    const people = (list: any[]) => new Set(list.map(who)).size;
    const browsers = new Map<string, any[]>();
    for (const o of site) {
        if (!o.client?.userAgent) continue;
        const b = browserName(o.client.userAgent);
        browsers.set(b, [...(browsers.get(b) || []), o]);
    }
    return {
        started: people(site),
        paid: people(site.filter(gotThrough)),
        browsers: [...browsers].map(([name, list]) => ({ name, started: people(list), paid: people(list.filter(gotThrough)) }))
            .sort((a, b) => b.started - a.started),
    };
};

/** A review nobody sees until the owner says yes */
export const isWaitingReview = (r: any) => r.status !== 'approved';

/* ───────────── People who didn't finish paying ───────────── */

/** "check": money came in, but the order isn't confirmed (see needsCheck). "old": stopped more than 30 days ago */
export type UnfinishedGroup = 'check' | 'message' | 'messaged' | 'old';

export interface Unfinished {
    customer: Customer;
    group: UnfinishedGroup;
    /** Their newest unpaid order; null when they left before tapping Pay */
    order: any | null;
    /** How many times they tapped Pay */
    tries: number;
    lead: any | null;
    /** When they stopped */
    at: number;
    messagedAt: number | null;
}

/** A payment this shortly before the last try still belongs to it */
const PAID_AROUND = DAY;

/**
 * One row per person who started a checkout and never paid. Someone who paid for
 * another try isn't listed, and neither is anyone who left no phone or email.
 */
export const unfinishedPeople = (customers: Customer[], now: number): Unfinished[] => {
    const recent = periodOf('30d', now).start;
    const out: Unfinished[] = [];
    for (const c of customers) {
        const unpaid = c.orders.filter(o => stageOf(o) === 'unpaid');
        const lead = c.lead && c.lead.status !== 'converted' ? c.lead : null;
        if (!unpaid.length && !lead) continue;
        const check = unpaid.find(needsCheck);
        const at = check ? orderedAt(check) : Math.max(orderedAt(unpaid[0]), timeOf(lead?.updatedAt));
        const paid = c.orders.some(o => isSale(o) && orderedAt(o) > at - PAID_AROUND);
        if (paid && !check) continue;
        const messages = (c.profile.contacts || []).map(x => Date.parse(x.at)).filter(t => t > at);
        const messagedAt = messages.length ? Math.max(...messages) : null;
        out.push({
            customer: c, order: check || unpaid[0] || null, tries: unpaid.length, lead, at, messagedAt,
            group: check ? 'check' : at < recent ? 'old' : messagedAt ? 'messaged' : 'message',
        });
    }
    return out.sort((a, b) => b.at - a.at);
};

/* ───────────── What each order needs next ───────────── */

export type NextStep = 'send' | 'arrived' | 'cash' | 'review' | null;

const REVIEW_DAYS = 60;
/** India Post usually takes 6–7 business days; no time is promised abroad */
const LATE_DAYS = 12;
const LATE_DAYS_ABROAD = 30;

export const sentAt = (o: any) => timeOf(o.shippedAt) || orderedAt(o);
/** Paid orders are promised to leave within 24 hours */
export const isWaiting = (o: any, now: number) => stageOf(o) === 'pack' && now - orderedAt(o) > DAY;
export const isLate = (o: any, now: number) =>
    stageOf(o) === 'sent' && now - sentAt(o) >= (isAbroad(o) ? LATE_DAYS_ABROAD : LATE_DAYS) * DAY;

export const askedForReview = (o: any, c?: Customer) =>
    !!c?.profile.contacts?.some(x => x.template === 'review_request' && Date.parse(x.at) >= orderedAt(o));

export const nextStepOf = (o: any, c: Customer | undefined, now: number): NextStep => {
    if (isOldRecord(o)) return null;
    switch (stageOf(o)) {
        case 'pack': return 'send';
        case 'sent': return 'arrived';
        case 'done':
            if (cashDue(o)) return 'cash';
            return c?.phone && !askedForReview(o, c) && now - timeOf(o.deliveredAt || o.createdAt) <= REVIEW_DAYS * DAY ? 'review' : null;
        default: return null;
    }
};

/**
 * The list of all orders, newest first: everything that was ever paid, plus one line
 * per person who still hasn't paid. Left out: the old WhatsApp list, repeated tries to
 * pay, and unpaid tries that were taken off the list. Search still finds those.
 */
export const allOrders = (orders: any[], unfinished: Unfinished[]): any[] => {
    const waiting = new Set(unfinished.map(u => u.order?.id));
    return orders.filter(o => {
        if (isOldRecord(o)) return false;
        const stage = stageOf(o);
        if (stage === 'unpaid') return waiting.has(o.id) || needsCheck(o);
        return stage !== 'cancelled' || paidOnline(o) || isWhatsAppSale(o);
    });
};

export interface Work {
    /** Oldest first */
    pack: any[];
    sent: any[];
    late: any[];
    /** Newest first */
    cash: any[];
    review: any[];
    unfinished: Unfinished[];
}

/** Everything waiting for the owner. The counts on Home and the lists behind them both come from here */
export const workOf = (orders: any[], customers: Customer[], ownerOf: (o: any) => Customer | undefined, now: number): Work => {
    const byNext = (step: NextStep) => orders.filter(o => nextStepOf(o, ownerOf(o), now) === step);
    const oldestFirst = (list: any[]) => [...list].sort((a, b) => orderedAt(a) - orderedAt(b));
    const sent = oldestFirst(byNext('arrived'));
    return {
        pack: oldestFirst(byNext('send')),
        sent,
        late: sent.filter(o => isLate(o, now)),
        cash: byNext('cash'),
        review: byNext('review'),
        unfinished: unfinishedPeople(customers, now),
    };
};
