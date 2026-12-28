import { FC, FormEvent, KeyboardEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { uploadProductPhoto } from '../../services/admin';
import { shortBat } from '../../services/customers';
import { useCatalog } from '../../context/CatalogContext';
import { I } from './AdminIcon';

/**
 * A small word processor for articles: headings, bold, lists, quotes, links,
 * photos and links to the bats. The text is shown in the blog's own styles, so
 * it looks like the finished article. The server cleans the HTML on save.
 */

/** Asked in a line under the buttons: a link's address, a photo's description, or which bat */
type Ask = { kind: 'link' } | { kind: 'photo'; url: string } | { kind: 'bat' } | null;

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const RichTextEditor: FC<{
    value: string;
    onChange: (html: string) => void;
    /** Called when the owner changes something (the browser also tidies the HTML by itself) */
    onTyped: () => void;
    /** Folder name for uploaded photos */
    photoFolder: string;
}> = ({ value, onChange, onTyped, photoFolder }) => {
    const { products } = useCatalog();
    const area = useRef<HTMLDivElement>(null);
    const file = useRef<HTMLInputElement>(null);
    const [html, setHtml] = useState(false);
    const [ask, setAsk] = useState<Ask>(null);
    const [answer, setAnswer] = useState('');
    const [note, setNote] = useState('');
    // Where the cursor was before a button was tapped
    const cursor = useRef<Range | null>(null);

    // Filled once, and again when coming back from the HTML view, not on every letter
    useEffect(() => {
        if (!html && area.current && area.current.innerHTML !== value) area.current.innerHTML = value;
    }, [html]);

    const sync = () => { if (area.current) onChange(area.current.innerHTML); };
    const remember = () => {
        const sel = window.getSelection();
        if (sel?.rangeCount && area.current?.contains(sel.anchorNode)) cursor.current = sel.getRangeAt(0);
    };
    const run = (cmd: string, arg?: string) => {
        area.current?.focus();
        const sel = window.getSelection();
        if (cursor.current && sel) { sel.removeAllRanges(); sel.addRange(cursor.current); }
        document.execCommand(cmd, false, arg);
        onTyped();
        sync();
        remember();
    };
    const open = (a: Ask) => { remember(); setNote(''); setAnswer(''); setAsk(a); };

    const onPhoto = async (f?: File) => {
        if (!f) return;
        setNote('Uploading the photo…');
        const r = await uploadProductPhoto(f, photoFolder).catch(() => ({ url: undefined, error: 'Not uploaded. Check your connection and try again.' }));
        setNote(r.url ? '' : r.error || 'The photo wasn’t uploaded.');
        if (r.url) { setAnswer(''); setAsk({ kind: 'photo', url: r.url }); }
    };

    const finish = (e?: FormEvent | KeyboardEvent) => {
        e?.preventDefault();
        const text = answer.trim();
        if (ask?.kind === 'link') {
            if (!/^(https?:\/\/|\/|mailto:|tel:)/.test(text)) return setNote('A link starts with https:// (or with / for a page on your own website).');
            if (cursor.current && !cursor.current.collapsed) run('createLink', text);
            else run('insertHTML', `<a href="${escape(text)}">${escape(text)}</a>`);
        }
        if (ask?.kind === 'photo') run('insertHTML', `<p><img src="${escape(ask.url)}" alt="${escape(text)}" loading="lazy" /></p>`);
        setNote('');
        setAsk(null);
    };
    const linkBat = (id: string) => {
        const p = products.find(x => x.id === id);
        setAsk(null);
        if (p) run('insertHTML', `<a href="/product/${p.id}">${escape(cursor.current?.toString() || shortBat(p.name))}</a>`);
    };

    // A plain function, not a component: a new component on every letter would lose the focus
    const button = (title: string, onClick: () => void, children: ReactNode) => (
        <button type="button" title={title} aria-label={title} onMouseDown={e => e.preventDefault()} onClick={onClick} disabled={html}>{children}</button>
    );

    return (
        <div className="ws-rte">
            <div className="ws-rte__bar" role="toolbar" aria-label="How the text looks">
                {button('Heading', () => run('formatBlock', '<h2>'), 'Heading')}
                {button('Smaller heading', () => run('formatBlock', '<h3>'), 'Small')}
                {button('Normal text', () => run('formatBlock', '<p>'), 'Text')}
                {button('Bold', () => run('bold'), <strong>B</strong>)}
                {button('Italic', () => run('italic'), <em>I</em>)}
                {button('List with dots', () => run('insertUnorderedList'), '• List')}
                {button('List with numbers', () => run('insertOrderedList'), '1. List')}
                {button('Quote', () => run('formatBlock', '<blockquote>'), 'Quote')}
                {button('Add a link', () => open({ kind: 'link' }), <><I name="link" />Link</>)}
                {button('Link to a bat', () => open({ kind: 'bat' }), <><I name="tag" />Bat</>)}
                {button('Add a photo', () => { remember(); file.current?.click(); }, <><I name="plus" />Photo</>)}
                {button('Remove the formatting', () => run('removeFormat'), 'Clear')}
                <button type="button" aria-pressed={html} onClick={() => { if (!html) sync(); setAsk(null); setHtml(v => !v); }}>HTML</button>
            </div>
            {ask && ask.kind !== 'bat' && (
                <div className="ws-rte__ask">
                    <input
                        type="text" autoFocus value={answer} onChange={e => setAnswer(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') finish(e); if (e.key === 'Escape') { e.nativeEvent.stopImmediatePropagation(); setAsk(null); } }}
                        placeholder={ask.kind === 'link' ? 'https://… or /product/…' : 'What is on the photo? A few words for Google'}
                        aria-label={ask.kind === 'link' ? 'Address of the link' : 'What is on the photo'}
                    />
                    <button type="button" className="ws-btn ws-btn--small" onClick={() => finish()}>Add</button>
                    {ask.kind === 'link' && <button type="button" className="ws-btn ws-btn--small" onClick={() => setAsk(null)}>Cancel</button>}
                </div>
            )}
            {ask?.kind === 'bat' && (
                <div className="ws-rte__ask">
                    {products.map(p => <button key={p.id} type="button" className="ws-btn ws-btn--small" onMouseDown={e => e.preventDefault()} onClick={() => linkBat(p.id)}>{shortBat(p.name)}</button>)}
                    <button type="button" className="ws-btn ws-btn--small" onClick={() => setAsk(null)}>Cancel</button>
                </div>
            )}
            {note && <p className="ws-rte__note" role="status">{note}</p>}
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/*" hidden onChange={e => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
            {html ? (
                <textarea className="ws-rte__html" value={value} onChange={e => { onTyped(); onChange(e.target.value); }} rows={18} spellCheck={false} aria-label="Article as HTML" />
            ) : (
                <div
                    ref={area} className="ws-rte__area blog-content-body" contentEditable suppressContentEditableWarning
                    role="textbox" aria-multiline="true" aria-label="Article"
                    onInput={() => { onTyped(); sync(); }} onBlur={() => { remember(); sync(); }} onKeyUp={remember} onMouseUp={remember}
                />
            )}
        </div>
    );
};
