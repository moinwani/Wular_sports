import { createContext, FC, FormEvent, Fragment, ReactNode, RefObject, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCatalog } from '../../context/CatalogContext';
import { productImages } from '../../lib/catalog';
import { I } from './AdminIcon';
import { PhotoThumb } from './PhotoThumb';

/** The building blocks every admin page is made of */

/* ───────────── Layers: sheets, dialogs and menus that open over the page ───────────── */

interface Layer { close: () => void; dialog: boolean; }
const layers: Layer[] = [];

/** For the phone's back button: closes the dialog on top. False when none is open */
export const closeTopDialog = (): boolean => {
    const top = layers[layers.length - 1];
    if (!top?.dialog) return false;
    top.close();
    return true;
};

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[contenteditable="true"],[tabindex]:not([tabindex="-1"])';

/** Escape closes the top layer, Tab stays inside it, the page behind doesn't scroll, focus goes back afterwards */
const useLayer = (box: RefObject<HTMLElement | null>, onClose: () => void, dialog: boolean) => {
    const close = useRef(onClose);
    close.current = onClose;
    useEffect(() => {
        const me: Layer = { close: () => close.current(), dialog };
        const cameFrom = document.activeElement as HTMLElement | null;
        layers.push(me);
        document.body.classList.add('ws-locked');
        const first = box.current?.querySelector<HTMLElement>('[data-autofocus]');
        (first || box.current)?.focus({ preventScroll: true });
        const onKey = (e: KeyboardEvent) => {
            if (layers[layers.length - 1] !== me) return;
            if (e.key === 'Escape') { e.stopPropagation(); close.current(); return; }
            if (e.key !== 'Tab' || !box.current) return;
            const all = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(x => x.offsetParent !== null);
            if (!all.length) return;
            const edge = e.shiftKey ? all[0] : all[all.length - 1];
            if (document.activeElement === edge || !box.current.contains(document.activeElement) || document.activeElement === box.current && e.shiftKey) {
                e.preventDefault();
                (e.shiftKey ? all[all.length - 1] : all[0]).focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            layers.splice(layers.indexOf(me), 1);
            if (!layers.length) document.body.classList.remove('ws-locked');
            if (cameFrom?.isConnected) cameFrom.focus({ preventScroll: true });
        };
    }, [box, dialog]);
};

/** Drawn at the top level of the panel, so nothing around the button that opened it can move or hide it */
const overThePage = (node: ReactNode) => createPortal(node, document.querySelector('.ws') || document.body);

/** An order or a customer: a panel on the right, or the whole screen on a phone */
export const Sheet: FC<{ title: ReactNode; sub?: ReactNode; onClose: () => void; menu?: ReactNode; children: ReactNode }> = ({ title, sub, onClose, menu, children }) => {
    const box = useRef<HTMLDivElement>(null);
    const id = useId();
    useLayer(box, onClose, false);
    return overThePage(
        <div className="ws-over ws-over--side" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="ws-sheet" ref={box} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}>
                <header className="ws-sheet__head">
                    <button type="button" className="ws-iconbtn" onClick={onClose} aria-label="Back"><I name="arrow-left" /></button>
                    <div className="ws-sheet__title">
                        <h2 id={id}>{title}</h2>
                        {sub && <p>{sub}</p>}
                    </div>
                    {menu}
                </header>
                <div className="ws-sheet__body">{children}</div>
            </div>
        </div>,
    );
};

/** A form or a question in the middle of the screen (from the bottom on a phone) */
export const Dialog: FC<{
    title: ReactNode; onClose: () => void; children?: ReactNode; foot?: ReactNode; wide?: boolean;
    /** Makes the dialog a form */
    onSubmit?: () => void;
}> = ({ title, onClose, children, foot, wide, onSubmit }) => {
    const box = useRef<HTMLDivElement>(null);
    const id = useId();
    useLayer(box, onClose, true);
    const inside = (
        <>
            <header className="ws-dialog__head">
                <h2 id={id}>{title}</h2>
                <button type="button" className="ws-iconbtn" onClick={onClose} aria-label="Close"><I name="times" /></button>
            </header>
            {children && <div className="ws-dialog__body">{children}</div>}
            {foot && <footer className="ws-dialog__foot">{foot}</footer>}
        </>
    );
    return overThePage(
        <div className="ws-over" onMouseDown={e => { if (e.target === e.currentTarget && !onSubmit) onClose(); }}>
            <div className={`ws-dialog ${wide ? 'ws-dialog--wide' : ''}`} ref={box} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}>
                {onSubmit
                    ? <form className="ws-dialog__in" onSubmit={(e: FormEvent) => { e.preventDefault(); onSubmit(); }}>{inside}</form>
                    : <div className="ws-dialog__in">{inside}</div>}
            </div>
        </div>,
    );
};

