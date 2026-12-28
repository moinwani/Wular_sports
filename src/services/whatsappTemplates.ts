import { Customer, firstName, isPaid, isSale, paidOnline, shortBat, toDate } from './customers';
import { bagLink, readBagLines, readCartSummary } from '../lib/bagLink';
import { USA_COUNTRY } from '../lib/usa';
import { inr } from '../components/admin/format';
import type { ProductFull } from '../types';

/**
 * Pre-written WhatsApp messages for reaching customers from the admin panel.
 * Each template is personalised from the customer's own history.
 */

export interface WaTemplate {
    id: string;
    label: string;
    /** Who this template suits — used to suggest a default */
    suits: (c: Customer) => boolean;
    build: (c: Customer) => string;
}

const lastProduct = (c: Customer) => c.products[0] || 'bat';

/** An order in one of these statuses placed within `days` days */
const hasRecentOrder = (c: Customer, statuses: string[], days: number) =>
    c.orders.some(o => statuses.includes(o.status) && isPaid(o) &&
        Date.now() - (toDate(o.createdAt)?.getTime() || 0) <= days * 86400000);
/** The bat from their latest PAID order (not an abandoned checkout) */
const productIdOfLastOrder = (c: Customer) => {
    const o = c.orders.find(x => isSale(x) && x.items?.length);
    return o?.items?.[0]?.productId || '';
};

/** "Legacy Edition 1.0 (35 inch) × 2" from an order's items */
export const itemsInWords = (items: any): string =>
    (Array.isArray(items) ? items : []).map(i => `${shortBat(i.productName || i.name) || 'Bat'}${i.size ? ` (${i.size})` : ''}${i.quantity > 1 ? ` × ${i.quantity}` : ''}`).join(', ');

