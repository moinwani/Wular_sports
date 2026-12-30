import { useCallback, useEffect, useState } from 'react';

/**
 * Remembers a half-filled checkout form in this browser, so going back to look
 * at the bat, reloading, or a phone closing the tab doesn't empty it. The form
 * stays on the buyer's own device, until 7 days after they last opened the
 * checkout, and is removed once the order is paid or they tap "Clear".
 */
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const CHECKOUT_FORM_KEY = 'ws_checkout_form';
export const USA_CHECKOUT_FORM_KEY = 'ws_usa_checkout_form';

type Form = Record<string, string>;

export const clearSavedForm = (key: string) => { try { localStorage.removeItem(key); } catch { /* private mode */ } };

export const saveForm = (key: string, form: Form) => {
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), form })); } catch { /* private mode */ }
};

/** What was typed last time, or null. Only the boxes in `empty` are read back. */
export const readSavedForm = <T extends Form>(key: string, empty: T): T | null => {
    try {
        const saved = JSON.parse(localStorage.getItem(key) || 'null');
        if (!saved?.form || !(Date.now() - saved.at < MAX_AGE_MS)) return null;
        const form: Form = { ...empty };
        for (const name of Object.keys(empty)) {
            if (typeof saved.form[name] === 'string') form[name] = saved.form[name].slice(0, 500);
        }
        return form as T;
    } catch {
        return null;
    }
};

/**
 * Keeps `form` saved from now on. `loading` is true until the browser has been
 * asked for an earlier copy; `restored` is that copy, if there was one.
 */
export function useSavedForm<T extends Form>(key: string, empty: T, form: T, setForm: (form: T) => void) {
    const [loading, setLoading] = useState(true);
    const [restored, setRestored] = useState<T | null>(null);

    useEffect(() => {
        const saved = readSavedForm(key, empty);
        if (saved) { setForm(saved); setRestored(saved); }
        setLoading(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (loading) return;
        if (Object.keys(empty).every(name => form[name] === empty[name])) { clearSavedForm(key); return; }
        saveForm(key, form);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form, loading]);

    const clear = useCallback(() => {
        setForm(empty);
        setRestored(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return { loading, restored, clear };
}

/**
 * True when this browser remembers a complete delivery address for the India
 * checkout, so only the payment is left. Looked up again whenever `when` changes.
 */
export const useDetailsSaved = (when?: unknown): boolean => {
    const [saved, setSaved] = useState(false);
    useEffect(() => {
        let left = false;
        // The form rules are only downloaded when something was typed before
        try { if (!localStorage.getItem(CHECKOUT_FORM_KEY)) { setSaved(false); return; } } catch { return; }
        import('../lib/checkoutForm').then(({ EMPTY_CHECKOUT_FORM, isReadyToPay }) => {
            if (!left) setSaved(isReadyToPay(readSavedForm(CHECKOUT_FORM_KEY, EMPTY_CHECKOUT_FORM)));
        }).catch(() => { /* only a hint */ });
        return () => { left = true; };
    }, [when]);
    return saved;
};
