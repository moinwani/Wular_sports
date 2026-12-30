import { FC, useState } from 'react';
import { useRouter } from 'next/router';
import { useCart } from '../../context/CartContext';
import { useCatalog } from '../../context/CatalogContext';
import { USA_CHECKOUT_FORM_KEY, saveForm } from '../../hooks/useSavedForm';
import { usaBag } from '../../hooks/useUsaBag';
import type { CheckoutForm } from '../../lib/checkoutForm';
import { USA_COUNTRY, US_STATES, priceUsaOrder, usPhone } from '../../lib/usa';
import { chooseShop } from '../../lib/usaRegion';

interface UsaOrderProps {
    form: CheckoutForm;
    disabled: boolean;
    /** Given: ask first where the bat goes, because people in the USA also buy for family in India. The total is e.g. "₹2,999" */
    india?: { total: string; choose: () => void };
}

/**
 * On the Indian checkout: an order to the USA goes on in the US checkout, where
 * the total is in dollars with delivery. The bats and what was typed go along.
 */
export const UsaOrder: FC<UsaOrderProps> = ({ form, disabled, india }) => {
    const router = useRouter();
    const { cart, clearCart } = useCart();
    const { products } = useCatalog();
    const [leaving, setLeaving] = useState(false);
    const order = priceUsaOrder(cart, products);
    const total = 'error' in order ? '' : `$${order.usdTotal}`;
    const busy = disabled || leaving;

    const goToUsa = async () => {
        setLeaving(true);
        chooseShop('us');
        cart.forEach(item => usaBag.add(item.id, item.size || '', item.quantity));
        if (form.name || form.phone || form.email) {
            const typedForUsa = form.country === USA_COUNTRY;
            saveForm(USA_CHECKOUT_FORM_KEY, {
                name: form.name,
                email: form.email,
                phone: form.countryCode === '+1' ? usPhone(form.phone) : '',
                address: typedForUsa ? form.address : '',
                apartment: '',
                city: typedForUsa ? form.city : '',
                state: typedForUsa ? US_STATES.find(s => s.toLowerCase() === form.state.trim().toLowerCase()) || '' : '',
                zip: typedForUsa ? form.zip : '',
            });
        }
        window.dataLayer?.push({ event: 'usa_checkout_switch' });
        // The Indian bag is emptied once this page is gone, so it never says "Your cart is empty" on the way
        if (await router.push('/usa/checkout')) clearCart();
        else setLeaving(false);
    };

    if (!india) {
        return (
            <div className="usa-order">
                <p><strong>Orders to the USA are paid in US dollars.</strong> {total && `Your total is ${total}, with delivery.`} Your bag and details come with you.</p>
                <button type="button" className="btn" onClick={goToUsa} disabled={busy}>Go to the US checkout</button>
            </div>
        );
    }
    return (
        <section className="usa-order usa-order--ask" aria-labelledby="usa-order-title">
            <h2 id="usa-order-title">Is this order for the USA or for India?</h2>
            <button type="button" className="btn" onClick={goToUsa} disabled={busy}>Send it to the USA <small>{total ? `${total} with delivery` : 'Prices in US dollars'}</small></button>
            <button type="button" className="btn btn-outline" onClick={india.choose} disabled={busy}>Send it to India <small>{india.total}, free delivery</small></button>
        </section>
    );
};
