import { FC, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCart } from '../../context/CartContext';
import { useDetailsSaved } from '../../hooks/useSavedForm';
import { shortName } from '../../lib/seoContent';
import { inUsaTimeZone } from '../../lib/usaRegion';
import { Icon } from '../common/Icon';

const HIDE_KEY = 'ws_bag_bar_hidden';
const HIDE_MS = 3 * 24 * 60 * 60 * 1000;
/** Bat pages have their own "Buy now" bar, and the US shop has its own bag */
const NOT_ON = /^\/(checkout|order-success|product|review|admin|usa)(\/|$)/;

const closedRecently = () => {
    try { return Date.now() - Number(localStorage.getItem(HIDE_KEY)) < HIDE_MS; } catch { return false; }
};

/**
 * Someone who left with a bat in the bag sees one quiet line that takes them
 * back to where they stopped. It appears after the first scroll, never moves
 * the page, and stays away for three days once closed.
 */
export const BagReminder: FC = () => {
    const path = useRouter().asPath.split(/[?#]/)[0];
    const { cart, isCartOpen } = useCart();
    const detailsSaved = useDetailsSaved(path);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (closedRecently() || inUsaTimeZone()) return;
        const reveal = () => setShow(true);
        window.addEventListener('scroll', reveal, { passive: true, once: true });
        return () => window.removeEventListener('scroll', reveal);
    }, []);

    if (!show || !cart.length || isCartOpen || NOT_ON.test(path)) return null;
    const what = cart.length > 1 ? 'Your bats are' : `${shortName(cart[0])} is`;
    return (
        <div className="usa-bar bag-bar" role="region" aria-label="Your bag">
            <Link href="/checkout" onClick={() => window.dataLayer?.push({ event: 'bag_reminder_click', page: path })}>
                {what} still in your bag. <strong>{detailsSaved ? 'Only the payment is left' : 'Finish your order'}</strong>
            </Link>
            <button type="button" aria-label="Hide" onClick={() => {
                setShow(false);
                try { localStorage.setItem(HIDE_KEY, String(Date.now())); } catch { /* private mode */ }
            }}><Icon name="fa-times" /></button>
        </div>
    );
};
