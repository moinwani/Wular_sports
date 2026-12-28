import { isOldRecord, isSale, keyFor, toDate } from './customers';
import { isWhatsAppSale } from './shopNumbers';
import {
    Attribution, Campaign, SpendEntry, SourceId, Touch,
    classifyTouch, isPaidSource, platformSource,
} from '../lib/marketing';

/**
 * Marketing numbers for the admin panel: which source and campaign each
 * sale is credited to, and what the ads cost against what they sold.
 *
 * How a sale is credited (first match wins):
 *  1. The source you picked in the admin panel (WhatsApp sales, fixes)
 *  2. A coupon that belongs to a campaign
 *  3. The ad link / referrer of the visitor's latest, then first, visit
 *  4. Bought before → "Bought before"; otherwise "Straight to the website" /
 *     "Not written down" (WhatsApp)
 */

const DAY = 86400000;
const norm = (s?: string) => (s || '').trim().toLowerCase();

export interface AttributedOrder {
    order: any;
    at: number;
    revenue: number;
    source: SourceId;
    /** Campaign id, or "utm:<name>" for an ad link we have no campaign record for */
    campaignKey: string | null;
    campaignName: string | null;
    /** Plain-English reason, e.g. "ad link", "coupon INSTA150", "set by you" */
    basis: string;
    via: 'website' | 'whatsapp';
    newCustomer: boolean;
    customerKey: string;
}

export interface CampaignIndex {
    byId: Map<string, Campaign>;
    byName: Map<string, Campaign>;
    byCoupon: Map<string, Campaign>;
    byCode: Map<string, Campaign>;
}

export const indexCampaigns = (campaigns: Campaign[]): CampaignIndex => {
    const idx: CampaignIndex = { byId: new Map(), byName: new Map(), byCoupon: new Map(), byCode: new Map() };
    for (const c of campaigns) {
        idx.byId.set(c.id, c);
        idx.byName.set(norm(c.name), c);
        if (c.utmCampaign) idx.byName.set(norm(c.utmCampaign), c);
        if (c.couponCode) idx.byCoupon.set(c.couponCode.toUpperCase(), c);
        if (c.code) idx.byCode.set(c.code.toUpperCase(), c);
    }
    return idx;
};

const hostOf = (url?: string) => {
    try { return new URL(url || '').hostname.replace(/^www\./, ''); } catch { return ''; }
};

/** Explain where a single website visit came from. */
export const describeTouch = (t?: Touch | null): string => {
    if (!t) return '';
    if (t.campaign) return `${t.source || 'ad'} · ${t.campaign}${t.content ? ` · ${t.content}` : ''}`;
    if (t.source) return t.source;
    if (t.gclid || t.gbraid || t.wbraid) return 'Google ad click';
    if (t.fbclid) return 'Instagram/Facebook link';
    return t.referrer ? hostOf(t.referrer) : '';
};

type Resolved = Pick<AttributedOrder, 'source' | 'campaignKey' | 'campaignName' | 'basis'>;

/** What a visitor's website trail says, without any order context. */
export const resolveTrail = (a: Attribution | null | undefined, idx: CampaignIndex): Resolved | null => {
    for (const t of [a?.last, a?.first]) {
        const s = classifyTouch(t);
        if (!s) continue;
        // Match the campaign by name — or by ad set / ad name, for spend imported from those tabs
        const c = [t?.campaign, t?.term, t?.content].map(n => (n ? idx.byName.get(norm(n)) : undefined)).find(Boolean);
        return {
            source: s,
            campaignKey: c ? c.id : t?.campaign ? `utm:${norm(t.campaign)}` : null,
            campaignName: c ? c.name : t?.campaign || null,
            // Free links carry tags too (Pinterest and ChatGPT add their own), so only paid sources are "ad link"
            basis: t?.source || t?.campaign ? (isPaidSource(s) ? 'ad link' : 'tagged link') : t?.fbclid ? 'untagged link' : `from ${hostOf(t?.referrer)}`,
        };
    }
    return null;
};

export const resolveOrderSource = (o: any, idx: CampaignIndex, boughtBefore: boolean): Resolved => {
    const a: Attribution = o.attribution || {};
    const none = { campaignKey: null, campaignName: null };

    if (a.manual?.source) {
        const c = (a.manual.campaignId && idx.byId.get(a.manual.campaignId))
            || (a.manual.adCode && idx.byCode.get(a.manual.adCode.toUpperCase()))
            || undefined;
        return {
            source: a.manual.source,
            ...(c ? { campaignKey: c.id, campaignName: c.name } : none),
            basis: a.manual.adCode ? `ad code ${a.manual.adCode}` : 'set by you',
        };
    }

    const coupon = String(o.couponCode || '').toUpperCase();
    const byCoupon = coupon ? idx.byCoupon.get(coupon) : undefined;
    if (byCoupon) {
        return { source: platformSource(byCoupon.platform), campaignKey: byCoupon.id, campaignName: byCoupon.name, basis: `coupon ${coupon}` };
    }

    const trail = resolveTrail(a, idx);
    if (trail) return trail;

    if (boughtBefore) return { source: 'repeat', ...none, basis: 'bought before' };
    return isWhatsAppSale(o)
        ? { source: 'unknown', ...none, basis: 'not written down' }
        : { source: 'direct', ...none, basis: 'no ad or link seen' };
};

