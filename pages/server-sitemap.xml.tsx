import type { GetServerSideProps } from 'next';
import { getCatalog } from '../src/lib/catalogServer';
import { getBlog } from '../src/lib/blogServer';
import { productImages, visibleProducts } from '../src/lib/catalog';
import { isoDateOf, livePosts } from '../src/lib/blog';
import { BAT_PAGES, STATIC_PAGES, pageUpdated } from '../src/lib/sitePages';
import { USA_GUIDES, guidePath } from '../src/lib/usaGuides';
import { batPages } from '../src/lib/usaRegion';
import { sitePhotoUrl } from '../src/services/githubService';

/**
 * The live sitemap: every public page, including products, new categories and
 * blog posts from the admin panel, so Google finds new pages without a redeploy.
 *
 * /sitemap.xml serves this too (rewrite in next.config.mjs). That address is the
 * one submitted in Search Console, and it used to list only the 12 fixed pages.
 *
 * lastmod is given only where we know the real date (articles, and the pages in
 * pageUpdated): Google ignores the field on sites where it changes every day for
 * no reason. Bat photos and article covers are listed under their page, because
 * a crawler that never swipes a gallery sees only its first photos.
 */

const SITE = 'https://wularsports.com';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Entry { loc: string; lastmod?: string; images?: string[] }
const page = (path: string): Entry => ({ loc: path === '/' ? '' : path, lastmod: pageUpdated(path) });

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
    const [catalog, blog] = await Promise.all([getCatalog(), getBlog()]);
    const urls: Entry[] = [
        ...STATIC_PAGES.map(page),
        ...visibleProducts(catalog.products).flatMap(p => batPages(p.id).map((loc): Entry => ({ loc, lastmod: BAT_PAGES, images: productImages(p) }))),
        ...catalog.categories.filter(c => !c.builtIn).map(c => page(c.path)),
        ...USA_GUIDES.map(g => ({ loc: guidePath(g.slug), lastmod: g.updated || g.published, images: [g.photo] })),
        ...livePosts(blog.posts).map(p => ({ loc: `/blog/${p.id}`, lastmod: p.modifiedAt || isoDateOf(p) || undefined, images: [p.image] })),
    ];
    const image = (src: string) => `<image:image><image:loc>${esc(sitePhotoUrl(src))}</image:loc></image:image>`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls
        .map(u => `  <url><loc>${esc(SITE + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${(u.images || []).filter(Boolean).map(image).join('')}</url>`)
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
