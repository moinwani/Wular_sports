import { blogForPage } from './blogServer';
import { livePosts } from './blog';
import type { Guide } from './seoContent';

/**
 * Blog posts to link from a category page as "Buying guides" (newest first).
 * Server-side only — used in getStaticProps. Links from category pages to the
 * guides, and from the guides back to the bats, help both rank.
 */
export async function guidesFor(pattern: RegExp, max = 4, pinned: string[] = []): Promise<Guide[]> {
    const { posts } = await blogForPage();
    const live = livePosts(posts);
    // Pinned "best …" guides first (when they exist), then the newest matching posts
    const first = pinned.map(id => live.find(p => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
    const rest = live.filter(p => pattern.test(p.title) && !pinned.includes(p.id));
    return [...first, ...rest]
        .slice(0, Math.max(max, first.length))
        .map(p => ({ id: p.id, title: p.title }));
}

/** Exactly these posts, in this order (a retired post is simply left out) */
export async function guidesByIds(ids: string[]): Promise<Guide[]> {
    const { posts } = await blogForPage();
    const live = livePosts(posts);
    return ids
        .map(id => live.find(p => p.id === id))
        .filter((p): p is NonNullable<typeof p> => !!p)
        .map(p => ({ id: p.id, title: p.title }));
}
