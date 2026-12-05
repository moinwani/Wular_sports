import crypto from 'crypto';
import type { Attribution } from './marketing';

/**
 * Google Ads offline conversions for WhatsApp sales.
 *
 * Most buyers click a Google ad, land on the website, tap WhatsApp and pay
 * by UPI in the chat, so Google Ads never sees the sale. When the owner
 * records that sale in the admin panel, the order keeps the visitor's Google
 * click id (gclid, captured when they landed). This builds the standard
 * click-conversion file Google Ads imports on a schedule, so those sales
 * count as conversions of the "WhatsApp purchase" action.
 *
 * Only WhatsApp sales are listed: website orders are already counted by the
 * Google tag, so listing them here would count them twice.
 */

/** Must match the conversion action's name in Google Ads exactly */
export const CONVERSION_NAME = 'WhatsApp purchase';
/** Google keeps click ids for 90 days; stay safely inside that */
const WINDOW_DAYS = 60;

/**
 * The feed's private key, so only Google Ads (and the owner) can read it.
 * Derived from a server secret that already exists, so nothing new has to be
 * set up; GOOGLE_ADS_FEED_SECRET can replace it (changing it changes the link).
 */
export function feedKey(): string {
    const secret = process.env.GOOGLE_ADS_FEED_SECRET || process.env.FIREBASE_SERVICE_ACCOUNT || '';
    if (!secret) return '';
    return crypto.createHmac('sha256', secret).update('google-ads-whatsapp-sales-v1').digest('base64url').slice(0, 32);
}

export function feedUrl(): string {
    const key = feedKey();
    return key ? `https://wularsports.com/api/google-ads/whatsapp-sales?key=${key}` : '';
}

export function keyMatches(given: unknown): boolean {
    const key = feedKey();
    if (!key || typeof given !== 'string' || given.length !== key.length) return false;
    return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(key));
}

const CLICK_ID = /^[A-Za-z0-9_-]{10,200}$/;

/** The Google click id that brought this buyer (latest visit first), and when they clicked */
export function googleClickOf(a?: Attribution | null): { gclid: string; at: number } | null {
    for (const t of [a?.last, a?.first]) {
        if (t?.gclid && CLICK_ID.test(t.gclid)) {
            const at = Date.parse(t.at || '');
            return { gclid: t.gclid, at: isNaN(at) ? 0 : at };
        }
    }
    return null;
}

/** India time as Google wants it: yyyy-MM-dd HH:mm:ss+0530 */
const istTime = (ms: number) => {
    const d = new Date(ms + 5.5 * 3600000);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}+0530`;
};

export interface FeedOrder {
    channel?: string;
    status?: string;
    paymentStatus?: string;
    total?: number;
    createdAtMs: number;
    attribution?: Attribution | null;
}

export interface FeedRow { gclid: string; time: string; value: number }

/** WhatsApp sales from the last 60 days that came from a Google ad click */
export function feedRows(orders: FeedOrder[], now = Date.now()): FeedRow[] {
    const since = now - WINDOW_DAYS * 86400000;
    const rows: FeedRow[] = [];
    for (const o of orders) {
        if (o.channel !== 'whatsapp' || o.createdAtMs < since) continue;
        if (o.status === 'cancelled' || o.paymentStatus === 'refunded') continue;
        const click = googleClickOf(o.attribution);
        const value = Math.round(Number(o.total) || 0);
        if (!click || value <= 0) continue;
        // The sale must be after the click (a sale recorded for an earlier day is stamped midday)
        const when = Math.max(o.createdAtMs, click.at + 60000);
        rows.push({ gclid: click.gclid, time: istTime(when), value });
    }
    return rows.sort((a, b) => a.time.localeCompare(b.time));
}

/** Google Ads' click-conversion import format (also works pulled into Google Sheets) */
export function feedCsv(rows: FeedRow[]): string {
    const lines = [
        'Parameters:TimeZone=+0530',
        'Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency',
        ...rows.map(r => `${r.gclid},${CONVERSION_NAME},${r.time},${r.value},INR`),
    ];
    return lines.join('\n') + '\n';
}
