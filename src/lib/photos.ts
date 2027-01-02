import PHOTOS_BY_BAT from '../data/photos.json';

/**
 * The name and the description of every bat photo (src/data/photos.json).
 *
 * Picture searches (Google, Bing and the ones AI tools use) go by a photo's file
 * name, its description and the words around it. The phone's own names
 * ("IMG_7834", "photo_607808…") say nothing, so each photo has a name with our
 * brand and the bat in it, and one address for the whole site: page, link
 * previews, product data and sitemap.
 *
 * In photos.json each bat has the id of its page and its photos, by file name, because the same photo
 * is stored under several addresses: [last part of its address, what it shows].
 * Written by looking at the photos: describe only what can be seen.
 * scripts/resize-images.mjs makes the files. A photo that isn't listed keeps
 * its old address and gets the name of the bat as its description.
 */
const BATS: Record<string, { bat: string; page: string; file: string; photos: Record<string, string[]> }> = PHOTOS_BY_BAT;

const NAMED = new Map(Object.values(BATS).flatMap(({ bat, page, file, photos }) =>
    Object.entries(photos).map(([name, [view, shows]]) =>
        [name, { page, path: `/photos/${file}-${view}.jpg`, alt: `Wular Sports ${bat}: ${shows}` }] as const)));

const named = (src: string) => NAMED.get(src.split(/[?#]/)[0].split('/').pop() || '');

/** The photo's one address for search engines and link previews, from any address it has; undefined for a photo that has none */
export const photoPath = (src: string): string | undefined =>
    // A photo uploaded in Admin that isn't listed yet: its own address, without the size
    named(src)?.path ?? (src.startsWith('/api/photo/products/') ? src.split('?')[0] : undefined);

/** Description of a photo from any of its addresses, or the fallback when it has none */
export const photoAlt = (src: string, fallback: string): string => named(src)?.alt || fallback;

/** The id of the bat on a photo, from any address of the photo; undefined when it isn't listed */
export const photoBat = (src: string): string | undefined => named(src)?.page;
