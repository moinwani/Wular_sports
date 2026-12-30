import { FC, ReactNode, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { adminOrderEmails, describeEmail, EmailStatus, OrderPatch } from '../../services/admin';
import { firstName, isOldRecord, paidOnline, shortBat, whatsappLink } from '../../services/customers';
import { isAbroad, isWhatsAppSale, moneyOf, needsCheck, orderedAt, Stage, STAGE_LABEL, stageOf } from '../../services/shopNumbers';
import { browserAndDevice } from '../../lib/browserName';
import { abroadShop } from '../../lib/gulf';
import { paidAbroad } from '../../lib/money';
import { shopFor } from '../../lib/usaRegion';
import { I } from './AdminIcon';
import { ago, count, dayAndTime, inr, phoneText } from './format';
import { NextStepButton, SendDialog } from './OrderRow';
import { OrderSource } from './OrderSource';
import { amountText, atDoor, channelText, nameOf, StageChip, WarnChip, whenText } from './orderText';
import { UnpaidOrder } from './UnpaidOrder';
import { finishByEmail } from './unfinished';
import { BatPhoto, Card, CopyButton, Empty, Field, Fold, Menu, Notice, Sheet, useUi } from './ui';

const PAID_BY: Record<string, string> = { upi: 'UPI', bank: 'bank transfer', cash: 'cash', card: 'card', other: 'another way' };

const Line: FC<{ label: ReactNode; strong?: boolean; children: ReactNode }> = ({ label, strong, children }) => (
    <div className={`ws-line ${strong ? 'ws-line--strong' : ''}`}><dt>{label}</dt><dd>{children}</dd></div>
);

/** What it costs, what is paid and what the post collects */
const Payment: FC<{ order: any }> = ({ order }) => {
    const stage = stageOf(order);
    const cod = order.paymentMethod === 'cod';
    const chat = isWhatsAppSale(order);
    // In dollars, dirhams…: "Paid in UAE dirhams"
    const theirMoney = paidAbroad(order) && (abroadShop(shopFor(order.customerAddress?.country))?.inMoney || `in ${order.currency}`);
    const { due } = moneyOf(order);
    const door = atDoor(order);
    const open = stage === 'unpaid' && !paidOnline(order);
    const plain = !(order.discount > 0) && !(order.deliveryCharge > 0);
    return (
        <Card title="Payment">
            <dl className="ws-lines">
                {!plain && <Line label="Bats">{inr(order.subtotal ?? order.total)}</Line>}
                {order.discount > 0 && <Line label={order.couponCode ? `Coupon ${order.couponCode}` : 'Discount'}>−{inr(order.discount)}</Line>}
                {order.deliveryCharge > 0 && <Line label={`Delivery to ${order.customerAddress?.country || 'abroad'}`}>{inr(order.deliveryCharge)}</Line>}
                <Line label="Order total" strong>{inr(order.total)}</Line>
                {theirMoney && <Line label={`${open ? 'To be paid' : 'Paid'} ${theirMoney}`}>{amountText(order)}</Line>}
                {cod && !chat && order.bookingAmount > 0 && <Line label={open ? 'Booking, not paid yet' : 'Booking, paid online'}>{inr(order.bookingAmount)}</Line>}
                {cod && (stage === 'done' && due <= 0
                    ? <Line label="Cash from the post">received</Line>
                    : (
                        <Line label={<>{open ? 'Then at the door' : 'Buyer pays at the door'}{order.codFee > 0 && <small>{inr(door - order.codFee)} for you, {inr(order.codFee)} for the post</small>}</>} strong>
                            {inr(door)}
                        </Line>
                    ))}
                {!cod && !theirMoney && !open && (
                    <Line label={due > 0 ? 'Not marked as received' : chat ? `Paid by ${PAID_BY[order.paymentMode] || 'another way'}` : 'Paid online'}>{inr(due > 0 ? due : order.total)}</Line>
                )}
            </dl>
        </Card>
    );
};

/** Where to send it, ready to copy onto the parcel */
const SendTo: FC<{ order: any }> = ({ order }) => {
    const { ownerOf } = useAdminData();
    const { go } = usePlace();
    const [editing, setEditing] = useState(false);
    const a = order.customerAddress || {};
    const c = ownerOf(order);
    const stage = stageOf(order);
    const lines = [
        nameOf(order),
        order.addressReconstructed ? '' : a.street,
        order.addressReconstructed ? '' : [[a.city, a.state].filter(Boolean).join(', '), a.pincode].filter(Boolean).join(' '),
        isAbroad(order) ? a.country : '',
    ].filter(Boolean);
    const phone = phoneText(order.customerPhone);
    const chat = whatsappLink(phone, '');
    const others = c ? c.orders.filter(o => o.id !== order.id && !['unpaid', 'cancelled'].includes(stageOf(o))).length : 0;
    return (
        <Card title={stage === 'pack' ? 'Send to' : 'Customer'}>
            <address className="ws-address">{lines.map((l, i) => <span key={i}>{l}</span>)}{phone && <span>{phone}</span>}{order.customerEmail && <span>{order.customerEmail}</span>}</address>
            {lines.length === 1 && !order.addressReconstructed && <p className="ws-help">No address was written down.</p>}
            <div className="ws-acts">
                <CopyButton text={[...lines, phone].filter(Boolean).join('\n')} label="Copy address" />
                {phone && <a className="ws-btn ws-btn--small" href={`tel:${phone.replace(/[^\d+]/g, '')}`}><I name="phone" />Call</a>}
                {chat && <a className="ws-btn ws-btn--small" href={chat.split('?')[0]} target="_blank" rel="noopener noreferrer"><I name="whatsapp" />Chat</a>}
            </div>
            {(stage === 'sent' || order.trackingNumber) && (
                <div className="ws-track">
                    <span>{order.trackingNumber ? <>India Post number <strong>{order.trackingNumber}</strong></> : 'No tracking number yet'}</span>
                    <div className="ws-acts">
                        {order.trackingNumber && <CopyButton text={order.trackingNumber} />}
                        {order.trackingNumber && <a className="ws-btn ws-btn--small" href="https://www.indiapost.gov.in" target="_blank" rel="noopener noreferrer"><I name="external-link-alt" />Track</a>}
                        {stage === 'sent' && <button type="button" className="ws-btn ws-btn--small" onClick={() => setEditing(true)}>{order.trackingNumber ? 'Change' : 'Add number'}</button>}
                    </div>
                </div>
            )}
            {c && (
                <button type="button" className="ws-link" onClick={() => go('customer', c.key)}>
                    {others ? `See ${count(others, 'other order')} and notes` : 'See customer and notes'}<I name="chevron-right" />
                </button>
            )}
            {editing && <SendDialog order={order} onClose={() => setEditing(false)} />}
        </Card>
    );
};

/** The payment status an order goes back to once it isn't "refused" any more */
const paymentOf = (o: any): OrderPatch['paymentStatus'] =>
    (o.paymentStatus !== 'failed' ? o.paymentStatus || 'pending' : o.paymentMethod === 'cod' ? 'pending' : 'completed');

const STATUS_OF: Record<Stage, OrderPatch['status']> = {
    unpaid: 'pending', pack: 'confirmed', sent: 'shipped', done: 'delivered', refused: 'cancelled', cancelled: 'cancelled',
};

export const OrderSheet: FC<{ id: string }> = ({ id }) => {
    const { orders, now, ownerOf, changeOrder, contact, logContact } = useAdminData();
    const { closeSheet } = usePlace();
    const { ask } = useUi();
    const [mail, setMail] = useState<{ busy?: boolean; emails?: EmailStatus; error?: string }>({});
    const order = orders.find(o => o.id === id);

    if (!order) {
        return <Sheet title="Order" onClose={closeSheet}><Empty icon="search" title="This order isn’t here">It may have been removed, or the link is old.</Empty></Sheet>;
    }

    const stage = stageOf(order);
    const old = isOldRecord(order);
    const chat = isWhatsAppSale(order);
    const cod = order.paymentMethod === 'cod';
    const buyer = ownerOf(order);
    const name = nameOf(order);
    const first = firstName(name);
    const paid = ['pack', 'sent', 'done'].includes(stage);

    /** Move it to another place by hand, asking first where a slip would hurt */
    const moveTo = async (to: Stage) => {
        if (to === stage) return;
        if (to === 'cancelled' && (paid || paidOnline(order)) && !(await ask({
            title: `Cancel ${name}’s order?`,
            text: paidOnline(order) ? `${amountText(order) === inr(order.total) ? inr(moneyOf(order).received) : amountText(order)} was paid. Send it back from your Razorpay dashboard. The order no longer counts as a sale.` : 'It no longer counts as a sale. Give back any money they paid.',
            yes: 'Cancel the order', danger: true,
        }))) return;
        if (to === 'refused' && !(await ask({
            title: `Did ${first} refuse the parcel?`,
            text: 'The order leaves your sales, and shows as “Refused at the door”.',
            yes: 'Yes, refused', danger: true,
        }))) return;
        if (!paid && !paidOnline(order) && !chat && ['pack', 'sent', 'done'].includes(to) && !(await ask({
            title: 'This order isn’t paid',
            text: `${first} never finished paying${cod && order.bookingAmount ? ` the ${inr(order.bookingAmount)} booking` : ''}. Move it to “${STAGE_LABEL[to]}” anyway?`,
            yes: 'Move it anyway', danger: true,
        }))) return;
        changeOrder(order, { status: STATUS_OF[to], paymentStatus: to === 'refused' ? 'failed' : paymentOf(order) }, to === 'cancelled' ? 'Order cancelled' : `Moved to “${STAGE_LABEL[to]}”`);
    };

    const sendEmails = async (action: 'confirm' | 'resend') => {
        if (action === 'confirm' && !(await ask({
            title: 'Did Razorpay get the money?',
            text: 'Only do this if your Razorpay dashboard shows this order as PAID. It is then confirmed, and the order emails go out.',
            yes: 'Yes, mark as paid',
        }))) return;
        setMail({ busy: true });
        const res = await adminOrderEmails(action, order.id).catch(() => ({ error: 'That didn’t work. Check your connection and try again.' }));
        setMail(res);
    };

    const emails: EmailStatus = mail.emails || order.emailStatus || {};
    const places = (['unpaid', 'pack', 'sent', 'done', 'refused', 'cancelled'] as Stage[]).filter(s =>
        s === stage || (s === 'unpaid' ? !paidOnline(order) && !chat : s === 'refused' ? cod && (paidOnline(order) || chat) : true));

    return (
        <Sheet
            title={name}
            sub={`${channelText(order)} · ${dayAndTime(orderedAt(order), now)}`}
            onClose={closeSheet}
            menu={!old && <Menu label="More for this order" items={[
                cod && ['sent', 'done'].includes(stage) && { label: 'Refused at the door', icon: 'undo-alt', onPick: () => moveTo('refused') },
                (paid || stage === 'unpaid') && { label: paid || needsCheck(order) ? 'Cancel this order' : 'Take off the “Not paid” list', icon: 'times', danger: true, onPick: () => moveTo('cancelled') },
            ]} />}
        >
            {old && <Notice>From your old WhatsApp customer list. The list had only the name and number: the date, bat and amount here were filled in by the import, so this isn’t counted as a sale.</Notice>}
            {order.needsReview && stage === 'unpaid' && (
                <Notice tone="red">
                    <p><strong>Check this payment before you pack.</strong></p>
                    <p>Razorpay took a payment, but it doesn’t match the order: {order.needsReview}. Look at it in your Razorpay dashboard.</p>
                    <div className="ws-acts"><button type="button" className="ws-btn" disabled={mail.busy} onClick={() => sendEmails('confirm')}>{mail.busy ? 'Working…' : 'It’s fine, mark as paid'}</button></div>
                    {mail.error && <p role="alert">{mail.error}</p>}
                </Notice>
            )}
            {stage === 'unpaid' && !order.needsReview && paidOnline(order) && (
                <Notice tone="amber">
                    <p><strong>Razorpay took a payment, but this order still says “not paid”.</strong></p>
                    <p>The website saved paid orders like this in June and July 2026. To be sure, look for payment {order.razorpayPaymentId || order.paymentId} in your Razorpay dashboard. It counts as a sale once you say where the bat is.</p>
                    <div className="ws-acts">
                        <button type="button" className="ws-btn" onClick={() => moveTo('done')}>Delivered</button>
                        <button type="button" className="ws-btn" onClick={() => moveTo('pack')}>Still to pack</button>
                    </div>
                </Notice>
            )}
            {order.reopenedAfterPayment && stage === 'pack' && <Notice>This order had been cancelled, but then the payment came through, so it’s back in “To pack”.</Notice>}
            {stage === 'unpaid' && !needsCheck(order) && !chat && (
                <UnpaidOrder key={order.id} order={order}>
                    {buyer && (buyer.phone
                        ? <button type="button" className="ws-btn ws-btn--wa" onClick={() => contact(buyer, 'checkout_recovery')}><I name="whatsapp" />Message {first}</button>
                        : <a className="ws-btn" href={finishByEmail(buyer)} onClick={() => logContact(buyer, 'checkout_email')}><I name="envelope" />Email {first}</a>)}
                </UnpaidOrder>
            )}
            {stage !== 'unpaid' && !old && (
                <div className="ws-now">
                    <p><StageChip order={order} /><WarnChip order={order} now={now} /><span>{stage === 'pack' ? `ordered ${ago(orderedAt(order), now)}` : whenText(order, now)}</span></p>
                    <NextStepButton order={order} big />
                    {['refused', 'cancelled'].includes(stage) && <p className="ws-help">Not counted as a sale.{stage === 'cancelled' && paidOnline(order) ? ' If you haven’t sent the money back yet, do it from your Razorpay dashboard.' : ''}</p>}
                </div>
            )}

            <Card title={stage === 'pack' ? 'What to pack' : 'Bats'}>
                <ul className="ws-items">
                    {(order.items || []).map((i: any, n: number) => (
                        <li key={n}>
                            <BatPhoto productId={i.productId} size={56} />
                            <span><strong>{shortBat(i.productName || i.name) || 'Bat'}</strong>{i.size && <small>{i.size}</small>}</span>
                            <span className="ws-items__qty">{i.quantity > 1 && <b>× {i.quantity}</b>}{inr((i.price || 0) * (i.quantity || 1))}</span>
                        </li>
                    ))}
                </ul>
                {order.notes && <p className="ws-note"><strong>Note:</strong> {order.notes}</p>}
            </Card>

            <SendTo order={order} />
            <Payment order={order} />

            {!old && (
                <Fold className="ws-card" title="More details">
                    <OrderSource key={order.id} order={order} />
                    <div className="ws-two">
                        <Field label="Where it stands">
                            <select value={stage} onChange={e => moveTo(e.target.value as Stage)}>
                                {places.map(s => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                            </select>
                        </Field>
                        {paid && (cod || !paidOnline(order)) && (
                            <Field label="Money">
                                <select value={order.paymentStatus === 'completed' ? 'completed' : 'pending'} onChange={e => changeOrder(order, { paymentStatus: e.target.value as 'pending' | 'completed' }, 'Saved')}>
                                    <option value="pending">Not all received yet</option>
                                    <option value="completed">All received</option>
                                </select>
                            </Field>
                        )}
                    </div>
                    {!chat && (
                        <div className="ws-emails">
                            <p><strong>Order emails.</strong> To you: {describeEmail(emails.admin)}. To the buyer: {order.customerEmail ? describeEmail(emails.customer) : 'no email address given'}.</p>
                            {mail.error && <p className="ws-bad" role="alert">{mail.error}</p>}
                            {stage === 'unpaid' && !paidOnline(order)
                                ? <button type="button" className="ws-btn ws-btn--small" disabled={mail.busy} onClick={() => sendEmails('confirm')}>{mail.busy ? 'Working…' : 'Payment received: mark as paid and send emails'}</button>
                                : paid && <button type="button" className="ws-btn ws-btn--small" disabled={mail.busy} onClick={() => sendEmails('resend')}><I name="envelope" />{mail.busy ? 'Sending…' : 'Send the emails again'}</button>}
                        </div>
                    )}
                    <dl className="ws-facts">
                        <div><dt>Order number</dt><dd>{order.orderNumber || order.id}</dd></div>
                        {order.razorpayOrderId && <div><dt>Razorpay order</dt><dd>{order.razorpayOrderId}</dd></div>}
                        {paidOnline(order) && <div><dt>Razorpay payment</dt><dd>{order.razorpayPaymentId || order.paymentId}</dd></div>}
                        {order.client?.userAgent && <div><dt>Ordered with</dt><dd>{browserAndDevice(order.client.userAgent)}</dd></div>}
                        {order.metaPurchase && <div><dt>Reported to Meta</dt><dd>{order.metaPurchase.status === 'sent' ? 'yes' : `no: ${order.metaPurchase.reason || order.metaPurchase.status}`}</dd></div>}
                    </dl>
                </Fold>
            )}
        </Sheet>
    );
};
