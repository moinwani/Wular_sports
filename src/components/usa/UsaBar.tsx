import { FC, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Icon } from '../common/Icon';
import { inUsaTimeZone, usaTwinOf } from '../../lib/usaRegion';

const HIDE_KEY = 'ws_usa_bar_hidden';

/**
 * On the Indian pages, tells visitors in the USA that there is a dollar shop.
 * Only for browsers set to a US time zone, and only after the first scroll, so
 * nobody in India sees it and it never moves the page while it loads.
 */
export const UsaBar: FC = () => {
    const path = useRouter().asPath.split(/[?#]/)[0];
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (!inUsaTimeZone()) return;
        try { if (localStorage.getItem(HIDE_KEY)) return; } catch { /* private mode: show it */ }
        const reveal = () => setShow(true);
        window.addEventListener('scroll', reveal, { passive: true, once: true });
        return () => window.removeEventListener('scroll', reveal);
    }, []);

    if (!show) return null;
    return (
        <div className="usa-bar" role="region" aria-label="US shop">
            <Link href={usaTwinOf(path) || '/usa'} onClick={() => window.dataLayer?.push({ event: 'usa_bar_click', page: path })}>
                In the USA? <strong>See this in US dollars</strong>
            </Link>
            <button type="button" aria-label="Hide" onClick={() => {
                setShow(false);
                try { localStorage.setItem(HIDE_KEY, '1'); } catch { /* private mode */ }
            }}><Icon name="fa-times" /></button>
        </div>
    );
};
