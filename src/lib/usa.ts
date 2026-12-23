import type { ProductFull } from '../types';
import { productSizes } from './catalog';
import { shortName, specOf, type Faq } from './seoContent';

/**
 * Everything the USA page (/usa) needs that is not in the product catalog.
 * Bat names, photos, weights and rupee prices come from the live catalog; the
 * three numbers below are the only ones to change by hand.
 */
export const USA_PATH = '/usa';
/** Delivery to any US state, per bat, in US dollars (set by the owner, 24 Dec 2026) */
export const USA_DELIVERY_USD = 25;
/** Rupees to one US dollar, used only to show approximate dollar prices */
export const INR_PER_USD = 93;
export const USD_RATE_DATE = 'December 2026';

/** ₹4,799 → 52. Rounded up, so the page never shows less than the buyer will pay */
export const toUsd = (inr: number) => Math.ceil(Number(inr || 0) / INR_PER_USD);
export const deliveredUsd = (inr: number) => toUsd(inr) + USA_DELIVERY_USD;

/** "$22 to $43" (or one price) */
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

export const usaOrderMessage = (p?: ProductFull) =>
    `Hi Wular Sports, I'm in the USA and want to order ${p ? `the ${shortName(p)}` : 'a cricket bat'}.\n\n` +
    `${p ? '' : 'Ball I play with (leather, hard tennis or tape ball):\n'}` +
    `${p && productSizes(p).length < 2 ? '' : `Size (${p ? sizeText(p) : '35 or 36 inch'}):\n`}ZIP code:\n\n` +
    'Please confirm the total with delivery and US import duty.';

export const USA_TEAM_MESSAGE =
    "Hi Wular Sports, I'm ordering bats for a team in the USA.\n\n" +
    'Bats and sizes:\nZIP code:\nNeeded by:\n\nPlease send me one delivery price for the whole box.';

/** "Legacy 1.0, Bahubali or Knight" */
const orList = (products: ProductFull[]) => products.map(shortName).join(', ').replace(/, ([^,]*)$/, ' or $1');

export const usaFaq = (leather: ProductFull[], hard: ProductFull[], soft: ProductFull[]): Faq[] => [
    {
        question: 'Do you ship cricket bats to the USA?',
        answer: `Yes. Wular Sports ships leather ball, hard tennis ball and tape ball bats from Srinagar, Kashmir to every US state. Delivery is $${USA_DELIVERY_USD} per bat. Orders are paid in full online; cash on delivery is only for India.`,
    },
    {
        question: 'Will I pay US import duty on a cricket bat from India?',
        answer: `Usually, yes. The USA charges import duty on goods from India, including small parcels. It is not part of the $${USA_DELIVERY_USD} delivery charge. We confirm the amount for your order before you pay.`,
    },
    ...(leather.length ? [{
        question: 'Is a Kashmir willow bat good enough for leather ball cricket in the USA?',
        answer: `For club, school and college cricket and for nets, yes. Our leather ball bat is Grade A+ Kashmir willow, ${usWeight(leather)?.imperial}, with no scoop, and arrives knocked in and oiled. English willow is lighter and has more rebound, so players in top leagues usually prefer it, but it costs several times more.`,
    }] : []),
    ...(hard.length && soft.length ? [{
        question: 'Which bat should I buy for tape ball or tennis ball cricket in the USA?',
        answer: `Match the bat to the ball. For a light tennis ball or a lightly taped ball, choose the lighter ${orList(soft)}. For a hard tennis ball or a heavily taped ball, choose a hard tennis bat: ${orList(hard)}. Never use a tennis ball bat with a leather ball.`,
    }] : []),
    {
        question: 'Should I order a 35 inch or a 36 inch bat?',
        answer: 'Most players up to about 5 feet 7 inches choose 35 inch. Taller players often choose 36 inch. The AK-47 Edition comes in 35 inch only. Tell us your height on WhatsApp if you are not sure.',
    },
    {
        question: 'How long does delivery to the USA take?',
        answer: 'It depends on the postal service and US customs. We give you an expected date before you pay. If you need the bat for a tournament, order well ahead.',
    },
    {
        question: 'What if the bat arrives damaged?',
        answer: 'Send us photos or a video on WhatsApp within 3 days of delivery. Defective or damaged bats can be returned under our return policy, and the buyer pays the return shipping. We do not take back bats because of a change of mind, so confirm the size and weight with us before you order.',
    },
];
