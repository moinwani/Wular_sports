import { getCatalog } from './catalogServer';
import { getBlog } from './blogServer';
import { visibleProducts } from './catalog';
import { livePosts } from './blog';
import { USA_CATEGORIES } from './usaCategories';
import { USA_GUIDES, guidePath } from './usaGuides';
import { USA_GUIDES_PATH } from './usaRegion';

/** Fixed pages worth showing to search engines (the rest are built from the catalog and blog) */
export const STATIC_PAGES = [
    '/', '/collection', '/tennis-cricket-bats', '/hard-tennis-bats', '/soft-tennis-bats', '/leather-cricket-bats',
    '/comparison', '/usa', ...USA_CATEGORIES.map(c => c.path), USA_GUIDES_PATH, '/blog', '/about', '/shipping-policy', '/return-policy', '/privacy-policy', '/terms-conditions',
];

/**
 * When what these pages say last really changed. Update a date by hand after a
 * real change to the text, never for a small fix: Google stops trusting a site
 * whose dates move for no reason.
 */
const INDIA_PAGES = '2026-12-25';
const USA_PAGES = '2026-12-24';
export const pageUpdated = (path: string): string | undefined => {
    if (path === '/usa' || path.startsWith('/usa/')) return USA_PAGES;
    if (path === '/shipping-policy') return '2026-12-24';
    if (path === '/' || path === '/collection' || path === '/comparison' || path.startsWith('/product/') || path.endsWith('-bats')) return INDIA_PAGES;
    return undefined;
};

/** Every public page path on the site right now */
export async function allPagePaths(): Promise<string[]> {
    const [catalog, blog] = await Promise.all([getCatalog(), getBlog()]);
    return [...new Set([
        ...STATIC_PAGES,
        ...catalog.categories.map(c => c.path),
        ...visibleProducts(catalog.products).flatMap(p => [`/product/${p.id}`, `/usa/${p.id}`]),
        ...USA_GUIDES.map(g => guidePath(g.slug)),
        ...livePosts(blog.posts).map(p => `/blog/${p.id}`),
    ])];
}
