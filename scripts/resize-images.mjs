#!/usr/bin/env node
/**
 * Makes resized copies of every photo in assets/images/ at build time:
 *   public/img/<path>-<width>.webp   for each width in WIDTHS (used by <Image>)
 *   public/img/<path>-1200.jpg       for link previews, Google and AI tools (/api/photo/repo/…);
 *                                    -1200.png instead for PNGs with transparency (logos)
 *
 * The site then serves these as plain static files instead of using Vercel's
 * Image Optimization, which is metered on the free plan (cache writes ran out).
 * src/utils/imageLoader.ts points every repo photo at these files.
 *
 * Widths must match images.deviceSizes + images.imageSizes in next.config.mjs.
 * Runs before every build and dev start (see package.json). public/img is not
 * committed; files that are already up to date are skipped.
 */
import { mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep, dirname, extname } from 'node:path';
import { cpus } from 'node:os';
import sharp from 'sharp';

export const WIDTHS = [128, 256, 384, 640, 828, 1200, 1600];

const root = process.cwd();
const srcDir = join(root, 'assets', 'images');
const outDir = join(root, 'public', 'img');

const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return walk(p);
    return /\.(jpe?g|png|webp)$/i.test(name) && !name.startsWith('.') ? [p] : [];
});

const files = walk(srcDir);
sharp.concurrency(1);

let made = 0;
async function resizeOne(file) {
    const rel = relative(srcDir, file).split(sep).join('/');
    const base = join(outDir, rel.slice(0, -extname(rel).length));
    const isPng = /\.png$/i.test(file) && (await sharp(file).metadata()).hasAlpha;
    const targets = [
        ...WIDTHS.map(w => ({ w, path: `${base}-${w}.webp`, fmt: 'webp' })),
        { w: 1200, path: `${base}-1200.${isPng ? 'png' : 'jpg'}`, fmt: isPng ? 'png' : 'jpeg' },
    ];
    const srcTime = statSync(file).mtimeMs;
    const todo = targets.filter(t => !existsSync(t.path) || statSync(t.path).mtimeMs < srcTime);
    if (!todo.length) return;
    mkdirSync(dirname(base), { recursive: true });
    // Decode once to raw pixels (rotated by EXIF, no extra compression), then resize to each width; never enlarge
    const { data, info } = await sharp(file).rotate().raw().toBuffer({ resolveWithObject: true });
    for (const t of todo) {
        let img = sharp(data, { raw: info }).resize({ width: t.w, withoutEnlargement: true });
        img = t.fmt === 'webp' ? img.webp({ quality: 72 })
            : t.fmt === 'png' ? img.png({ compressionLevel: 9 })
            : img.jpeg({ quality: 80, mozjpeg: true });
        await img.toFile(t.path);
        made++;
    }
}

const t0 = Date.now();
const queue = [...files];
const workers = Array.from({ length: Math.max(1, Math.min(4, cpus().length)) }, async () => {
    while (queue.length) await resizeOne(queue.shift());
});
await Promise.all(workers);
console.log(`resized photos: ${files.length} sources, ${made} new files → ${relative(root, outDir)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
