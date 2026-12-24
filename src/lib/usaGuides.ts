import type { ProductFull } from '../types';
import { visibleProducts } from './catalog';
import { type Faq, shortName } from './seoContent';
import { USA_DELIVERY_USD, USA_PATH, deliveredUsd, usWeight, usaSpecs, usdRange } from './usa';
import { USA_GUIDES_PATH } from './usaRegion';
import { BUYING_GUIDES } from '../data/usaGuidesBuying';
import { BAT_GUIDES } from '../data/usaGuidesBats';
import { PLAYING_GUIDES } from '../data/usaGuidesPlaying';

/**
 * The articles for US players at /usa/guides. Server-side only: pages call
 * these from getStaticProps, so visitors download one article, not all of them.
 *
 * Texts are in src/data/usaGuides*.ts. Dollar prices, weights and bat names are
 * never typed there: the marks below are replaced from the live catalog, so an
 * article is right again within minutes of a price change in Admin.
 *
 *   {bat:legacy2} {bat:leather|our leather ball bat}   a link to the bat
 *   {price:legacy2} {delivered:hard} {weight:ak47}      $38 · $56 to $68 · 1 lb 13 oz to …
 *   {delivery}                                          $25
 *   [[bats:legacy1=Why this one;knight]]                bats with photo, price and buy links
 *   [[table:legacy1,knight]]                            the same bats side by side
 */
export interface UsaGuide {
    slug: string;
    /** The heading on the page */
    title: string;
    /** For Google, without the brand (added after it) */
    seoTitle: string;
    description: string;
    photo: string;
    photoAlt: string;
    /** 40–60 words that answer the question by themselves: what Google and AI assistants quote */
    answer: string;
    content: string;
    faq: Faq[];
    sources?: { label: string; url: string }[];
    /** YYYY-MM-DD */
    published: string;
    updated?: string;
}

export const GUIDE_GROUPS: { name: string; guides: UsaGuide[] }[] = [
    { name: 'Buying a bat', guides: BUYING_GUIDES },
    { name: 'Bats explained', guides: BAT_GUIDES },
    { name: 'Playing cricket in the USA', guides: PLAYING_GUIDES },
];
export const USA_GUIDES: UsaGuide[] = GUIDE_GROUPS.flatMap(g => g.guides);
export const guidePath = (slug: string) => `${USA_GUIDES_PATH}/${slug}`;

export interface GuideLink { slug: string; title: string; description?: string }

/** These guides as links, in this order */
export const guideLinks = (slugs: string[]): GuideLink[] =>
    slugs.map(s => USA_GUIDES.find(g => g.slug === s)).filter((g): g is UsaGuide => !!g).map(g => ({ slug: g.slug, title: g.title }));

const BATS: Record<string, string> = {
    leather: 'standard-leather-bat',
    knight: 'knight-edition-kashmiri-willow-hard-tennis-bat',
    legacy2: 'legacy-edition-2.0',
    legacy1: 'legacy-edition',
    bahubali: 'bahubali-edition',
    ak47: 'ak-47-honeycomb',
};
const GROUPS: Record<string, string> = { hard: 'Hard Tennis', soft: 'Soft Tennis' };

/** Every guide by subject. Descriptions carry live prices, so they come from the finished pages */
export const guideGroups = (catalog: ProductFull[]): { name: string; guides: GuideLink[] }[] =>
    GUIDE_GROUPS.map(g => ({
        name: g.name,
        guides: g.guides.map(x => ({ slug: x.slug, title: x.title, description: guidePage(x.slug, catalog)!.description })),
    }));

/** "AK-47 Edition (Honeycomb Scoop)" → "AK-47 Edition" */
export const batName = (p: ProductFull) => shortName(p).replace(/\s*\(.*\)$/, '');

const find = (alias: string, products: ProductFull[]) => products.filter(p =>
    alias === 'all' || p.id === BATS[alias] || p.category.includes(GROUPS[alias]));

