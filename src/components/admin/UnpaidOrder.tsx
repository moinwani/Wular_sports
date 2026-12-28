import { FC, useCallback, useEffect, useState } from 'react';
import { checkOrderPayment, PaymentCheck } from '../../services/admin';
import { Icon } from '../common/Icon';
import { inr } from './format';

const METHODS: Record<string, string> = { card: 'card', netbanking: 'net banking', upi: 'UPI', wallet: 'wallet' };

/** Razorpay's answer in plain words */
const inWords = (a: PaymentCheck): string => {
    if (a.problem) return `there is a payment, but it doesn’t match this order (${a.problem}). Look at it in your Razorpay dashboard before you pack anything.`;
    if (a.processing) return 'the bank said yes and the money is on its way. Check again in a few minutes.';
    const last = a.tries?.[0];
    if (!last) return 'no payment was tried. They left at the payment step.';
    const time = new Date(last.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const how = `${METHODS[last.method] ? `by ${METHODS[last.method]} ` : ''}on ${time}`;
    if (last.status === 'refunded') return `they paid ${how} and the money was sent back.`;
    if (last.status !== 'failed') return `they started to pay ${how} but didn’t finish.`;
    const times = a.tries!.length > 1 ? `they tried ${a.tries!.length} times. The last try, ${how},` : `they tried to pay ${how}, but it`;
    return `${times} failed.${last.reason ? ` Reason: “${last.reason}”` : ''}`;
};

/**
 * Top of a website order that isn't paid: what happened, asked from Razorpay each
 * time the order is opened. If the money did arrive, the server confirms the order.
 */
export const UnpaidOrder: FC<{ order: any; onMessage: () => void }> = ({ order, onMessage }) => {
    const [answer, setAnswer] = useState<PaymentCheck | null>(null);
    const ask = useCallback(() => {
        setAnswer(null);
        checkOrderPayment(order.id)
            .catch(() => ({ error: 'Couldn’t ask Razorpay. Check your connection and try again.' }))
            .then(setAnswer);
    }, [order.id]);
    useEffect(() => { ask(); }, [ask]);

    if (answer?.paid && !answer.problem) {
        return <p className="order-flag order-flag--info">Razorpay has the money after all. The order is confirmed now, so you can pack it.</p>;
    }
    const name = String(order.customerName || '').split(' ')[0] || 'This customer';
    const due = order.currency === 'USD' ? `$${order.usdTotal}`
        : order.paymentMethod === 'cod' ? `the ${inr(order.bookingAmount)} booking` : inr(order.total);
    return (
        <div className="order-flag">
            <p><strong>Not paid. Don’t pack this one yet.</strong></p>
            <p>{name} filled in the checkout and tapped Pay, but {due} hasn’t been paid.</p>
            <p aria-live="polite">{answer?.error || <><strong>Razorpay:</strong> {answer ? inWords(answer) : 'checking…'}</>}</p>
            <div className="order-flag__actions">
                <button className="btn crm-btn-wa" onClick={onMessage}><Icon name="fa-whatsapp" /> Message {name}</button>
                <button className="btn" onClick={ask} disabled={!answer}><Icon name="fa-redo-alt" /> Check again</button>
            </div>
        </div>
    );
};
