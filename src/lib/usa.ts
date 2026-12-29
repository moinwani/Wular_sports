import type { ProductFull } from '../types';
import type { ValidationSchema } from '../utils/inputValidation';
import { getCDNUrl } from '../services/githubService';
import { productSizes } from './catalog';
import { shortName, specOf, type Faq } from './seoContent';
import { USA_DELIVERY_USD } from './usaRegion';

/**
 * The US shop (/usa): dollar prices, texts and order rules. Bat names, photos,
 * weights and rupee prices come from the live catalog; the two numbers below
 * and the delivery charge in usaRegion.ts are the only ones to change by hand.
 */
export const USA_PATH = '/usa';
export { USA_DELIVERY_USD };
/** Added to the price of every bat in the US shop, in US dollars (set by the owner, December 2026) */
export const USA_EXTRA_USD = 15;
/** Rupees to one US dollar (December 2026): turns catalog prices into the dollar prices we charge */
export const INR_PER_USD = 93;
export const USA_COUNTRY = 'United States';

/** ₹6,200 → 82: whole dollars, rounded up, plus the extra */
export const toUsd = (inr: number) => Math.ceil(Number(inr || 0) / INR_PER_USD) + USA_EXTRA_USD;
export const deliveredUsd = (inr: number) => toUsd(inr) + USA_DELIVERY_USD;
/** What a US buyer pays for a bat, in rupees, for the shop's own books and ad reports */
export const usaInr = (inr: number) => Number(inr || 0) + USA_EXTRA_USD * INR_PER_USD;

/** "$37 to $58" (or one price) */
export const usdRange = (products: Pick<ProductFull, 'price'>[], price = toUsd): string => {
    const all = products.map(p => price(p.price));
    const min = Math.min(...all), max = Math.max(...all);
    return min === max ? `$${min}` : `$${min} to $${max}`;
};

const lbOz = (grams: number): string => {
    const oz = Math.round(grams / 28.3495);
    return oz % 16 ? `${Math.floor(oz / 16)} lb ${oz % 16} oz` : `${oz / 16} lb`;
};

/** Lowest and highest weight in grams across some bats, from their "Weight:" spec */
const gramRange = (products: Pick<ProductFull, 'specs'>[]): [number, number] | null => {
    const all = products.flatMap(p => (specOf(p, 'weight').replace(/,/g, '').match(/\d{3,4}/g) || []).map(Number));
    return all.length ? [Math.min(...all), Math.max(...all)] : null;
};

