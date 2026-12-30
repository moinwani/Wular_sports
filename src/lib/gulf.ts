import type { ValidationRule } from '../utils/inputValidation';
import { inGrams, nameAndEmail, type AbroadShop, type AddressField } from './abroad';
import { INR_PER_USD, USA_DELIVERY_USD, USA_SHOP, toUsd } from './usa';
import { GULF_SHOPS, shopShort, type GulfId } from './usaRegion';

/**
 * The six Gulf shops: each country in its own money and with its own address
 * form. The price of a bat is its US price turned into that money (set by the
 * owner, December 2026: the same prices as in the USA), so a price changed in
 * Admin, or the numbers in usa.ts, changes all of them. Texts are in gulfTexts.ts.
 */
interface Money {
    currency: string;
    /** "in UAE dirhams" */
    inMoney: string;
    /** To one US dollar (December 2026). All but the Kuwaiti dinar are fixed to the dollar */
    perUsd: number;
    /** Prices are whole steps of this: 5 dirhams, or half a dinar */
    step: number;
}
const MONEY: Record<GulfId, Money> = {
    ae: { currency: 'AED', inMoney: 'in UAE dirhams', perUsd: 3.6725, step: 5 },
    sa: { currency: 'SAR', inMoney: 'in Saudi riyals', perUsd: 3.75, step: 5 },
    qa: { currency: 'QAR', inMoney: 'in Qatari riyals', perUsd: 3.64, step: 5 },
    kw: { currency: 'KWD', inMoney: 'in Kuwaiti dinars', perUsd: 0.31, step: 0.5 },
    om: { currency: 'OMR', inMoney: 'in Omani rials', perUsd: 0.3845, step: 0.5 },
    bh: { currency: 'BHD', inMoney: 'in Bahraini dinars', perUsd: 0.376, step: 0.5 },
};

/** "050 123 4567", "+971 50 123 4567" and "00971501234567" → "501234567". Kuwaiti numbers can start with 965 themselves */
const phoneOf = (code: string, digits: number) => (typed: string) => {
    const d = String(typed || '').replace(/\D/g, '').replace(/^00/, '');
    return (d.startsWith(code) && d.length > digits + 1 ? d.slice(code.length) : d).replace(/^0/, '');
};

const text = (maxLength: number, minLength = 1): ValidationRule => ({ required: true, type: 'string', minLength, maxLength });
const maybe = (rule: Partial<ValidationRule>): ValidationRule => ({ required: false, type: 'string', ...rule });
const mobile = (pattern: RegExp, help: string): AddressField =>
    ({ name: 'phone', label: 'Mobile number', autoComplete: 'tel', type: 'tel', inputMode: 'tel', rule: { required: true, type: 'string', pattern }, help });
const line1 = (label: string, help: string, hint?: string): AddressField =>
    ({ name: 'building', label, autoComplete: 'address-line1', rule: text(120), help, hint });
const line2 = (label: string, help: string, hint?: string): AddressField =>
    ({ name: 'street', label, autoComplete: 'address-line2', rule: text(200, 2), help, hint });
const town = (label: string, help: string): AddressField =>
    ({ name: 'city', label, autoComplete: 'address-level2', rule: text(100, 2), help });

const EMIRATES = ['Abu Dhabi', 'Ajman', 'Dubai', 'Fujairah', 'Ras Al Khaimah', 'Sharjah', 'Umm Al Quwain'];
/** The first digit of a mobile number differs from country to country, and new ones are added: any but 0 and 1 will do */
const EIGHT_DIGITS = /^[2-9]\d{7}$/;

type Place = Pick<AbroadShop, 'iso' | 'place' | 'everywhere' | 'dial' | 'phone' | 'fields' | 'address' | 'tag'>;
/** The same three lines for most countries */
const address: AbroadShop['address'] = c => ({
    street: [c.building, c.street, c.pobox && `PO Box ${c.pobox}`].filter(Boolean).join(', '),
    city: c.city || '', state: '', pincode: c.zip || '',
});

