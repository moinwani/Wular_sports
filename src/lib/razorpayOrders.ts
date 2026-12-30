import Razorpay from 'razorpay';
import type { DocumentReference } from 'firebase-admin/firestore';
import { confirmPaidOrder } from './orderNotifications';
import { orderProblem } from './orderIntegrity';

/**
 * "What does Razorpay say about this order?" For an order still waiting for its
 * payment here: asked by the checkout when a buyer comes back to it
 * (/api/order-status), and by the owner in Admin → Orders (/api/admin/order-payment).
 */

const razorpay = () => new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

/** One try to pay. Nothing about the buyer's card or UPI ID. */
export interface PaymentTry {
    /** When it was started (ms) */
    at: number;
    /** upi, card, netbanking, wallet… */
    method: string;
    status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
    /** Why it failed, in Razorpay's words */
    reason: string;
}

export interface RazorpayAnswer {
    /** The money has arrived. The order is confirmed by the time this returns, unless `problem` is set. */
    paid: boolean;
    /** The bank said yes; the money is moments away */
    processing: boolean;
    /** Paid, but it doesn't match the order: left for the owner to look at */
    problem: string | null;
    /** Newest first; empty when nobody tried to pay */
    tries: PaymentTry[];
}

/**
 * If the money did arrive for an order that is still pending on our side (the buyer
 * paid in their UPI app and the webhook hasn't come yet), the order is confirmed
 * here, with the same integrity check as the webhook.
 */
export async function askRazorpay(ref: DocumentReference, order: any): Promise<RazorpayAnswer> {
    const { items = [] } = (await razorpay().orders.fetchPayments(order.razorpayOrderId)) as any;
    const tries: PaymentTry[] = items
        .map((p: any) => ({
            at: Number(p.created_at) * 1000,
            method: String(p.method || ''),
            status: p.status,
            reason: String(p.error_description || ''),
        }))
        .sort((a: PaymentTry, b: PaymentTry) => b.at - a.at);

    const captured = items.find((p: any) => p.status === 'captured');
    if (!captured) {
        return { paid: false, processing: items.some((p: any) => p.status === 'authorized'), problem: null, tries };
    }

    const rzpOrder: any = await razorpay().orders.fetch(order.razorpayOrderId);
    const problem = orderProblem(order, { amount: rzpOrder?.amount, currency: rzpOrder?.currency });
    if (problem) {
        // The buyer did pay; don't auto-confirm a tampered order — flag it for the owner
        console.error('Order failed integrity check', ref.id, problem);
        await ref.update({ needsReview: problem });
    } else {
        await confirmPaidOrder(ref, captured.id);
    }
    return { paid: true, processing: false, problem, tries };
}
