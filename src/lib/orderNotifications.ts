import type { DocumentReference } from 'firebase-admin/firestore';
import { db, FieldValue, Timestamp } from './firebaseAdmin';
import { ADMIN_EMAIL } from '../data/constants';
import { metaConfigured, purchaseFromOrder, sendPurchase } from './metaCapi';
import { openaiConfigured, sendOpenAiOrder } from './openaiCapi';
import { orderProblem } from './orderIntegrity';
import { abroadShop } from './gulf';
import { itemAbroad, moneyText, paidAbroad } from './money';
import { shopFor } from './usaRegion';

/**
 * Server-side order emails (admin notification + customer confirmation),
 * sent through the Google Apps Script bridge.
 *
 * Emails are sent from the server — never from the customer's browser — so
 * they go out even if the customer never returns from their UPI app. Both the
 * browser verify call and the Razorpay webhook call confirmPaidOrder(); a
 * per-order lock plus per-recipient status make it safe for both to fire:
 * each email is sent exactly once, and a failed one is retried on the next call.
 * The Meta and OpenAI purchase events ride on the same lock.
 */

export type EmailResult = 'sent' | 'skipped' | string; // anything else = failure reason

export interface EmailStatus {
    admin?: EmailResult;
    customer?: EmailResult;
}

const BRIDGE_URL = process.env.EMAIL_BRIDGE_URL || process.env.NEXT_PUBLIC_EMAIL_BRIDGE_URL;
const LOCK_MS = 60_000;

const inr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const formatDate = (v: any): string => {
    const d = v && typeof v.toDate === 'function' ? v.toDate() : v ? new Date(v) : new Date();
    return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
};

/** The shop abroad an order came from: its words for the country and the money. undefined for orders in rupees */
const shopOf = (order: any) => (paidAbroad(order) ? abroadShop(shopFor(order.customerAddress?.country)) : undefined);

const itemsList = (order: any): string => {
    const abroad = paidAbroad(order);
    return [
        ...(order.items || []).map((item: any) =>
            `${item.productName || item.name}${item.size ? ` (${item.size})` : ''} (x${item.quantity}) — ${abroad ? moneyText(itemAbroad(item) * item.quantity, abroad.currency) : inr(item.price * item.quantity)}`),
        ...(abroad ? [`Delivery to ${shopOf(order)?.place || order.customerAddress?.country} — ${moneyText(abroad.delivery, abroad.currency)}`] : []),
        ...(order.discount > 0 ? [`Coupon ${order.couponCode}: −${inr(order.discount)}`] : []),
    ].join('\n');
};

/** Not every country has states and postal codes */
const shippingAddress = (order: any): string => {
    const a = order.customerAddress || {};
    return [a.street, a.city, [a.state, a.pincode].filter(Boolean).join(' - '), a.country || 'India'].filter(Boolean).join(', ');
};

const orderTotal = (order: any): string => {
    const abroad = paidAbroad(order);
    return abroad ? moneyText(abroad.total, abroad.currency) : inr(order.total);
};

const paymentLabel = (order: any): string =>
    paidAbroad(order) ? `Paid ${shopOf(order)?.inMoney || `in ${order.currency}`} (Razorpay)`
        : order.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Full Payment (Razorpay)';

/** Notes to ourselves: the buyer has not paid for import duty */
const dutyReminder = (order: any): string => {
    const shop = shopOf(order);
    if (!shop) return '';
    return shop.id === 'us'
        ? '\nReminder: US import duty is not part of this payment. The post office may ask for it when you send the bat.'
        : `\nReminder: import duty in ${shop.place} is not part of this payment. If there is any, the buyer pays it when the parcel arrives.`;
};

export async function postToBridge(payload: Record<string, any>): Promise<EmailResult> {
    if (!BRIDGE_URL) return 'failed: email bridge URL is not configured on the server';
    try {
        const res = await fetch(BRIDGE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payload, secret: process.env.EMAIL_BRIDGE_SECRET || '' }),
            // Well inside the 60-second send lock, so a slow bridge can't let a
            // second request send the same email again
            signal: AbortSignal.timeout(25_000),
        });
        const text = await res.text();
        let result = '';
        try { result = JSON.parse(text)?.result || ''; } catch { /* non-JSON reply */ }
        if (res.ok && result === 'success') return 'sent';
        const reason = result || `HTTP ${res.status}: ${text.slice(0, 120)}`;
        console.error('Email bridge rejected email:', payload.type, reason);
        return `failed: ${reason}`;
    } catch (err: any) {
        console.error('Email bridge unreachable:', err?.message);
        return `failed: ${err?.message || 'network error'}`;
    }
}

