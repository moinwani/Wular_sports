import { FC, useCallback, useEffect, useState } from 'react';
import { AdminCatalog, fetchAdminCatalog, productAction } from '../../services/admin';
import { shortBat } from '../../services/customers';
import { Category, productImages } from '../../lib/catalog';
import type { ProductFull } from '../../types';
import { I } from './AdminIcon';
import { count, inr } from './format';
import { PhotoThumb } from './PhotoThumb';
import { ProductEditor } from './ProductEditor';
import { Card, Chip, Dialog, Empty, Field, Fold, Loading, Menu, Notice, PageHead, useAct, useLeave, useUi } from './ui';
import { useBackToMore } from './useBackToMore';

const NEW_CATEGORY: Partial<Category> = { title: '', navLabel: '', name: '', description: '', h1: '', bodyText: '', keywords: '', showInNav: true };

export const ProductsPage: FC = () => {
    const back = useBackToMore();
    const { ask } = useUi();
    const { busy, act } = useAct();
    const [data, setData] = useState<AdminCatalog | null>(null);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState<ProductFull | 'new' | null>(null);
    const [category, setCategory] = useState<Partial<Category> | null>(null);

    const load = useCallback(() => {
        setError('');
        fetchAdminCatalog().then(setData).catch(e => setError(e.message || 'The products couldn’t be loaded.'));
    }, []);
    useEffect(load, [load]);

    if (!data) {
        return (
            <>
                <PageHead title="Products" back={back} />
                {error ? <Notice tone="red"><p>{error}</p><div className="ws-acts"><button type="button" className="ws-btn" onClick={load}>Try again</button></div></Notice> : <Loading />}
            </>
        );
    }

    const setProducts = (fn: (list: ProductFull[]) => ProductFull[]) => setData(d => d && { ...d, products: fn(d.products), managed: true });
    const { products, categories } = data;

    const move = async (id: string, by: -1 | 1) => {
        const list = [...products];
        const i = list.findIndex(p => p.id === id);
        [list[i], list[i + by]] = [list[i + by], list[i]];
        const ordered = list.map((p, k) => ({ ...p, order: k + 1 }));
        setProducts(() => ordered);
        if (!(await act(() => productAction('reorder', { ids: ordered.map(p => p.id) }), ''))) load();
    };
    const flip = async (p: ProductFull) => {
        const res = await act(() => productAction('saveProduct', { isNew: false, product: { ...p, hidden: !p.hidden } }), `${shortBat(p.name)} is ${p.hidden ? 'on the website again' : 'hidden from the website'}`);
        if (res) setProducts(list => list.map(x => (x.id === p.id ? res.product : x)));
    };
    const remove = async (p: ProductFull) => {
        if (!(await ask({ title: `Delete ${shortBat(p.name)}?`, text: 'It goes off the website for good. Old orders keep their details. To take it off for a while, hide it instead.', yes: 'Delete', danger: true }))) return;
        if (await act(() => productAction('deleteProduct', { id: p.id }), `${shortBat(p.name)} deleted`)) setProducts(list => list.filter(x => x.id !== p.id));
    };
    const removeCategory = async (c: Category) => {
        if (!(await ask({ title: `Delete “${c.title}”?`, text: 'Its page goes off the website.', yes: 'Delete', danger: true }))) return;
        if (await act(() => productAction('deleteCategory', { id: c.id }), `“${c.title}” deleted`)) setData(d => d && { ...d, categories: d.categories.filter(x => x.id !== c.id) });
    };
    const inCategory = (c: Category) => products.filter(p => p.category.includes(c.name)).length;

    return (
        <>
            <PageHead title="Products" back={back} action={<button type="button" className="ws-btn ws-btn--main" onClick={() => setEditing('new')}><I name="plus" />Add product</button>} />
            {!data.photosReady && <Notice tone="amber">Photos can’t be uploaded right now, because photo storage isn’t switched on in Vercel. You can still paste photo links.</Notice>}
            <Card title={count(products.length, 'product')}>
                {products.length ? (
                    <ul className="ws-list">
                        {products.map((p, i) => (
                            <li key={p.id} className="ws-row">
                                <PhotoThumb src={productImages(p)[0]} />
                                <div className="ws-row__text">
                                    <button type="button" className="ws-row__open" onClick={() => setEditing(p)}>{shortBat(p.name)}</button>
                                    <span>{inr(p.price)} {p.originalPrice > p.price && <s>{inr(p.originalPrice)}</s>}</span>
                                    <small>{p.category.join(', ')}</small>
                                </div>
                                <div className="ws-row__side ws-row__side--line">
                                    {p.hidden && <Chip>Hidden</Chip>}
                                    <Menu label={`More for ${shortBat(p.name)}`} items={[
                                        { label: 'Change', icon: 'pen', onPick: () => setEditing(p) },
                                        !p.hidden && { label: 'See it on the website', icon: 'external-link-alt', onPick: () => { window.open(`/product/${p.id}`, '_blank', 'noopener'); } },
                                        i > 0 && { label: 'Move up', icon: 'chevron-up', disabled: busy, onPick: () => move(p.id, -1) },
                                        i < products.length - 1 && { label: 'Move down', icon: 'chevron-down', disabled: busy, onPick: () => move(p.id, 1) },
                                        { label: p.hidden ? 'Show on the website' : 'Hide from the website', icon: p.hidden ? 'eye' : 'eye-slash', disabled: busy, onPick: () => flip(p) },
                                        { label: 'Delete', icon: 'trash', danger: true, disabled: busy, onPick: () => remove(p) },
                                    ]} />
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : <Empty icon="box-open" title="No products yet" />}
            </Card>

            <Card title="Categories" aside={<button type="button" className="ws-btn ws-btn--small" onClick={() => setCategory(NEW_CATEGORY)}><I name="plus" />New category</button>}>
                <ul className="ws-list">
                    {categories.map(c => (
                        <li key={c.id} className="ws-row ws-row--slim">
                            <div className="ws-row__text">
                                <button type="button" className="ws-row__open" onClick={() => setCategory(c)}>{c.title}</button>
                                <small>{count(inCategory(c), 'product')}{c.showInNav ? '' : ' · not in the menu'}</small>
                            </div>
                            <div className="ws-row__side">
                                <Menu label={`More for ${c.title}`} items={[
                                    { label: 'Change', icon: 'pen', onPick: () => setCategory(c) },
                                    { label: 'See it on the website', icon: 'external-link-alt', onPick: () => { window.open(c.path, '_blank', 'noopener'); } },
                                    !c.builtIn && { label: 'Delete', icon: 'trash', danger: true, disabled: busy, onPick: () => removeCategory(c) },
                                ]} />
                            </div>
                        </li>
                    ))}
                </ul>
            </Card>

            {editing && (
                <ProductEditor
                    product={editing === 'new' ? null : editing} categories={categories} photosReady={data.photosReady} onClose={() => setEditing(null)}
                    onSaved={p => setProducts(list => (list.some(x => x.id === p.id) ? list.map(x => (x.id === p.id ? p : x)) : [...list, p]))}
                />
            )}
            {category && (
                <CategoryForm
                    start={category} onClose={() => setCategory(null)}
                    onSaved={saved => setData(d => {
                        if (!d) return d;
                        const old = d.categories.find(c => c.id === saved.id);
                        return {
                            ...d, managed: true,
                            categories: [...d.categories.filter(c => c.id !== saved.id), saved].sort((a, b) => a.order - b.order),
                            // A new name moves its products along
                            products: old && old.name !== saved.name ? d.products.map(p => ({ ...p, category: p.category.map(n => (n === old.name ? saved.name : n)) })) : d.products,
                        };
                    })}
                />
            )}
        </>
    );
};

const CategoryForm: FC<{ start: Partial<Category>; onSaved: (c: Category) => void; onClose: () => void }> = ({ start, onSaved, onClose }) => {
    const [c, setC] = useState(start);
    const set = (patch: Partial<Category>) => setC(old => ({ ...old, ...patch }));
    const isNew = !start.id;
    const { busy, error, setError, act } = useAct(true);
    const leave = useLeave(JSON.stringify(c) !== JSON.stringify(start), onClose);
    const save = async () => {
        if (!c.title?.trim()) return setError('Give the category a name.');
        const res = await act(() => productAction('saveCategory', { isNew, category: c }), `“${c.title}” saved`);
        if (!res) return;
        onSaved(res.category);
        onClose();
    };
    return (
        <Dialog title={isNew ? 'New category' : start.title} onClose={leave} onSubmit={save} foot={
            <>{error && <p className="ws-bad" role="alert">{error}</p>}<button type="submit" className="ws-btn ws-btn--main" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></>
        }>
            <Field label="Name"><input type="text" value={c.title || ''} onChange={e => set({ title: e.target.value })} placeholder="Kids Cricket Bats" maxLength={80} data-autofocus={isNew || undefined} /></Field>
            <Field label="Short name for the menu"><input type="text" value={c.navLabel || ''} onChange={e => set({ navLabel: e.target.value })} placeholder="Kids Bats" maxLength={40} /></Field>
            <Field label="Description" hint="Shown under the heading and in Google."><textarea rows={3} value={c.description || ''} onChange={e => set({ description: e.target.value })} maxLength={400} /></Field>
            <label className="ws-check"><input type="checkbox" checked={c.showInNav !== false} onChange={e => set({ showInNav: e.target.checked })} /><span>Show it in the website’s menu</span></label>
            <Fold title="More for Google">
                <Field label="Main heading on the page"><input type="text" value={c.h1 || ''} onChange={e => set({ h1: e.target.value })} maxLength={140} /></Field>
                <Field label="Longer text on the page"><textarea rows={6} value={c.bodyText || ''} onChange={e => set({ bodyText: e.target.value })} maxLength={4000} /></Field>
                <Field label="Search words" hint="With commas in between."><input type="text" value={c.keywords || ''} onChange={e => set({ keywords: e.target.value })} maxLength={300} /></Field>
            </Fold>
        </Dialog>
    );
};
