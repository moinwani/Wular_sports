/**
 * Money in the shops abroad. Buyers there pay in their own currency, and an
 * order keeps that amount beside its rupee totals (which the reports add up).
 */

/** Coins in one unit, the way Razorpay counts: 100 cents to a dollar, but 1000 fils to a dinar */
export const coinsIn = (currency: string): number => (['KWD', 'BHD', 'OMR'].includes(currency) ? 1000 : 100);

/** "$82" · "₹6,200" · "AED 305" · "KWD 24.500" */
export const moneyText = (amount: number, currency = 'INR'): string => {
    if (currency === 'INR') return `₹${amount.toLocaleString('en-IN')}`;
    const decimals = Number.isInteger(amount) ? 0 : String(coinsIn(currency)).length - 1;
    const n = amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return currency === 'USD' ? `$${n}` : `${currency} ${n}`;
};

export interface PaidAbroad { currency: string; bats: number; delivery: number; total: number }

/** What the buyer of an order from a shop abroad pays, in their own money. Null for orders in rupees */
export const paidAbroad = (o: any): PaidAbroad | null => {
    if (!o?.currency || o.currency === 'INR') return null;
    // The first US orders (December 2026) were saved with usd… names
    const n = (name: string) => Number(o[`local${name}`] ?? o[`usd${name}`]) || 0;
    return { currency: String(o.currency), bats: n('Bats'), delivery: n('Delivery'), total: n('Total') };
};
/** The same for one bat of such an order */
export const itemAbroad = (item: any): number => Number(item?.priceLocal ?? item?.priceUsd) || 0;
