import type { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';
import { confirmPaidOrder, findOrderByRazorpayOrderId } from '../../src/lib/orderNotifications';

/**
 * Razorpay webhook — Razorpay calls this directly when a payment succeeds,
 * independent of the customer's browser. Confirms the order and sends the
 * order emails if the browser-side verify call never made it.
 *
 * Setup (Razorpay Dashboard → Settings → Webhooks):
 *   URL:    https://wularsports.com/api/razorpay-webhook
 *   Events: payment.captured, order.paid
 *   Secret: same value as the RAZORPAY_WEBHOOK_SECRET env var on Vercel
 */

// Signature is computed over the exact raw bytes Razorpay sent
export const config = { api: { bodyParser: false } };

const readRawBody = async (req: NextApiRequest): Promise<Buffer> => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    return Buffer.concat(chunks);
};

const signatureMatches = (raw: Buffer, signature: string, secret: string): boolean => {
    const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature || '');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
        console.error('RAZORPAY_WEBHOOK_SECRET is not set — webhook cannot be verified');
        return res.status(500).json({ error: 'Webhook not configured' });
    }

    const raw = await readRawBody(req);
    if (!signatureMatches(raw, req.headers['x-razorpay-signature'] as string, secret)) {
        return res.status(400).json({ error: 'Invalid signature' });
    }

    let body: any;
    try {
        body = JSON.parse(raw.toString('utf-8'));
    } catch {
        return res.status(400).json({ error: 'Invalid JSON' });
    }

    if (body.event !== 'payment.captured' && body.event !== 'order.paid') {
        return res.status(200).json({ status: 'ignored', event: body.event });
    }

    const payment = body.payload?.payment?.entity;
    const rzpOrderId: string | undefined = payment?.order_id || body.payload?.order?.entity?.id;
    if (!rzpOrderId) {
        return res.status(200).json({ status: 'ignored', reason: 'no order id' });
    }

    try {
        // What Razorpay actually charged — must match the order
        const order = body.payload?.order?.entity;
        const amount = Number(payment?.amount ?? order?.amount_paid);
        const found = await findOrderByRazorpayOrderId(rzpOrderId, Number.isFinite(amount) ? { amount, currency: payment?.currency ?? order?.currency } : null);
        if (!found) {
            // A payment not created by our checkout (e.g. a manual payment link)
            return res.status(200).json({ status: 'ignored', reason: 'order not found' });
        }
        if (found.problem) {
            // Never mark a forged or tampered order paid — flag it for the owner instead
            console.error('Webhook: order failed integrity check', found.ref.id, found.problem);
            await found.ref.update({ needsReview: found.problem });
            return res.status(200).json({ status: 'flagged' });
        }
        const result = await confirmPaidOrder(found.ref, payment?.id);
        if (result.inProgress) {
            // Another request is sending the emails right now; ask Razorpay to retry so
            // nothing is lost if that request dies before finishing
            return res.status(503).json({ status: 'in_progress' });
        }
        if (result.emailFailed) {
            // The order IS confirmed — answer 200. A failure reply here made Razorpay
            // retry for a day and could get the webhook switched off (the safety net
            // for buyers who never return from their UPI app). Failed emails show
            // in Admin → order details and can be re-sent from there.
            console.error('Webhook: order confirmed but an email failed', found.ref.id, result.emails);
            return res.status(200).json({ status: 'confirmed_email_failed', emails: result.emails });
        }
        return res.status(200).json({ status: 'ok' });
    } catch (err: any) {
        console.error('Webhook processing failed:', err?.message || err);
        return res.status(500).json({ error: 'Processing failed' });
    }
}
