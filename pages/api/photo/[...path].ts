import type { NextApiRequest, NextApiResponse } from 'next';
import { Readable } from 'stream';
import { get } from '@vercel/blob';

/**
 * Serves product photos from a private Vercel Blob store
 * (/api/photo/products/<id>/<file>). Photo names carry a random suffix and
 * never change, so they're cached for a year by browsers and Vercel's CDN.
 *
 * /api/photo/repo/assets/images/<file>?v=<fingerprint> serves a photo kept in
 * the repo (normally on jsDelivr) from the site's own address, as a 1200px
 * JPEG/PNG. Link previews, Google and AI search tools fetch photos from here
 * (see sitePhotoUrl) — they had trouble with jsDelivr and /_next/image.
 */
const REPO_CDN = 'https://cdn.jsdelivr.net/gh/moinwani/Wular_sports@main/';

async function repoPhoto(file: string, req: NextApiRequest, res: NextApiResponse) {
    if (!/^assets\/images\/[\w.\/-]+\.(jpe?g|png|webp)$/i.test(file) || file.includes('..')) return res.status(404).end();
    const v = typeof req.query.v === 'string' && /^[0-9a-f]{7,40}$/.test(req.query.v) ? req.query.v : '';
    const source = `${REPO_CDN}${file}${v ? `?v=${v}` : ''}`;
    // Resized by the site's own image optimizer (cached for a month there)
    const origin = process.env.VERCEL_ENV === 'production' ? 'https://wularsports.com' : `http://${req.headers.host}`;
    try {
        const r = await fetch(`${origin}/_next/image?url=${encodeURIComponent(source)}&w=1200&q=80`, {
            headers: { Accept: 'image/jpeg,image/png' },
            signal: AbortSignal.timeout(15000),
        });
        const type = r.headers.get('content-type') || '';
        if (!r.ok || !type.startsWith('image/')) return res.status(404).end();
        const body = Buffer.from(await r.arrayBuffer());
        res.setHeader('Content-Type', type);
        res.setHeader('Content-Length', String(body.length));
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', v
            ? 'public, max-age=31536000, s-maxage=31536000, immutable'
            : 'public, max-age=86400, s-maxage=604800');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.status(200).send(body);
    } catch (err: any) {
        console.error('repo photo failed:', file, err?.message);
        return res.status(404).end();
    }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const parts = Array.isArray(req.query.path) ? req.query.path : [];
    const pathname = parts.join('/');
    if (req.method === 'GET' && pathname.startsWith('repo/')) return repoPhoto(pathname.slice(5), req, res);
    if (req.method !== 'GET' || !pathname.startsWith('products/') || pathname.includes('..')) {
        return res.status(404).end();
    }
    try {
        const r = await get(pathname, { access: 'private' });
        if (!r || r.statusCode !== 200) return res.status(404).end();
        res.setHeader('Content-Type', r.blob.contentType || 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        Readable.fromWeb(r.stream as any).pipe(res);
    } catch (err: any) {
        console.error('photo fetch failed:', pathname, err?.message);
        return res.status(404).end();
    }
}
