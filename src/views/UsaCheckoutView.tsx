import { ChangeEvent, FC, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';
import { UsaWhatsApp } from '../components/usa/UsaBat';
import { useCatalog } from '../context/CatalogContext';
import { PAYMENT_LOGO } from '../data/constants';
import { clearSavedForm, useSavedForm } from '../hooks/useSavedForm';
import { usaBag, useUsaBag } from '../hooks/useUsaBag';
import { readBagLink } from '../lib/bagLink';
import { productSizes } from '../lib/catalog';
import { shortName } from '../lib/seoContent';
import { getAttribution } from '../utils/attributionCapture';
import { validateFormData } from '../utils/inputValidation';
import { oaiCheckoutStarted, oaiOrderCreated } from '../services/openaiPixel';
import {
    PendingPayment, clearPending, fetchOrderStatus, loadPending, loadRazorpayScript, orderToken, savePending, verifyPayment,
} from '../services/payment';
import { useShop } from '../context/ShopContext';
import { coinsIn } from '../lib/money';
import {
    MAX_PER_BAT, batPhotos, customerOf, customerSchema, fieldFor, formKey, money, pendingKey, priceIn, priceOrder, teamMessage, type AbroadOrder,
} from '../lib/abroad';

/** Google Ads conversion action "Purchase" (same one as the Indian checkout) */
const GOOGLE_ADS_PURCHASE = 'AW-18597608223/oZd5CKnq38AdEJ_2g6RF';

type Form = Record<string, string>;

/** The checkout of a shop abroad: prices, delivery, address form and payment, all the way that country has them */
export const UsaCheckoutView: FC = () => {
    const router = useRouter();
    const shop = useShop();
    const EMPTY_FORM = useMemo<Form>(() => Object.fromEntries(shop.fields.map(f => [f.name, ''])), [shop]);
    const FORM_KEY = formKey(shop), PENDING_KEY = pendingKey(shop);
    const lines = useUsaBag();
    const { products, loaded, refresh } = useCatalog();
    useEffect(() => { refresh(); }, [refresh]);

    const [form, setForm] = useState<Form>(EMPTY_FORM);
    // Someone who went back to look at the bat, or reloaded, finds their details still here
    const saved = useSavedForm(FORM_KEY, EMPTY_FORM, form, setForm);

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
        if (linkUsed && router.isReady) router.replace(`${shop.path}/checkout`, undefined, { shallow: true });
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
    const priced = priceOrder(shop, bag, products);
    const order: AbroadOrder | null = 'error' in priced ? null : priced;

    const adItems = (o: AbroadOrder) => o.items.map(i => ({ id: i.productId, name: i.productName, price: i.price, quantity: i.quantity }));
    const tagItems = (o: AbroadOrder) => o.items.map(i => ({ item_id: i.productId, item_name: i.productName, price: i.price, quantity: i.quantity, item_variant: i.size }));

    // Back here with a payment that wasn't finished: if it went through, show the
    // order instead of asking for the money again
    useEffect(() => {
        const pending = loadPending(PENDING_KEY);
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
        const { firstName, lastName, email, phone } = customerOf(shop, form);
        if (busy || !order || !(phone.length >= 8 || /@.+\./.test(email))) return;
        const timer = setTimeout(() => {
            const a = shop.address(form);
            import('../services/leads').then(({ saveCheckoutLead }) => saveCheckoutLead(
                { firstName, lastName, email, phone, address: a.street, city: a.city, state: a.state, zip: a.pincode, countryCode: shop.dial, country: shop.country },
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

    const finish = async (orderId: string, paidOrder?: AbroadOrder) => {
        if (finished.current) return;
        finished.current = true;
        clearPending(PENDING_KEY);
        clearSavedForm(FORM_KEY);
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
        await router.replace(`${shop.path}/thank-you?id=${orderId}`);
        usaBag.clear();
    };

    const openCardWindow = (pending: PendingPayment, buyer: Record<string, string>, current: AbroadOrder) => {
        paid.current = false;
        const rzp = new (window as any).Razorpay({
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            order_id: pending.razorpayOrderId,
            amount: Math.round(pending.chargeAmount * coinsIn(shop.currency)),
            currency: shop.currency,
            name: 'Wular Sports',
            image: PAYMENT_LOGO,
            description: pending.description,
            prefill: { name: `${buyer.firstName} ${buyer.lastName}`, contact: `${shop.dial}${buyer.phone}`, email: buyer.email },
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
        const checked = validateFormData(customerOf(shop, form), customerSchema(shop));
        if (!checked.valid) {
            const wrong = shop.fields.filter(f => Object.keys(checked.errors).some(e => fieldFor(shop, e) === f));
            setErrors(Object.fromEntries(wrong.map(f => [f.name, f.help])));
            setMessage('');
            document.getElementById(`usa-${wrong[0]?.name}`)?.focus();
            return;
        }
        if (lock.current) return; // two taps must never open two payments
        lock.current = true;
        const stop = (text: string) => { setMessage(text); setBusy(false); lock.current = false; };
        setMessage('');
        setBusy(true);

        try {
            const buyer: Record<string, string> = { ...customerOf(shop, EMPTY_FORM), ...checked.sanitized };
            const items = order.items.map(i => ({ id: i.productId, size: i.size, quantity: i.quantity }));
            if (!(await loadRazorpayScript())) { stop('The payment window did not load. Check your connection and try again.'); return; }

            // Same bag and address as a payment that wasn't finished: reuse it, so it can't be paid twice
            const key = JSON.stringify({ items, buyer, total: order.localTotal });
            const pending = loadPending(PENDING_KEY);
            if (pending?.key === key) {
                const status = await fetchOrderStatus(pending.firestoreOrderId);
                if (status?.paid) { await finish(pending.firestoreOrderId, order); return; }
                if (status) { openCardWindow(pending, buyer, order); return; }
            }

            const res = await fetch('/api/create-abroad-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await orderToken()}` },
                body: JSON.stringify({ shop: shop.id, items, customer: buyer, attribution: getAttribution() }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (data.useWhatsApp) setCardsOff(true);
                stop(res.status === 401 ? 'Your session expired. Tap Pay again.' : data.error || 'Something went wrong. Try again, or order on WhatsApp.');
                return;
            }
            if (Number(data.localTotal) !== order.localTotal) {
                refresh();
                stop(`A price was just updated. Your total is now ${money(shop, Number(data.localTotal))}. Check it and tap Pay again.`);
                return;
            }
            const next: PendingPayment = {
                firestoreOrderId: data.firestoreOrderId, razorpayOrderId: data.orderId, chargeAmount: order.localTotal, isCOD: false,
                description: `${order.bats} cricket bat${order.bats === 1 ? '' : 's'}, delivered to ${shop.place}`, key, createdAt: Date.now(),
            };
            savePending(next, PENDING_KEY);
            openCardWindow(next, buyer, order);
        } catch (err) {
            console.error('Checkout failed:', err);
            stop('Something went wrong. Check your connection and try again, or order on WhatsApp.');
        }
    };

    const seo = <SEOHead title={`Checkout | Wular Sports ${shop.name}`} robots="noindex, nofollow" canonicalUrl={`https://wularsports.com${shop.path}/checkout`} locale={`en_${shop.iso}`} />;

    if (unconfirmed) {
        return (
            <div className="view usa-page usa-message">
                {seo}
                <h1>We need to check your payment</h1>
                <p>Please don&rsquo;t pay again. Send us your payment ID and we will confirm your order: <strong>{unconfirmed}</strong></p>
                <UsaWhatsApp message={`Hi Wular Sports, I paid for my ${shop.short} order but the website couldn't confirm it. Payment ID: ${unconfirmed}`} source="checkout_payment" className="btn usa-btn">Send it on WhatsApp</UsaWhatsApp>
            </div>
        );
    }
    if (!ready || !bag.length) {
        return (
            <div className="view usa-page usa-message">
                {seo}
                <h1>{ready ? 'Your bag is empty' : 'Checkout'}</h1>
                {ready && <Link href={shop.path} className="btn usa-btn">See bats for {shop.place}</Link>}
            </div>
        );
    }

    // The whole order for WhatsApp, with whatever has been typed so far
    const typed = shop.address(form);
    const sendTo = [
        form.name, typed.street,
        [typed.city, `${typed.state} ${typed.pincode}`.trim()].filter(Boolean).join(', '), form.email, form.phone,
    ].map(l => l.trim()).filter(Boolean);
    const orderMessage = order ? [
        `Hi Wular Sports, I'm in ${shop.place} and I'd like to order:`, '',
        ...order.items.map(i => `${i.quantity} x ${i.productName} (${i.size}): ${money(shop, i.priceLocal * i.quantity)}`),
        `Delivery: ${money(shop, order.localDelivery)}`, `Total: ${money(shop, order.localTotal)}`, '',
        ...(sendTo.length ? ['Send it to:', ...sendTo] : [`My ${shop.whereabouts}: `]),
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
                                        <Image src={batPhotos(p)[0]} alt="" width={128} height={160} sizes="84px" />
                                        <div>
                                            <Link href={`${shop.path}/${p.id}`}>{name}</Link>
                                            {sizes.length > 1 ? (
                                                <select value={size} onChange={e => usaBag.update(index, { size: e.target.value })} aria-label={`Size of ${name}`} disabled={busy}>
                                                    {sizes.map(s => <option key={s}>{s}</option>)}
                                                </select>
                                            ) : <span>{sizes[0]}</span>}
                                            <div className="usa-qty">
                                                <button type="button" onClick={() => usaBag.update(index, { quantity: quantity - 1 })} disabled={busy || quantity <= 1} aria-label={`One less ${name}`}>−</button>
                                                <span aria-live="polite">{quantity}</span>
                                                <button type="button" onClick={() => usaBag.update(index, { quantity: quantity + 1 })} disabled={busy || quantity >= MAX_PER_BAT} aria-label={`One more ${name}`}>+</button>
                                                <button type="button" className="usa-remove" onClick={() => usaBag.remove(index)} disabled={busy}>Remove</button>
                                            </div>
                                        </div>
                                        <strong>{money(shop, priceIn(shop, p) * quantity)}</strong>
                                    </li>
                                );
                            })}
                        </ul>
                        <Link href={shop.path} className="usa-more">Add another bat</Link>
                    </section>

                    <section className="usa-section" aria-label="Delivery address">
                        <h2>Where should we send it?</h2>
                        <p className="usa-note">
                            {saved.restored && hasStarted
                                ? <>Welcome back. We kept what you typed on this device. <button type="button" onClick={saved.clear} disabled={busy}>Clear</button></>
                                : 'We save these details as you type, so we can help if something goes wrong with your order. Ordering on WhatsApp? You can skip this and tell us in the chat.'}
                        </p>
                        <div className="usa-fields">
                            {shop.fields.map(f => {
                                const notes = [f.hint && `usa-${f.name}-hint`, errors[f.name] && `usa-${f.name}-error`].filter(Boolean).join(' ');
                                const common = {
                                    id: `usa-${f.name}`, name: f.name, value: form[f.name], onChange: change, disabled: busy, autoComplete: f.autoComplete,
                                    required: f.rule.required, 'aria-invalid': !!errors[f.name], 'aria-describedby': notes || undefined,
                                };
                                return (
                                    <div key={f.name} className={f.half ? 'usa-half' : undefined}>
                                        <label htmlFor={common.id}>{f.label}</label>
                                        {f.options ? (
                                            <select {...common}>
                                                <option value="">Choose</option>
                                                {f.options.map(s => <option key={s}>{s}</option>)}
                                            </select>
                                        ) : <input {...common} type={f.type || 'text'} inputMode={f.inputMode} maxLength={250} />}
                                        {f.hint && <p className="usa-hint" id={`usa-${f.name}-hint`}>{f.hint}</p>}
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
                            <div><dt>{order.bats === 1 ? '1 bat' : `${order.bats} bats`}</dt><dd>{money(shop, order.localBats)}</dd></div>
                            <div><dt>Delivery ({order.bats} x {money(shop, shop.delivery)})</dt><dd>{money(shop, order.localDelivery)}</dd></div>
                            <div><dt>You pay now</dt><dd>{money(shop, order.localTotal)}</dd></div>
                        </dl>
                    )}
                    {order && order.bats >= 3 && (
                        <p>Ordering for a team? <UsaWhatsApp message={teamMessage(shop)} source="checkout_team" className="">Ask for one delivery price</UsaWhatsApp> for the whole box.</p>
                    )}
                    {(message || !order) && <p className="usa-error" role="alert">{message || ('error' in priced && priced.error)}</p>}
                    {!cardsOff && <button type="submit" className="btn usa-btn" disabled={busy || !order}>{busy ? 'Please wait…' : `Pay ${order ? money(shop, order.localTotal) : ''} by card`}</button>}
                    {order && !busy && <UsaWhatsApp message={orderMessage} source="checkout_order" className={cardsOff ? 'btn usa-btn' : 'usa-btn usa-btn-wa'}>Order on WhatsApp</UsaWhatsApp>}
                    {!cardsOff && <p className="usa-secure"><Icon name="fa-lock" /> Card payment {shop.inMoney} through Razorpay. We never see your card number.</p>}
                    <p>On WhatsApp, we confirm your order and help you pay in the chat.</p>
                    <p>By paying, you agree to our <Link href="/shipping-policy">shipping policy</Link>, <Link href="/return-policy">return policy</Link> and <Link href="/terms-conditions">terms</Link>.</p>
                </aside>
            </form>
        </div>
    );
};
