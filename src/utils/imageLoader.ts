/**
 * Custom <Image> loader: serves resized photos WITHOUT Vercel Image
 * Optimization (metered on the free plan).
 *
 * - Photos kept in the repo (assets/images/…, normally linked via jsDelivr)
 *   → static files made at build time by scripts/resize-images.mjs:
 *   /img/<path>-<width>.webp
 * - Photos uploaded from the admin panel (/api/photo/products/…) → resized on
 *   the fly by that route (?w=…) and cached by the CDN for a year.
 * - Anything else (e.g. YouTube thumbnails) is used as it is.
 *
 * WIDTHS must match scripts/resize-images.mjs and next.config.mjs
 * (images.deviceSizes + images.imageSizes).
 */
const WIDTHS = [128, 256, 384, 640, 828, 1200, 1600];
const REPO_PREFIX = 'https://cdn.jsdelivr.net/gh/moinwani/Wular_sports@main/';

const fit = (width: number) => WIDTHS.find(w => w >= width) ?? WIDTHS[WIDTHS.length - 1];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
    const w = fit(width);
    let path = '';
    if (src.startsWith(REPO_PREFIX)) path = src.slice(REPO_PREFIX.length);
    else if (src.startsWith('/assets/images/')) path = src.slice(1);
    if (path) {
        const [file, query] = path.split('?');
        if (/^assets\/images\/.+\.(jpe?g|png|webp)$/i.test(file)) {
            const version = new URLSearchParams(query || '').get('v');
            return `/img/${file.slice('assets/images/'.length).replace(/\.[^.]+$/, '')}-${w}.webp${version ? `?v=${version}` : ''}`;
        }
    }
    if (src.startsWith('/api/photo/products/')) return `${src.split('?')[0]}?w=${w}`;
    return src;
}
