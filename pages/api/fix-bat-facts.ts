import type { NextApiRequest, NextApiResponse } from 'next';
import { db, FieldValue } from '../../src/lib/firebaseAdmin';
import { invalidateCatalog } from '../../src/lib/catalogServer';
import { submitToIndexNow } from '../../src/lib/indexNow';

/**
 * ONE-TIME FIX, approved by the owner on 2026-12-23 — delete this file once it has run.
 *
 * The saved product data still said "non-scoop" and "1-year warranty" for bats that
 * are scooped and have a 6-month handle warranty. This swaps those exact phrases and
 * nothing else, keeps a copy of the old text (siteMeta/batFactsFix), and runs once.
 * It takes no input, so calling it can do nothing except apply this list.
 */
const WARRANTY: [string, string] = ['a 1-year warranty', 'a 6-month handle warranty'];
const FLAT = 'Scoop Profile: Non-scoop (flat face)';

type Fix = { col: 'products' | 'categories'; id: string; field: 'description' | 'bodyText'; swaps: [string, string][]; scoop?: string };
export const FIXES: Fix[] = [
    {
        col: 'products', id: 'legacy-edition', field: 'description', scoop: 'Scoop Profile: Scoop with drilled shoulders',
        swaps: [['a flat non-scoop face for solid all-round stroke play', 'a scooped back with drilled shoulders for a quick pickup'], WARRANTY],
    },
    { col: 'products', id: 'legacy-edition-2.0', field: 'description', swaps: [WARRANTY] },
    {
        col: 'products', id: 'bahubali-edition', field: 'description', scoop: 'Scoop Profile: Scooped back',
        swaps: [['a flat non-scoop profile that maximises raw hitting weight', 'a scooped back for a quicker pickup'], WARRANTY],
    },
    {
        col: 'categories', id: 'hard-tennis', field: 'bodyText',
        swaps: [['Available in both scoop and non-scoop profiles, every bat comes', 'Every one has a scooped back for a quicker pickup, and every bat comes']],
    },
];

/** The corrected fields for one saved document, or null when nothing needs changing */
export function corrected(fix: Fix, data: Record<string, any>): Record<string, any> | null {
    const out: Record<string, any> = {};
    let text = String(data[fix.field] || '');
    for (const [from, to] of fix.swaps) text = text.replace(from, to);
    if (text !== data[fix.field] && data[fix.field]) out[fix.field] = text;
    if (fix.scoop && Array.isArray(data.specs) && data.specs.includes(FLAT)) {
        out.specs = data.specs.map((s: string) => (s === FLAT ? fix.scoop : s));
    }
    return Object.keys(out).length ? out : null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    res.setHeader('Cache-Control', 'no-store');
    try {
        const marker = db.collection('siteMeta').doc('batFactsFix');
        const changed = await db.runTransaction(async tx => {
            const done = await tx.get(marker);
            if (done.exists) return null;
            const refs = FIXES.map(f => db.collection(f.col).doc(f.id));
            const snaps = await Promise.all(refs.map(r => tx.get(r)));
            const before: Record<string, any> = {};
            const list: string[] = [];
            snaps.forEach((snap, i) => {
                const next = snap.exists ? corrected(FIXES[i], snap.data() || {}) : null;
                if (!next) return;
                const key = `${FIXES[i].col}/${FIXES[i].id}`;
                before[key] = Object.fromEntries(Object.keys(next).map(k => [k, snap.get(k)]));
                list.push(`${key}: ${Object.keys(next).join(', ')}`);
                tx.update(refs[i], { ...next, updatedAt: FieldValue.serverTimestamp() });
            });
            tx.set(marker, { before: JSON.stringify(before), changed: list, at: FieldValue.serverTimestamp() });
            return list;
        });
        if (!changed) return res.status(200).json({ done: true, note: 'Already applied' });

        invalidateCatalog();
        const products = await db.collection('products').get();
        const paths = ['/', '/collection', '/tennis-cricket-bats', '/hard-tennis-bats', '/review',
            ...products.docs.filter(d => !d.get('hidden')).map(d => `/product/${d.id}`)];
        const results = await Promise.allSettled(paths.map(p => res.revalidate(p)));
        await submitToIndexNow(paths.filter(p => p !== '/review'));
        return res.status(200).json({ done: true, changed, refreshFailed: paths.filter((_, i) => results[i].status === 'rejected') });
    } catch (err: any) {
        console.error('fix-bat-facts failed:', err?.message);
        return res.status(500).json({ error: 'Nothing was changed' });
    }
}