/** US players weigh bats in pounds and ounces: "2 lb 9 oz to 2 lb 12 oz" and "1150–1250 g" */
export const usWeight = (products: Pick<ProductFull, 'specs'>[]): { imperial: string; metric: string } | null => {
    const r = gramRange(products);
    return r && { imperial: `${lbOz(r[0])} to ${lbOz(r[1])}`, metric: `${r[0]}–${r[1]} g` };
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
export const usaPhotos = (p: ProductFull): string[] =>
    [...new Set([FIRST_PHOTO[p.id], ...(Array.isArray(p.image) ? p.image : [p.image])].filter(Boolean).map(src => getCDNUrl(src)))];

/** The Indian descriptions quote rupees and Indian delivery, so each bat has its own US text */
const US_TEXT: Record<string, string[]> = {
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
export const usaText = (p: ProductFull): string[] =>
    US_TEXT[p.id] || [`${shortName(p)} is handmade from Kashmir willow in our family workshop in Srinagar.`];

/** What the buyer sees in the table of details, in US units */
export const usaSpecs = (p: ProductFull): [string, string][] => {
    const w = usWeight([p]);
    const scoop = specOf(p, 'scoop profile');
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    return ([
        ['Weight', w ? `${w.imperial} (${w.metric})` : ''],
        ['Edges', specOf(p, 'edge').replace(/(\d)\s*mm\s*–\s*(\d+)\s*mm/, '$1–$2 mm')],
        ['Grains', specOf(p, 'grains')],
        ['Back', /^non-?scoop$/i.test(scoop) ? 'Full, no scoop' : scoop],
        // Two sizes are shown as buttons to choose from
        ['Size', productSizes(p).length === 1 ? sizeText(p) : ''],
    ] as [string, string][]).filter(([, v]) => v).map(([k, v]) => [k, cap(v)]);
};

/* ---------- Orders ---------- */

/** More than this of one bat is a team order: one box costs less per bat to send */
export const USA_MAX_PER_BAT = 20;

export interface UsaOrderItem { productId: string; productName: string; price: number; priceUsd: number; quantity: number; size: string }
export interface UsaOrder {
    items: UsaOrderItem[];
    bats: number;
    usdBats: number;
    usdDelivery: number;
    usdTotal: number;
    /** The same order in rupees, for the shop's own books and ad reports */
    subtotal: number;
    deliveryCharge: number;
    total: number;
}

/**
 * Prices a US order from the live catalog. The checkout uses it to show the
 * total and the server to charge it, so the two can't drift apart.
 */
export function priceUsaOrder(lines: unknown, products: ProductFull[]): { error: string } | UsaOrder {
    if (!Array.isArray(lines) || !lines.length || lines.length > 30) return { error: 'Your bag is empty.' };
    const items: UsaOrderItem[] = [];
    for (const line of lines) {
        const p = products.find(x => x.id === line?.id && !x.hidden);
        if (!p) return { error: 'One of the bats in your bag is no longer available. Please remove it and try again.' };
        const quantity = Number(line.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > USA_MAX_PER_BAT) {
            return { error: `Please choose between 1 and ${USA_MAX_PER_BAT} of each bat. For more, message us for a team price.` };
        }
        const sizes = productSizes(p);
        const size = sizes.length === 1 ? sizes[0] : String(line.size || '');
        if (sizes.length > 1 && !sizes.includes(size)) return { error: `Please choose a size for ${shortName(p)}.` };
        items.push({ productId: p.id, productName: p.name, price: usaInr(p.price), priceUsd: toUsd(p.price), quantity, size });
    }
    const sum = (f: (i: UsaOrderItem) => number) => items.reduce((t, i) => t + f(i) * i.quantity, 0);
    const bats = sum(() => 1);
    const usdBats = sum(i => i.priceUsd);
    const usdDelivery = bats * USA_DELIVERY_USD;
    const subtotal = sum(i => i.price);
    const deliveryCharge = usdDelivery * INR_PER_USD;
    return { items, bats, usdBats, usdDelivery, usdTotal: usdBats + usdDelivery, subtotal, deliveryCharge, total: subtotal + deliveryCharge };
}

export const US_STATES = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
    'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia',
    'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
];

/** "(201) 555-0123" or "+1 201 555 0123" → "2015550123" */
export const usPhone = (v: string) => String(v || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');

/** The same rules on the form and on the server */
export const USA_ADDRESS_SCHEMA: ValidationSchema = {
    firstName: { required: true, type: 'name', minLength: 1, maxLength: 50 },
    lastName: { required: true, type: 'name', minLength: 1, maxLength: 50 },
    email: { required: true, type: 'email', maxLength: 254 },
    phone: { required: true, type: 'string', pattern: /^[2-9]\d{9}$/ },
    address: { required: true, type: 'string', minLength: 4, maxLength: 200 },
    apartment: { required: false, type: 'string', maxLength: 60 },
    city: { required: true, type: 'string', minLength: 2, maxLength: 100 },
    state: { required: true, type: 'string', custom: (v: string) => US_STATES.includes(v) },
    zip: { required: true, type: 'string', pattern: /^\d{5}(-\d{4})?$/ },
};
export const USA_FIELD_HELP: Record<string, string> = {
    firstName: 'Enter your first and last name', lastName: 'Enter your first and last name', email: 'Enter a valid email address',
    phone: 'Enter a 10-digit US phone number', address: 'Enter your street address', apartment: 'Use 60 characters or fewer',
    city: 'Enter your city', state: 'Choose your state', zip: 'Enter a 5-digit ZIP code',
};

/* ---------- WhatsApp ---------- */

export const usaQuestionMessage = (p?: ProductFull) =>
    `Hi Wular Sports, I'm in the USA and have a question about ${p ? `the ${shortName(p)}` : 'your cricket bats'}:\n\n`;

/** "Buy on WhatsApp": the bat, the size if one is chosen, and the dollar total, ready to send */
export const usaBuyMessage = (p: ProductFull, size = '') => [
    "Hi Wular Sports, I'm in the USA and I'd like to buy this bat:", '',
    `${shortName(p)}${size ? `, ${size}` : productSizes(p).length > 1 ? ` (please help me choose: ${sizeText(p)})` : ''}`,
    `$${deliveredUsd(p.price)} with delivery ($${toUsd(p.price)} bat + $${USA_DELIVERY_USD} delivery)`, '',
    'My ZIP code: ',
].join('\n');

export const USA_TEAM_MESSAGE =
    "Hi Wular Sports, I'm ordering bats for a team in the USA.\n\n" +
    'Bats and sizes:\nZIP code:\nNeeded by:\n\nPlease send me one delivery price for the whole box.';

/** "Legacy 1.0, Bahubali or Knight" */
const orList = (products: ProductFull[]) => products.map(shortName).join(', ').replace(/, ([^,]*)$/, ' or $1');

const PAY_FAQ: Faq = {
    question: 'How do I pay from the USA?',
    answer: 'There are two ways. Tap Buy now to pay in US dollars with a credit or debit card. The payment goes through Razorpay, a secure payment company, so we never see your card number. Or tap Buy on WhatsApp and we take your order in a chat. UPI and cash on delivery are only for orders inside India.',
};
const DAMAGE_FAQ: Faq = {
    question: 'What if the bat arrives damaged?',
    answer: 'Send us photos or a video on WhatsApp within 3 days of delivery. Defective or damaged bats can be returned under our return policy, and the buyer pays the return shipping. We do not take back bats because of a change of mind, so check the size and weight before you order.',
};
const SIZE_FAQ: Faq = {
    question: 'Should I order a 35 inch or a 36 inch bat?',
    answer: 'Most players up to about 5 feet 7 inches choose 35 inch. Taller players often choose 36 inch. The AK-47 Edition comes in 35 inch only, and our leather ball bat in 34 inch only. Tell us your height on WhatsApp if you are not sure.',
};

/** Shown on each bat's own page (the size question only where there is a size to choose) */
export const usaBatFaq = (p: ProductFull): Faq[] => [...(productSizes(p).length > 1 ? [SIZE_FAQ] : []), PAY_FAQ, DAMAGE_FAQ];

export const usaFaq = (leather: ProductFull[], hard: ProductFull[], soft: ProductFull[]): Faq[] => [
    {
        question: 'Do you ship cricket bats to the USA?',
        answer: `Yes. Wular Sports ships leather ball, hard tennis ball and tape ball bats from Srinagar, Kashmir to every US state. Delivery is $${USA_DELIVERY_USD} per bat.`,
    },
    PAY_FAQ,
    ...(leather.length ? [{
        question: 'Is a Kashmir willow bat good enough for leather ball cricket in the USA?',
        answer: `For club, school and college cricket and for nets, yes. Our leather ball bat is Grade A+ Kashmir willow, ${usWeight(leather)?.imperial}, with no scoop, and arrives knocked in and oiled. English willow is lighter and has more rebound, so players in top leagues usually prefer it, but it costs several times more.`,
    }] : []),
    ...(hard.length && soft.length ? [{
        question: 'Which bat should I buy for tape ball or tennis ball cricket in the USA?',
        answer: `Match the bat to the ball. For a light tennis ball or a lightly taped ball, choose the lighter ${orList(soft)}. For a hard tennis ball or a heavily taped ball, choose a hard tennis bat: ${orList(hard)}. Never use a tennis ball bat with a leather ball.`,
    }] : []),
    SIZE_FAQ,
    {
        question: 'How long does delivery to the USA take?',
        answer: 'It depends on the postal service and US customs. We send you a tracking number when your bat ships. If you need it by a certain date, ask us on WhatsApp before you order.',
    },
    DAMAGE_FAQ,
];
