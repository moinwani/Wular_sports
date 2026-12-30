import type { ProductFull } from '../types';
import {
    DAMAGE_FAQ, SIZE_FAQ, ballFaq, batSpecs, gramRange, inGrams, nameAndEmail, payFaq, type AbroadShop,
} from './abroad';
import type { Faq } from './seoContent';
import { USA_COUNTRY, USA_DELIVERY_USD, shopShort } from './usaRegion';

/**
 * The US shop (/usa), in dollars. The two numbers below and the delivery charge
 * in usaRegion.ts are the only ones to change by hand. The Gulf shops follow
 * these prices, each in its own money (gulf.ts).
 */
export const USA_PATH = '/usa';
export { USA_COUNTRY, USA_DELIVERY_USD };
/** Added to the price of every bat in the US shop, in US dollars (set by the owner, December 2026) */
export const USA_EXTRA_USD = 15;
/** Rupees to one US dollar (December 2026): turns catalog prices into the dollar prices we charge */
export const INR_PER_USD = 93;

/** ₹6,200 → 82: whole dollars, rounded up, plus the extra */
export const toUsd = (inr: number) => Math.ceil(Number(inr || 0) / INR_PER_USD) + USA_EXTRA_USD;
export const deliveredUsd = (inr: number) => toUsd(inr) + USA_DELIVERY_USD;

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
/** US players weigh bats in pounds and ounces: "2 lb 9 oz to 2 lb 12 oz" and "1150–1250 g" */
export const usWeight = (products: Pick<ProductFull, 'specs'>[]): { imperial: string; metric: string } | null => {
    const r = gramRange(products);
    return r && { imperial: `${lbOz(r[0])} to ${lbOz(r[1])}`, metric: inGrams(products) };
};

const US_STATES = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
    'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia',
    'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
];

export const USA_SHOP: AbroadShop = {
    id: 'us',
    path: USA_PATH,
    country: USA_COUNTRY,
    iso: 'US',
    name: 'USA',
    short: shopShort('us'),
    place: 'the USA',
    everywhere: 'to every US state',
    anywhere: 'to any US state',
    currency: 'USD',
    inMoney: 'in US dollars',
    price: toUsd,
    delivery: USA_DELIVERY_USD,
    books: { price: inr => Number(inr || 0) + USA_EXTRA_USD * INR_PER_USD, delivery: USA_DELIVERY_USD * INR_PER_USD },
    weight: bats => usWeight(bats)?.imperial || '',
    fields: [
        ...nameAndEmail,
        { name: 'phone', label: 'US phone number', autoComplete: 'tel', type: 'tel', inputMode: 'tel', rule: { required: true, type: 'string', pattern: /^[2-9]\d{9}$/ }, help: 'Enter a 10-digit US phone number' },
        { name: 'address', label: 'Street address', autoComplete: 'address-line1', rule: { required: true, type: 'string', minLength: 4, maxLength: 200 }, help: 'Enter your street address' },
        { name: 'apartment', label: 'Apartment or unit (optional)', autoComplete: 'address-line2', rule: { required: false, type: 'string', maxLength: 60 }, help: 'Use 60 characters or fewer' },
        { name: 'city', label: 'City', autoComplete: 'address-level2', rule: { required: true, type: 'string', minLength: 2, maxLength: 100 }, help: 'Enter your city' },
        { name: 'state', label: 'State', autoComplete: 'address-level1', half: true, options: US_STATES, rule: { required: true, type: 'string', custom: v => US_STATES.includes(v) }, help: 'Choose your state' },
        { name: 'zip', label: 'ZIP code', autoComplete: 'postal-code', inputMode: 'numeric', half: true, rule: { required: true, type: 'string', pattern: /^\d{5}(-\d{4})?$/ }, help: 'Enter a 5-digit ZIP code' },
    ],
    address: c => ({ street: [c.address, c.apartment].filter(Boolean).join(', '), city: c.city || '', state: c.state || '', pincode: c.zip || '' }),
    dial: '+1',
    // "(201) 555-0123" or "+1 201 555 0123" → "2015550123"
    phone: typed => String(typed || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''),
    whereabouts: 'ZIP code',
    tag: 'usa',
};

export const usaSpecs = (p: ProductFull) => batSpecs(USA_SHOP, p);

export const usaFaq = (leather: ProductFull[], hard: ProductFull[], soft: ProductFull[]): Faq[] => [
    {
        question: 'Do you ship cricket bats to the USA?',
        answer: `Yes. Wular Sports ships leather ball, hard tennis ball and tape ball bats from Srinagar, Kashmir to every US state. Delivery is $${USA_DELIVERY_USD} per bat.`,
    },
    payFaq(USA_SHOP),
    ...(leather.length ? [{
        question: 'Is a Kashmir willow bat good enough for leather ball cricket in the USA?',
        answer: `For club, school and college cricket and for nets, yes. Our leather ball bat is Grade A+ Kashmir willow, ${usWeight(leather)?.imperial}, with no scoop, and arrives knocked in and oiled. English willow is lighter and has more rebound, so players in top leagues usually prefer it, but it costs several times more.`,
    }] : []),
    ...ballFaq(USA_SHOP, hard, soft),
    SIZE_FAQ,
    {
        question: 'How long does delivery to the USA take?',
        answer: 'It depends on the postal service and US customs. We send you a tracking number when your bat ships. If you need it by a certain date, ask us on WhatsApp before you order.',
    },
    DAMAGE_FAQ,
];
