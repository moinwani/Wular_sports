import { FC } from 'react';
import { CartItem } from '../../types';
import { useCart } from '../../context/CartContext';
import { shortName } from '../../lib/seoContent';

/** The bats being bought, with the quantity changeable without leaving the checkout */
export const OrderItems: FC<{ cart: CartItem[]; disabled: boolean; onChange: () => void }> = ({ cart, disabled, onChange }) => {
    const { updateQuantity, removeFromCart } = useCart();
    const setQuantity = (item: CartItem, quantity: number) => { onChange(); updateQuantity(item.id, quantity, item.size); };
    return (
        <ul className="order-items">
            {cart.map(item => {
                const name = shortName(item);
                return (
                    <li key={`${item.id}-${item.size || 'default'}`}>
                        <div>
                            <span className="order-items__name">{name}{item.size ? ` (${item.size})` : ''}</span>
                            <span className="order-items__qty">
                                <button type="button" onClick={() => setQuantity(item, item.quantity - 1)} disabled={disabled || item.quantity <= 1} aria-label={`One less ${name}`}>−</button>
                                <span aria-live="polite">{item.quantity}</span>
                                <button type="button" onClick={() => setQuantity(item, item.quantity + 1)} disabled={disabled} aria-label={`One more ${name}`}>+</button>
                                {cart.length > 1 && (
                                    <button type="button" className="order-items__remove" onClick={() => { onChange(); removeFromCart(item.id, item.size); }} disabled={disabled} aria-label={`Remove ${name}`}>Remove</button>
                                )}
                            </span>
                        </div>
                        <strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                    </li>
                );
            })}
        </ul>
    );
};
