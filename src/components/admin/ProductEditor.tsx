import { FC, useEffect, useRef, useState } from 'react';
import { discardProductPhoto, productAction, uploadProductPhoto } from '../../services/admin';
import { shortBat } from '../../services/customers';
import { Category, productImages, productSizes, slugify } from '../../lib/catalog';
import type { ProductFull } from '../../types';
import { I } from './AdminIcon';
import { PhotoThumb } from './PhotoThumb';
import { Dialog, Field, Fold, useAct, useLeave, useUi } from './ui';

const SIZES = ['35 inch', '36 inch', 'Size 4', 'Size 5', 'Size 6'];

const swap = <T,>(list: T[], i: number, by: number) => {
    const next = [...list];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    return next;
};

/** One product: photos, price, sizes and texts */
export const ProductEditor: FC<{
    /** null = a new one */
    product: ProductFull | null;
    categories: Category[];
    photosReady: boolean;
    onSaved: (p: ProductFull) => void;
    onClose: () => void;
}> = ({ product, categories, photosReady, onSaved, onClose }) => {
    const isNew = !product;
    const { toast } = useUi();
    const { busy, error, setError, act } = useAct(true);
    const [start] = useState(() => ({
        name: product?.name || '', id: product?.id || '', sku: product?.sku || '',
        price: product ? String(product.price) : '', was: product && product.originalPrice > product.price ? String(product.originalPrice) : '',
        category: product?.category || [], sizes: product ? productSizes(product) : ['35 inch', '36 inch'],
        description: product?.description || '', specs: product?.specs?.length ? product.specs : [''],
        images: product ? productImages(product) : [], videoUrl: product?.videoUrl || '', visible: !product?.hidden,
    }));
    const [f, setF] = useState(start);
    const set = (patch: Partial<typeof f>) => setF(old => ({ ...old, ...patch }));
    const [ownAddress, setOwnAddress] = useState(false);
    const [otherSize, setOtherSize] = useState('');
    const [link, setLink] = useState('');
    const [uploading, setUploading] = useState('');
    const file = useRef<HTMLInputElement>(null);
    // Photos uploaded here but not saved yet: removed again when the owner closes without saving
    const fresh = useRef(new Set<string>());

    // The web address of a new product follows its name until it's typed by hand
    useEffect(() => { if (isNew && !ownAddress) set({ id: slugify(f.name) }); }, [f.name, isNew, ownAddress]);

    const leave = useLeave(JSON.stringify({ ...f, id: '' }) !== JSON.stringify({ ...start, id: '' }), () => {
        fresh.current.forEach(u => discardProductPhoto(u));
        onClose();
    });

    const onFiles = async (files: FileList | null) => {
        if (!files?.length) return;
        setError('');
        const list = Array.from(files).slice(0, 20);
        const problems: string[] = [];
        for (let i = 0; i < list.length; i++) {
            setUploading(list.length > 1 ? `Uploading ${i + 1} of ${list.length}…` : 'Uploading…');
            const r = await uploadProductPhoto(list[i], f.id || 'new', f.name).catch(() => ({ url: undefined, error: 'not uploaded, check your connection' }));
            if (r.url) {
                fresh.current.add(r.url);
                setF(old => ({ ...old, images: [...old.images, r.url!] }));
            } else problems.push(`${list[i].name}: ${r.error}`);
        }
        setUploading('');
        if (problems.length) setError(problems.join('. '));
    };
    const removePhoto = (url: string) => {
        set({ images: f.images.filter(u => u !== url) });
        if (fresh.current.delete(url)) discardProductPhoto(url);
    };
    const addSize = () => {
        const s = otherSize.trim();
        if (s && !f.sizes.includes(s)) set({ sizes: [...f.sizes, s] });
        setOtherSize('');
    };
    const toggle = (list: string[], x: string) => (list.includes(x) ? list.filter(y => y !== x) : [...list, x]);

    const save = async () => {
        if (busy || uploading) return;
        const problem = !f.images.length ? 'Add at least one photo.'
            : !f.name.trim() ? 'Give the product a name.'
                : !(Number(f.price) > 0) ? 'Enter the price.'
                    : f.was && Number(f.was) < Number(f.price) ? 'The crossed-out price must be higher than the price.'
                        : !f.category.length ? 'Choose a category.' : '';
        setError(problem);
        if (problem) return;
        const res = await act(() => productAction('saveProduct', {
            isNew,
            product: {
                ...(product || {}), id: f.id, name: f.name, sku: f.sku, price: Number(f.price), originalPrice: Number(f.was || f.price),
                category: f.category, sizes: f.sizes, description: f.description, specs: f.specs.map(s => s.trim()).filter(Boolean),
                image: f.images, videoUrl: f.videoUrl, hidden: !f.visible,
            },
        }), '');
        if (!res) return;
        fresh.current.clear();
        onSaved(res.product);
        onClose();
        toast(!f.visible ? 'Saved. It’s hidden from the website.' : res.refreshFailed?.length ? 'Saved. The website shows it within 10 minutes.' : 'Saved. The website shows it now.',
            f.visible ? () => window.open(`/product/${res.product.id}`, '_blank', 'noopener') : undefined, 'Open');
    };

    const cheaper = Number(f.was) > Number(f.price) && Number(f.price) > 0 ? Math.round(((Number(f.was) - Number(f.price)) / Number(f.was)) * 100) : 0;
    const noEnter = (then?: () => void) => (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); then?.(); } };

    return (
        <Dialog wide title={isNew ? 'Add a product' : shortBat(product.name)} onClose={leave} onSubmit={save} foot={
            <>{error && <p className="ws-bad" role="alert">{error}</p>}<button type="submit" className="ws-btn ws-btn--main" disabled={busy || !!uploading}>{busy ? 'Saving…' : 'Save'}</button></>
        }>
            <h3>Photos</h3>
            <p className="ws-help">The first photo is the main one.</p>
            <ul className="ws-photos">
                {f.images.map((url, i) => (
                    <li key={url}>
                        <PhotoThumb src={url} size={104} alt={`Photo ${i + 1}`} />
                        <span className="ws-photos__acts">
                            <button type="button" className="ws-iconbtn" disabled={i === 0} aria-label={`Move photo ${i + 1} forward`} onClick={() => set({ images: swap(f.images, i, -1) })}><I name="chevron-left" /></button>
                            <button type="button" className="ws-iconbtn" aria-label={`Remove photo ${i + 1}`} onClick={() => removePhoto(url)}><I name="trash" /></button>
                            <button type="button" className="ws-iconbtn" disabled={i === f.images.length - 1} aria-label={`Move photo ${i + 1} back`} onClick={() => set({ images: swap(f.images, i, 1) })}><I name="chevron-right" /></button>
                        </span>
                    </li>
                ))}
                <li><button type="button" className="ws-photos__add" disabled={!photosReady || !!uploading} onClick={() => file.current?.click()}><I name="plus" />{uploading || 'Add photos'}</button></li>
            </ul>
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/*" multiple hidden onChange={e => { onFiles(e.target.files); e.target.value = ''; }} />

            <h3>Name and price</h3>
            <Field label="Name"><input type="text" value={f.name} onChange={e => set({ name: e.target.value })} onKeyDown={noEnter()} placeholder="Thunder Edition — Kashmiri Willow Hard Tennis Bat" maxLength={140} /></Field>
            <div className="ws-two">
                <Field label="Price, ₹"><input type="text" inputMode="numeric" value={f.price} onChange={e => set({ price: e.target.value.replace(/\D/g, '') })} onKeyDown={noEnter()} /></Field>
                <Field label="Crossed-out price, ₹" hint={cheaper ? `The website says “Save ${cheaper}%”.` : 'Leave empty to show one price only.'}><input type="text" inputMode="numeric" value={f.was} onChange={e => set({ was: e.target.value.replace(/\D/g, '') })} onKeyDown={noEnter()} /></Field>
            </div>
            <label className="ws-check"><input type="checkbox" checked={f.visible} onChange={e => set({ visible: e.target.checked })} /><span>Show it on the website</span></label>

            <h3>Category</h3>
            <div className="ws-picks" role="group" aria-label="Category">
                {categories.map(c => <label key={c.id}><input type="checkbox" checked={f.category.includes(c.name)} onChange={() => set({ category: toggle(f.category, c.name) })} /><span>{c.title}</span></label>)}
            </div>

            <h3>Sizes to choose from</h3>
            <div className="ws-picks" role="group" aria-label="Sizes">
                {[...new Set([...SIZES, ...f.sizes])].map(s => <label key={s}><input type="checkbox" checked={f.sizes.includes(s)} onChange={() => set({ sizes: toggle(f.sizes, s) })} /><span>{s}</span></label>)}
            </div>
            <div className="ws-inline">
                <input type="text" value={otherSize} onChange={e => setOtherSize(e.target.value)} onKeyDown={noEnter(addSize)} placeholder="Another size" aria-label="Another size" maxLength={30} />
                <button type="button" className="ws-btn" disabled={!otherSize.trim()} onClick={addSize}>Add</button>
            </div>
            <p className="ws-help">{f.sizes.length > 1 ? 'Buyers must choose one.' : f.sizes.length ? `Every order is for ${f.sizes[0]}.` : 'Buyers aren’t asked for a size.'}</p>

            <h3>Texts</h3>
            <Field label="Description" hint="An empty line starts a new paragraph."><textarea rows={8} value={f.description} onChange={e => set({ description: e.target.value })} maxLength={6000} /></Field>
            <div className="ws-field" role="group" aria-label="Details">
                <span className="ws-field__label">Details</span>
                <span className="ws-field__hint">One on each line, like “Weight: 980–1100 grams”.</span>
                {f.specs.map((s, i) => (
                    <div className="ws-inline" key={i}>
                        <input type="text" value={s} onChange={e => set({ specs: f.specs.map((x, j) => (j === i ? e.target.value : x)) })} onKeyDown={noEnter(() => set({ specs: [...f.specs, ''] }))} aria-label={`Detail ${i + 1}`} maxLength={200} />
                        <button type="button" className="ws-iconbtn" disabled={i === 0} aria-label={`Move detail ${i + 1} up`} onClick={() => set({ specs: swap(f.specs, i, -1) })}><I name="chevron-up" /></button>
                        <button type="button" className="ws-iconbtn" aria-label={`Remove detail ${i + 1}`} onClick={() => set({ specs: f.specs.length > 1 ? f.specs.filter((_, j) => j !== i) : [''] })}><I name="trash" /></button>
                    </div>
                ))}
                <button type="button" className="ws-link" onClick={() => set({ specs: [...f.specs, ''] })}><I name="plus" />Add a line</button>
            </div>

            <Fold title="Video, web address and more">
                <Field label="YouTube link"><input type="url" value={f.videoUrl} onChange={e => set({ videoUrl: e.target.value.trim() })} onKeyDown={noEnter()} placeholder="https://www.youtube.com/shorts/…" /></Field>
                {isNew
                    ? <Field label="Web address" hint={`wularsports.com/product/${f.id || '…'} (can’t be changed later)`}><input type="text" value={f.id} onChange={e => { setOwnAddress(true); set({ id: slugify(e.target.value) }); }} onKeyDown={noEnter()} /></Field>
                    : <p className="ws-help">Web address: wularsports.com/product/{product.id}</p>}
                <Field label="Your own product number"><input type="text" value={f.sku} onChange={e => set({ sku: e.target.value })} onKeyDown={noEnter()} placeholder="WS-THUNDER" maxLength={40} /></Field>
                <div className="ws-inline">
                    <input type="url" value={link} onChange={e => setLink(e.target.value.trim())} onKeyDown={noEnter()} placeholder="Link to a photo, https://…" aria-label="Link to a photo" />
                    <button type="button" className="ws-btn" disabled={!/^https:\/\/\S+\.\S/.test(link) || f.images.includes(link)} onClick={() => { set({ images: [...f.images, link] }); setLink(''); }}>Add photo</button>
                </div>
            </Fold>
        </Dialog>
    );
};
