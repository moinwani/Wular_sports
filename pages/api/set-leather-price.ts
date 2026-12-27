import type { NextApiRequest, NextApiResponse } from 'next';
import { db, FieldValue } from '../../src/lib/firebaseAdmin';
import { blogForPage } from '../../src/lib/blogServer';
import { invalidateCatalog } from '../../src/lib/catalogServer';
import { submitToIndexNow } from '../../src/lib/indexNow';
import { USA_NAV } from '../../src/lib/usaRegion';

/**
 * ONE-TIME CHANGE, approved by the owner on 2026-12-27 — delete this file once it has run.
 *
 * Sets the leather bat's saved selling price from ₹4,799 to ₹6,200 and nothing else,
 * keeps a note of the old price (siteMeta/leatherPriceChange), and runs once.
 * It takes no input, so calling it can do nothing except apply this one change.
 */
const BAT = 'standard-leather-bat';
const FROM = 4799;
const TO = 6200;

/** US guides that show this bat's price: they follow the saved price by themselves */
const USA_GUIDES = ['best-cricket-bat-for-beginners', 'best-cricket-bat-under-100', 'best-cricket-bats', 'cricket-bat-prices',
    'cricket-bats-for-teams', 'cricket-gifts', 'how-heavy-is-a-cricket-bat', 'where-to-buy-a-cricket-bat'].map(s => `/usa/guides/${s}`);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    // Only the live site can rebuild its own pages
    if (process.env.VERCEL_ENV !== 'production') return res.status(404).json({ error: 'Not found' });
    try {
        const ref = db.collection('products').doc(BAT);
        const marker = db.collection('siteMeta').doc('leatherPriceChange');
        const leftAlone = await db.runTransaction(async tx => {
            const done = await tx.get(marker);
            const bat = await tx.get(ref);
            if (done.exists) return 'Already applied';
            if (bat.get('price') !== FROM) return `The saved price is ${bat.get('price')}, not ${FROM}`;
            tx.update(ref, { price: TO, updatedAt: FieldValue.serverTimestamp() });
            tx.set(marker, { bat: BAT, from: FROM, to: TO, at: FieldValue.serverTimestamp() });
            return '';
        });
        if (leftAlone) return res.status(200).json({ changed: false, note: leftAlone });
    } catch (err: any) {
        console.error('set-leather-price failed:', err?.message);
        return res.status(500).json({ changed: false, error: 'Nothing was changed' });
    }

    // The price is saved from here on: a page that fails to rebuild now still follows within 10 minutes
    invalidateCatalog();
    const bats = await db.collection('products').get().then(s => s.docs.filter(d => !d.get('hidden')).map(d => d.id)).catch(() => [BAT]);
    const pages = ['/', '/collection', '/tennis-cricket-bats', '/leather-cricket-bats', '/usa', ...USA_NAV.map(l => l.href), '/review',
        ...bats.flatMap(id => [`/product/${id}`, `/usa/${id}`])];
    const results = await Promise.allSettled(pages.map(p => res.revalidate(p)));
    const articles = await blogForPage().then(b => b.posts.filter(p => JSON.stringify(p).includes('₹6,200')).map(p => `/blog/${p.id}`)).catch(() => []);
    const told = await submitToIndexNow([...pages.filter(p => p !== '/review'), ...USA_GUIDES, ...articles]);
    return res.status(200).json({
        changed: true, from: FROM, to: TO, refreshed: pages.length,
        refreshFailed: pages.filter((_, i) => results[i].status === 'rejected'), articles: articles.length, searchEngines: told,
    });
}