/** Replaces the {marks}. As plain text for questions and answers, with links in the article itself */
const fill = (text: string, products: ProductFull[], links: boolean): string =>
    text.replace(/\{(delivery|bat|price|delivered|weight)(?::(\w+))?(?:\|([^}]*))?\}/g, (_, mark, alias, label) => {
        if (mark === 'delivery') return `$${USA_DELIVERY_USD}`;
        const bats = find(alias, products);
        // A bat that is no longer sold: the sentence still reads, and the link goes to the shop
        if (mark === 'bat') {
            const name = label || (bats[0] ? batName(bats[0]) : 'our Kashmir willow bat');
            return links ? `<a href="${USA_PATH}${bats[0] ? `/${bats[0].id}` : ''}">${name}</a>` : name;
        }
        if (!bats.length) return mark === 'weight' ? 'the weight listed in our shop' : 'the price listed in our shop';
        return mark === 'weight' ? usWeight(bats)?.imperial || '' : usdRange(bats, mark === 'price' ? undefined : deliveredUsd);
    });

const batTable = (aliases: string[], products: ProductFull[]): string => {
    const rows = aliases.flatMap(a => find(a, products)).map(p => {
        const spec = Object.fromEntries(usaSpecs(p));
        // On a phone each bat becomes its own block, with these labels
        return `<tr><th scope="row"><a href="${USA_PATH}/${p.id}">${batName(p)}</a></th><td data-label="Weight">${usWeight([p])?.imperial || ''}</td><td data-label="Edges">${spec.Edges || 'Ask us'}</td><td data-label="Back">${spec.Back || ''}</td><td data-label="With delivery">$${deliveredUsd(p.price)}</td></tr>`;
    });
    return rows.length ? `<table class="usa-table usa-compare"><thead><tr><th scope="col">Bat</th><th scope="col">Weight</th><th scope="col">Edges</th><th scope="col">Back</th><th scope="col">With delivery</th></tr></thead><tbody>${rows.join('')}</tbody></table>` : '';
};

/** A stretch of the article: HTML, or bats to show with photos and buy links */
export type GuidePart = string | { bats: { id: string; note: string }[] };

export interface GuidePage extends Pick<UsaGuide, 'slug' | 'title' | 'seoTitle' | 'description' | 'photo' | 'photoAlt' | 'published' | 'faq'> {
    group: string;
    updated: string;
    answer: string;
    parts: GuidePart[];
    sources: { label: string; url: string }[];
    related: GuideLink[];
    words: number;
}

/** One guide, ready to show, or null if there is no such guide */
export function guidePage(slug: string, catalog: ProductFull[]): GuidePage | null {
    const group = GUIDE_GROUPS.find(g => g.guides.some(x => x.slug === slug));
    const guide = group?.guides.find(x => x.slug === slug);
    if (!group || !guide) return null;
    const products = visibleProducts(catalog);

    const parts: GuidePart[] = guide.content.trim().split(/(\[\[[^\]]+\]\])/).flatMap((piece): GuidePart[] => {
        const block = piece.match(/^\[\[(bats|table):(.+)\]\]$/);
        if (!block) return piece.trim() ? [piece] : [];
        if (block[1] === 'table') return [batTable(block[2].split(','), products)];
        const bats = block[2].split(';').flatMap(entry => {
            const [alias, note = ''] = entry.split('=');
            return find(alias.trim(), products).map(p => ({ id: p.id, note: fill(note.trim(), products, false) }));
        });
        return bats.length ? [{ bats }] : [];
    }).map(part => (typeof part === 'string'
        ? fill(part, products, true)
            // Wide tables scroll inside their own box on a phone (the bat table has its own phone layout)
            .replace(/<table>[\s\S]*?<\/table>/g, '<div class="usa-scroll">$&</div>')
            // Other websites open in a new tab
            .replace(/<a href="(https?:\/\/[^"]+)">/g, '<a href="$1" target="_blank" rel="noopener">')
        : part));

    // The next four guides of the same group (going round), so every guide is linked from several others
    const at = group.guides.indexOf(guide);
    const related = [...group.guides.slice(at + 1), ...group.guides.slice(0, at)].slice(0, 4);

    return {
        slug, title: guide.title, seoTitle: guide.seoTitle, description: fill(guide.description, products, false),
        photo: guide.photo, photoAlt: guide.photoAlt, published: guide.published, updated: guide.updated || guide.published,
        group: group.name,
        answer: fill(guide.answer, products, false),
        parts,
        faq: guide.faq.map(f => ({ question: f.question, answer: fill(f.answer, products, false) })),
        sources: guide.sources || [],
        related: guideLinks(related.map(g => g.slug)),
        words: parts.filter((p): p is string => typeof p === 'string').join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
    };
}
