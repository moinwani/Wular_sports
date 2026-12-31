/**
 * Links to photos and videos kept in the repo's assets/ folder, served by the
 * jsDelivr CDN.
 *
 * Each link carries the file's fingerprint (?v=…) so a replaced photo shows up
 * straight away. The fingerprints are worked out when the site is built
 * (scripts/asset-versions.mjs → src/data/assetVersions.json) — earlier the
 * visitor's phone asked the GitHub API for the whole file list on every page
 * view, which was slow on mobile data and rate-limited by GitHub.
 */
import ASSET_VERSIONS from '../data/assetVersions.json';
import { photoPath } from '../lib/photos';

const REPO_OWNER = 'moinwani';
const REPO_NAME = 'Wular_sports';
const BRANCH = 'main';
const REPO_PREFIX = `https://cdn.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${BRANCH}/`;

const VERSIONS: Record<string, string> = ASSET_VERSIONS;

export interface AssetFile {
    name: string;
    path: string;
}

/** Files directly inside a repo folder (e.g. 'assets/images/hero/mobile'), in natural order */
export function assetFiles(folder: string): AssetFile[] {
    const prefix = folder.endsWith('/') ? folder : `${folder}/`;
    return Object.keys(VERSIONS)
        .filter(p => p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
        .map(p => ({ name: p.slice(prefix.length), path: p }))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

/**
 * Site link for a repo file (/assets/…?v=<fingerprint>), served by
 * wularsports.com itself — NOT by jsDelivr, so the GitHub repo can be private.
 * <Image> turns it into a resized static file (src/utils/imageLoader.ts); a
 * plain <img> gets a 1200px copy via the /assets/images rewrite in
 * next.config.mjs. Old jsDelivr links (still stored in product data) are
 * converted too; photos uploaded from the admin panel (/api/photo/…) and other
 * outside links are returned unchanged.
 */
export function getCDNUrl(pathOrUrl: string, sha?: string): string {
    if ((/^https?:\/\//.test(pathOrUrl) && !pathOrUrl.startsWith(REPO_PREFIX)) || pathOrUrl.startsWith('/api/photo/')) return pathOrUrl;

    let cleanPath = pathOrUrl.startsWith(REPO_PREFIX) ? pathOrUrl.slice(REPO_PREFIX.length) : pathOrUrl;
    cleanPath = (cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath).split('?')[0];

    const version = (sha || VERSIONS[cleanPath] || '').substring(0, 7);
    const baseUrl = `/${cleanPath}`;
    return version ? `${baseUrl}?v=${version}` : baseUrl;
}

/**
 * The photo's address for other services that fetch it: link previews
 * (og:image), product and article data, the sitemap and AI search tools. Bat
 * photos have one named address (/photos/wular-sports-….jpg, a 1200px JPEG),
 * the same one the pages use (src/components/common/Photo.tsx).
 */
export function sitePhotoUrl(pathOrUrl: string): string {
    const path = photoPath(pathOrUrl);
    return path ? `https://wularsports.com${path}` : photoCopyUrl(pathOrUrl);
}

/**
 * The same photo under /api/photo/repo/…, for photos without a name (logo,
 * share picture). The two Google shopping feeds keep using this address for the
 * bats too: Merchant Center checks a photo again whenever its address changes.
 */
export function photoCopyUrl(pathOrUrl: string): string {
    const url = getCDNUrl(pathOrUrl);
    if (url.startsWith('/assets/')) return `https://wularsports.com/api/photo/repo${url}`;
    return url.startsWith('/') ? `https://wularsports.com${url}` : url;
}
