import { FC, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { blogAction, discardProductPhoto, uploadProductPhoto } from '../../services/admin';
import { DEFAULT_AUTHOR, ManagedPost, pageTitleFor, readTimeFor, seoChecks, slugify } from '../../lib/blog';
import { I } from './AdminIcon';
import { PhotoThumb } from './PhotoThumb';
import { RichTextEditor } from './RichTextEditor';
import { Dialog, Field, Fold, useAct, useLeave, useUi } from './ui';

const today = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
const noEnter = (e: KeyboardEvent) => { if (e.key === 'Enter') e.preventDefault(); };
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

/** One article: the text first, everything for Google folded away below it */
export const PostEditor: FC<{
    /** null = a new one */
    post: ManagedPost | null;
    categories: string[];
    onSaved: (p: ManagedPost) => void;
    onClose: () => void;
}> = ({ post, categories, onSaved, onClose }) => {
    const isNew = !post;
    const { toast } = useUi();
    const { busy, error, setError, act } = useAct(true);
    const [start] = useState(() => ({
        title: post?.title || '', id: post?.id || '', description: post?.description || '', category: post?.category || 'Guides',
        author: post?.author || DEFAULT_AUTHOR, publishedAt: post?.publishedAt || today(), image: post?.image || '',
        content: post?.content || '', faq: post?.faq || [], seoTitle: post?.seoTitle || '', published: post?.published !== false,
    }));
    const [f, setF] = useState(start);
    const set = (patch: Partial<typeof f>) => setF(old => ({ ...old, ...patch }));
    const [ownAddress, setOwnAddress] = useState(false);
    const [uploading, setUploading] = useState(false);
    const cover = useRef<HTMLInputElement>(null);
    // A cover uploaded here but not saved yet: removed again when the owner closes without saving
    const fresh = useRef('');

    useEffect(() => { if (isNew && !ownAddress) set({ id: slugify(f.title) }); }, [f.title, isNew, ownAddress]);

    // The browser tidies the article's HTML by itself, so only typing in the text counts as a change
    const [typed, setTyped] = useState(false);
    const plain = ({ id: _id, content: _content, ...rest }: typeof f) => JSON.stringify(rest);
    const leave = useLeave(typed || plain(f) !== plain(start), () => {
        if (fresh.current) discardProductPhoto(fresh.current);
        onClose();
    });

    const onCover = async (file?: File) => {
        if (!file) return;
        setError('');
        setUploading(true);
        const r = await uploadProductPhoto(file, `blog-${f.id || 'new'}`).catch(() => ({ url: undefined, error: 'Not uploaded. Check your connection and try again.' }));
        setUploading(false);
        if (!r.url) return setError(r.error || 'The photo wasn’t uploaded.');
        if (fresh.current) discardProductPhoto(fresh.current);
        fresh.current = r.url;
        set({ image: r.url });
    };

    const save = async () => {
        if (busy || uploading) return;
        if (!f.title.trim()) return setError('Give the article a title.');
        const res = await act(() => blogAction('savePost', { isNew, post: f }), '');
        if (!res) return;
        fresh.current = '';
        onSaved(res.post);
        onClose();
        const live = res.post.published !== false;
        toast(live ? 'Saved. It’s on the website now.' : 'Saved as a draft.', live ? () => window.open(`/blog/${res.post.id}`, '_blank', 'noopener') : undefined, 'Open');
    };

    const checks = seoChecks(f);
    const open = checks.filter(c => !c.ok).length;
    const setFaq = (i: number, patch: Partial<{ question: string; answer: string }>) => set({ faq: f.faq.map((x, j) => (j === i ? { ...x, ...patch } : x)) });

    return (
        <Dialog wide title={isNew ? 'Write an article' : 'Change the article'} onClose={leave} onSubmit={save} foot={
            <>
                {error && <p className="ws-bad" role="alert">{error}</p>}
                <label className="ws-check"><input type="checkbox" checked={f.published} onChange={e => set({ published: e.target.checked })} /><span>On the website</span></label>
                <button type="submit" className="ws-btn ws-btn--main" disabled={busy || uploading}>{busy ? 'Saving…' : f.published ? 'Save' : 'Save draft'}</button>
            </>
        }>
            <Field label="Title"><input type="text" value={f.title} onChange={e => set({ title: e.target.value })} onKeyDown={noEnter} placeholder="How to Knock In a Kashmir Willow Bat" data-autofocus={isNew || undefined} /></Field>
            <Field label="Summary" hint={`Shown on the blog page and in Google. ${f.description.length} letters; 110 to 160 is best.`}><textarea rows={2} value={f.description} onChange={e => set({ description: e.target.value })} /></Field>

            <div className="ws-field">
                <span className="ws-field__label">Main photo</span>
                <div className="ws-inline">
                    <PhotoThumb src={f.image} size={64} icon="newspaper" />
                    <button type="button" className="ws-btn" disabled={uploading} onClick={() => cover.current?.click()}>{uploading ? 'Uploading…' : f.image ? 'Change photo' : 'Add a photo'}</button>
                </div>
                <input ref={cover} type="file" accept="image/jpeg,image/png,image/webp,image/*" hidden onChange={e => { onCover(e.target.files?.[0]); e.target.value = ''; }} />
            </div>

            <div className="ws-field">
                <span className="ws-field__label">Article</span>
                <RichTextEditor value={f.content} onChange={content => set({ content })} onTyped={() => setTyped(true)} photoFolder={`blog-${f.id || 'new'}`} />
                <span className="ws-field__hint">{readTimeFor(f.content)}</span>
            </div>

            <Fold title={open ? `Google check: ${open} of ${checks.length} to improve` : 'Google check: all good'}>
                <div className="ws-serp" aria-label="How it looks in Google">
                    <small>wularsports.com › blog › {f.id || '…'}</small>
                    <strong>{cut(pageTitleFor({ title: f.title || 'Your title', seoTitle: f.seoTitle }), 65)}</strong>
                    <p>{cut(f.description || 'Your summary shows up here.', 160)}</p>
                </div>
                <ul className="ws-checks">
                    {checks.map(c => <li key={c.label}><I name={c.ok ? 'check-circle' : 'exclamation-circle'} className={c.ok ? 'ws-good' : 'ws-bad'} /><span>{c.label}{!c.ok && <small>{c.tip}</small>}</span></li>)}
                </ul>
                <Field label="Shorter title, only for Google" hint="Leave empty to use the title above."><input type="text" value={f.seoTitle} onChange={e => set({ seoTitle: e.target.value })} onKeyDown={noEnter} maxLength={70} /></Field>
            </Fold>

            <Fold title={`Questions and answers (${f.faq.length})`}>
                <p className="ws-help">Real questions buyers ask. They’re shown at the end of the article.</p>
                {f.faq.map((q, i) => (
                    <div className="ws-faq" key={i}>
                        <Field label={`Question ${i + 1}`}><input type="text" value={q.question} onChange={e => setFaq(i, { question: e.target.value })} onKeyDown={noEnter} /></Field>
                        <Field label="Answer"><textarea rows={2} value={q.answer} onChange={e => setFaq(i, { answer: e.target.value })} /></Field>
                        <button type="button" className="ws-link" onClick={() => set({ faq: f.faq.filter((_, j) => j !== i) })}><I name="trash" />Remove</button>
                    </div>
                ))}
                <button type="button" className="ws-link" onClick={() => set({ faq: [...f.faq, { question: '', answer: '' }] })}><I name="plus" />Add a question</button>
            </Fold>

            <Fold title="Category, date and web address">
                <div className="ws-two">
                    <Field label="Category"><input type="text" list="ws-blog-categories" value={f.category} onChange={e => set({ category: e.target.value })} onKeyDown={noEnter} /></Field>
                    <Field label="Date shown"><input type="date" value={f.publishedAt} onChange={e => set({ publishedAt: e.target.value })} /></Field>
                    <Field label="Writer"><input type="text" value={f.author} onChange={e => set({ author: e.target.value })} onKeyDown={noEnter} /></Field>
                    <Field label="Link to the main photo"><input type="text" value={f.image} onChange={e => set({ image: e.target.value.trim() })} onKeyDown={noEnter} placeholder="https://…" /></Field>
                </div>
                <datalist id="ws-blog-categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
                {isNew
                    ? <Field label="Web address" hint={`wularsports.com/blog/${f.id || '…'} (can’t be changed later)`}><input type="text" value={f.id} onChange={e => { setOwnAddress(true); set({ id: slugify(e.target.value) }); }} onKeyDown={noEnter} /></Field>
                    : <p className="ws-help">Web address: wularsports.com/blog/{post.id}</p>}
            </Fold>
        </Dialog>
    );
};
