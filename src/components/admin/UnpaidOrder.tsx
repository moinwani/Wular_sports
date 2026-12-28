import { FC, ReactNode, useCallback, useEffect, useState } from 'react';
import { checkOrderPayment, PaymentCheck } from '../../services/admin';
import { firstName } from '../../services/customers';
import { I } from './AdminIcon';
import { dayAndTime, inr } from './format';
import { nameOf } from './orderText';
import { Notice } from './ui';

const METHODS: Record<string, string> = { card: 'card', netbanking: 'net banking', upi: 'UPI', wallet: 'wallet' };

/** Razorpay's answer in plain words */
const inWords = (a: PaymentCheck): string => {
    if (a.problem) return `there is a payment, but it doesn’t match this order (${a.problem}). Look at it in your Razorpay dashboard before you pack anything.`;
    if (a.processing) return 'the bank said yes and the money is on its way. Check again in a few minutes.';
    const last = a.tries?.[0];
    if (!last) return 'no payment was tried. They left at the payment step.';
    const how = `${METHODS[last.method] ? `by ${METHODS[last.method]} ` : ''}on ${dayAndTime(last.at)}`;
    if (last.status === 'refunded') return `they paid ${how} and the money was sent back.`;
    if (last.status !== 'failed') return `they started to pay ${how} but didn’t finish.`;
    const times = a.tries!.length > 1 ? `they tried ${a.tries!.length} times. The last try, ${how},` : `they tried to pay ${how}, but it`;
    return `${times} failed.${last.reason ? ` Reason: “${last.reason}”` : ''}`;
};

/**
 * Top of a website order that isn't paid: what happened, asked from Razorpay each
 * time the order is opened. If the money did arrive, the server confirms the order.
 */
export const UnpaidOrder: FC<{ order: any; children: ReactNode }> = ({ order, children }) => {
    const [answer, setAnswer] = useState<PaymentCheck | null>(null);
    const canAsk = !!order.razorpayOrderId;
    const ask = useCallback(() => {
        setAnswer(null);
        checkOrderPayment(order.id)
            .catch(() => ({ error: 'Couldn’t ask Razorpay. Check your connection and try again.' }))
            .then(setAnswer);
    }, [order.id]);
    useEffect(() => { if (canAsk) ask(); }, [ask, canAsk]);

    if (answer?.paid && !answer.problem) {
        return <Notice tone="green">Razorpay has the money after all. The order is confirmed now, so you can pack it.</Notice>;
    }
    const due = order.currency === 'USD' ? `$${order.usdTotal}`
        : order.paymentMethod === 'cod' && order.bookingAmount ? `the ${inr(order.bookingAmount)} booking` : inr(order.total);
    return (
        <Notice tone="red">
            <p><strong>Not paid. Don’t pack this one yet.</strong></p>
            <p>{firstName(nameOf(order))} filled in the checkout{canAsk && ' and tapped Pay'}, but {due} hasn’t been paid.</p>
            {canAsk && <p aria-live="polite">{answer?.error || <><strong>Razorpay:</strong> {answer ? inWords(answer) : 'checking…'}</>}</p>}
            <div className="ws-acts">
                {children}
                {canAsk && <button type="button" className="ws-btn" onClick={ask} disabled={!answer}><I name="redo-alt" />Check again</button>}
            </div>
        </Notice>
    );
};
