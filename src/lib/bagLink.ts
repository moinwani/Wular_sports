import type { ProductFull } from '../types';
import { productSizes } from './catalog';
import { samePageIn, type AbroadId } from './usaRegion';

/**
 * Links for "finish your order" messages: they open the checkout with the same
 * bats in the bag. Many buyers start in the browser inside Instagram or
 * Facebook, and a WhatsApp link opens another one, where their bag is empty.
 *
 * e.g. https://wularsports.com/checkout?bag=legacy-edition:35-inch:1
 */
export interface BagLine { product: ProductFull; size: string; quantity: number }

const dashed = (size: string) => size.trim().replace(/\s+/g, '-');

/** Only a bat we still sell, in a size it comes in */
const toLine = (product: ProductFull | undefined, size: string, quantity: number): BagLine[] => {
    if (!product || !(quantity >= 1)) return [];
    const sizes = productSizes(product);
    const found = sizes.find(s => dashed(s) === dashed(size));
    if (sizes.length && !found) return [];
    return [{ product, size: found || '', quantity: Math.min(Math.floor(quantity), 20) }];
};

/** `shop`: for a buyer in a country with its own shop, that shop's checkout */
export const bagLink = (lines: BagLine[], shop?: AbroadId): string =>
    `https://wularsports.com${shop ? samePageIn(shop, '/') : ''}/checkout?bag=${lines.map(l => `${l.product.id}:${encodeURIComponent(dashed(l.size))}:${l.quantity}`).join(',')}`;

export const readBagLink = (bag: string, products: ProductFull[]): BagLine[] =>
    bag.split(',').slice(0, 10).flatMap(part => {
        const [id, size = '', quantity] = part.split(':');
        const product = products.find(p => p.id === id);
        // An older link to a bat that now comes in one size only opens with that size, not an empty bag
        const sizes = product ? productSizes(product) : [];
        return toLine(product, sizes.length === 1 ? sizes[0] : size, Number(quantity));
    });

/** The bats in an order we have on file */
export const readBagLines = (items: unknown, products: ProductFull[]): BagLine[] =>
    (Array.isArray(items) ? items : []).flatMap(i => toLine(products.find(p => p.id === i?.productId), String(i?.size || ''), Number(i?.quantity)));

/** What the line a lead is saved with says: "Legacy Edition 1.0 — … (35 inch) x1, …" */
export const summaryItems = (summary: string) =>
    [...summary.matchAll(/(.+?)(?: \(([^()]+)\))? x(\d+)(?:, |$)/g)].map(([, productName, size = '', quantity]) => ({ productName, size, quantity: Number(quantity) }));

/** The same, as bats we still sell */
export const readCartSummary = (summary: string, products: ProductFull[]): BagLine[] =>
    summaryItems(summary).flatMap(i => toLine(products.find(p => p.name === i.productName), i.size, i.quantity));
