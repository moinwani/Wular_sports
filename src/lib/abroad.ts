import type { ProductFull } from '../types';
import { splitFullName, type ValidationRule, type ValidationSchema } from '../utils/inputValidation';
import { getCDNUrl } from '../services/githubService';
import { productSizes } from './catalog';
import { moneyText } from './money';
import { shortName, specOf, type Faq } from './seoContent';
import type { AbroadId } from './usaRegion';

/**
 * What the shops abroad have in common. Each country is described once, as an
 * AbroadShop (the USA in usa.ts, the Gulf in gulf.ts), and its pages, checkout
 * and the server all read it from there. Bat names, photos, weights and the
 * prices everything is worked out from come from the live catalog.
 */
export interface AbroadShop {
    id: AbroadId;
    path: string;
    /** As written on orders: "United Arab Emirates" */
    country: string;
    /** Two letters: "AE" */
    iso: string;
    /** In titles: "UAE" */
    name: string;
    /** "US" in "your US order" */
    short: string;
    /** In a sentence: "the UAE" */
    place: string;
    /** "Delivered …": "to every US state" */
    everywhere: string;
    /** "$30 delivery …": "to any US state" */
    anywhere: string;
    currency: string;
    /** "in UAE dirhams" */
    inMoney: string;
    /** What a bat costs here, from its price in India */
    price: (inr: number) => number;
    /** Delivery here, per bat */
    delivery: number;
    /** The same two in rupees, for the shop's own books and the ad reports */
    books: { price: (inr: number) => number; delivery: number };
    /** The weight of one or more bats, the way players here say it */
    weight: (bats: Pick<ProductFull, 'specs'>[]) => string;
    /** The delivery form, box by box */
    fields: AddressField[];
    /** The filled-in form as the address on the order */
    address: (c: Record<string, string>) => { street: string; city: string; state: string; pincode: string };
    /** "+971" */
    dial: string;
    /** A mobile number however it was typed, as the digits after +971 */
    phone: (typed: string) => string;
    /** What we ask for first in a chat: "ZIP code", "city" */
    whereabouts: string;
    /** Short name in receipts, saved details and WhatsApp counts: "uae" */
    tag: string;
}

/** One box of the delivery form. The page and the server check it by the same rule */
export interface AddressField {
    name: string;
    label: string;
    autoComplete: string;
    rule: ValidationRule;
    /** Said when the rule says no */
    help: string;
    /** Always shown under the box */
    hint?: string;
    type?: string;
    inputMode?: 'numeric' | 'email' | 'tel';
    /** A list to choose from */
    options?: string[];
    half?: boolean;
}

/* ---------- Prices ---------- */

export const priceIn = (shop: AbroadShop, p: Pick<ProductFull, 'price'>) => shop.price(p.price);
export const deliveredIn = (shop: AbroadShop, p: Pick<ProductFull, 'price'>) => shop.price(p.price) + shop.delivery;
/** 305 → "AED 305" */
export const money = (shop: AbroadShop, amount: number) => moneyText(amount, shop.currency);
/** For narrow places on a page: a line never ends between "AED" and "305" */
export const unbroken = (text: string) => text.replace(/([A-Z]{3}) (?=\d)/g, '$1\u00a0');

/** "AED 280 to AED 325" (or one price), with delivery */
export const deliveredRange = (shop: AbroadShop, bats: ProductFull[]): string => {
    const all = bats.map(p => deliveredIn(shop, p));
    const min = Math.min(...all), max = Math.max(...all);
    return min === max ? money(shop, min) : `${money(shop, min)} to ${money(shop, max)}`;
};

/* ---------- The bats ---------- */

/** Lowest and highest weight in grams across some bats, from their "Weight:" spec */
export const gramRange = (bats: Pick<ProductFull, 'specs'>[]): [number, number] | null => {
    const all = bats.flatMap(p => (specOf(p, 'weight').replace(/,/g, '').match(/\d{3,4}/g) || []).map(Number));
    return all.length ? [Math.min(...all), Math.max(...all)] : null;
};
/** "1150–1250 g" */
export const inGrams = (bats: Pick<ProductFull, 'specs'>[]): string => {
    const r = gramRange(bats);
    return r ? `${r[0]}–${r[1]} g` : '';
};

