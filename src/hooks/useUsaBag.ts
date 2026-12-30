import { useSyncExternalStore } from 'react';
import type { BagLine } from '../lib/bagLink';

/**
 * The bag for the US shop: kept apart from the Indian cart, so prices in
 * dollars and rupees never mix. Remembered in this browser.
 */
export interface UsaBagLine { id: string; size: string; quantity: number }

const KEY = 'ws_usa_bag';
const EMPTY: UsaBagLine[] = [];
let lines: UsaBagLine[] | null = null;
const listeners = new Set<() => void>();

const read = (): UsaBagLine[] => {
    if (lines) return lines;
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
        lines = Array.isArray(saved)
            ? saved.filter(l => l && typeof l.id === 'string' && Number.isInteger(l.quantity) && l.quantity > 0)
                .map(l => ({ id: l.id, size: String(l.size || ''), quantity: l.quantity }))
            : [];
    } catch {
        lines = [];
    }
    return lines;
};

const write = (next: UsaBagLine[]) => {
    lines = next;
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
    listeners.forEach(l => l());
};

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const usaBag = {
    /** "Buy now" on a bat already in the bag keeps the quantity as it is, unless more are asked for */
    add: (id: string, size: string, quantity = 1) => {
        const same = read().findIndex(l => l.id === id && l.size === size);
        if (same < 0) write([...read(), { id, size, quantity }]);
        else if (read()[same].quantity < quantity) usaBag.update(same, { quantity });
    },
    /** From a link in a message we sent (lib/bagLink). A bag already started here is left as it is */
    fill: (bats: BagLine[]) => {
        if (!read().length) write(bats.map(b => ({ id: b.product.id, size: b.size, quantity: b.quantity })));
    },
    update: (index: number, change: Partial<Pick<UsaBagLine, 'size' | 'quantity'>>) =>
        write(read().map((l, i) => (i === index ? { ...l, ...change } : l))),
    remove: (index: number) => write(read().filter((_, i) => i !== index)),
    clear: () => write([]),
    /** Empties only the saved copy, so the page on screen keeps its bag until the next page is up */
    clearSaved: () => { try { localStorage.setItem(KEY, '[]'); } catch { /* private mode */ } },
};

export const useUsaBag = () => useSyncExternalStore(subscribe, read, () => EMPTY);
