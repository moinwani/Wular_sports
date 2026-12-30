/**
 * Unified customer view — merges orders, checkout leads and newsletter
 * subscribers into one profile per person (matched by phone, then email).
 * Pure functions: computed in the admin panel from data it already loads.
 */

import { isoCountry } from '../lib/usaRegion';

export const PAID_STATUSES = ['confirmed', 'processing', 'shipped', 'delivered'];
/** In a paid status and not marked "payment failed" (a COD parcel refused at the door) */
export const isPaid = (o: any) => PAID_STATUSES.includes(o?.status) && o?.paymentStatus !== 'failed';
/** Razorpay took a payment for it (all of it, or the cash on delivery booking) */
export const paidOnline = (o: any) => !!(o?.razorpayPaymentId || o?.paymentId);
/**
 * An order made up by the import of the old WhatsApp customer list. The people are
 * real, but the list held only names and numbers: the dates, bats, amounts and
 * addresses were filled in (analytics/etl/migrate-whatsapp-customers.mjs).
 */
export const isOldRecord = (o: any) => !!o?.migrated || o?.source === 'whatsapp_pre_website';
/** What counts as a sale everywhere in the admin panel */
export const isSale = (o: any) => isPaid(o) && !isOldRecord(o);

/** A buyer who hasn't bought for this many days is "quiet" */
export const QUIET_DAYS = 120;
/** One order this big, or this much spent in all, makes a bulk buyer */
const BULK_BATS = 10;
const BULK_SPENT = 100000;

export interface CustomerProfileData {
    tags?: string[];
    notes?: string;
    lastContactedAt?: string;           // ISO
    contacts?: { at: string; template: string }[];
}

export interface Customer {
    key: string;
    name: string;
    phone: string;          // with country code, e.g. +919876543210
    email: string;
    city: string;
    state: string;
    country: string;
    orders: any[];          // every order, newest first
    /** Sales only (see isSale), like every number below */
    paidOrders: number;
    totalSpent: number;
    batsBought: number;
    lastOrderAt: Date | null;
    daysSinceLastOrder: number | null;
    /** Checkouts they started but never paid for */
    unfinishedCheckouts: number;
    /** Short names of the bats they bought, newest first */
    products: string[];
    lead: any | null;       // most recent checkout lead
    subscribed: boolean;
    /** On the old WhatsApp customer list: bought before the website, when wasn't written down */
    boughtBefore: boolean;
    /** Has bought at least once, on the website, on WhatsApp or before the website */
    buyer: boolean;
    repeat: boolean;
    bulk: boolean;
    /** Bought before, but nothing for QUIET_DAYS */
    quiet: boolean;
    profile: CustomerProfileData;
}

export const toDate = (v: any): Date | null => {
    if (!v) return null;
    if (v instanceof Date) return v;
    if (typeof v.toDate === 'function') return v.toDate();
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
};

const digits = (s: any) => String(s || '').replace(/\D/g, '');
const phoneKey = (phone: any) => { const d = digits(phone); return d.length >= 7 ? d.slice(-10) : ''; };
const emailKey = (email: any) => String(email || '').trim().toLowerCase();
const DAY = 86400000;
/** Text from a stored field — anything else (a list or map someone forced into a
 *  public form) becomes '' so one bad record can't break the admin panel */
const text = (v: any): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');

/** Customer key used for the admin "customerProfiles" store (tags/notes). */
export const keyFor = (phone: any, email: any): string => phoneKey(phone) || emailKey(email);

const blank = (key: string): Customer => ({
    key, name: '', phone: '', email: '', city: '', state: '', country: '',
    orders: [], paidOrders: 0, totalSpent: 0, batsBought: 0,
    lastOrderAt: null, daysSinceLastOrder: null,
    unfinishedCheckouts: 0, products: [], lead: null, subscribed: false,
    boughtBefore: false, buyer: false, repeat: false, bulk: false, quiet: false, profile: {},
});

/** Bats in an order */
export const batsIn = (o: any): number => (o?.items || []).reduce((n: number, it: any) => n + (it.quantity || 1), 0);
/** "Legacy Edition 1.0 — Kashmiri Willow Hard Tennis Bat" → "Legacy Edition 1.0" */
export const shortBat = (name: any): string => text(name).split(' — ')[0].trim();

