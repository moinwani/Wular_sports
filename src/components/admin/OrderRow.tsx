import { FC, ReactNode, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { markOrderSent, saveOrder } from '../../services/admin';
import { firstName } from '../../services/customers';
import { isAbroad, moneyOf, nextStepOf } from '../../services/shopNumbers';
import { orderSentMessage } from '../../services/whatsappTemplates';
import { I } from './AdminIcon';
import { inr } from './format';
import { amountText, atDoor, batsText, nameOf, payText, placeText, StageChip, WarnChip, whenText } from './orderText';
import { BatPhoto, Dialog, Facts, Field, useUi } from './ui';

/** Mark an order as sent: the tracking number and the message to the buyer in one go */
export const SendDialog: FC<{ order: any; onClose: () => void }> = ({ order, onClose }) => {
    const { ownerOf, contact } = useAdminData();
    const { toast, fail } = useUi();
    const buyer = ownerOf(order);
    const first = firstName(nameOf(order));
    const already = order.status === 'shipped';
    const [tracking, setTracking] = useState<string>(order.trackingNumber || '');
    const [tell, setTell] = useState(!!buyer?.phone);
    const [busy, setBusy] = useState(false);
    const code = tracking.toUpperCase().replace(/[^A-Z0-9]/g, '');
    // India Post numbers look like EM123456789IN; other couriers' don't, so this only warns
    const odd = code.length > 0 && !/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(code);

    const save = async () => {
        setBusy(true);
        // WhatsApp has to open right in the tap, before the saving starts, or the phone blocks it
        if (tell && buyer && contact(buyer, 'order_sent', orderSentMessage(order, code))) setTell(false);
        const before = { status: order.status, paymentStatus: order.paymentStatus || 'pending' };
        const res = await markOrderSent(order.id, code).catch(() => ({ error: 'Not saved. Check your connection and try again.' }));
        setBusy(false);
        if (res.error) { fail(res.error); return; }
        if (already) toast('Tracking number saved');
        else {
            toast('Marked as sent', () => {
                saveOrder(order.id, before).then(() => toast('Changed back')).catch(() => fail('Couldn’t change it back. Check your connection and try again.'));
            });
        }
        onClose();
    };

    return (
        <Dialog
            title={already ? 'Tracking number' : 'Mark as sent'}
            onClose={onClose}
            onSubmit={save}
            foot={<button type="submit" className="ws-btn ws-btn--main" disabled={busy}>{busy ? 'Saving…' : already ? 'Save' : 'Mark as sent'}</button>}
        >
            <p className="ws-lead"><strong>{nameOf(order)}</strong>{placeText(order) && `, ${placeText(order)}`}<br />{batsText(order)}</p>
            <Field
                label="India Post tracking number"
                hint={odd ? 'India Post numbers usually have 13 characters, like EM123456789IN. Please check it.' : 'Don’t have it yet? Leave this empty and add it later.'}
            >
                <input type="text" value={tracking} onChange={e => setTracking(e.target.value)} placeholder="EM123456789IN" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={40} data-autofocus />
            </Field>
            {buyer?.phone && (
                <label className="ws-check">
                    <input type="checkbox" checked={tell} onChange={e => setTell(e.target.checked)} />
                    <span>Tell {first} on WhatsApp{atDoor(order) > 0 && !isAbroad(order) ? `, and ask to keep ${inr(atDoor(order))} ready` : ''}</span>
                </label>
            )}
        </Dialog>
    );
};

/** The one thing to do next with an order, as a button */
export const NextStepButton: FC<{ order: any; big?: boolean }> = ({ order, big }) => {
    const { now, ownerOf, changeOrder, contact } = useAdminData();
    const { ask } = useUi();
    const [sending, setSending] = useState(false);
    const [busy, setBusy] = useState(false);
    const buyer = ownerOf(order);
    const step = nextStepOf(order, buyer, now);
    const size = big ? 'ws-btn--big' : 'ws-btn--small';

    const save = async (patch: Parameters<typeof changeOrder>[1], said: string) => { setBusy(true); await changeOrder(order, patch, said); setBusy(false); };

    if (step === 'send') {
        return (
            <>
                <button type="button" className={`ws-btn ws-btn--main ${size}`} onClick={() => setSending(true)}>Mark as sent</button>
                {sending && <SendDialog order={order} onClose={() => setSending(false)} />}
            </>
        );
    }
    if (step === 'arrived') return <button type="button" className={`ws-btn ${big ? 'ws-btn--main' : ''} ${size}`} disabled={busy} onClick={() => save({ status: 'delivered' }, 'Marked as delivered')}>{big ? 'Mark as delivered' : 'Delivered'}</button>;
    if (step === 'cash') {
        const cash = inr(moneyOf(order).due);
        return (
            <button type="button" className={`ws-btn ${big ? 'ws-btn--main' : ''} ${size}`} disabled={busy} onClick={async () => {
                if (await ask({ title: `Have you received ${cash}?`, text: `The cash from ${nameOf(order)}’s delivery, sent on to you by the post. It then counts as received in your report.`, yes: 'Yes, received' })) save({ paymentStatus: 'completed' }, `${cash} received`);
            }}>{big ? `Mark ${cash} as received` : 'Cash received'}</button>
        );
    }
    if (step === 'review' && buyer) return <button type="button" className={`ws-btn ws-btn--wa ${size}`} onClick={() => contact(buyer, 'review_request')}><I name="whatsapp" />Ask for a review</button>;
    return null;
};

/** One order in a list: tap it to open, or do the next step right here */
export const OrderRow: FC<{ order: any; chip?: boolean; note?: ReactNode }> = ({ order, chip, note }) => {
    const { now } = useAdminData();
    const { go } = usePlace();
    const place = placeText(order);
    return (
        <li className="ws-row">
            <BatPhoto productId={order.items?.[0]?.productId} />
            <div className="ws-row__text">
                <button type="button" className="ws-row__open" onClick={() => go('order', order.id)}>{nameOf(order)}</button>
                <span>{batsText(order)}</span>
                <small>{note || <Facts of={[place, payText(order), whenText(order, now)]} />}</small>
                <span className="ws-row__chips">{chip && <StageChip order={order} />}<WarnChip order={order} now={now} /></span>
            </div>
            <div className="ws-row__side">
                <strong>{amountText(order)}</strong>
                <NextStepButton order={order} />
            </div>
        </li>
    );
};
