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
