import type { NextApiRequest, NextApiResponse } from 'next';
import { db, Timestamp } from '../../../src/lib/firebaseAdmin';
import { feedCsv, feedRows, keyMatches } from '../../../src/lib/googleAdsImport';
import { checkRateLimit, getClientIp } from '../../../src/lib/rateLimit';

/**
 * WhatsApp sales that came from a Google ad click, as a Google Ads
 * click-conversion file. Google Ads (or a Google Sheet with IMPORTDATA)
 * fetches it on a schedule. Private: needs the key shown in
 * Admin → Marketing → Setup.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') return res.status(405).end();
    const { allowed } = checkRateLimit(`gads-feed:${getClientIp(req)}`, 30);
    if (!allowed) return res.status(429).end();
    if (!keyMatches(req.query.key)) return res.status(404).end();

    try {
        const since = Timestamp.fromMillis(Date.now() - 61 * 86400000);
        const snap = await db.collection('orders').where('createdAt', '>=', since).get();
        const rows = feedRows(snap.docs.map(d => {
            const o = d.data();
            return {
                channel: o.channel,
                status: o.status,
                paymentStatus: o.paymentStatus,
                total: o.total,
                createdAtMs: o.createdAt?.toMillis?.() || 0,
                attribution: o.attribution || null,
            };
        }));
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'inline; filename="wular-whatsapp-sales.csv"');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Robots-Tag', 'noindex');
        return res.status(200).send(feedCsv(rows));
    } catch (err: any) {
        console.error('google ads feed failed:', err?.message);
        return res.status(500).end();
    }
}
