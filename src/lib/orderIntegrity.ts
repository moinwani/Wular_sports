/**
 * Checks that an order document is one our checkout would have written and
 * that the money Razorpay took matches it — so a forged or tampered order
 * can never be marked paid. Pure code, used by the verify endpoint and the
 * Razorpay webhook.
 */

const COD_BOOKING_PER_BAT = 500;

/** Orders from the US page are charged in dollars; everything else is in rupees */
export const isUsdOrder = (o: any): boolean => o?.currency === 'USD';

/** What the customer pays online for this order (₹, or $ for a US order) */
export const onlineCharge = (o: any): number =>
    isUsdOrder(o) ? Number(o.usdTotal) || 0 : o?.paymentMethod === 'cod' ? Number(o.bookingAmount) || 0 : Number(o.total) || 0;

/**
 * Returns a plain-English problem, or null when the order is consistent.
 * `paidPaise` is the amount Razorpay says was charged for this order, in paise
 * (cents for a US order).
 */
export function orderProblem(o: any, paidPaise?: number | null): string | null {
    const items: any[] = Array.isArray(o?.items) ? o.items : [];
    if (!items.length) return 'order has no items';
    let subtotal = 0;
    let bats = 0;
    let usdBats = 0;
    for (const it of items) {
        const price = Number(it?.price);
        const qty = Number(it?.quantity);
        if (!(price > 0) || !Number.isInteger(qty) || qty < 1) return 'an item has an invalid price or quantity';
        if (isUsdOrder(o) && !(Number(it.priceUsd) > 0)) return 'an item has no dollar price';
        subtotal += price * qty;
        usdBats += (Number(it.priceUsd) || 0) * qty;
        bats += qty;
    }
    const discount = Number(o.discount) || 0;
    if (discount < 0 || discount > subtotal) return 'discount is invalid';
    if (Math.round(Number(o.total)) !== Math.round(subtotal - discount + (Number(o.deliveryCharge) || 0))) return 'items and total don’t add up';
    if (isUsdOrder(o) && Number(o.usdTotal) !== usdBats + (Number(o.usdDelivery) || 0)) return 'items and dollar total don’t add up';
    if (o.paymentMethod === 'cod' && Number(o.bookingAmount) !== bats * COD_BOOKING_PER_BAT) return 'COD booking amount is wrong';
    if (paidPaise != null && Math.round(paidPaise) !== Math.round(onlineCharge(o) * 100)) {
        const sign = isUsdOrder(o) ? '$' : '₹';
        return `Razorpay charged ${sign}${(paidPaise / 100).toLocaleString('en-IN')} but the order needs ${sign}${onlineCharge(o).toLocaleString('en-IN')}`;
    }
    return null;
}
