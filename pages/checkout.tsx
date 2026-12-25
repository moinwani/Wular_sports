import { useRouter } from 'next/router';
import { CheckoutView } from '../src/views/CheckoutView';
import { useCart } from '../src/context/CartContext';
import { cartStorage } from '../src/utils/localStorage';

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, cartTotal, clearCart } = useCart();

    return (
        <CheckoutView
            cart={cart}
            total={cartTotal}
            onPlaceOrder={async (orderDetails: any) => {
                // The saved copy first; the one on screen once the next page is up, so a
                // buyer who has just paid never sees "Your cart is empty"
                cartStorage.clear();
                await router.push(`/order-success?id=${orderDetails.id || ''}`);
                clearCart();
            }}
        />
    );
}
