import { FC, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCatalog } from '../../context/CatalogContext';
import { deliveredIn, money, unbroken } from '../../lib/abroad';
import { abroadShop } from '../../lib/gulf';
import { shopAt, visitorPath, visitorShop, type AbroadId } from '../../lib/usaRegion';
import { Icon } from '../common/Icon';

const HIDE_KEY = 'ws_usa_bar_hidden';
const closedBefore = () => { try { return !!localStorage.getItem(HIDE_KEY); } catch { return false; } };
const SIGNS_OF_LIFE = ['scroll', 'pointermove', 'click', 'keydown'];

/** Whose prices the article on the screen names, if any */
const pricesFor = (path: string): string => {
    if (!/^\/(blog|usa\/guides)\/./.test(path)) return '';
    const text = [...document.querySelectorAll('.blog-content-body, .blog-faq, .usa-prose')].map(e => e.textContent).join(' ');
    return text.includes('₹') ? 'India' : /\$\d/.test(text) ? 'the USA' : '';
};

/**
 * Keeps visitors from a country with its own shop in that shop. Loaded only for
 * them (homeShop). A page opened from outside is their own from the start: the
 * server sees to that while it loads (next.config.mjs). This does the same
 * inside the site:
 *  - links open the page of their own shop, where there is one (cards do the same with visitorPath)
 *  - a page of another shop, reached some other way, gives way to the same page in theirs
 *
 * General articles have one version for everyone. Where such an article names
 * prices, a note says whose they are once the reader scrolls, and leads to the
 * reader's own shop.
 */
export const AbroadVisitor: FC<{ home: AbroadId }> = ({ home }) => {
    const router = useRouter();
    const { products, loaded } = useCatalog();
    const shop = abroadShop(home)!;
    const path = router.asPath.split(/[?#]/)[0];

    const [prices, setPrices] = useState('');
    useEffect(() => {
        setPrices(pricesFor(path));
        const [page, section] = visitorPath(path).split('#');
        if (page !== path) router.replace(page + window.location.search + (section ? `#${section}` : ''));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href]');
            if (!link || link.dataset.shop || link.target === '_blank' || link.origin !== window.location.origin) return;
            const to = link.pathname;
            const own = visitorPath(to);
            if (to === window.location.pathname || own === to) return; // "#reviews" and the like, or no other version
            e.preventDefault(); // next/link then leaves the click to us, but still runs the link's own onClick
            router.push(own);
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [awake, setAwake] = useState(false);
    useEffect(() => {
        if (awake) return;
        const wake = (e: Event) => {
            // A finger that is still down: a note appearing under it could catch the tap
            if (e.type === 'pointermove' && (e as PointerEvent).pointerType !== 'mouse') return;
            setAwake(true);
        };
        SIGNS_OF_LIFE.forEach(s => window.addEventListener(s, wake, { passive: true }));
        return () => SIGNS_OF_LIFE.forEach(s => window.removeEventListener(s, wake));
    }, [awake]);

    const [closed, setClosed] = useState(closedBefore);
    if (!prices || !awake || closed || !loaded || visitorShop() !== home || shopAt(path) === home) return null;
    return (
        <div className="usa-offer" role="region" aria-label={`${shop.short} shop`}>
            <p>
                <strong>Shopping from {shop.place}?</strong>{' '}
                Bats from {unbroken(money(shop, Math.min(...products.map(p => deliveredIn(shop, p)))))} with delivery. Prices in this article are for {prices}.
            </p>
            <Link href={shop.path} className="btn" onClick={() => window.dataLayer?.push({ event: `${shop.tag}_bar_click`, page: path })}>
                Open our {shop.short} shop
            </Link>
            <button type="button" aria-label="Close" onClick={() => {
                setClosed(true);
                try { localStorage.setItem(HIDE_KEY, '1'); } catch { /* private mode */ }
            }}><Icon name="fa-times" /></button>
        </div>
    );
};