/** The same from the line a checkout lead is saved with: "Legacy Edition 1.0 — … Bat (35 inch) x1, …" */
export const summaryInWords = (summary: any): string =>
    String(summary || '').replace(/ — .*?(?= \(| x\d|$)/g, '').replace(/ x1(?=,|$)/g, '').replace(/ x(\d+)(?=,|$)/g, ' × $1');

/**
 * The welcome offer messages mention — kept in step with the coupons page
 * by the admin panel, so a switched-off coupon is never promised.
 */
let offer: { code: string; text: string } | null = { code: 'WELCOME100', text: '₹100 off per bat' };
export const setTemplateOffer = (o: { code: string; text: string } | null) => { offer = o; };

/** The bats on sale now (set by the admin panel), so a message can link to a filled bag */
let bats: ProductFull[] = [];
export const setTemplateBats = (products: ProductFull[]) => { bats = products; };

/** Opens the checkout with the bats this buyer was looking at; '' when we can't tell which */
export const finishOrderLink = (lead: any, pendingOrder?: any): string => {
    const lines = lead?.cartSummary ? readCartSummary(String(lead.cartSummary), bats) : readBagLines(pendingOrder?.items, bats);
    const country = lead?.country || pendingOrder?.customerAddress?.country;
    return lines.length ? bagLink(lines, country === USA_COUNTRY) : '';
};

export const WA_TEMPLATES: WaTemplate[] = [
    {
        id: 'checkout_recovery',
        label: 'Finish your order',
        suits: c => c.paidOrders === 0 && (!!c.lead || c.unfinishedCheckouts > 0),
        build: c => {
            const pending = c.orders.find(o => o.status === 'pending' && !paidOnline(o));
            const cart = summaryInWords(c.lead?.cartSummary) || itemsInWords(pending?.items) || 'your bat';
            const link = finishOrderLink(c.lead, pending);
            // Most who stop here chose cash on delivery: say what is due now and what at the door
            const cod = link && pending?.paymentMethod === 'cod' && link === finishOrderLink(null, pending)
                ? `For cash on delivery, you pay ${inr(pending.bookingAmount)} now to book it and ${inr(pending.totalAtDoor)} when it arrives.\n\n`
                : '';
            return `Hi ${firstName(c.name)}! This is Wular Sports 🏏\n\n` +
                `I noticed you were checking out ${cart} but the order didn't go through. ` +
                `Can I help with anything — size, delivery time, or payment?\n\n` +
                cod +
                (link
                    ? `Your order is still ready. Tap here to finish it:\n${link}\n\nOr just order here on WhatsApp.`
                    : `You can also order directly here on WhatsApp.`);
        },
    },
    {
        id: 'order_update',
        label: 'Your order is being packed',
        suits: c => hasRecentOrder(c, ['confirmed', 'processing'], 30),
        build: c => `Hi ${firstName(c.name)}! Wular Sports here 🏏\n\n` +
            `Your order is confirmed and your ${lastProduct(c)} is being knocked-in and packed. ` +
            `We'll share the tracking details as soon as it ships. Any questions, just reply here!`,
    },
    {
        id: 'review_request',
        label: 'Ask for a review',
        suits: c => hasRecentOrder(c, ['delivered', 'shipped'], 120),
        build: c => `Hi ${firstName(c.name)}! This is Wular Sports 🏏\n\n` +
            `Hope you're loving your ${lastProduct(c)}! Would you take 30 seconds to rate it? ` +
            `It really helps our small Kashmiri workshop:\n\n` +
            `https://wularsports.com/review${productIdOfLastOrder(c) ? `?product=${productIdOfLastOrder(c)}` : ''}\n\nThank you! 🙏`,
    },
    {
        id: 'thank_you',
        label: 'Thank you and check-in',
        suits: c => c.paidOrders > 0 && (c.daysSinceLastOrder ?? 999) <= 21,
        build: c => `Hi ${firstName(c.name)}! Thank you for choosing Wular Sports 🙏\n\n` +
            `How is your ${lastProduct(c)} playing? If you need anything — oiling tips, knocking-in advice — just message us here.`,
    },
    {
        id: 'win_back',
        label: 'Win back an old customer',
        suits: c => c.quiet,
        build: c => `Hi ${firstName(c.name)}! It's been a while 🏏\n\n` +
            (offer ? `As one of our valued customers, here's ${offer.text} on your next order with code ${offer.code}. ` : `We'd love to have you back. `) +
            `Want me to send you photos of the bats we have now?`,
    },
    {
        id: 'new_arrivals',
        label: 'New bats are ready',
        suits: c => c.buyer,
        build: c => `Hi ${firstName(c.name)}! Wular Sports here 🏏\n\n` +
            `New Kashmiri willow bats are ready — Legacy Edition 2.0, Bahubali and AK-47 Honeycomb. ` +
            `Want me to send photos and weights?\n\nhttps://wularsports.com`,
    },
    {
        id: 'wholesale',
        label: 'Bulk order',
        suits: c => c.bulk,
        build: c => `Hi ${firstName(c.name)}! Wular Sports here 🏏\n\n` +
            `New batch of Kashmiri willow is ready. As a bulk partner you get priority pick and wholesale pricing. ` +
            `How many pieces should I keep aside for you this month?`,
    },
    {
        id: 'referral',
        label: 'Ask to tell a friend',
        suits: c => c.repeat && !c.bulk,
        build: c => `Hi ${firstName(c.name)}! Thanks for being a regular at Wular Sports 🙌\n\n` +
            (offer
                ? `If your teammates need a bat, send them our way — they get ${offer.text} with code ${offer.code}, `
                : `If your teammates need a bat, send them our way — `) +
            `and we'll look after you on your next order too.\n\nhttps://wularsports.com`,
    },
];

/** Which template to suggest first, most specific situation wins */
const DEFAULT_PRIORITY = [
    'checkout_recovery', 'order_update', 'wholesale', 'thank_you',
    'win_back', 'review_request', 'referral', 'new_arrivals',
];

export const defaultTemplateFor = (c: Customer): WaTemplate =>
    DEFAULT_PRIORITY.map(templateById).find(t => t && t.suits(c)) || templateById('new_arrivals')!;

export const templateById = (id: string) => WA_TEMPLATES.find(t => t.id === id);

/** What a logged message was, for the customer's message history */
export const messageLabel = (id: string): string =>
    templateById(id)?.label || (id === 'order_sent' ? 'Your order is on its way' : id === 'checkout_email' ? 'Finish your order (email)' : 'Message');

/** The parcel has left: tracking number, how long it usually takes, and the cash to keep ready */
export const orderSentMessage = (order: any, tracking: string): string => {
    const inIndia = (order.customerAddress?.country || 'India') === 'India';
    const cash = order.paymentMethod === 'cod' && order.paymentStatus !== 'completed' ? order.totalAtDoor : 0;
    const bats = (order.items || []).length === 1 && !(order.items[0].quantity > 1) ? shortBat(order.items[0].productName) || 'bat' : 'bats';
    return `Hi ${firstName(order.customerName)}! Wular Sports here 🏏\n\n` +
        `Your ${bats} ${bats === 'bats' ? 'are' : 'is'} on the way by India Post.` +
        (inIndia ? ` It usually takes 6 to 7 business days.` : '') +
        (tracking ? `\n\nTracking number: ${tracking}\nTrack it here: https://www.indiapost.gov.in` : '') +
        (cash ? `\n\nPlease keep ${inr(cash)} ready in cash for when it arrives.` : '') +
        `\n\nAny questions, just reply here!`;
};
