import type { NextApiRequest, NextApiResponse } from 'next';
import { db, FieldValue } from '../../../src/lib/firebaseAdmin';
import { isAdminRequest } from '../../../src/lib/adminAuth';

/**
 * Admin-only: { orderId, trackingNumber? } → the order is marked as sent, with the
 * day it left and its India Post number. (Browsers may not write those two fields.)
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!(await isAdminRequest(req))) return res.status(403).json({ error: 'Admin access required' });
    res.setHeader('Cache-Control', 'no-store');

    const { orderId, trackingNumber } = req.body || {};
    if (typeof orderId !== 'string' || !orderId || orderId.includes('/')) return res.status(400).json({ error: 'orderId is required' });
    const tracking = String(trackingNumber ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 30);

    const ref = db.collection('orders').doc(orderId);
    const order = (await ref.get()).data();
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (!['confirmed', 'processing', 'shipped'].includes(order.status)) {
        return res.status(400).json({ error: 'Only a paid order that hasn’t been delivered can be marked as sent.' });
    }

    await ref.update({
        status: 'shipped',
        // Adding the number later doesn't change the day it left
        ...(order.status === 'shipped' ? {} : { shippedAt: FieldValue.serverTimestamp() }),
        trackingNumber: tracking || FieldValue.delete(),
        updatedAt: FieldValue.serverTimestamp(),
    });
    return res.status(200).json({ ok: true });
}
