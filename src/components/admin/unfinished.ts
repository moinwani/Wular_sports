import type { Customer } from '../../services/customers';
import type { Unfinished } from '../../services/shopNumbers';
import { summaryItems } from '../../lib/bagLink';
import { templateById } from '../../services/whatsappTemplates';
import { inr } from './format';
import { batsText } from './orderText';

/** Someone who didn't finish paying, in plain words */

export const unfinishedWhat = (u: Unfinished): string => {
    if (u.order) return batsText(u.order);
    const summary = String(u.lead?.cartSummary || '');
    const items = summaryItems(summary);
    return items.length || !summary ? batsText({ items }) : summary;
};

export const unfinishedAmount = (u: Unfinished): string =>
    (u.order?.currency === 'USD' && u.order.usdTotal ? `$${u.order.usdTotal}` : u.order?.total ? inr(u.order.total) : u.lead?.cartTotal ? inr(u.lead.cartTotal) : '');

/** Opens the owner's mail app with the "finish your order" message, for people who left only an email */
export const finishByEmail = (c: Customer): string =>
    `mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent('Your Wular Sports order')}&body=${encodeURIComponent(
        (templateById('checkout_recovery')?.build(c) || '').replace('Or just order here on WhatsApp.', 'Or just reply to this email.').replace('You can also order directly here on WhatsApp.', 'You can also just reply to this email.'))}`;