export function buildCustomers(
    orders: any[],
    leads: any[],
    subscribers: any[],
    profiles: Record<string, CustomerProfileData> = {},
    now: number = Date.now()
): Customer[] {
    const byKey = new Map<string, Customer>();
    const emailToKey = new Map<string, string>();

    const get = (key: string) => {
        let c = byKey.get(key);
        if (!c) { c = blank(key); byKey.set(key, c); }
        return c;
    };
    const resolve = (phone: any, email: any): string => {
        const pk = phoneKey(phone);
        const ek = emailKey(email);
        if (pk) { if (ek && !emailToKey.has(ek)) emailToKey.set(ek, pk); return pk; }
        return (ek && emailToKey.get(ek)) || ek;
    };

    // Orders first: they carry the most reliable identity + address
    for (const o of orders) {
        const key = resolve(o.customerPhone, o.customerEmail);
        if (!key) continue;
        const c = get(key);
        c.orders.push(o);
        c.name = c.name || text(o.customerName);
        c.phone = c.phone || text(o.customerPhone);
        c.email = c.email || text(o.customerEmail);
        const a = o.customerAddress || {};
        // The import made up its addresses, so those never tell us where someone lives
        if (!c.city && text(a.city) && !o.addressReconstructed) { c.city = text(a.city); c.state = text(a.state); c.country = text(a.country) || 'India'; }
    }

    for (const l of leads) {
        const phone = text(l.phone) ? `${text(l.countryCode) || '+91'}${text(l.phone)}` : '';
        const key = resolve(phone, text(l.email));
        if (!key) continue;
        const c = get(key);
        const prev = c.lead ? toDate(c.lead.updatedAt) : null;
        const cur = toDate(l.updatedAt);
        if (!c.lead || (cur && prev && cur > prev)) c.lead = l;
        c.name = c.name || [text(l.firstName), text(l.lastName)].filter(Boolean).join(' ');
        c.phone = c.phone || phone;
        c.email = c.email || text(l.email);
        if (!c.city && text(l.city)) { c.city = text(l.city); c.state = text(l.state); c.country = text(l.country) || 'India'; }
    }

    for (const s of subscribers) {
        const key = resolve('', text(s.email));
        if (!key) continue;
        const c = get(key);
        c.subscribed = c.subscribed || s.status !== 'unsubscribed';
        c.email = c.email || text(s.email);
    }

    for (const c of byKey.values()) {
        c.orders.sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0));
        const sales = c.orders.filter(isSale);
        c.paidOrders = sales.length;
        c.totalSpent = sales.reduce((s, o) => s + (o.total || 0), 0);
        c.batsBought = sales.reduce((s, o) => s + batsIn(o), 0);
        c.unfinishedCheckouts = c.orders.filter(o => o.status === 'pending' && !paidOnline(o)).length;
        c.lastOrderAt = toDate(sales[0]?.createdAt);
        c.daysSinceLastOrder = c.lastOrderAt ? Math.floor((now - c.lastOrderAt.getTime()) / DAY) : null;
        c.products = [...new Set(sales.flatMap(o => (o.items || []).map((it: any) => shortBat(it.productName || it.name))).filter(Boolean))] as string[];
        c.name = c.name || (c.email ? c.email.split('@')[0] : 'No name');
        // Notes saved while we only knew their email stay with them once a phone number appears
        c.profile = profiles[c.key] || (c.email ? profiles[c.email.trim().toLowerCase()] : undefined) || {};
        c.boughtBefore = c.orders.some(isOldRecord);
        c.buyer = c.paidOrders > 0 || c.boughtBefore;
        c.repeat = c.paidOrders > 1 || (c.paidOrders > 0 && c.boughtBefore);
        c.bulk = c.totalSpent >= BULK_SPENT || sales.some(o => batsIn(o) >= BULK_BATS);
        c.quiet = c.buyer && (c.daysSinceLastOrder ?? Infinity) > QUIET_DAYS;
    }

    return [...byKey.values()].sort((a, b) => b.totalSpent - a.totalSpent || (toDate(b.lead?.updatedAt)?.getTime() || 0) - (toDate(a.lead?.updatedAt)?.getTime() || 0));
}

export const firstName = (name: string) => (name || '').trim().split(/\s+/)[0] || 'there';

/** wa.me link for a customer phone + message, or null if no usable number. */
export const whatsappLink = (phone: string, message: string): string | null => {
    const d = digits(phone);
    if (d.length < 10) return null;
    const full = d.length === 10 ? `91${d}` : d;
    return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
};

/**
 * One CSV cell, quoted when needed. Text a visitor typed (e.g. a lead's name)
 * that starts with = + - @ is prefixed with ' so Excel never runs it as a
 * formula; plain numbers and phone numbers like +9198… are left alone.
 */
export const csvCell = (v: any) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d[\d\s.]*$/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const download = (filename: string, rows: (string | number)[][]) => {
    const csv = rows.map(r => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

/** 2026-12-28, on the owner's own calendar */
export const isoDay = (d: Date | null) =>
    (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '');

/** The customer list as a file, for your records or a WhatsApp Business broadcast list */
export const exportCustomersCSV = (customers: Customer[]) => download(
    `wular-customers-${isoDay(new Date())}.csv`,
    [
        ['Name', 'Phone', 'Email', 'City', 'State', 'Orders', 'Bats', 'Total spent', 'Last order', 'Bought before the website', 'Tags', 'Notes'],
        ...customers.map(c => [
            c.name, c.phone, c.email, c.city, c.state,
            c.paidOrders, c.batsBought, c.totalSpent, isoDay(c.lastOrderAt), c.boughtBefore ? 'yes' : '',
            (c.profile.tags || []).join('; '), c.profile.notes || '',
        ]),
    ]
);

/**
 * Meta Ads "customer list" format — upload in Ads Manager → Audiences →
 * Custom audience → Customer list, then build a Lookalike audience from it.
 * `value` = what they spent, which enables value-based lookalikes; left empty
 * for people on the old list, whose amounts were never written down.
 */
export const exportMetaAudienceCSV = (customers: Customer[]) => download(
    `wular-meta-audience-${isoDay(new Date())}.csv`,
    [
        ['phone', 'email', 'fn', 'ln', 'ct', 'st', 'country', 'value'],
        ...customers.filter(c => c.phone || c.email).map(c => {
            const [fn, ...rest] = (c.name || '').trim().split(/\s+/);
            const d = digits(c.phone);
            return [
                d ? (d.length === 10 ? `91${d}` : d) : '', c.email, fn || '', rest.join(' '),
                c.city, c.state, isoCountry(c.country)?.toUpperCase() || c.country, c.totalSpent || '',
            ];
        }),
    ]
);