/** "35 or 36 inch" */
export const sizeText = (p: ProductFull) => {
    const sizes = productSizes(p).map(s => s.replace(/\s*inch$/i, ''));
    return sizes.length ? `${sizes.join(' or ')} inch` : '';
};

/** Photos that show the bat best at a large size go first; the rest follow in shop order */
const FIRST_PHOTO: Record<string, string> = {
    'standard-leather-bat': 'assets/images/products/leather-bat/IMG_3629.JPG',
    'ak-47-honeycomb': 'assets/images/products/ak47-honeycomb/IMG_7836.JPG',
    'legacy-edition-2.0': 'assets/images/products/legacy-2.0/photo_6078080698049826304_w.jpg',
    'knight-edition-kashmiri-willow-hard-tennis-bat': 'assets/images/products/knight/knight-edition-front-back.jpg',
};
export const batPhotos = (p: ProductFull): string[] =>
    [...new Set([FIRST_PHOTO[p.id], ...(Array.isArray(p.image) ? p.image : [p.image])].filter(Boolean).map(src => getCDNUrl(src)))];

/** The Indian descriptions quote rupees and Indian delivery, so each bat has its own text for abroad (no prices, no country) */
const TEXT: Record<string, string[]> = {
    'standard-leather-bat': [
        'A full-profile bat for club, school and college cricket and long net sessions. The blade is Grade A+ Kashmir willow with 5 to 12 clear grains. It has no scoop, so all of the wood stays behind the ball.',
        'Kashmir willow is denser than English willow. It stands up well to worn balls and rough pitches, and it costs far less.',
    ],
    'knight-edition-kashmiri-willow-hard-tennis-bat': [
        'Our top hard tennis bat. We make it from the best 3% of the willow we buy and press it five times, so the blade stays hard against heavy tennis balls.',
        'An arch-shaped scoop and a drilled back keep the pickup quick. Three rubber strips in the cane handle absorb shock.',
    ],
    'legacy-edition-2.0': [
        'A power bat for tournament hard tennis cricket. The willow is seasoned for three years before we shape it and hard-press it.',
        'The ramp scoop is a shallow one, so more of the wood stays in the blade. The face is 4.5 inches wide.',
    ],
    'legacy-edition': [
        'An all-round hard tennis bat for weekend leagues and tournaments, made from Grade A Kashmir willow.',
        'The scooped back and drilled shoulders take wood out for a quicker pickup, while the edges stay 48 to 52 mm thick.',
    ],
    'bahubali-edition': [
        'Made for players who go for the boundary, with a 4.4 inch face, edges of 46 to 52 mm and a scooped back.',
        'It suits hard tennis balls and heavily taped balls.',
    ],
    'ak-47-honeycomb': [
        'Our lightest bat, made for tape ball and soft tennis ball cricket. The honeycomb scoop takes wood out of the back, so you can swing faster.',
        'Use it with light balls only. For a hard tennis ball or a heavily taped ball, choose one of our hard tennis bats.',
    ],
};
export const batText = (p: ProductFull): string[] =>
    TEXT[p.id] || [`${shortName(p)} is handmade from Kashmir willow in our family workshop in Srinagar.`];

/** What the buyer sees in the table of details */
export const batSpecs = (shop: AbroadShop, p: ProductFull): [string, string][] => {
    const weight = shop.weight([p]), grams = inGrams([p]);
    const scoop = specOf(p, 'scoop profile');
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    return ([
        ['Weight', weight === grams ? grams : `${weight} (${grams})`],
        ['Edges', specOf(p, 'edge').replace(/(\d)\s*mm\s*–\s*(\d+)\s*mm/, '$1–$2 mm')],
        ['Grains', specOf(p, 'grains')],
        ['Back', /^non-?scoop$/i.test(scoop) ? 'Full, no scoop' : scoop],
        // Two sizes are shown as buttons to choose from
        ['Size', productSizes(p).length === 1 ? sizeText(p) : ''],
    ] as [string, string][]).filter(([, v]) => v).map(([k, v]) => [k, cap(v)]);
};

