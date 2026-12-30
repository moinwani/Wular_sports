import { ChangeEvent, FC, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';
import { UsaWhatsApp } from '../components/usa/UsaBat';
import { useCatalog } from '../context/CatalogContext';
import { PAYMENT_LOGO } from '../data/constants';
import { USA_CHECKOUT_FORM_KEY, clearSavedForm, useSavedForm } from '../hooks/useSavedForm';
import { usaBag, useUsaBag } from '../hooks/useUsaBag';
import { readBagLink } from '../lib/bagLink';
import { productSizes } from '../lib/catalog';
import { shortName } from '../lib/seoContent';
import { getAttribution } from '../utils/attributionCapture';
import { splitFullName, validateFormData } from '../utils/inputValidation';
import { oaiCheckoutStarted, oaiOrderCreated } from '../services/openaiPixel';
import {
    PendingPayment, USA_PENDING_KEY, clearPending, fetchOrderStatus, loadPending, loadRazorpayScript, orderToken, savePending, verifyPayment,
} from '../services/payment';
import {
    USA_ADDRESS_SCHEMA, USA_COUNTRY, USA_DELIVERY_USD, USA_FIELD_HELP, USA_MAX_PER_BAT, USA_PATH, USA_TEAM_MESSAGE, US_STATES,
    priceUsaOrder, toUsd, usPhone, usaPhotos, type UsaOrder,
} from '../lib/usa';

/** Google Ads conversion action "Purchase" (same one as the Indian checkout) */
const GOOGLE_ADS_PURCHASE = 'AW-18597608223/oZd5CKnq38AdEJ_2g6RF';

const EMPTY_FORM = { name: '', email: '', phone: '', address: '', apartment: '', city: '', state: '', zip: '' };
type Form = typeof EMPTY_FORM;

const FIELDS: { name: keyof Form; label: string; autoComplete: string; type?: string; inputMode?: 'numeric' | 'email' | 'tel'; half?: boolean; optional?: boolean }[] = [
    { name: 'name', label: 'Full name', autoComplete: 'name' },
    { name: 'email', label: 'Email', autoComplete: 'email', type: 'email', inputMode: 'email' },
    { name: 'phone', label: 'US phone number', autoComplete: 'tel', type: 'tel', inputMode: 'tel' },
    { name: 'address', label: 'Street address', autoComplete: 'address-line1' },
    { name: 'apartment', label: 'Apartment or unit (optional)', autoComplete: 'address-line2', optional: true },
    { name: 'city', label: 'City', autoComplete: 'address-level2' },
    { name: 'state', label: 'State', autoComplete: 'address-level1', half: true },
    { name: 'zip', label: 'ZIP code', autoComplete: 'postal-code', inputMode: 'numeric', half: true },
];

/** The form the way the order API and our lead list want it: first and last name apart */
const toCustomer = ({ name, phone, ...rest }: Form) => ({ ...splitFullName(name), ...rest, phone: usPhone(phone) });
type Customer = ReturnType<typeof toCustomer>;

/** The US checkout: prices, delivery and payment all in dollars */
export const UsaCheckoutView: FC = () => {
    const router = useRouter();
    const lines = useUsaBag();
    const { products, loaded, refresh } = useCatalog();
    useEffect(() => { refresh(); }, [refresh]);

    const [form, setForm] = useState<Form>(EMPTY_FORM);
    // Someone who went back to look at the bat, or reloaded, finds their details still here
    const saved = useSavedForm(USA_CHECKOUT_FORM_KEY, EMPTY_FORM, form, setForm);

    // A "finish your order" link from us (see lib/bagLink) fills an empty bag
    const [bagFromLink, setBagFromLink] = useState('');
    useEffect(() => {
        const bag = new URLSearchParams(window.location.search).get('bag');
        if (!bag) return;
        setBagFromLink(bag);
        // The bat list didn't arrive (weak signal): don't keep the buyer waiting on it
        const timer = setTimeout(() => setBagFromLink(''), 12000);
        return () => clearTimeout(timer);
    }, []);
    useEffect(() => {
        if (!bagFromLink || !(lines.length || loaded)) return;
        usaBag.fill(readBagLink(bagFromLink, products));
        setBagFromLink('');
        setLinkUsed(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bagFromLink, loaded]);
    // The link's bag then leaves the address, so going back after paying doesn't fill the bag
    // again. Not before the router is ready: on a slow connection it would put it back.
    const [linkUsed, setLinkUsed] = useState(false);
    useEffect(() => {
        if (linkUsed && router.isReady) router.replace('/usa/checkout', undefined, { shallow: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [linkUsed, router.isReady]);

    // The bag lives in the browser, so the first (server) render can't know it
    const ready = !saved.loading && !(bagFromLink && !lines.length);

    // Get the card window ready while the buyer is still typing, so it opens at once on Pay
    const hasStarted = !!(form.name || form.email || form.phone);
    useEffect(() => { if (hasStarted) loadRazorpayScript(); }, [hasStarted]);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [cardsOff, setCardsOff] = useState(false);
    const [unconfirmed, setUnconfirmed] = useState('');
    const lock = useRef(false);
    const paid = useRef(false);
    const finished = useRef(false);

    // Bats no longer sold leave the bag, once the live product list has arrived
    const known = useMemo(() => lines.map((l, index) => ({ ...l, index, product: products.find(p => p.id === l.id) })), [lines, products]);
    useEffect(() => {
        const gone = known.find(l => !l.product);
        if (loaded && gone) usaBag.remove(gone.index);
    }, [known, loaded]);
    const bag = known.filter(l => l.product);
    const priced = priceUsaOrder(bag, products);
    const order: UsaOrder | null = 'error' in priced ? null : priced;

    const adItems = (o: UsaOrder) => o.items.map(i => ({ id: i.productId, name: i.productName, price: i.price, quantity: i.quantity }));
    const tagItems = (o: UsaOrder) => o.items.map(i => ({ item_id: i.productId, item_name: i.productName, price: i.price, quantity: i.quantity, item_variant: i.size }));

    // Back here with a payment that wasn't finished: if it went through, show the
    // order instead of asking for the money again
    useEffect(() => {
        const pending = loadPending(USA_PENDING_KEY);
        if (!pending) return;
        let left = false;
        fetchOrderStatus(pending.firestoreOrderId).then(s => { if (!left && s?.paid) finish(pending.firestoreOrderId); });
        return () => { left = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const reported = useRef(false);
    useEffect(() => {
        if (!ready || !order || reported.current) return;
        reported.current = true;
        // Ad and analytics reports are in rupees, like every other order
        window.dataLayer?.push({ event: 'begin_checkout', ecommerce: { currency: 'INR', value: order.total, items: tagItems(order) } });
        oaiCheckoutStarted(adItems(order), order.total);
    }, [ready, order]);

    // Someone who leaves a phone number or email but doesn't finish shows up in Admin → Orders → Not paid
    useEffect(() => {
        if (busy || !order || !(usPhone(form.phone).length >= 10 || /@.+\./.test(form.email))) return;
        const timer = setTimeout(() => {
            const { apartment, ...rest } = toCustomer(form);
            import('../services/leads').then(({ saveCheckoutLead }) => saveCheckoutLead(
                { ...rest, address: [form.address, apartment].filter(Boolean).join(', '), countryCode: '+1', country: USA_COUNTRY },
                bag.map(l => ({ ...l.product!, size: l.size, quantity: l.quantity })),
                order.total,
            )).catch(() => { /* best-effort */ });
        }, 2500);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form, busy]);

    const change = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
        setErrors(({ [name]: _fixed, ...rest }) => rest);
    };

    const finish = async (orderId: string, paidOrder?: UsaOrder) => {
        if (finished.current) return;
        finished.current = true;
        clearPending(USA_PENDING_KEY);
        clearSavedForm(USA_CHECKOUT_FORM_KEY);
        import('../services/leads').then(({ markLeadConverted }) => markLeadConverted()).catch(() => { /* best-effort */ });
        if (paidOrder) {
            window.dataLayer?.push({
                event: 'purchase',
                event_id: `purchase_${orderId}`,
                ecommerce: { transaction_id: orderId, value: paidOrder.total, currency: 'INR', payment_type: 'full', items: tagItems(paidOrder) },
            });
            (window as any).gtag?.('event', 'conversion', { send_to: GOOGLE_ADS_PURCHASE, value: paidOrder.total, currency: 'INR', transaction_id: orderId });
            oaiOrderCreated(orderId, adItems(paidOrder), paidOrder.total);
        }
        usaBag.clearSaved();
        await router.replace(`/usa/thank-you?id=${orderId}`);
        usaBag.clear();
    };

    const openCardWindow = (pending: PendingPayment, buyer: Customer, current: UsaOrder) => {
        paid.current = false;
        const rzp = new (window as any).Razorpay({
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            order_id: pending.razorpayOrderId,
            amount: pending.chargeAmount * 100, // cents
            currency: 'USD',
            name: 'Wular Sports',
            image: PAYMENT_LOGO,
            description: pending.description,
            prefill: { name: `${buyer.firstName} ${buyer.lastName}`, contact: `+1${buyer.phone}`, email: buyer.email },
            // Ways to pay that only work with an Indian bank account
            config: { display: { hide: [{ method: 'upi' }, { method: 'netbanking' }, { method: 'emi' }, { method: 'cardless_emi' }, { method: 'paylater' }], preferences: { show_default_blocks: true } } },
            theme: { color: '#C9A84C' },
            handler: async (r: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
                paid.current = true;
                setBusy(true);
                const result = await verifyPayment({ ...r, firestoreOrderId: pending.firestoreOrderId });
                if (result === 'invalid') {
                    setUnconfirmed(r.razorpay_payment_id);
                    return;
                }
                // Verified, or a weak signal: the money is taken and the server confirms
                // the order by itself, so never ask for it twice
                await finish(pending.firestoreOrderId, current);
            },
            modal: {
                ondismiss: async () => {
                    if (paid.current) return;
                    const status = await fetchOrderStatus(pending.firestoreOrderId);
                    if (status?.paid) { await finish(pending.firestoreOrderId, current); return; }
                    lock.current = false;
                    setBusy(false);
                    setMessage(status?.processing
                        ? 'Your bank is still confirming the payment. Wait a minute, then tap Pay again. You won’t be charged twice.'
                        : 'The payment was not completed. Tap Pay to try again. You won’t be charged twice.');
                },
            },
        });
        rzp.open();
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (!order) { setMessage('error' in priced ? priced.error : ''); return; }
        const checked = validateFormData(toCustomer(form), USA_ADDRESS_SCHEMA);
        if (!checked.valid) {
            // Both parts of the name are in one box
            const wrong: Record<string, string> = Object.fromEntries(Object.keys(checked.errors).map(f =>
                [/^(first|last)Name$/.test(f) ? 'name' : f, USA_FIELD_HELP[f] || 'Please check this']));
            setErrors(wrong);
            setMessage('');
            const first = FIELDS.find(f => wrong[f.name]);
            if (first) document.getElementById(`usa-${first.name}`)?.focus();
            return;
        }
        if (lock.current) return; // two taps must never open two payments
        lock.current = true;
        const stop = (text: string) => { setMessage(text); setBusy(false); lock.current = false; };
        setMessage('');
        setBusy(true);

        try {
            const buyer = { ...toCustomer(EMPTY_FORM), ...checked.sanitized } as Customer;
            const items = order.items.map(i => ({ id: i.productId, size: i.size, quantity: i.quantity }));
            if (!(await loadRazorpayScript())) { stop('The payment window did not load. Check your connection and try again.'); return; }

            // Same bag and address as a payment that wasn't finished: reuse it, so it can't be paid twice
            const key = JSON.stringify({ items, buyer, usd: order.usdTotal });
            const pending = loadPending(USA_PENDING_KEY);
            if (pending?.key === key) {
                const status = await fetchOrderStatus(pending.firestoreOrderId);
                if (status?.paid) { await finish(pending.firestoreOrderId, order); return; }
                if (status) { openCardWindow(pending, buyer, order); return; }
            }

            const res = await fetch('/api/create-usa-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await orderToken()}` },
                body: JSON.stringify({ items, customer: buyer, attribution: getAttribution() }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (data.useWhatsApp) setCardsOff(true);
                stop(res.status === 401 ? 'Your session expired. Tap Pay again.' : data.error || 'Something went wrong. Try again, or order on WhatsApp.');
                return;
            }
            if (Number(data.usdTotal) !== order.usdTotal) {
                refresh();
                stop(`A price was just updated. Your total is now $${data.usdTotal}. Check it and tap Pay again.`);
                return;
            }
            const next: PendingPayment = {
                firestoreOrderId: data.firestoreOrderId, razorpayOrderId: data.orderId, chargeAmount: order.usdTotal, isCOD: false,
                description: `${order.bats} cricket bat${order.bats === 1 ? '' : 's'}, delivered to the USA`, key, createdAt: Date.now(),
            };
            savePending(next, USA_PENDING_KEY);
            openCardWindow(next, buyer, order);
        } catch (err) {
            console.error('US checkout failed:', err);
            stop('Something went wrong. Check your connection and try again, or order on WhatsApp.');
        }
    };

    const seo = <SEOHead title="Checkout | Wular Sports USA" robots="noindex, nofollow" canonicalUrl="https://wularsports.com/usa/checkout" locale="en_US" />;

    if (unconfirmed) {
        return (
            <div className="view usa-page usa-message">
                {seo}
                <h1>We need to check your payment</h1>
                <p>Please don&rsquo;t pay again. Send us your payment ID and we will confirm your order: <strong>{unconfirmed}</strong></p>
                <UsaWhatsApp message={`Hi Wular Sports, I paid for my US order but the website couldn't confirm it. Payment ID: ${unconfirmed}`} source="usa_checkout_payment" className="btn usa-btn">Send it on WhatsApp</UsaWhatsApp>
            </div>
        );
    }
    if (!ready || !bag.length) {
        return (
            <div className="view usa-page usa-message">
                {seo}
                <h1>{ready ? 'Your bag is empty' : 'Checkout'}</h1>
                {ready && <Link href={USA_PATH} className="btn usa-btn">See bats for the USA</Link>}
            </div>
        );
    }

    // The whole order for WhatsApp, with whatever has been typed so far
    const sendTo = [
        form.name, [form.address, form.apartment].filter(Boolean).join(', '),
        [form.city, `${form.state} ${form.zip}`.trim()].filter(Boolean).join(', '), form.email, form.phone,
    ].map(l => l.trim()).filter(Boolean);
    const orderMessage = order ? [
        "Hi Wular Sports, I'm in the USA and I'd like to order:", '',
        ...order.items.map(i => `${i.quantity} x ${i.productName} (${i.size}): $${i.priceUsd * i.quantity}`),
        `Delivery: $${order.usdDelivery}`, `Total: $${order.usdTotal}`, '',
        ...(sendTo.length ? ['Send it to:', ...sendTo] : ['My ZIP code: ']),
        '', 'How can I pay?',
    ].join('\n') : '';

    return (
        <div className="view usa-page usa-checkout">
            {seo}
            <h1>Checkout</h1>
            <form onSubmit={submit} noValidate>
                <div className="usa-checkout-main">
                    <section className="usa-section" aria-label="Your bag">
                        <h2>Your bag</h2>
                        <ul className="usa-bag">
                            {bag.map(({ index, product, size, quantity }) => {
                                const p = product!;
                                const sizes = productSizes(p);
                                const name = shortName(p);
                                return (
                                    <li key={`${p.id}-${size}`}>
                                        <Image src={usaPhotos(p)[0]} alt="" width={128} height={160} sizes="84px" />
                                        <div>
                                            <Link href={`${USA_PATH}/${p.id}`}>{name}</Link>
                                            {sizes.length > 1 ? (
                                                <select value={size} onChange={e => usaBag.update(index, { size: e.target.value })} aria-label={`Size of ${name}`} disabled={busy}>
                                                    {sizes.map(s => <option key={s}>{s}</option>)}
                                                </select>
                                            ) : <span>{sizes[0]}</span>}
                                            <div className="usa-qty">
                                                <button type="button" onClick={() => usaBag.update(index, { quantity: quantity - 1 })} disabled={busy || quantity <= 1} aria-label={`One less ${name}`}>−</button>
                                                <span aria-live="polite">{quantity}</span>
                                                <button type="button" onClick={() => usaBag.update(index, { quantity: quantity + 1 })} disabled={busy || quantity >= USA_MAX_PER_BAT} aria-label={`One more ${name}`}>+</button>
                                                <button type="button" className="usa-remove" onClick={() => usaBag.remove(index)} disabled={busy}>Remove</button>
                                            </div>
                                        </div>
                                        <strong>${toUsd(p.price) * quantity}</strong>
                                    </li>
                                );
                            })}
                        </ul>
                        <Link href={USA_PATH} className="usa-more">Add another bat</Link>
                    </section>

                    <section className="usa-section" aria-label="Delivery address">
                        <h2>Where should we send it?</h2>
                        <p className="usa-note">
                            {saved.restored && hasStarted
                                ? <>Welcome back. We kept what you typed on this device. <button type="button" onClick={saved.clear} disabled={busy}>Clear</button></>
                                : 'We save these details as you type, so we can help if something goes wrong with your order. Ordering on WhatsApp? You can skip this and tell us in the chat.'}
                        </p>
                        <div className="usa-fields">
                            {FIELDS.map(f => {
                                const common = {
                                    id: `usa-${f.name}`, name: f.name, value: form[f.name], onChange: change, disabled: busy, autoComplete: f.autoComplete,
                                    required: !f.optional, 'aria-invalid': !!errors[f.name], 'aria-describedby': errors[f.name] ? `usa-${f.name}-error` : undefined,
                                };
                                return (
                                    <div key={f.name} className={f.half ? 'usa-half' : undefined}>
                                        <label htmlFor={common.id}>{f.label}</label>
                                        {f.name === 'state' ? (
                                            <select {...common}>
                                                <option value="">Choose</option>
                                                {US_STATES.map(s => <option key={s}>{s}</option>)}
                                            </select>
                                        ) : <input {...common} type={f.type || 'text'} inputMode={f.inputMode} maxLength={250} />}
                                        {errors[f.name] && <p className="usa-error" id={`usa-${f.name}-error`}>{errors[f.name]}</p>}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                <aside className="usa-total">
                    <h2>Total</h2>
                    {order && (
                        <dl>
                            <div><dt>{order.bats === 1 ? '1 bat' : `${order.bats} bats`}</dt><dd>${order.usdBats}</dd></div>
                            <div><dt>Delivery ({order.bats} x ${USA_DELIVERY_USD})</dt><dd>${order.usdDelivery}</dd></div>
                            <div><dt>You pay now</dt><dd>${order.usdTotal}</dd></div>
                        </dl>
                    )}
                    {order && order.bats >= 3 && (
                        <p>Ordering for a team? <UsaWhatsApp message={USA_TEAM_MESSAGE} source="usa_checkout_team" className="">Ask for one delivery price</UsaWhatsApp> for the whole box.</p>
                    )}
                    {(message || !order) && <p className="usa-error" role="alert">{message || ('error' in priced && priced.error)}</p>}
                    {!cardsOff && <button type="submit" className="btn usa-btn" disabled={busy || !order}>{busy ? 'Please wait…' : `Pay $${order?.usdTotal ?? ''} by card`}</button>}
                    {order && !busy && <UsaWhatsApp message={orderMessage} source="usa_checkout_order" className={cardsOff ? 'btn usa-btn' : 'usa-btn usa-btn-wa'}>Order on WhatsApp</UsaWhatsApp>}
                    {!cardsOff && <p className="usa-secure"><Icon name="fa-lock" /> Card payment in US dollars through Razorpay. We never see your card number.</p>}
                    <p>On WhatsApp, we confirm your order and help you pay in the chat.</p>
                    <p>By paying, you agree to our <Link href="/shipping-policy">shipping policy</Link>, <Link href="/return-policy">return policy</Link> and <Link href="/terms-conditions">terms</Link>.</p>
                </aside>
            </form>
        </div>
    );
};
