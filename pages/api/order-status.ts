import type { NextApiRequest, NextApiResponse } from 'next';
import { getClientIp, checkRateLimit } from '../../src/lib/rateLimit';
import { auth, db } from '../../src/lib/firebaseAdmin';
import { askRazorpay } from '../../src/lib/razorpayOrders';

/**
 * "Has my order been paid?" — asked by the checkout when the Razorpay window
 * is closed, when the payment check didn't get through, or when the page is
 * opened again with an unfinished payment. Answers only for the buyer's own
 * order.
 *
 * If our order is still pending but Razorpay already has the money, the order is
 * confirmed here (see askRazorpay). The checkout then shows "order placed" instead
 * of letting the buyer pay twice.
 */

const PAID_STATUSES = new Set(['confirmed', 'processing', 'shipped', 'delivered']);

async function verifyAuth(req: NextApiRequest): Promise<string> {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) throw new Error('Missing authorization header');
    const decoded = await auth.verifyIdToken(header.split('Bearer ')[1]);
    return decoded.uid;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    res.setHeader('Cache-Control', 'no-store');

    const { allowed } = checkRateLimit(`order-status:${getClientIp(req)}`, 60);
    if (!allowed) return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });

    let uid: string;
    try {
        uid = await verifyAuth(req);
    } catch {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const id = typeof req.body?.firestoreOrderId === 'string' ? req.body.firestoreOrderId : '';
    if (!id || id.length > 100 || id.includes('/')) return res.status(400).json({ error: 'Missing order' });

    try {
        const ref = db.collection('orders').doc(id);
        const snap = await ref.get();
        const o = snap.exists ? snap.data()! : null;
        // Someone else's order looks the same as a missing one
        if (!o || o.userId !== uid) return res.status(404).json({ error: 'Order not found' });

        if (PAID_STATUSES.has(o.status)) return res.status(200).json({ paid: true, status: o.status, method: o.paymentMethod });
        if (o.status !== 'pending' || !o.razorpayOrderId) return res.status(200).json({ paid: false, status: o.status });

        // Still pending on our side — ask Razorpay whether a payment came through
        const { paid, processing, problem } = await askRazorpay(ref, o);
        if (!paid) return res.status(200).json({ paid: false, processing, status: 'pending' });
        if (problem) return res.status(200).json({ paid: true, status: 'pending', review: true, method: o.paymentMethod });
        return res.status(200).json({ paid: true, status: 'confirmed', method: o.paymentMethod });
    } catch (err: any) {
        console.error('order-status failed:', err?.message || err);
        return res.status(500).json({ error: 'Could not check the order right now' });
    }
}
