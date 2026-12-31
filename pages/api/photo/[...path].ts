import type { NextApiRequest, NextApiResponse } from 'next';
import { Readable } from 'stream';
import { get } from '@vercel/blob';
import sharp from 'sharp';

/**
 * Serves product photos from a private Vercel Blob store
 * (/api/photo/products/<id>/<file>). Photo names carry a random suffix and
 * never change, so they're cached for a year by browsers and Vercel's CDN.
 * With ?w=<width> (one of WIDTHS) the photo is resized here to WebP — the site
 * does NOT use Vercel Image Optimization, which is metered on the free plan.
 *
 * /api/photo/repo/assets/images/<file>?v=<fingerprint> serves a photo kept in
 * the repo from the site's own address, as a 1200px JPEG/PNG made at build
 * time (scripts/resize-images.mjs → public/img): the logo and share picture, and
 * the bat photos in the Google shopping feeds (see photoCopyUrl).
 */
const WIDTHS = [128, 256, 384, 640, 828, 1200, 1600];

async function repoPhoto(file: string, req: NextApiRequest, res: NextApiResponse) {
    if (!/^assets\/images\/[\w.\/-]+\.(jpe?g|png|webp)$/i.test(file) || file.includes('..')) return res.status(404).end();
    const v = typeof req.query.v === 'string' && /^[0-9a-f]{7,40}$/.test(req.query.v) ? req.query.v : '';
    // 1200px copy made at build time and served as a static file
    // (.jpg, or .png for PNGs with transparency such as the logo)
    const base = `/img/${file.slice('assets/images/'.length).replace(/\.[^.]+$/, '')}-1200`;
    const origin = process.env.VERCEL_ENV === 'production' ? 'https://wularsports.com' : `http://${req.headers.host}`;
    try {
        let r = await fetch(`${origin}${base}.jpg`, { signal: AbortSignal.timeout(15000) });
        if (r.status === 404 && /\.png$/i.test(file)) r = await fetch(`${origin}${base}.png`, { signal: AbortSignal.timeout(15000) });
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
        const w = Number(req.query.w);
        if (WIDTHS.includes(w)) {
            // Resized once per width, then served from the CDN cache for a year
            const body = await sharp(Buffer.from(await new Response(r.stream as any).arrayBuffer()))
                .rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
            res.setHeader('Content-Type', 'image/webp');
            res.setHeader('Content-Length', String(body.length));
            res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
            res.setHeader('X-Content-Type-Options', 'nosniff');
            return res.status(200).send(body);
        }
        res.setHeader('Content-Type', r.blob.contentType || 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        Readable.fromWeb(r.stream as any).pipe(res);
    } catch (err: any) {
        console.error('photo fetch failed:', pathname, err?.message);
        return res.status(404).end();
    }
}
