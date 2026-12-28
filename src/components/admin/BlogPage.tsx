import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { blogAction, fetchAdminBlog } from '../../services/admin';
import type { ManagedPost } from '../../lib/blog';
import { I } from './AdminIcon';
import { shortDate } from './format';
import { PhotoThumb } from './PhotoThumb';
import { PostEditor } from './PostEditor';
import { Card, Chip, Empty, Facts, Loading, Menu, Notice, PageHead, Search, Tabs, useAct, useMore, useUi } from './ui';
import { useBackToMore } from './useBackToMore';

type Group = 'all' | 'live' | 'draft';
const isDraft = (p: ManagedPost) => p.published === false;

export const BlogPage: FC = () => {
    const back = useBackToMore();
    const { ask } = useUi();
    const { busy, act } = useAct();
    const [posts, setPosts] = useState<ManagedPost[] | null>(null);
    const [error, setError] = useState('');
    const [group, setGroup] = useState<Group>('all');
    const [term, setTerm] = useState('');
    const [editing, setEditing] = useState<ManagedPost | 'new' | null>(null);

    const load = useCallback(() => {
        setError('');
        fetchAdminBlog().then(d => setPosts(d.posts)).catch(e => setError(e.message || 'The articles couldn’t be loaded.'));
    }, []);
    useEffect(load, [load]);

    const list = useMemo(() => {
        const words = term.toLowerCase().trim().split(/\s+/).filter(Boolean);
        return (posts || []).filter(p => (group === 'all' || isDraft(p) === (group === 'draft')) && words.every(w => `${p.title} ${p.category}`.toLowerCase().includes(w)));
    }, [posts, group, term]);
    const { rows, more } = useMore(list, 20, `${group}|${term}`);

    if (!posts) {
        return (
            <>
                <PageHead title="Blog" back={back} />
                {error ? <Notice tone="red"><p>{error}</p><div className="ws-acts"><button type="button" className="ws-btn" onClick={load}>Try again</button></div></Notice> : <Loading />}
            </>
        );
    }

    const drafts = posts.filter(isDraft).length;
    const keep = (p: ManagedPost) => setPosts(old => {
        const next = old!.some(x => x.id === p.id) ? old!.map(x => (x.id === p.id ? p : x)) : [p, ...old!];
        return next.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
    });
    const remove = async (p: ManagedPost) => {
        if (!(await ask({ title: 'Delete this article?', text: `“${p.title}” goes off the website for good.`, yes: 'Delete', danger: true }))) return;
        if (await act(() => blogAction('deletePost', { id: p.id }), 'Article deleted')) setPosts(old => old!.filter(x => x.id !== p.id));
    };

    return (
        <>
            <PageHead title="Blog" back={back} action={<button type="button" className="ws-btn ws-btn--main" onClick={() => setEditing('new')}><I name="pen" />Write</button>}>
                <Search value={term} onChange={setTerm} placeholder="Search your articles" />
                {drafts > 0 && <Tabs label="Which articles" value={group} onChange={setGroup} items={[{ id: 'all', label: 'All', count: posts.length }, { id: 'live', label: 'On the website', count: posts.length - drafts }, { id: 'draft', label: 'Drafts', count: drafts }]} />}
            </PageHead>
            <Card>
                {rows.length ? (
                    <>
                        <ul className="ws-list">
                            {rows.map(p => (
                                <li key={p.id} className="ws-row">
                                    <PhotoThumb src={p.image} icon="newspaper" />
                                    <div className="ws-row__text">
                                        <button type="button" className="ws-row__open" onClick={() => setEditing(p)}>{p.title}</button>
                                        <small><Facts of={[p.category, p.publishedAt ? shortDate(p.publishedAt) : p.date]} /></small>
                                    </div>
                                    <div className="ws-row__side ws-row__side--line">
                                        {isDraft(p) && <Chip>Draft</Chip>}
                                        <Menu label={`More for “${p.title}”`} items={[
                                            { label: 'Change', icon: 'pen', onPick: () => setEditing(p) },
                                            !isDraft(p) && { label: 'See it on the website', icon: 'external-link-alt', onPick: () => { window.open(`/blog/${p.id}`, '_blank', 'noopener'); } },
                                            { label: 'Delete', icon: 'trash', danger: true, disabled: busy, onPick: () => remove(p) },
                                        ]} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                        {more}
                    </>
                ) : <Empty icon="newspaper" title={term ? `Nothing found for “${term.trim()}”` : 'No articles here'} />}
            </Card>
            {editing && (
                <PostEditor
                    post={editing === 'new' ? null : editing} categories={[...new Set(posts.map(p => p.category).filter(Boolean))].sort()}
                    onSaved={keep} onClose={() => setEditing(null)}
                />
            )}
        </>
    );
};