export function buildAdminPayload(orderId: string, order: any) {
    const isCOD = order.paymentMethod === 'cod';
    return {
        type: 'admin_notification',
        to_name: 'Admin',
        to_email: ADMIN_EMAIL,
        from_name: order.customerName,
        customer_email: order.customerEmail || 'Not provided',
        customer_phone: order.customerPhone,
        order_id: orderId,
        order_total: orderTotal(order) + (paidAbroad(order) ? ` (about ${inr(order.total)})` : ''),
        order_items: itemsList(order) + dutyReminder(order),
        shipping_address: shippingAddress(order),
        payment_method: paymentLabel(order),
        cod_breakdown: isCOD
            ? `Booking paid via Razorpay: ${inr(order.bookingAmount)} | Remaining: ${inr(order.remaining)} | COD fee (5%): ${inr(order.codFee)} | Due at door: ${inr(order.totalAtDoor)}`
            : 'Full payment — no COD charges',
        razorpay_payment_id: order.razorpayPaymentId || order.paymentId || '',
        order_date: formatDate(order.createdAt),
    };
}

export function buildCustomerPayload(orderId: string, order: any) {
    const isCOD = order.paymentMethod === 'cod';
    return {
        type: 'customer_confirmation',
        to_name: order.customerName,
        to_email: order.customerEmail,
        from_name: 'Wular Sports',
        order_id: orderId,
        order_total: orderTotal(order),
        order_items: itemsList(order),
        shipping_address: shippingAddress(order),
        payment_method: paymentLabel(order),
        cod_breakdown: isCOD
            ? `\nBooking paid via Razorpay: ${inr(order.bookingAmount)}\nRemaining at delivery: ${inr(order.remaining)}\nCOD convenience fee (5%): ${inr(order.codFee)}\nAmount due at delivery: ${inr(order.totalAtDoor)}`
            : '',
        razorpay_payment_id: order.razorpayPaymentId || order.paymentId || '',
        order_date: formatDate(order.createdAt),
    };
}

/** Send whichever of the two emails `want` asks for; returns per-recipient results. */
export async function sendOrderEmails(
    orderId: string,
    order: any,
    want: { admin: boolean; customer: boolean } = { admin: true, customer: true }
): Promise<EmailStatus> {
    const [admin, customer] = await Promise.all([
        want.admin ? postToBridge(buildAdminPayload(orderId, order)) : Promise.resolve(undefined),
        want.customer
            ? (order.customerEmail ? postToBridge(buildCustomerPayload(orderId, order)) : Promise.resolve('skipped' as EmailResult))
            : Promise.resolve(undefined),
    ]);
    const status: EmailStatus = {};
    if (admin !== undefined) status.admin = admin;
    if (customer !== undefined) status.customer = customer;
    return status;
}

export interface ConfirmResult {
    found: boolean;
    emails?: EmailStatus;
    /** true when an email that should have gone out failed — caller may retry */
    emailFailed: boolean;
    /** Another call is sending this order's emails right now — caller should retry later */
    inProgress?: boolean;
}

/**
 * Mark a paid order confirmed and send any order emails not yet sent.
 * Idempotent: safe to call from the verify endpoint, the webhook, and the
 * admin panel, in any order and any number of times.
 */
