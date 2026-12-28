import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '../../../src/lib/firebaseAdmin';
import { isAdminRequest } from '../../../src/lib/adminAuth';
import { askRazorpay } from '../../../src/lib/razorpayOrders';

/**
 * Admin-only: { orderId } of a website order that isn't paid yet → what Razorpay
 * knows about it: did the buyer try to pay, how, and why it failed. If the money
 * did arrive, the order is confirmed on the spot.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!(await isAdminRequest(req))) return res.status(403).json({ error: 'Admin access required' });
    res.setHeader('Cache-Control', 'no-store');

    const orderId = req.body?.orderId;
    if (typeof orderId !== 'string' || !orderId || orderId.includes('/')) return res.status(400).json({ error: 'orderId is required' });

    try {
        const ref = db.collection('orders').doc(orderId);
        const order = (await ref.get()).data();
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (order.status !== 'pending' || !order.razorpayOrderId) return res.status(400).json({ error: 'This order isn’t waiting for an online payment.' });
        return res.status(200).json(await askRazorpay(ref, order));
    } catch (err: any) {
        // Razorpay's own errors come as { statusCode, error: { description } }
        const said = err?.error?.description;
        console.error('order-payment failed:', said || err?.message || err);
        return res.status(502).json({ error: said ? `Razorpay answered: ${said}` : 'Razorpay didn’t answer. Please try again in a minute.' });
    }
}