const personOf = (o: any) => keyFor(o.customerPhone, o.customerEmail) || String(o.userId || o.id);

/** Credit every sale, oldest first (so "new customer" is known). */
export const attributeOrders = (orders: any[], campaigns: Campaign[]): AttributedOrder[] => {
    const idx = indexCampaigns(campaigns);
    const sales = orders
        .filter(isSale)
        .map(o => ({ o, t: toDate(o.createdAt)?.getTime() || 0 }))
        .sort((a, b) => a.t - b.t);
    // People on the old WhatsApp list had bought before any of these sales
    const seen = new Set<string>(orders.filter(isOldRecord).map(personOf));
    return sales.map(({ o, t }) => {
        const key = personOf(o);
        const before = seen.has(key);
        seen.add(key);
        return {
            order: o,
            at: t,
            revenue: o.total || 0,
            ...resolveOrderSource(o, idx, before),
            via: isWhatsAppSale(o) ? 'whatsapp' : 'website',
            newCustomer: !before,
            customerKey: key,
        };
    });
};

/* ───────────── Spend ───────────── */

const dayStart = (d: string) => new Date(`${d}T00:00:00`).getTime();

/** Share of a spend entry that falls inside [start, end), spread evenly over its days. */
const overlapShare = (e: SpendEntry, start: number, end: number) => {
    const s = dayStart(e.from);
    const en = dayStart(e.to) + DAY;
    if (!(en > s)) return 0;
    return Math.max(0, Math.min(end, en) - Math.max(start, s)) / (en - s);
};

export const spendIn = (entries: SpendEntry[], start: number, end: number) =>
    entries.reduce((t, e) => {
        const f = overlapShare(e, start, end);
        return { amount: t.amount + e.amount * f, results: t.results + (e.results || 0) * f };
    }, { amount: 0, results: 0 });

/* ───────────── Summaries ───────────── */

export interface AdTotals {
    spend: number;
    /** Sales credited to ads */
    revenue: number;
    orders: number;
    newCustomers: number;
    /** ₹ of sales for every ₹1 of ads; null without spend */
    back: number | null;
}

export const adTotals = (sales: AttributedOrder[], spend: SpendEntry[], start: number, end: number): AdTotals => {
    const s = spendIn(spend, start, end);
    const ads = sales.filter(a => isPaidSource(a.source));
    const revenue = ads.reduce((t, a) => t + a.revenue, 0);
    return {
        spend: s.amount, revenue, orders: ads.length,
        newCustomers: ads.filter(a => a.newCustomer).length,
        back: s.amount > 0 ? revenue / s.amount : null,
    };
};

export interface CampaignRow {
    key: string;
    name: string;
    campaign: Campaign | null;
    spend: number;
    /** Ads Manager "Results", e.g. chats started */
    results: number;
    orders: number;
    revenue: number;
    back: number | null;
}

export const byCampaign = (sales: AttributedOrder[], spend: SpendEntry[], campaigns: Campaign[], start: number, end: number): CampaignRow[] => {
    const rows = new Map<string, CampaignRow>();
    const row = (key: string, name: string, campaign: Campaign | null) => {
        let r = rows.get(key);
        if (!r) {
            r = { key, name, campaign, spend: 0, results: 0, orders: 0, revenue: 0, back: null };
            rows.set(key, r);
        }
        return r;
    };
    const byId = new Map(campaigns.map(c => [c.id, c]));
    for (const e of spend) {
        const f = overlapShare(e, start, end);
        if (!f) continue;
        const c = byId.get(e.campaignId) || null;
        const r = row(e.campaignId, c?.name || 'Deleted campaign', c);
        r.spend += e.amount * f;
        r.results += (e.results || 0) * f;
    }
    for (const a of sales) {
        if (!a.campaignKey) continue;
        const r = row(a.campaignKey, a.campaignName || 'No name', byId.get(a.campaignKey) || null);
        r.orders++;
        r.revenue += a.revenue;
    }
    // The owner's own campaigns always show, even without spend or sales in this period
    for (const c of campaigns) row(c.id, c.name, c);
    return [...rows.values()]
        .map(r => ({ ...r, back: r.spend > 0 ? r.revenue / r.spend : null }))
        .sort((x, y) => (y.spend - x.spend) || (y.revenue - x.revenue) || x.name.localeCompare(y.name));
};
