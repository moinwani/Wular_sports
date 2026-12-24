import type { GetServerSideProps } from 'next';
import { getCatalog } from '../src/lib/catalogServer';
import { getBlog } from '../src/lib/blogServer';
import { visibleProducts } from '../src/lib/catalog';
import { isoDateOf, livePosts } from '../src/lib/blog';
import { STATIC_PAGES } from '../src/lib/sitePages';
import { USA_GUIDES, guidePath } from '../src/lib/usaGuides';

/**
 * The live sitemap: every public page, including products, new categories and
 * blog posts from the admin panel, so Google finds new pages without a redeploy.
 *
 * /sitemap.xml serves this too (rewrite in next.config.mjs). That address is the
 * one submitted in Search Console, and it used to list only the 12 fixed pages.
 *
 * lastmod is given only where we know the real date (articles): Google ignores
 * the field on sites where it changes every day for no reason.
 */

const SITE = 'https://wularsports.com';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
    const [catalog, blog] = await Promise.all([getCatalog(), getBlog()]);
    const urls: { loc: string; lastmod?: string }[] = [
        ...STATIC_PAGES.map(path => ({ loc: path === '/' ? '' : path })),
        ...visibleProducts(catalog.products).flatMap(p => [{ loc: `/product/${p.id}` }, { loc: `/usa/${p.id}` }]),
        ...catalog.categories.filter(c => !c.builtIn).map(c => ({ loc: c.path })),
        ...USA_GUIDES.map(g => ({ loc: guidePath(g.slug), lastmod: g.updated || g.published })),
        ...livePosts(blog.posts).map(p => ({ loc: `/blog/${p.id}`, lastmod: p.modifiedAt || isoDateOf(p) || undefined })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map(u => `  <url><loc>${esc(SITE + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
        .join('\n')}\n</urlset>\n`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    // Fresh within the hour; never cache a stand-in list from a Firestore outage for long
    res.setHeader('Cache-Control', catalog.failed || blog.failed ? 'public, s-maxage=300' : 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.write(xml);
    res.end();
    return { props: {} };
};

export default function ServerSitemap() {
    return null;
}
