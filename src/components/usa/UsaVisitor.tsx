import { FC, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCatalog } from '../../context/CatalogContext';
import { deliveredUsd } from '../../lib/usa';
import { chooseShop, indianTwinOf, isUsaPath, isUsaVisitor, usaPageFor, visitorPath } from '../../lib/usaRegion';
import { Icon } from '../common/Icon';

const HIDE_KEY = 'ws_usa_bar_hidden';
const closedBefore = () => { try { return !!localStorage.getItem(HIDE_KEY); } catch { return false; } };
/** The Indian checkout asks by itself where the bat goes (UsaOrder), the other pages are part of an order */
const QUIET = /^\/(checkout|order-success|review|usa\/(checkout|thank-you))$/;
const SIGNS_OF_LIFE = ['scroll', 'pointermove', 'click', 'keydown'];

/**
 * Brings visitors from the USA into the US shop. Loaded only when the browser's
 * clock is on US time. It never moves anyone by itself (see isUsaVisitor):
 *  - once someone scrolls, taps or moves the mouse, a note on Indian pages leads to the US version
 *  - links on Indian pages open the US page, where there is one (cards do the same with visitorPath)
 *  - the first US page they get to this way says where they are, and leads back
 */
export const UsaVisitor: FC = () => {
    const router = useRouter();
    const { products, loaded } = useCatalog();
    const path = router.asPath.split(/[?#]/)[0];
    const onUsPage = isUsaPath(path);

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
            if (!link || link.target === '_blank' || link.origin !== window.location.origin) return;
            const to = link.pathname;
            const here = window.location.pathname;
            if (to === here) return; // "#reviews" and the like
            // A link from one shop to the other is their own choice, and it is remembered
            if (isUsaPath(to)) { chooseShop('us'); return; }
            if (isUsaPath(here)) { if (usaPageFor(to)) chooseShop('in'); return; }
            const usPage = visitorPath(to);
            if (usPage === to) return;
            e.preventDefault(); // next/link then leaves the click to us, but still runs the link's own onClick
            router.push(usPage);
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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

    if (onUsPage) {
        if (arrival !== 'now') return null;
        const bat = products.find(p => path === `/usa/${p.id}`);
        return (
            <div className="usa-bar" role="region" aria-label="US shop">
                <Link href={bat ? `/product/${bat.id}` : indianTwinOf(path) || '/'}>
                    You&rsquo;re in our US shop, with prices in dollars. <strong>Go to the Indian shop</strong>
                </Link>
                <button type="button" aria-label="Close" onClick={() => setArrival('told')}><Icon name="fa-times" /></button>
            </div>
        );
    }

    if (!awake || closed || !loaded || !isUsaVisitor()) return null;
    const usPage = usaPageFor(path);
    const bat = products.find(p => path === `/product/${p.id}`);
    return (
        <div className="usa-offer" role="region" aria-label="US shop">
            <p>
                <strong>Shopping from the USA?</strong>{' '}
                {bat ? `This bat is $${deliveredUsd(bat.price)}` : `Bats from $${Math.min(...products.map(p => deliveredUsd(p.price)))}`} with delivery to any state.
            </p>
            <Link href={usPage || '/usa'} className="btn" onClick={() => window.dataLayer?.push({ event: 'usa_bar_click', page: path })}>
                {bat ? 'See it in our US shop' : usPage && path.startsWith('/blog') ? 'Read the US version' : 'Open our US shop'}
            </Link>
            <button type="button" aria-label="Close" onClick={() => {
                setClosed(true);
                try { localStorage.setItem(HIDE_KEY, '1'); } catch { /* private mode */ }
            }}><Icon name="fa-times" /></button>
        </div>
    );
};
