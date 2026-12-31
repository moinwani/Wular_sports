#!/usr/bin/env node
/**
 * Makes resized copies of every photo in assets/images/ at build time:
 *   public/img/<path>-<width>.webp   for each width in WIDTHS (used by <Image>)
 *   public/img/<path>-1200.jpg       for link previews, Google and AI tools (/api/photo/repo/…);
 *                                    -1200.png instead for PNGs with transparency (logos)
 *   public/photos/<name>.jpg         one 1200px JPEG per bat photo under its own name, such as
 *                                    wular-sports-legacy-edition-2.0-hard-tennis-bat-ramp-scoop.jpg.
 *                                    Names are in src/data/photos.json, see src/lib/photos.ts
 *
 * The site then serves these as plain static files instead of using Vercel's
 * Image Optimization, which is metered on the free plan (cache writes ran out).
 * src/utils/imageLoader.ts points every repo photo at these files.
 *
 * Widths must match images.deviceSizes + images.imageSizes in next.config.mjs.
 * assets/uploads holds copies of photos uploaded in Admin, only for their
 * public/photos file.
 *
 * Runs before every build and dev start (see package.json). public/img and
 * public/photos are not committed; files that are already up to date are skipped.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, relative, sep, basename, dirname, extname } from 'node:path';
import { cpus } from 'node:os';
import sharp from 'sharp';

export const WIDTHS = [128, 256, 384, 640, 828, 1200, 1600];

const root = process.cwd();
const srcDir = join(root, 'assets', 'images');
const outDir = join(root, 'public', 'img');
const namedDir = join(root, 'public', 'photos');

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

// Every named photo and the file it is made from
const sources = new Map([...files, ...walk(join(root, 'assets', 'uploads'))].map(f => [basename(f), f]));
const named = new Map();
const problems = [];
for (const { file, photos } of Object.values(JSON.parse(readFileSync(join(root, 'src', 'data', 'photos.json'), 'utf8')))) {
    for (const [photo, [view]] of Object.entries(photos)) {
        const name = `${file}-${view}.jpg`;
        const source = sources.get(photo);
        if (!source) named.set(name, named.get(name));
        else if (named.get(name)) problems.push(`two photos have the name ${name}`);
        else named.set(name, source);
    }
}
for (const [name, source] of named) if (!source) problems.push(`no file in assets/ for ${name}`);
if (problems.length) {
    console.error(`src/data/photos.json: ${problems.join('; ')}`);
    process.exit(1);
}

// WhatsApp shows a link without its picture when the picture is over 600 KB
const MAX_BYTES = 500_000;

async function nameOne([name, file]) {
    const out = join(namedDir, name);
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(file).mtimeMs) return;
    const { data, info } = await sharp(file).rotate().resize({ width: 1200, withoutEnlargement: true }).flatten().raw().toBuffer({ resolveWithObject: true });
    let jpg;
    for (const quality of [80, 72, 64, 56, 48, 40]) {
        jpg = await sharp(data, { raw: info }).jpeg({ quality, mozjpeg: true }).toBuffer();
        if (jpg.length <= MAX_BYTES) break;
    }
    writeFileSync(out, jpg);
    made++;
}

mkdirSync(namedDir, { recursive: true });
for (const old of readdirSync(namedDir)) if (!named.has(old)) unlinkSync(join(namedDir, old));

const t0 = Date.now();
const queue = [...files.map(f => () => resizeOne(f)), ...[...named].map(n => () => nameOne(n))];
const workers = Array.from({ length: Math.max(1, Math.min(4, cpus().length)) }, async () => {
    while (queue.length) await queue.shift()();
});
await Promise.all(workers);
console.log(`resized photos: ${files.length} sources and ${named.size} named photos, ${made} new files → ${relative(root, outDir)}, ${relative(root, namedDir)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
