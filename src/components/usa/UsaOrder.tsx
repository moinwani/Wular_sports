import { FC, useState } from 'react';
import { useRouter } from 'next/router';
import { useCart } from '../../context/CartContext';
import { useCatalog } from '../../context/CatalogContext';
import { saveForm } from '../../hooks/useSavedForm';
import { usaBag } from '../../hooks/useUsaBag';
import { formKey, money, priceOrder, type AbroadShop } from '../../lib/abroad';
import type { CheckoutForm } from '../../lib/checkoutForm';
import { abroadShop } from '../../lib/gulf';
import { chooseShop, type AbroadId } from '../../lib/usaRegion';

interface UsaOrderProps {
    /** The country the order goes to, or may go to */
    to: AbroadId;
    form: CheckoutForm;
    disabled: boolean;
    /** Given: ask first where the bat goes, because people abroad also buy for family in India. The total is e.g. "₹2,999" */
    india?: { total: string; choose: () => void };
}

/** What was typed here, in the boxes that country's form has. An address only if it is there */
const carryOver = (shop: AbroadShop, form: CheckoutForm) => {
    const there = form.country === shop.country;
    // "Street address" in the USA, "Street and area" in most of the Gulf, "Building number and street" in Saudi Arabia
    const streetBox = ['address', 'street', 'building'].find(name => shop.fields.some(f => f.name === name))!;
    const typed: Record<string, string[]> = {
        name: [form.name],
        email: [form.email],
        phone: form.countryCode === shop.dial ? [shop.phone(form.phone)] : [],
        ...(there && { [streetBox]: [form.address], city: [form.city, form.state], state: [form.state], zip: [form.zip] }),
    };
    return Object.fromEntries(shop.fields.map(({ name, options }) => {
        const values = typed[name] || [];
        const pick = options?.find(o => values.some(v => v.trim().toLowerCase() === o.toLowerCase()));
        return [name, (options ? pick : values.find(Boolean)) || ''];
    }));
};

/**
 * On the Indian checkout: an order to a country with its own shop goes on in
 * that shop's checkout, where the total is in its money, with delivery. The bats
 * and what was typed go along.
 */
export const UsaOrder: FC<UsaOrderProps> = ({ to, form, disabled, india }) => {
    const router = useRouter();
    const { cart, clearCart } = useCart();
    const { products } = useCatalog();
    const [leaving, setLeaving] = useState(false);
    const shop = abroadShop(to)!;
    const order = priceOrder(shop, cart, products);
    const total = 'error' in order ? '' : money(shop, order.localTotal);
    const busy = disabled || leaving;

    const goThere = async () => {
        setLeaving(true);
        chooseShop(to);
        cart.forEach(item => usaBag.add(item.id, item.size || '', item.quantity));
        if (form.name || form.phone || form.email) saveForm(formKey(shop), carryOver(shop, form));
        window.dataLayer?.push({ event: `${shop.tag}_checkout_switch` });
        // The Indian bag is emptied once this page is gone, so it never says "Your cart is empty" on the way
        if (await router.push(`${shop.path}/checkout`)) clearCart();
        else setLeaving(false);
    };

    if (!india) {
        return (
            <div className="usa-order">
                <p><strong>Orders to {shop.place} are paid {shop.inMoney}.</strong> {total && `Your total is ${total}, with delivery.`} Your bag and details come with you.</p>
                <button type="button" className="btn" onClick={goThere} disabled={busy}>Go to the {shop.short} checkout</button>
            </div>
        );
    }
    return (
        <section className="usa-order usa-order--ask" aria-labelledby="usa-order-title">
            <h2 id="usa-order-title">Is this order for {shop.place} or for India?</h2>
            <button type="button" className="btn" onClick={goThere} disabled={busy}>Send it to {shop.place} <small>{total ? `${total} with delivery` : `Prices ${shop.inMoney}`}</small></button>
            <button type="button" className="btn btn-outline" onClick={india.choose} disabled={busy}>Send it to India <small>{india.total}, free delivery</small></button>
        </section>
    );
};
