import type { NextApiRequest, NextApiResponse } from 'next';
import Razorpay from 'razorpay';
import { getCatalog } from '../../src/lib/catalogServer';
import { getClientIp, checkRateLimit } from '../../src/lib/rateLimit';
import { auth, db, FieldValue } from '../../src/lib/firebaseAdmin';
import { validateFormData } from '../../src/utils/inputValidation';
import { sanitizeAttribution } from '../../src/lib/marketing';
import { priceUsaOrder, USA_ADDRESS_SCHEMA, USA_COUNTRY, USA_FIELD_HELP, usPhone } from '../../src/lib/usa';

/**
 * Starts an order from the US checkout: priced here from the live catalog and
 * charged in US dollars. (Orders from India use create-razorpay-order.) The
 * order is saved before payment and confirmed by the same verify call and
 * webhook as Indian orders.
 *
 * Razorpay takes dollars only when "International payments" is switched on for
 * the account (Dashboard → Account & Settings). Until then it refuses to start
 * the payment, and the checkout offers the buyer WhatsApp instead.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { allowed, retryAfterMs } = checkRateLimit(`create-usa-order:${getClientIp(req)}`, 10);
    if (!allowed) {
        res.setHeader('Retry-After', Math.ceil((retryAfterMs || 0) / 1000).toString());
        return res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again, or order on WhatsApp.' });
    }

    let uid: string;
    try {
        uid = (await auth.verifyIdToken((req.headers.authorization || '').split('Bearer ')[1] || '')).uid;
    } catch {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const { customer } = req.body || {};
    if (!customer || typeof customer !== 'object' || Object.values(customer).some(v => typeof v !== 'string')) {
        return res.status(400).json({ error: 'Missing customer details' });
    }
    const checked = validateFormData({ ...customer, phone: usPhone(customer.phone) }, USA_ADDRESS_SCHEMA);
    if (!checked.valid) {
        const field = Object.keys(checked.errors)[0];
        return res.status(400).json({ error: USA_FIELD_HELP[field] || 'Please check your details.' });
    }
    const c = checked.sanitized as Record<string, string>;

    const catalog = await getCatalog({ fresh: true });
    if (catalog.failed) return res.status(503).json({ error: 'Could not load prices right now. Please try again in a minute.' });
    const order = priceUsaOrder(req.body.items, catalog.products);
    if ('error' in order) return res.status(400).json({ error: order.error });

    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    const receipt = `USA-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`;
    const phone = `+1${c.phone}`;
    let payment: any;
    try {
        if (!key_id || !key_secret) throw new Error('Razorpay credentials not configured');
        payment = await new Razorpay({ key_id, key_secret }).orders.create({
            amount: order.usdTotal * 100, // cents
            currency: 'USD',
            receipt,
            payment_capture: true,
            notes: { orderId: receipt, customerPhone: phone, shipTo: USA_COUNTRY },
        });
    } catch (err: any) {
        console.error('US order: Razorpay refused the dollar payment:', err?.error?.description || err?.message || err);
        return res.status(503).json({
            error: 'Card payment is not available right now. Send us this order on WhatsApp and we will help you pay.',
            useWhatsApp: true,
        });
    }

    try {
        const { items, usdBats, usdDelivery, usdTotal, subtotal, deliveryCharge, total } = order;
        const attribution = sanitizeAttribution(req.body.attribution);
        const doc = await db.collection('orders').add({
            userId: uid,
            orderNumber: `WS${Date.now()}${Math.floor(Math.random() * 1000)}`,
            receipt,
            customerName: `${c.firstName} ${c.lastName}`,
            customerEmail: c.email,
            customerPhone: phone,
            customerAddress: {
                street: c.apartment ? `${c.address}, ${c.apartment}` : c.address,
                city: c.city, state: c.state, pincode: c.zip, country: USA_COUNTRY,
            },
            items,
            // Rupee totals, so Admin and the ad reports add up with Indian orders
            total, subtotal, deliveryCharge,
            discount: 0, couponCode: '', codFee: 0, bookingAmount: 0, remaining: 0, totalAtDoor: 0,
            // What the buyer actually pays
            currency: 'USD', usdBats, usdDelivery, usdTotal,
            razorpayOrderId: payment.id,
            status: 'pending',
            paymentStatus: 'pending',
            paymentMethod: 'full',
            channel: 'website',
            ...(attribution ? { attribution } : {}),
            client: {
                ip: getClientIp(req),
                userAgent: String(req.headers['user-agent'] || '').slice(0, 400),
                pageUrl: String(req.headers.referer || 'https://wularsports.com/usa/checkout').slice(0, 300),
            },
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        });
        return res.status(200).json({ orderId: payment.id, firestoreOrderId: doc.id, usdTotal });
    } catch (err: any) {
        console.error('US order could not be saved:', err?.message || err);
        return res.status(500).json({ error: 'We couldn’t start the payment just now. Please try again in a minute, or order on WhatsApp.' });
    }
}
