import { FC, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCatalog } from '../../context/CatalogContext';
import { deliveredIn, money, unbroken } from '../../lib/abroad';
import { abroadShop } from '../../lib/gulf';
import { chooseShop, indianTwinOf, isUsaPath, shopAt, usaPageFor, visitorPath, visitorShop, type AbroadId } from '../../lib/usaRegion';
import { Icon } from '../common/Icon';
import { ShopLink } from '../common/ShopLink';

const HIDE_KEY = 'ws_usa_bar_hidden';
const closedBefore = () => { try { return !!localStorage.getItem(HIDE_KEY); } catch { return false; } };
/** The Indian checkout asks by itself where the bat goes (UsaOrder), the other pages are part of an order */
const QUIET = /^\/(checkout|order-success|review|[a-z-]+\/(checkout|thank-you))$/;
const SIGNS_OF_LIFE = ['scroll', 'pointermove', 'click', 'keydown'];

/**
 * Brings visitors from a country with its own shop into that shop. Loaded only
 * for them (homeShop):
 *  - once someone scrolls, taps or moves the mouse, a note on other pages leads to their shop
 *  - links open the page of their own shop, where there is one (cards do the same with visitorPath)
 *
 * Visitors in the Gulf are also taken there from another shop's page: each
 * country sees its own prices only. Most already are before the page loads
 * (next.config.mjs); this is for the rest. Visitors in the USA are never moved
 * by themselves: Google's crawler visits from the USA too, and would no longer
 * see the Indian pages it shows in India. Their first US page says where they
 * are, and leads back.
 */
export const AbroadVisitor: FC<{ home: AbroadId }> = ({ home }) => {
    const router = useRouter();
    const { products, loaded } = useCatalog();
    const shop = abroadShop(home)!;
    const usa = home === 'us';
    const path = router.asPath.split(/[?#]/)[0];
    const onUsPage = isUsaPath(path);

    useEffect(() => {
        const [page, section] = visitorPath(path).split('#');
        if (usa || page === path) return;
        router.replace(page + window.location.search + (section ? `#${section}` : ''));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path, usa]);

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

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href]');
            if (!link || link.dataset.shop || link.target === '_blank' || link.origin !== window.location.origin) return;
            const to = link.pathname;
            const here = window.location.pathname;
            if (to === here) return; // "#reviews" and the like
            if (usa) {
                // A link from one shop to the other is their own choice, and it is remembered
                if (isUsaPath(to)) { chooseShop('us'); return; }
                if (isUsaPath(here)) { if (usaPageFor(to)) chooseShop('in'); return; }
            }
            const own = visitorPath(to);
            if (own === to) return;
            e.preventDefault(); // next/link then leaves the click to us, but still runs the link's own onClick
            router.push(own);
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [usa]);

    // Said once per visit, on the first US page after an Indian one
    const [arrival, setArrival] = useState<'' | 'now' | 'told'>('');
    const before = useRef(path);
    useEffect(() => {
        const from = before.current;
        before.current = path;
        if (from !== path) setArrival(a => (a ? 'told' : onUsPage && !isUsaPath(from) ? 'now' : ''));
    }, [path, onUsPage]);

    const [closed, setClosed] = useState(closedBefore);
    if (QUIET.test(path)) return null;

    if (usa && onUsPage) {
        if (arrival !== 'now') return null;
        const bat = products.find(p => path === `/usa/${p.id}`);
        return (
            <div className="usa-bar" role="region" aria-label="US shop">
                <ShopLink to="in" href={bat ? `/product/${bat.id}` : indianTwinOf(path) || '/'}>
                    You&rsquo;re in our US shop, with prices in dollars. <strong>Go to the Indian shop</strong>
                </ShopLink>
                <button type="button" aria-label="Close" onClick={() => setArrival('told')}><Icon name="fa-times" /></button>
            </div>
        );
    }

    if (!awake || closed || !loaded || visitorShop() !== home || shopAt(path) === home) return null;
    const ownPage = visitorPath(path);
    const bat = products.find(p => path === `/product/${p.id}`);
    const from = bat ? deliveredIn(shop, bat) : Math.min(...products.map(p => deliveredIn(shop, p)));
    const priced = path.startsWith('/blog/') ? 'India' : path.startsWith('/usa/guides/') ? 'the USA' : '';
    return (
        <div className="usa-offer" role="region" aria-label={`${shop.short} shop`}>
            <p>
                <strong>Shopping from {shop.place}?</strong>{' '}
                {bat ? 'This bat is' : 'Bats from'} {unbroken(money(shop, from))} with delivery{usa && ' to any state'}.
                {!usa && priced && ` Prices in this article are for ${priced}.`}
            </p>
            <Link href={ownPage === path ? shop.path : ownPage} className="btn" onClick={() => window.dataLayer?.push({ event: `${shop.tag}_bar_click`, page: path })}>
                {bat ? `See it in our ${shop.short} shop` : usa && ownPage !== path && path.startsWith('/blog') ? 'Read the US version' : `Open our ${shop.short} shop`}
            </Link>
            <button type="button" aria-label="Close" onClick={() => {
                setClosed(true);
                try { localStorage.setItem(HIDE_KEY, '1'); } catch { /* private mode */ }
            }}><Icon name="fa-times" /></button>
        </div>
    );
};
