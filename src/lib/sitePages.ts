import { getCatalog } from './catalogServer';
import { getBlog } from './blogServer';
import { visibleProducts } from './catalog';
import { livePosts } from './blog';
import { USA_CATEGORIES } from './usaCategories';
import { USA_GUIDES, guidePath } from './usaGuides';
import { GULF_SHOPS, USA_GUIDES_PATH, batPages, shopAt } from './usaRegion';

/** Fixed pages worth showing to search engines (the rest are built from the catalog and blog) */
export const STATIC_PAGES = [
    '/', '/collection', '/tennis-cricket-bats', '/hard-tennis-bats', '/soft-tennis-bats', '/leather-cricket-bats',
    '/comparison', '/usa', ...USA_CATEGORIES.map(c => c.path), USA_GUIDES_PATH, ...GULF_SHOPS.map(s => s.path), '/blog', '/about', '/shipping-policy', '/return-policy', '/privacy-policy', '/terms-conditions',
];

/**
 * When what these pages say last really changed. Update a date by hand after a
 * real change to the text or to the data for search engines, never for a small
 * fix: Google stops trusting a site whose dates move for no reason.
 */
/** The page of a bat, in every shop. 31 Dec: its photos got names, addresses and descriptions of their own */
export const BAT_PAGES = '2026-12-31';
const INDIA_PAGES = '2026-12-25';
const USA_PAGES = '2026-12-29';
const GULF_PAGES = '2026-12-30';
export const pageUpdated = (path: string): string | undefined => {
    const shop = shopAt(path);
    if (shop !== 'in') return shop === 'us' ? USA_PAGES : GULF_PAGES;
    if (path === '/shipping-policy') return '2026-12-30';
    if (path === '/' || path === '/collection' || path === '/comparison' || path.endsWith('-bats')) return INDIA_PAGES;
    return undefined;
};

/** Every public page path on the site right now */
export async function allPagePaths(): Promise<string[]> {
    const [catalog, blog] = await Promise.all([getCatalog(), getBlog()]);
    return [...new Set([
        ...STATIC_PAGES,
        ...catalog.categories.map(c => c.path),
        ...visibleProducts(catalog.products).flatMap(p => batPages(p.id)),
        ...USA_GUIDES.map(g => guidePath(g.slug)),
        ...livePosts(blog.posts).map(p => `/blog/${p.id}`),
    ])];
}
