import { createContext, FC, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { closeTopDialog } from '../components/admin/ui';

/**
 * Where the owner is in the admin panel, kept in the address (/admin#orders/pack),
 * so the phone's back button, refresh and bookmarks all work. An order or a
 * customer opens as a sheet over the page it was opened from.
 */
export interface Place { page: string; arg: string; }

const SHEETS = ['order', 'customer'];
const isSheet = (p: Place) => SHEETS.includes(p.page);
/** What lies under a sheet that was opened straight from its address */
const UNDER: Record<string, Place> = { order: { page: 'orders', arg: '' }, customer: { page: 'customers', arg: '' } };

const read = (): Place => {
    const [page, ...rest] = window.location.hash.replace(/^#/, '').split('/');
    let arg = rest.join('/');
    try { arg = decodeURIComponent(arg); } catch { /* keep it as typed */ }
    return { page: page || 'home', arg };
};

const addressOf = (page: string, arg = '') => `#${page}${arg ? `/${encodeURIComponent(arg)}` : ''}`;

interface PlaceValue {
    /** The page on screen (under the sheet, when one is open) */
    page: Place;
    sheet: Place | null;
    go: (page: string, arg?: string) => void;
    /** Change part of the page (a tab) without adding a step to the back button */
    swap: (page: string, arg?: string) => void;
    closeSheet: () => void;
}

const Ctx = createContext<PlaceValue | null>(null);

export const AdminPlaceProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [at, setAt] = useState<Place>(read);
    const [page, setPage] = useState<Place>(() => (isSheet(at) ? UNDER[at.page] : at));
    /** Addresses visited since the panel was opened, to know whether "back" stays inside it */
    const trail = useRef<string[]>([window.location.hash || '#home']);

    const arrive = useCallback(() => {
        const place = read();
        setAt(place);
        if (!isSheet(place)) setPage(place);
    }, []);

    /** Put another address in the current history step (Next.js keeps its own copy of it in the state) */
    const replace = useCallback((address: string) => {
        const state = window.history.state;
        window.history.replaceState(state?.as ? { ...state, as: `${window.location.pathname}${window.location.search}${address}` } : state, '', address);
        trail.current[trail.current.length - 1] = address;
        arrive();
    }, [arrive]);

    useEffect(() => {
        if (!window.location.hash) replace('#home');
        let returning = false;
        const onHash = () => {
            if (returning) { returning = false; return; }
            const t = trail.current;
            const back = t[t.length - 2] === window.location.hash;
            // "Back" while a form or question is open closes only that
            if (back && closeTopDialog()) {
                returning = true;
                window.history.forward();
                return;
            }
            if (back) t.pop();
            else t.push(window.location.hash);
            arrive();
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, [arrive, replace]);

    // A new page starts at the top; closing a sheet leaves the list where it was
    useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [page.page]);

    const value = useMemo<PlaceValue>(() => ({
        page,
        sheet: isSheet(at) ? at : null,
        go: (p, arg) => { window.location.hash = addressOf(p, arg); },
        swap: (p, arg) => replace(addressOf(p, arg)),
        closeSheet: () => {
            if (trail.current.length > 1) window.history.back();
            else replace(addressOf(page.page, page.arg));
        },
    }), [at, page, replace]);

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const usePlace = (): PlaceValue => {
    const v = useContext(Ctx);
    if (!v) throw new Error('usePlace must be used inside AdminPlaceProvider');
    return v;
};
