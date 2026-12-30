import type { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';
import { getClientIp, checkRateLimit } from '../../src/lib/rateLimit';
import { auth, db } from '../../src/lib/firebaseAdmin';
import { confirmPaidOrder } from '../../src/lib/orderNotifications';
import { orderProblem } from '../../src/lib/orderIntegrity';
import Razorpay from 'razorpay';

const razorpay = () => new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

async function verifyAuth(req: NextApiRequest): Promise<{ uid: string }> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('Missing authorization header');
    }
    const token = authHeader.split('Bearer ')[1];
    const decoded = await auth.verifyIdToken(token);
    return { uid: decoded.uid };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const ip = getClientIp(req);
    // Own counter: a payment check must never be refused because the same
    // connection just started payments (it used to share one with create-order)
    const { allowed, retryAfterMs } = checkRateLimit(`verify:${ip}`, 30);
    if (!allowed) {
        res.setHeader('Retry-After', Math.ceil((retryAfterMs || 0) / 1000).toString());
        return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    let uid: string;
    try {
        ({ uid } = await verifyAuth(req));
    } catch {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, firestoreOrderId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
        return res.status(500).json({ error: 'Payment verification not configured' });
    }

    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

    if (expectedSignature !== razorpay_signature) {
        console.error('Razorpay signature mismatch — possible tampered payment');
        return res.status(400).json({ error: 'Invalid payment signature' });
    }

    // Payment is genuine — confirm the order and send the order emails from
    // the server. The Razorpay webhook does the same if this call never
    // arrives (e.g. the customer doesn't return from their UPI app).
    if (firestoreOrderId && typeof firestoreOrderId === 'string') {
        try {
            const orderRef = db.collection('orders').doc(firestoreOrderId);
            const snap = await orderRef.get();
            if (snap.exists) {
                const order = snap.data()!;
                // Only the owner of the order may confirm it, and the payment
                // must belong to this order's Razorpay order id.
                if (order.userId === uid && order.razorpayOrderId === razorpay_order_id) {
                    // The amount on Razorpay's order was set by our server at checkout;
                    // the order document must match it, or it was tampered with
                    const rzpOrder: any = await razorpay().orders.fetch(razorpay_order_id);
                    const problem = orderProblem(order, { amount: rzpOrder?.amount, currency: rzpOrder?.currency });
                    if (problem) {
                        console.error('Order failed integrity check on verify:', firestoreOrderId, problem);
                        await orderRef.update({ needsReview: problem });
                    } else {
                        await confirmPaidOrder(orderRef, razorpay_payment_id);
                    }
                } else {
                    console.error('Order/payment mismatch on verify:', firestoreOrderId);
                }
            }
        } catch (err) {
            // The payment itself is verified — never fail the customer flow
            // over confirmation/emails; the webhook retries those.
            console.error('Failed to confirm order / send emails:', err);
        }
    }

    return res.status(200).json({ verified: true });
}
