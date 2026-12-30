import { coinsIn, itemAbroad, moneyText, paidAbroad } from './money';

/**
 * Checks that an order document is one our checkout would have written and
 * that the money Razorpay took matches it — so a forged or tampered order
 * can never be marked paid. Pure code, used by the verify endpoint and the
 * Razorpay webhook.
 */

const COD_BOOKING_PER_BAT = 500;

/** What the customer pays online for this order: rupees, or their own money in a shop abroad */
export const onlineCharge = (o: any): number =>
    paidAbroad(o)?.total ?? (o?.paymentMethod === 'cod' ? Number(o.bookingAmount) || 0 : Number(o?.total) || 0);

/**
 * Returns a plain-English problem, or null when the order is consistent.
 * `paid` is what Razorpay says was charged for this order: the amount in coins
 * (paise, cents, fils) and the money it is in.
 */
export function orderProblem(o: any, paid?: { amount?: unknown; currency?: unknown } | null): string | null {
    const items: any[] = Array.isArray(o?.items) ? o.items : [];
    if (!items.length) return 'order has no items';
    const abroad = paidAbroad(o);
    let subtotal = 0;
    let bats = 0;
    let batsAbroad = 0;
    for (const it of items) {
        const price = Number(it?.price);
        const qty = Number(it?.quantity);
        if (!(price > 0) || !Number.isInteger(qty) || qty < 1) return 'an item has an invalid price or quantity';
        if (abroad && !(itemAbroad(it) > 0)) return `an item has no price in ${abroad.currency}`;
        subtotal += price * qty;
        batsAbroad += itemAbroad(it) * qty;
        bats += qty;
    }
    const discount = Number(o.discount) || 0;
    if (discount < 0 || discount > subtotal) return 'discount is invalid';
    if (Math.round(Number(o.total)) !== Math.round(subtotal - discount + (Number(o.deliveryCharge) || 0))) return 'items and total don’t add up';
    if (abroad && abroad.total !== batsAbroad + abroad.delivery) return `items and total in ${abroad.currency} don’t add up`;
    if (o.paymentMethod === 'cod' && Number(o.bookingAmount) !== bats * COD_BOOKING_PER_BAT) return 'COD booking amount is wrong';
    if (paid) {
        const currency = abroad?.currency || 'INR';
        const charged = Number(paid.amount);
        const chargedIn = String(paid.currency || currency);
        // The money counts too: 22000 coins are 22 dinars, but only 220 rupees
        if (chargedIn !== currency || Math.round(charged) !== Math.round(onlineCharge(o) * coinsIn(currency))) {
            return `Razorpay charged ${moneyText(charged / coinsIn(chargedIn), chargedIn)} but the order needs ${moneyText(onlineCharge(o), currency)}`;
        }
    }
    return null;
}