export interface MenuItem { label: string; icon?: string; onPick: () => void; danger?: boolean; disabled?: boolean; }

/** The "⋯" button: things that are needed now and then */
export const Menu: FC<{ label: string; items: (MenuItem | false | null | undefined)[] }> = ({ label, items }) => {
    const [open, setOpen] = useState(false);
    const [up, setUp] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const list = items.filter(Boolean) as MenuItem[];
    // Near the bottom of the screen it opens upwards; a phone has the menu bar there
    useLayoutEffect(() => {
        const rows = box.current?.querySelector('.ws-menu__list')?.getBoundingClientRect();
        if (!open || !rows) { setUp(false); return; }
        const floor = window.innerHeight - (window.innerWidth < 900 ? 72 : 8);
        setUp(rows.bottom > floor && box.current!.getBoundingClientRect().top - rows.height > 8);
    }, [open]);
    useEffect(() => {
        if (!open) return;
        const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
        const key = (e: KeyboardEvent) => {
            const rows = [...(box.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') || [])];
            if (e.key === 'Escape') { e.stopImmediatePropagation(); setOpen(false); box.current?.querySelector('button')?.focus(); }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const at = rows.indexOf(document.activeElement as HTMLButtonElement);
                rows[(at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length]?.focus();
            }
        };
        document.addEventListener('pointerdown', away);
        document.addEventListener('keydown', key, true);
        box.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])')?.focus({ preventScroll: true });
        return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key, true); };
    }, [open]);
    if (!list.length) return null;
    return (
        <div className={`ws-menu ${open ? 'is-open' : ''}`} ref={box}>
            <button type="button" className="ws-iconbtn" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(v => !v)}><I name="dots" /></button>
            {open && (
                <div className={`ws-menu__list ${up ? 'ws-menu__list--up' : ''}`} role="menu" aria-label={label}>
                    {list.map(i => (
                        <button key={i.label} type="button" role="menuitem" disabled={i.disabled} className={i.danger ? 'is-danger' : ''} onClick={() => { setOpen(false); i.onPick(); }}>
                            {i.icon && <I name={i.icon} />}{i.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

/* ───────────── "Saved" messages and questions ───────────── */

export interface Question { title: string; text?: ReactNode; yes: string; danger?: boolean; }

interface Ui {
    /** A short message at the bottom, with a button (Undo, unless named otherwise) when there is something to do */
    toast: (text: string, act?: () => void, label?: string) => void;
    /** For something that didn't work: stays longer, in red */
    fail: (text: string) => void;
    ask: (q: Question) => Promise<boolean>;
}

const UiCtx = createContext<Ui | null>(null);

export const useUi = (): Ui => {
    const v = useContext(UiCtx);
    if (!v) throw new Error('useUi must be used inside UiProvider');
    return v;
};

export const UiProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [note, setNote] = useState<{ id: number; text: string; act?: () => void; label?: string; bad?: boolean } | null>(null);
    const [question, setQuestion] = useState<(Question & { answer: (yes: boolean) => void }) | null>(null);
    const last = useRef(0);

    useEffect(() => {
        if (!note) return;
        const t = setTimeout(() => setNote(null), note.bad ? 9000 : note.act ? 7000 : 3500);
        return () => clearTimeout(t);
    }, [note]);

    const ui = useMemo<Ui>(() => ({
        toast: (text, act, label = 'Undo') => setNote({ id: ++last.current, text, act, label }),
        fail: text => setNote({ id: ++last.current, text, bad: true }),
        ask: q => new Promise(resolve => setQuestion({ ...q, answer: resolve })),
    }), []);

    const answer = (yes: boolean) => { question?.answer(yes); setQuestion(null); };

    return (
        <UiCtx.Provider value={ui}>
            {children}
            {question && (
                <Dialog title={question.title} onClose={() => answer(false)} foot={
                    <>
                        <button type="button" className="ws-btn" onClick={() => answer(false)}>Go back</button>
                        <button type="button" data-autofocus className={`ws-btn ${question.danger ? 'ws-btn--danger' : 'ws-btn--main'}`} onClick={() => answer(true)}>{question.yes}</button>
                    </>
                }>
                    {question.text && <p>{question.text}</p>}
                </Dialog>
            )}
            <div className="ws-toasts" role="status" aria-live="polite">
                {note && (
                    <div key={note.id} className={`ws-toast ${note.bad ? 'ws-toast--bad' : ''}`}>
                        <I name={note.bad ? 'exclamation-circle' : 'check-circle'} />
                        <span>{note.text}</span>
                        {note.act && <button type="button" onClick={() => { setNote(null); note.act!(); }}>{note.label}</button>}
                        <button type="button" className="ws-toast__close" aria-label="Close this message" onClick={() => setNote(null)}><I name="times" /></button>
                    </div>
                )}
            </div>
        </UiCtx.Provider>
    );
};

/** One change on the server: busy while it runs, then says what happened. With `inForm` a problem stays on screen in `error` */
export const useAct = (inForm = false) => {
    const { toast, fail } = useUi();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const act = async <T extends { error?: string }>(run: () => Promise<T>, said: string): Promise<T | null> => {
        setBusy(true);
        setError('');
        const res: T | { error: string } = await run().catch(() => ({ error: 'That didn’t work. Check your connection and try again.' }));
        setBusy(false);
        if (res?.error) {
            if (inForm) setError(res.error); else fail(res.error);
            return null;
        }
        if (said) toast(said);
        return res as T;
    };
    return { busy, error, setError, act };
};

/** For a form: asks before typed text is thrown away */
export const useLeave = (dirty: boolean, onClose: () => void) => {
    const { ask } = useUi();
    useEffect(() => {
        if (!dirty) return;
        const stop = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener('beforeunload', stop);
        return () => window.removeEventListener('beforeunload', stop);
    }, [dirty]);
    return async () => {
        if (!dirty || await ask({ title: 'Close without saving?', text: 'What you typed isn’t saved yet.', yes: 'Don’t save', danger: true })) onClose();
    };
};

/* ───────────── Page parts ───────────── */

/** The top of a page: its name and the one main thing to do there */
/** "Kochi · ₹2,414 at the door · ordered 12 days ago". A fact that doesn't fit moves to the next line as a whole. */
export const Facts: FC<{ of: (string | false | undefined)[] }> = ({ of }) => (
    <>{of.filter(Boolean).map((fact, i, all) => <Fragment key={i}><span className="ws-fact">{fact}{i < all.length - 1 && ' ·'}</span>{' '}</Fragment>)}</>
);

export const PageHead: FC<{ title: string; back?: { label: string; onClick: () => void }; action?: ReactNode; children?: ReactNode }> = ({ title, back, action, children }) => (
    <header className="ws-head">
        <div className="ws-head__row">
            <div className="ws-head__title">
                {back && <button type="button" className="ws-back" onClick={back.onClick}><I name="chevron-left" />{back.label}</button>}
                <h1>{title}</h1>
            </div>
            {action && <div className="ws-head__action">{action}</div>}
        </div>
        {children}
    </header>
);

export interface TabItem<T extends string = string> { id: T; label: string; count?: number; }

export const Tabs = <T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (id: T) => void; label: string }) => {
    const box = useRef<HTMLElement>(null);
    // On a phone the row scrolls sideways: keep the chosen tab in view
    useEffect(() => { box.current?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); }, [value]);
    return (
        <nav className="ws-tabs" aria-label={label} ref={box}>
            {items.map(t => (
                <button key={t.id} type="button" aria-current={value === t.id ? 'true' : undefined} onClick={() => onChange(t.id)}>
                    {t.label}{!!t.count && <span className="ws-count">{t.count}</span>}
                </button>
            ))}
        </nav>
    );
};

/** A row of choices where one is on (periods, filters) */
export const Choice = <T extends string>({ items, value, onChange, label, bar }: { items: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string; bar?: boolean }) => (
    <div className={`ws-choice ${bar ? 'ws-choice--bar' : ''}`} role="group" aria-label={label}>
        {items.map(i => <button key={i.id} type="button" aria-pressed={value === i.id} onClick={() => onChange(i.id)}>{i.label}</button>)}
    </div>
);

export type Tone = 'grey' | 'amber' | 'blue' | 'green' | 'red';
export const Chip: FC<{ tone?: Tone; children: ReactNode }> = ({ tone = 'grey', children }) => <span className={`ws-chip ws-chip--${tone}`}>{children}</span>;

export const Card: FC<{ title?: ReactNode; aside?: ReactNode; className?: string; children: ReactNode }> = ({ title, aside, className = '', children }) => (
    <section className={`ws-card ${className}`}>
        {title && <header className="ws-card__head"><h2>{title}</h2>{aside}</header>}
        {children}
    </section>
);

/** Something that needs reading before going on */
export const Notice: FC<{ tone?: 'info' | 'amber' | 'red' | 'green'; children: ReactNode }> = ({ tone = 'info', children }) => <div className={`ws-notice ws-notice--${tone}`}>{children}</div>;

export const Empty: FC<{ icon?: string; title: string; children?: ReactNode }> = ({ icon = 'check-circle', title, children }) => (
    <div className="ws-empty"><I name={icon} /><strong>{title}</strong>{children && <p>{children}</p>}</div>
);

export const Loading: FC<{ what?: string }> = ({ what = 'Loading…' }) => <p className="ws-loading" role="status"><span aria-hidden="true" />{what}</p>;

/** Folded away until it's needed */
export const Fold: FC<{ title: ReactNode; open?: boolean; className?: string; children: ReactNode }> = ({ title, open, className = '', children }) => (
    <details className={`ws-fold ${className}`} open={open}>
        <summary><I name="chevron-right" /><span>{title}</span></summary>
        <div className="ws-fold__in">{children}</div>
    </details>
);

export const Field: FC<{ label: ReactNode; hint?: ReactNode; className?: string; children: ReactNode }> = ({ label, hint, className = '', children }) => (
    <label className={`ws-field ${className}`}><span className="ws-field__label">{label}</span>{children}{hint && <span className="ws-field__hint">{hint}</span>}</label>
);

export const Search: FC<{ value: string; onChange: (v: string) => void; placeholder: string }> = ({ value, onChange, placeholder }) => (
    <div className="ws-search">
        <I name="search" />
        <input type="search" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="search" />
        {value && <button type="button" className="ws-iconbtn" aria-label="Clear the search" onClick={() => onChange('')}><I name="times" /></button>}
    </div>
);

/** "Show 20 more" under a long list */
export const useMore = <T,>(list: T[], step = 20, resetOn?: unknown) => {
    const [shown, setShown] = useState(step);
    useEffect(() => { setShown(step); }, [resetOn, step]);
    const left = list.length - shown;
    return {
        rows: list.slice(0, shown),
        more: left > 0 ? <button type="button" className="ws-btn ws-more" onClick={() => setShown(n => n + step)}>Show {Math.min(step, left)} more</button> : null,
    };
};

/** Copies text and says so on the button */
export const CopyButton: FC<{ text: string; label?: string }> = ({ text, label = 'Copy' }) => {
    const [done, setDone] = useState(false);
    const { fail } = useUi();
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setDone(true);
            setTimeout(() => setDone(false), 2000);
        } catch { fail('Couldn’t copy. Press and hold the text to copy it yourself.'); }
    };
    return <button type="button" className="ws-btn ws-btn--small" onClick={copy}><I name={done ? 'check' : 'copy'} />{done ? 'Copied' : label}</button>;
};

/** A bat's own photo, found by its id */
export const BatPhoto: FC<{ productId?: string; size?: number }> = ({ productId, size = 48 }) => {
    const { products } = useCatalog();
    const p = products.find(x => x.id === productId);
    return <PhotoThumb src={p && productImages(p)[0]} size={size} />;
};