export async function confirmPaidOrder(
    ref: DocumentReference,
    paymentId?: string
): Promise<ConfirmResult> {
    const claim = await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return null;
        const o = snap.data()!;
        const update: Record<string, any> = { updatedAt: FieldValue.serverTimestamp() };

        // Cancelled after the payment had already been recorded (e.g. refunded at the
        // buyer's request): a late webhook retry must not bring it back to be packed
        if (o.status === 'cancelled' && o.paymentId) {
            return { order: o, want: null, wantMeta: false, wantOpenAi: false, busy: false, prev: (o.emailStatus || {}) as EmailStatus };
        }

        // COD keeps paymentStatus 'pending' (balance due at the door)
        const paidStatus = o.paymentMethod === 'full' ? 'completed' : 'pending';
        if (o.status === 'pending') {
            update.status = 'confirmed';
            update.paymentStatus = paidStatus;
        } else if (o.status === 'cancelled') {
            // The owner cancelled it as abandoned (no payment recorded), but the
            // customer did pay — bring it back so it gets packed (and say so in the admin panel)
            update.status = 'confirmed';
            update.paymentStatus = paidStatus;
            update.reopenedAfterPayment = true;
        } else if (paidStatus === 'completed' && o.paymentStatus === 'pending') {
            // Moved forward by hand before the payment landed
            update.paymentStatus = 'completed';
        }
        if (paymentId && !o.paymentId) {
            update.paymentId = paymentId;
            update.razorpayPaymentId = paymentId;
        }

        const prev: EmailStatus = o.emailStatus || {};
        const want = {
            admin: prev.admin !== 'sent',
            customer: !!o.customerEmail && prev.customer !== 'sent',
        };
        const metaDone = ['sent', 'skipped'].includes(o.metaPurchase?.status);
        const wantMeta = !metaDone && metaConfigured();
        const openAiDone = ['sent', 'skipped'].includes(o.openaiOrder?.status);
        const wantOpenAi = !openAiDone && openaiConfigured();
        const locked = o.emailLockUntil && o.emailLockUntil.toMillis() > Date.now();
        const shouldSend = (want.admin || want.customer || wantMeta || wantOpenAi) && !locked;
        if (shouldSend) update.emailLockUntil = Timestamp.fromMillis(Date.now() + LOCK_MS);

        tx.update(ref, update);
        const order: Record<string, any> = { ...o };
        if (update.paymentId) {
            order.paymentId = paymentId;
            order.razorpayPaymentId = paymentId;
        }
        return {
            order,
            want: shouldSend ? want : null,
            wantMeta: shouldSend && wantMeta,
            wantOpenAi: shouldSend && wantOpenAi,
            busy: !!locked && (want.admin || want.customer || wantMeta || wantOpenAi),
            prev,
        };
    });

    // Their checkout lead is now a customer (the browser may never come back to say so)
    if (claim?.order.userId) {
        db.collection('leads').doc(String(claim.order.userId)).update({ status: 'converted' }).catch(() => { /* no lead */ });
    }

    if (!claim) return { found: false, emailFailed: false };
    if (!claim.want) return { found: true, emails: claim.prev, emailFailed: false, inProgress: claim.busy };

    const channel = claim.order.channel === 'whatsapp' ? 'chat' : 'website';
    const [sent, meta, openai] = await Promise.all([
        sendOrderEmails(ref.id, claim.order, claim.want),
        claim.wantMeta
            ? sendPurchase(purchaseFromOrder(ref.id, claim.order, channel, Date.now()))
            : Promise.resolve(null),
        claim.wantOpenAi
            ? sendOpenAiOrder(ref.id, claim.order, channel, Date.now())
            : Promise.resolve(null),
    ]);
    const merged: EmailStatus = { ...claim.prev, ...sent };
    await ref.update({
        emailStatus: merged,
        emailLockUntil: FieldValue.delete(),
        ...(merged.admin === 'sent' && !claim.order.notifiedAt ? { notifiedAt: FieldValue.serverTimestamp() } : {}),
        ...(meta ? { metaPurchase: meta } : {}),
        ...(openai ? { openaiOrder: openai } : {}),
    });

    const failed = (r?: EmailResult) => !!r && r !== 'sent' && r !== 'skipped';
    return { found: true, emails: merged, emailFailed: failed(merged.admin) || failed(merged.customer) };
}

/**
 * Look up our order by the Razorpay order id stored at checkout. If more than
 * one document claims that id, the oldest one whose totals match what
 * Razorpay charged wins (checkout writes the real order first).
 */
export async function findOrderByRazorpayOrderId(
    rzpOrderId: string,
    paid?: { amount: number; currency?: string } | null
): Promise<{ ref: DocumentReference; problem: string | null } | null> {
    const snap = await db.collection('orders').where('razorpayOrderId', '==', rzpOrderId).limit(10).get();
    if (snap.empty) return null;
    const docs = [...snap.docs].sort((a, b) => (a.get('createdAt')?.toMillis?.() || 0) - (b.get('createdAt')?.toMillis?.() || 0));
    const ok = docs.find(d => !orderProblem(d.data(), paid));
    return ok ? { ref: ok.ref, problem: null } : { ref: docs[0].ref, problem: orderProblem(docs[0].data(), paid) };
}