/* ---------- Orders ---------- */

/** More than this of one bat is a team order: one box costs less per bat to send */
export const MAX_PER_BAT = 20;

export interface AbroadOrderItem {
    productId: string;
    productName: string;
    /** In rupees */
    price: number;
    priceLocal: number;
    quantity: number;
    size: string;
}
export interface AbroadOrder {
    items: AbroadOrderItem[];
    bats: number;
    /** What the buyer pays, in their own money */
    localBats: number;
    localDelivery: number;
    localTotal: number;
    /** The same order in rupees */
    subtotal: number;
    deliveryCharge: number;
    total: number;
}

/**
 * Prices an order from the live catalog. The checkout uses it to show the
 * total and the server to charge it, so the two can't drift apart.
 */
export function priceOrder(shop: AbroadShop, lines: unknown, products: ProductFull[]): { error: string } | AbroadOrder {
    if (!Array.isArray(lines) || !lines.length || lines.length > 30) return { error: 'Your bag is empty.' };
    const items: AbroadOrderItem[] = [];
    for (const line of lines) {
        const p = products.find(x => x.id === line?.id && !x.hidden);
        if (!p) return { error: 'One of the bats in your bag is no longer available. Please remove it and try again.' };
        const quantity = Number(line.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_PER_BAT) {
            return { error: `Please choose between 1 and ${MAX_PER_BAT} of each bat. For more, message us for a team price.` };
        }
        const sizes = productSizes(p);
        const size = sizes.length === 1 ? sizes[0] : String(line.size || '');
        if (sizes.length > 1 && !sizes.includes(size)) return { error: `Please choose a size for ${shortName(p)}.` };
        items.push({ productId: p.id, productName: p.name, price: shop.books.price(p.price), priceLocal: shop.price(p.price), quantity, size });
    }
    const sum = (f: (i: AbroadOrderItem) => number) => items.reduce((t, i) => t + f(i) * i.quantity, 0);
    const bats = sum(() => 1);
    const localBats = sum(i => i.priceLocal);
    const localDelivery = bats * shop.delivery;
    const subtotal = sum(i => i.price);
    const deliveryCharge = bats * shop.books.delivery;
    return { items, bats, localBats, localDelivery, localTotal: localBats + localDelivery, subtotal, deliveryCharge, total: subtotal + deliveryCharge };
}

/** The form the way the order API and our lead list want it: first and last name apart, the phone in digits */
export const customerOf = (shop: AbroadShop, { name = '', phone = '', ...rest }: Record<string, string>): Record<string, string> =>
    ({ ...splitFullName(name), ...rest, phone: shop.phone(phone) });

const NAME: ValidationRule = { required: true, type: 'name', minLength: 1, maxLength: 50 };
/** The rules for customerOf(), the same on the form and on the server */
export const customerSchema = (shop: AbroadShop): ValidationSchema => ({
    firstName: NAME, lastName: NAME,
    ...Object.fromEntries(shop.fields.filter(f => f.name !== 'name').map(f => [f.name, f.rule])),
});
/** The box an error belongs to: both parts of the name are in one */
export const fieldFor = (shop: AbroadShop, error: string): AddressField | undefined =>
    shop.fields.find(f => f.name === (/^(first|last)Name$/.test(error) ? 'name' : error));

/** The first boxes, the same everywhere (the phone has its own label and rule in each country) */
export const nameAndEmail: AddressField[] = [
    { name: 'name', label: 'Full name', autoComplete: 'name', rule: NAME, help: 'Enter your first and last name' },
    { name: 'email', label: 'Email', autoComplete: 'email', type: 'email', inputMode: 'email', rule: { required: true, type: 'email', maxLength: 254 }, help: 'Enter a valid email address' },
];