const PLACE: Record<GulfId, Place> = {
    ae: {
        iso: 'AE', place: 'the UAE', everywhere: 'to all seven emirates', tag: 'uae',
        dial: '+971', phone: phoneOf('971', 9),
        fields: [
            mobile(/^5\d{8}$/, 'Enter a UAE mobile number, such as 050 123 4567'),
            line1('Building or villa, and flat number', 'Enter your building or villa'),
            line2('Street and area', 'Enter your street and area', 'For example: Al Nahda Street, Al Nahda 2'),
            { name: 'city', label: 'Emirate', autoComplete: 'address-level1', half: true, options: EMIRATES, rule: { required: true, type: 'string', custom: v => EMIRATES.includes(v) }, help: 'Choose your emirate' },
            { name: 'pobox', label: 'PO Box (optional)', autoComplete: 'off', inputMode: 'numeric', half: true, rule: maybe({ pattern: /^\d{1,7}$/ }), help: 'Enter the number only' },
        ],
        address,
    },
    sa: {
        iso: 'SA', place: 'Saudi Arabia', everywhere: 'anywhere in Saudi Arabia', tag: 'ksa',
        dial: '+966', phone: phoneOf('966', 9),
        fields: [
            mobile(/^5\d{8}$/, 'Enter a Saudi mobile number, such as 050 123 4567'),
            // Since January 2026 parcels without it are refused
            {
                name: 'national', label: 'National Address, short code', autoComplete: 'off', rule: { required: true, type: 'string', pattern: /^[A-Za-z]{4}\s?\d{4}$/ },
                help: 'Enter 4 letters and 4 numbers, such as RCTB4359', hint: '4 letters and 4 numbers, such as RCTB4359. You find it in the Absher or Tawakkalna app. Parcels in Saudi Arabia need it.',
            },
            line1('Building number and street', 'Enter your building number and street'),
            { name: 'district', label: 'District', autoComplete: 'address-level3', rule: text(100, 2), help: 'Enter your district' },
            { ...town('City', 'Enter your city'), half: true },
            { name: 'zip', label: 'Postal code', autoComplete: 'postal-code', inputMode: 'numeric', half: true, rule: { required: true, type: 'string', pattern: /^\d{5}$/ }, help: 'Enter a 5-digit postal code' },
        ],
        // The short code goes on the parcel, so it is part of the street wherever the order is shown
        address: c => {
            const code = (c.national || '').replace(/\s/g, '').toUpperCase();
            return { street: [c.building, c.district, code && `National Address ${code}`].filter(Boolean).join(', '), city: c.city || '', state: '', pincode: c.zip || '' };
        },
    },
    qa: {
        iso: 'QA', place: 'Qatar', everywhere: 'anywhere in Qatar', tag: 'qatar',
        dial: '+974', phone: phoneOf('974', 8),
        fields: [
            mobile(EIGHT_DIGITS, 'Enter an 8-digit Qatar mobile number'),
            line1('Building and flat number', 'Enter your building number'),
            line2('Street and zone number', 'Enter your street and zone', 'The blue plate on your building shows both.'),
            town('Area or city', 'Enter your area or city'),
        ],
        address,
    },
    kw: {
        iso: 'KW', place: 'Kuwait', everywhere: 'anywhere in Kuwait', tag: 'kuwait',
        dial: '+965', phone: phoneOf('965', 8),
        fields: [
            mobile(EIGHT_DIGITS, 'Enter an 8-digit Kuwait mobile number'),
            line1('Building or house, floor and flat', 'Enter your building or house'),
            line2('Block and street', 'Enter your block and street', 'For example: Block 4, Street 12'),
            town('Area', 'Enter your area'),
        ],
        address,
    },
    om: {
        iso: 'OM', place: 'Oman', everywhere: 'anywhere in Oman', tag: 'oman',
        dial: '+968', phone: phoneOf('968', 8),
        fields: [
            mobile(EIGHT_DIGITS, 'Enter an 8-digit Oman mobile number'),
            line1('House or building, and flat number', 'Enter your house or building'),
            line2('Way and street', 'Enter your way or street'),
            { ...town('Area and town', 'Enter your area and town'), half: true },
            { name: 'zip', label: 'Postal code (optional)', autoComplete: 'postal-code', inputMode: 'numeric', half: true, rule: maybe({ pattern: /^\d{3}$/ }), help: 'Enter a 3-digit postal code' },
        ],
        address,
    },
    bh: {
        iso: 'BH', place: 'Bahrain', everywhere: 'anywhere in Bahrain', tag: 'bahrain',
        dial: '+973', phone: phoneOf('973', 8),
        fields: [
            mobile(EIGHT_DIGITS, 'Enter an 8-digit Bahrain mobile number'),
            line1('Flat and building number', 'Enter your building number'),
            line2('Road and block number', 'Enter your road and block', 'For example: Road 2407, Block 324'),
            town('Area or town', 'Enter your area or town'),
        ],
        address,
    },
};

const shopOf = (id: GulfId): AbroadShop => {
    const { path, country, name } = GULF_SHOPS.find(s => s.id === id)!;
    const { currency, inMoney, perUsd, step } = MONEY[id];
    // A bat is rounded up to a whole step, like the dollar price, and delivery to the nearest one
    const price = (inr: number) => Math.ceil(toUsd(inr) * perUsd / step - 1e-9) * step;
    const delivery = Math.round(USA_DELIVERY_USD * perUsd / step) * step;
    const rupees = (amount: number) => Math.round(amount * INR_PER_USD / perUsd);
    const { fields, ...place } = PLACE[id];
    return {
        id, path, country, name, short: shopShort(id), currency, inMoney, price, delivery,
        books: { price: inr => rupees(price(inr)), delivery: rupees(delivery) },
        weight: inGrams,
        whereabouts: 'city',
        anywhere: place.everywhere,
        ...place,
        fields: [...nameAndEmail, ...fields],
    };
};

/** Every shop abroad by its id, also one from a request: undefined when there is no such shop */
const SHOPS: AbroadShop[] = [USA_SHOP, ...GULF_SHOPS.map(s => shopOf(s.id))];
export const abroadShop = (id: unknown): AbroadShop | undefined => SHOPS.find(s => s.id === id);
