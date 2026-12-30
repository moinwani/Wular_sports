import { FC } from 'react';
import { moneyText, paidAbroad } from '../../lib/money';
import { shopFor, shopShort } from '../../lib/usaRegion';
import { shortBat } from '../../services/customers';
import { isAbroad, isLate, isWaiting, isWhatsAppSale, moneyOf, needsCheck, orderedAt, sentAt, Stage, STAGE_LABEL, stageOf, timeOf } from '../../services/shopNumbers';
import { ago, inr } from './format';
import { Chip, Tone } from './ui';

/** An order in plain words, the same on every page */

export const nameOf = (o: any): string => String(o.customerName || '').trim() || 'No name';

/** "Legacy Edition 1.0, 35 inch" · "Knight Edition × 2" · "Legacy Edition 1.0 × 12, AK-47 × 8" */
export const batsText = (o: any): string => {
    const items: any[] = o.items || [];
    if (!items.length) return 'No bats written down';
    return items.map(i => `${shortBat(i.productName || i.name) || 'Bat'}${items.length === 1 && i.size ? `, ${i.size}` : ''}${i.quantity > 1 ? ` × ${i.quantity}` : ''}`).join(', ');
};

export const placeText = (o: any): string => {
    const a = o.customerAddress || {};
    return [a.city, isAbroad(o) ? a.country : ''].filter(Boolean).join(', ');
};

/** What the buyer pays or paid: their own money in a shop abroad */
export const amountText = (o: any): string => {
    const abroad = paidAbroad(o);
    return abroad ? moneyText(abroad.total, abroad.currency) : inr(o.total);
};

/** Cash the buyer hands over at the door, the post's fee included */
export const atDoor = (o: any): number => (o.paymentMethod === 'cod' ? o.totalAtDoor || moneyOf(o).due : 0);

export const payText = (o: any): string => {
    const stage = stageOf(o);
    const cod = o.paymentMethod === 'cod';
    if (needsCheck(o)) return 'payment to check';
    if (stage === 'unpaid') return cod && o.bookingAmount ? `${inr(o.bookingAmount)} booking not paid` : `${amountText(o)} not paid`;
    if (stage === 'refused' || stage === 'cancelled') return cod ? 'Cash on delivery' : 'Paid online';
    if (moneyOf(o).due <= 0) return cod ? 'Cash received' : 'Paid';
    if (!cod) return 'Payment not marked as received';
    return stage === 'done' ? `${inr(moneyOf(o).due)} cash to come` : `${inr(atDoor(o))} at the door`;
};

/** When the last thing happened to it */
export const whenText = (o: any, now: number): string => {
    switch (stageOf(o)) {
        case 'sent': return o.shippedAt ? `sent ${ago(sentAt(o), now)}` : `ordered ${ago(orderedAt(o), now)}`;
        case 'done': return o.deliveredAt ? `delivered ${ago(timeOf(o.deliveredAt), now)}` : `ordered ${ago(orderedAt(o), now)}`;
        case 'unpaid':
        case 'pack': return ago(orderedAt(o), now);
        default: return `ordered ${ago(orderedAt(o), now)}`;
    }
};

const TONE: Record<Stage, Tone> = { unpaid: 'red', pack: 'amber', sent: 'blue', done: 'green', refused: 'red', cancelled: 'grey' };

export const StageChip: FC<{ order: any }> = ({ order }) =>
    <Chip tone={TONE[stageOf(order)]}>{needsCheck(order) ? 'Payment to check' : STAGE_LABEL[stageOf(order)]}</Chip>;

/** Only when something is off: waiting too long, or on the way too long */
export const WarnChip: FC<{ order: any; now: number }> = ({ order, now }) =>
    isLate(order, now) ? <Chip tone="red">Taking long</Chip>
        : isWaiting(order, now) ? <Chip tone="amber">Send soon</Chip>
            : null;

/** "US shop", "UAE shop" · "Website order" */
export const channelText = (o: any): string => {
    if (isWhatsAppSale(o)) return 'WhatsApp sale';
    const shop = paidAbroad(o) && shopFor(o.customerAddress?.country);
    return shop ? `${shopShort(shop)} shop` : 'Website order';
};