/** Each country's checkout remembers its own half-filled form and unfinished payment */
export const formKey = (shop: AbroadShop) => `ws_${shop.tag}_checkout_form`;
export const pendingKey = (shop: AbroadShop) => `ws_${shop.tag}_pending_payment`;

/* ---------- WhatsApp ---------- */

export const questionMessage = (shop: AbroadShop, p?: ProductFull) =>
    `Hi Wular Sports, I'm in ${shop.place} and have a question about ${p ? `the ${shortName(p)}` : 'your cricket bats'}:\n\n`;

/** "Buy on WhatsApp": the bat, the size if one is chosen, and the total, ready to send */
export const buyMessage = (shop: AbroadShop, p: ProductFull, size = '') => [
    `Hi Wular Sports, I'm in ${shop.place} and I'd like to buy this bat:`, '',
    `${shortName(p)}${size ? `, ${size}` : productSizes(p).length > 1 ? ` (please help me choose: ${sizeText(p)})` : ''}`,
    `${money(shop, deliveredIn(shop, p))} with delivery (${money(shop, priceIn(shop, p))} bat + ${money(shop, shop.delivery)} delivery)`, '',
    `My ${shop.whereabouts}: `,
].join('\n');

export const teamMessage = (shop: AbroadShop) =>
    `Hi Wular Sports, I'm ordering bats for a team in ${shop.place}.\n\n` +
    `Bats and sizes:\n${shop.whereabouts.charAt(0).toUpperCase()}${shop.whereabouts.slice(1)}:\nNeeded by:\n\nPlease send me one delivery price for the whole box.`;

/* ---------- Questions and answers ---------- */

/** "Legacy 1.0, Bahubali or Knight" */
export const orList = (bats: ProductFull[]) => bats.map(shortName).join(', ').replace(/, ([^,]*)$/, ' or $1');

export const payFaq = (shop: AbroadShop): Faq => ({
    question: `How do I pay from ${shop.place}?`,
    answer: `There are two ways. Tap Buy now to pay ${shop.inMoney} with a credit or debit card. The payment goes through Razorpay, a secure payment company, so we never see your card number. Or tap Buy on WhatsApp and we take your order in a chat. UPI and cash on delivery are only for orders inside India.`,
});
export const DAMAGE_FAQ: Faq = {
    question: 'What if the bat arrives damaged?',
    answer: 'Send us photos or a video on WhatsApp within 3 days of delivery. Defective or damaged bats can be returned under our return policy, and the buyer pays the return shipping. We do not take back bats because of a change of mind, so check the size and weight before you order.',
};
export const SIZE_FAQ: Faq = {
    question: 'Should I order a 35 inch or a 36 inch bat?',
    answer: 'Most players up to about 5 feet 7 inches choose 35 inch. Taller players often choose 36 inch. The AK-47 Edition comes in 35 inch only, and our leather ball bat in 34 inch only. Tell us your height on WhatsApp if you are not sure.',
};
/** Which bat for which ball: the question people abroad ask most */
export const ballFaq = (shop: AbroadShop, hard: ProductFull[], soft: ProductFull[]): Faq[] => (hard.length && soft.length ? [{
    question: `Which bat should I buy for tape ball or tennis ball cricket in ${shop.place}?`,
    answer: `Match the bat to the ball. For a light tennis ball or a lightly taped ball, choose the lighter ${orList(soft)}. For a hard tennis ball or a heavily taped ball, choose a hard tennis bat: ${orList(hard)}. Never use a tennis ball bat with a leather ball.`,
}] : []);

/** Shown on each bat's own page (the size question only where there is a size to choose) */
export const batFaq = (shop: AbroadShop, p: ProductFull): Faq[] => [...(productSizes(p).length > 1 ? [SIZE_FAQ] : []), payFaq(shop), DAMAGE_FAQ];
