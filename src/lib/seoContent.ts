import type { ProductFull } from '../types';
import { Category, DEFAULT_CATEGORIES, splitProductName } from './catalog';

/**
 * Search content shared by the category pages, the tennis-bat hub, the
 * homepage and /llms.txt: page titles written around what people type into
 * Google ("hard tennis cricket bat", "kashmir willow bat price"…) and short,
 * factual question-and-answer blocks. The answers stand on their own — that is
 * the form Google's AI answers, ChatGPT, Claude and Perplexity quote from.
 *
 * Prices and bat names are filled in from the live catalog, so nothing here
 * goes stale when a price changes in the admin panel.
 */

export interface Faq { question: string; answer: string }
export interface Guide { id: string; title: string }

const inr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/** "Weight: 980–1100 grams" → "980–1100 grams" for the first matching spec label */
export const specOf = (p: Pick<ProductFull, 'specs'>, ...labels: string[]): string => {
    for (const s of p.specs || []) {
        const i = s.indexOf(':');
        if (i <= 0) continue;
        const label = s.slice(0, i).trim().toLowerCase();
        if (labels.some(l => label === l || label.startsWith(l))) return s.slice(i + 1).trim();
    }
    return '';
};

export const shortName = (p: Pick<ProductFull, 'name'>) => splitProductName(p.name)[0];

export const minPrice = (products: Pick<ProductFull, 'price'>[]) =>
    products.length ? Math.min(...products.map(p => p.price)) : 0;

/** "₹2,799 to ₹3,999" (or one price) */
export const priceRange = (products: Pick<ProductFull, 'price'>[]): string => {
    if (!products.length) return '';
    const prices = products.map(p => p.price);
    const min = Math.min(...prices), max = Math.max(...prices);
    return min === max ? inr(min) : `${inr(min)} to ${inr(max)}`;
};

const nameList = (products: Pick<ProductFull, 'name'>[]): string => {
    const names = products.map(shortName);
    return names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

/** Lowest to highest number in one spec across some bats: "950–1100 g", "46–52 mm" */
const specRange = (products: Pick<ProductFull, 'specs'>[], label: string, unit: string): string => {
    const all = products.flatMap(p => (specOf(p, label).replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number));
    if (!all.length) return '';
    const min = Math.min(...all), max = Math.max(...all);
    return min === max ? `about ${min} ${unit}` : `${min}–${max} ${unit}`;
};
export const weights = (products: Pick<ProductFull, 'specs'>[]) => specRange(products, 'weight', 'g');
export const edges = (products: Pick<ProductFull, 'specs'>[]) => specRange(products, 'edge', 'mm');
/** A spec that is the same on every bat in the list, or '' */
const shared = (products: ProductFull[], label: string): string => {
    const [first, ...rest] = products.map(p => specOf(p, label));
    return first && rest.every(v => v === first) ? first : '';
};

/** Page <title> for a category: keyword first, live starting price, brand last */
export const categoryPageTitle = (seoTitle: string, products: Pick<ProductFull, 'price'>[]) =>
    `${seoTitle}${products.length ? ` from ${inr(minPrice(products))}` : ''} | Wular Sports`;

const DELIVERY: Faq = {
    question: 'How long does delivery take, and is cash on delivery available?',
    answer: 'Every order is dispatched within 24 hours by India Post and usually arrives in 6–7 business days, with free delivery anywhere in India. Cash on delivery is available: you pay a ₹500 booking per bat online and the rest at your door (a 5% COD fee applies to the balance). Defective bats can be returned within 3 days of delivery.',
};

const READY: Faq = {
    question: 'Do the bats come knocked-in and ready to play?',
    answer: 'Yes. Every Wular Sports bat is knocked-in and oiled in our Srinagar workshop before dispatch, and ships with a bat cover, toe guard and an extra grip, so it is match-ready out of the box.',
};

const priceFaq = (what: string, products: ProductFull[]): Faq[] => products.length ? [{
    question: `What is the price of a ${what}?`,
    answer: `Wular Sports ${what}s cost ${priceRange(products)}${products.length > 1 ? `, depending on the model (${nameList(products)})` : ''}. The price includes free delivery across India, a bat cover, toe guard and an extra grip.`,
}] : [];

interface CategorySeo {
    /** Leads the <title>; the starting price and brand are added after it */
    seoTitle: string;
    /** First lines of the page: what these bats are, their numbers and prices */
    lead: (products: ProductFull[]) => string;
    /** The same in one line for Google's results */
    description: (products: ProductFull[]) => string;
    /** Blog posts whose title matches are linked as "Buying guides" */
    guides: RegExp;
    /** "Best …" buying guides always listed first (general search phrases) */
    pinned?: string[];
    faqHeading: string;
    faq: (products: ProductFull[]) => Faq[];
}

/** "Grade A+ Kashmir willow with 5–12 clear grains", as long as every leather bat matches */
const leatherWood = (products: ProductFull[]) =>
    `${shared(products, 'wood').replace('Kashmiri', 'Kashmir') || 'Kashmir willow'}${shared(products, 'grains') ? ` with ${shared(products, 'grains')}` : ''}`;

export const CATEGORY_SEO: Record<string, CategorySeo> = {
    'hard-tennis': {
        seoTitle: 'Hard Tennis Cricket Bats (Kashmir Willow)',
        lead: products => `Our hard tennis cricket bats are handmade in Srinagar from Kashmir willow, for heavy tennis balls of about 130–140 g. They weigh ${weights(products)}, have ${edges(products)} edges and cost ${priceRange(products)} with free delivery across India.`,
        description: products => `Kashmir willow hard tennis cricket bats handmade in Srinagar: ${weights(products)}, ${edges(products)} edges, scooped backs. ${priceRange(products)} with free delivery across India.`,
        guides: /hard tennis|scoop|tennis (ball )?cricket bat/i,
        pinned: ['best-hard-tennis-bat', 'best-kashmir-willow-bat', 'best-hard-tennis-bat-under-3000', 'best-hard-tennis-bat-under-4000', 'heavy-hard-tennis-bat-guide'],
        faqHeading: 'Hard tennis cricket bats: common questions',
        faq: products => [
            {
                question: 'Which bat is best for hard tennis ball cricket?',
                answer: `A Kashmir willow bat of about 950–1100 grams with thick 46–52 mm edges is the standard choice for hard tennis ball cricket. Kashmir willow is dense enough to take heavy 130–140 g tennis balls without cracking.${products.length ? ` Wular Sports currently makes ${products.length} hard tennis ${products.length === 1 ? 'bat' : 'bats'}: ${nameList(products)}.` : ''}`,
            },
            {
                question: 'What is the ideal weight for a hard tennis bat?',
                answer: 'Most players do best between 950 and 1100 grams. A lighter bat (950–1000 g) gives faster bat speed and easier wrist shots; a heavier bat (1050–1100 g) carries the ball further on big hits. Pick the heaviest bat you can still swing freely through a full innings.',
            },
            {
                question: 'Scoop or non-scoop: which is better for hard tennis cricket?',
                answer: 'A scoop bat has wood removed from the back, which lightens the pickup while keeping thick edges, so it suits fast swings and lofted shots. A non-scoop (flat, full-profile) bat keeps more wood behind the ball, so it feels more solid but picks up heavier. All Wular Sports hard tennis bats are scooped and keep thick edges; for more power, choose a heavier one, up to 1100 grams.',
            },
            {
                question: 'Is Kashmir willow good for hard tennis ball cricket?',
                answer: 'Yes. Kashmir willow is denser and harder than English willow, so it lasts longer against heavy tennis balls and rough grounds, and it costs far less. That is why most hard tennis bats sold in India are made from Kashmir willow.',
            },
            ...priceFaq('hard tennis cricket bat', products),
            READY,
            DELIVERY,
        ],
    },
    'soft-tennis': {
        seoTitle: 'Soft Tennis & Tape Ball Cricket Bats (Kashmir Willow)',
        lead: products => `Our soft tennis and tape ball cricket bats are handmade in Srinagar from Kashmir willow. They weigh ${weights(products)}, have a ${shared(products, 'scoop profile').toLowerCase() || 'scooped back'} for a faster swing and cost ${priceRange(products)} with free delivery across India.`,
        description: products => `Kashmir willow soft tennis and tape ball cricket bats handmade in Srinagar: ${weights(products)}, ${shared(products, 'scoop profile').toLowerCase() || 'scooped back'}. ${priceRange(products)} with free delivery across India.`,
        pinned: ['best-soft-tennis-bat-2027', 'best-tennis-cricket-bat-2027', 'best-cricket-bat-under-2000'],
        guides: /soft tennis|tape ball|tennis (ball )?cricket bat/i,
        faqHeading: 'Soft tennis cricket bats: common questions',
        faq: products => [
            {
                question: 'What is a soft tennis cricket bat?',
                answer: 'A soft tennis bat is a lighter cricket bat, usually 820–950 grams, made for light tennis balls and tape ball cricket. It has thinner edges than a hard tennis bat and often a scoop on the back, so it swings fast and is easy to control.',
            },
            {
                question: 'Can I use a soft tennis bat with a hard tennis ball?',
                answer: 'It is not recommended. Hard tennis balls weigh about 130–140 grams, much more than a light tennis or tape ball, and a light soft tennis bat can crack or lose its ping against them. For heavy tennis balls, use a hard tennis bat of 950–1100 grams.',
            },
            {
                question: 'What is a honeycomb scoop bat?',
                answer: 'A honeycomb scoop has small pockets of wood removed from the back of the blade in a honeycomb pattern. This cuts weight and speeds up the swing while leaving the edges and the sweet spot intact.',
            },
            {
                question: 'What bat weight is best for tape ball cricket?',
                answer: 'Around 820–950 grams. Tape ball and light tennis ball cricket reward bat speed more than bat mass, so a light bat with a good pickup lets you hit the ball later and harder.',
            },
            ...priceFaq('soft tennis cricket bat', products),
            READY,
            DELIVERY,
        ],
    },
    'leather-ball': {
        seoTitle: 'Leather Ball Cricket Bats (Kashmir Willow)',
        lead: products => `Our leather ball cricket bats are handmade in Srinagar from ${leatherWood(products)}. They weigh ${weights(products)}, keep a full profile with no scoop and cost ${priceRange(products)} with free delivery across India.`,
        description: products => `Leather ball cricket bats handmade in Srinagar from ${leatherWood(products)}. ${weights(products)}. ${priceRange(products)} with free delivery across India.`,
        pinned: ['best-leather-cricket-bat-2027', 'kashmir-willow-leather-bat-buying-guide', 'best-leather-cricket-bat-under-5000-india', 'best-cricket-bat-2027'],
        guides: /leather|english willow|grade|care|maintenance|knock/i,
        faqHeading: 'Leather ball cricket bats: common questions',
        faq: products => [
            {
                question: 'Is a Kashmir willow bat good for leather ball cricket?',
                answer: 'Yes, for club, school, academy and league cricket. A good Kashmir willow leather bat is harder and more durable than English willow and costs a fraction of the price. English willow is lighter with more rebound, which is why it is used at professional level, but it is not needed to play good leather ball cricket.',
            },
            {
                question: 'How many grains should a Kashmir willow leather bat have?',
                answer: 'Good Kashmir willow usually shows 5 to 12 straight grains on the face. The number matters less than the grains being straight and evenly spaced, with a clean face free of knots and cracks.',
            },
            {
                question: 'What weight should a leather ball cricket bat be?',
                answer: 'Most adult leather ball bats weigh between 1150 and 1250 grams. Choose a weight you can lift and swing comfortably for a long innings; pickup and balance matter more than the number on the scale.',
            },
            {
                question: 'Do I need to knock in a Kashmir willow leather bat?',
                answer: 'Wular Sports leather bats arrive knocked-in and oiled. It is still wise to play one or two net sessions against an older, softer ball before using the bat against a new leather ball in a match.',
            },
            ...priceFaq('leather ball cricket bat', products),
            DELIVERY,
        ],
    },
};

/** Category descriptions this site came with. The live facts above replace them, but never a text written in Admin */
const STOCK_DESCRIPTIONS = new Set([
    ...DEFAULT_CATEGORIES.map(c => c.description),
    'Discover premium handcrafted hard tennis cricket bats made from Kashmiri willow. Optimized for power play and tournament performance.',
]);

/** What a category page says first, and its description for Google and /llms.txt */
export const categoryText = (category: Category, products: ProductFull[]): { lead: string; description: string } => {
    const seo = CATEGORY_SEO[category.id];
    return seo && products.length && STOCK_DESCRIPTIONS.has(category.description)
        ? { lead: seo.lead(products), description: seo.description(products) }
        : { lead: category.description, description: category.description };
};

/** The /tennis-cricket-bats hub: every tennis-ball bat, hard and soft */
export const TENNIS_HUB = {
    path: '/tennis-cricket-bats',
    title: 'Tennis Cricket Bats',
    seoTitle: 'Tennis Ball Cricket Bats (Hard & Soft)',
    h1: 'Tennis Cricket Bats for Hard & Soft Tennis Ball',
    description: 'Kashmir willow tennis cricket bats made in Srinagar: heavier bats for hard tennis ball, lighter bats for soft tennis and tape ball. Free delivery in India.',
    lead: (products: ProductFull[]): string => {
        const hard = products.filter(p => p.category.includes('Hard Tennis'));
        const soft = products.filter(p => p.category.includes('Soft Tennis'));
        if (!hard.length || !soft.length) return TENNIS_HUB.description;
        return `Our tennis ball cricket bats are handmade in Srinagar from Kashmir willow. For a heavy (hard) tennis ball, choose a hard tennis bat: ${weights(hard)}, from ${inr(minPrice(hard))}. For a light tennis ball or tape ball, choose a soft tennis bat: ${weights(soft)}, from ${inr(minPrice(soft))}.`;
    },
    keywords: 'tennis cricket bat, tennis ball cricket bat, tennis bat for cricket, hard tennis bat, soft tennis bat, tape ball bat, kashmir willow tennis bat',
    bodyText: 'Tennis ball cricket is the most played form of the game in India, and the right bat depends on the ball. Hard tennis ball cricket uses a heavy ball of about 130–140 grams, so it needs a dense Kashmir willow bat of roughly 950–1100 grams with thick edges that will not crack. Soft tennis and tape ball cricket use a much lighter ball, where a lighter bat of 820–950 grams with a scooped back gives the bat speed that matters most. Every Wular Sports tennis bat is handcrafted in Srinagar, Kashmir from seasoned Kashmir willow, hard-pressed for durability, fitted with a cane handle, and shipped knocked-in and oiled with a bat cover, toe guard and extra grip. Use the comparison table to match weight, edge thickness and profile to the ball you play with.',
    guides: /tennis|scoop|tape ball/i,
    pinned: ['best-tennis-cricket-bat-2027', 'best-hard-tennis-bat', 'best-kashmir-willow-bat', 'best-soft-tennis-bat-2027', 'best-cricket-bat-2027'],
    faqHeading: 'Tennis cricket bats: common questions',
    faq: (products: ProductFull[]): Faq[] => [
        {
            question: 'Which bat is best for tennis ball cricket?',
            answer: 'It depends on the ball. For a heavy (hard) tennis ball of 130–140 grams, use a Kashmir willow hard tennis bat of 950–1100 grams with 46–52 mm edges. For a light tennis ball or tape ball, use a soft tennis bat of 820–950 grams, ideally with a scoop for faster bat speed.',
        },
        {
            question: 'What is the difference between a hard tennis bat and a soft tennis bat?',
            answer: 'A hard tennis bat is heavier (about 950–1100 g) with thicker edges and hard-pressed willow, built to hit heavy tennis balls without damage. A soft tennis bat is lighter (about 820–950 g) with thinner edges and a deeper scoop, built for bat speed against light tennis and tape balls.',
        },
        {
            question: 'Can I use a leather ball bat for tennis ball cricket?',
            answer: 'You can, but it is not ideal. Leather ball bats weigh 1150–1250 grams and are shaped for a hard leather ball, so they feel slow against a tennis ball. A tennis cricket bat is lighter and has a profile designed for the lighter ball.',
        },
        {
            question: 'Is Kashmir willow or English willow better for tennis ball cricket?',
            answer: 'Kashmir willow. It is denser and tougher than English willow, so it stands up to heavy tennis balls, concrete pitches and rough grounds, and it costs far less. English willow is softer and is made for leather ball cricket.',
        },
        ...(products.length ? [{
            question: 'What is the price of a tennis cricket bat?',
            answer: `Wular Sports tennis cricket bats cost ${priceRange(products)} (${nameList(products)}). The price includes free delivery across India, a bat cover, toe guard and an extra grip.`,
        }] : []),
        READY,
        DELIVERY,
    ],
};

/** Homepage: the guides that answer the general searches, one per kind of buyer */
export const HOME_GUIDES = [
    'best-cricket-bat-2027',
    'best-hard-tennis-bat',
    'best-kashmiri-willow-cricket-bat-under-3000',
    'best-tennis-cricket-bat-2027',
    'best-soft-tennis-bat-2027',
    'best-leather-cricket-bat-2027',
    'best-kashmir-willow-bat',
    'kashmir-willow-bat-price-india',
];

/** Each bat's page: its own guide or comparison first, then the guides for its kind of bat */
const PRODUCT_GUIDES: Record<string, string[]> = {
    'knight-edition-kashmiri-willow-hard-tennis-bat': ['knight-edition-kashmir-willow-hard-tennis-bat-guide', 'knight-edition-vs-legacy-2-0', 'best-hard-tennis-bat-under-4000', 'best-hard-tennis-bat', 'best-kashmir-willow-bat'],
    'legacy-edition-2.0': ['legacy-edition-2-0-review-best-hard-tennis-bat-under-3500', 'legacy-1-0-vs-legacy-2-0-hard-tennis-bat', 'knight-edition-vs-legacy-2-0', 'best-hard-tennis-bat', 'best-kashmir-willow-bat'],
    'legacy-edition': ['legacy-1-0-vs-legacy-2-0-hard-tennis-bat', 'best-kashmiri-willow-cricket-bat-under-3000', 'best-hard-tennis-bat-under-3000', 'best-hard-tennis-bat', 'best-kashmir-willow-bat', 'how-to-choose-hard-tennis-bat-weight-scoop-edge'],
    'bahubali-edition': ['bahubali-edition-hard-tennis-bat-guide', 'heavy-hard-tennis-bat-guide', 'best-kashmiri-willow-cricket-bat-under-3000', 'best-bat-for-hitting-sixes-tennis-cricket', 'best-hard-tennis-bat-under-3000', 'best-hard-tennis-bat'],
    'ak-47-honeycomb': ['ak-47-edition-honeycomb-scoop-soft-tennis-bat-guide', 'best-soft-tennis-bat-2027', 'soft-tennis-bat-guide-tape-ball-cricket', 'best-cricket-bat-under-2000', 'best-tennis-cricket-bat-2027'],
    'standard-leather-bat': ['best-leather-cricket-bat-2027', 'kashmir-willow-leather-bat-buying-guide', 'best-leather-cricket-bat-under-5000-india', 'kashmir-willow-grades-explained', 'best-cricket-bat-2027'],
};

/** Bats added later in Admin have no list of their own yet, so they get the general guides */
export const productGuideIds = (productId: string): string[] => PRODUCT_GUIDES[productId] ?? HOME_GUIDES.slice(0, 5);

/** What kind of bat each category sells, in the words people search with */
const KIND: Record<string, string> = {
    'Hard Tennis': 'hard tennis',
    'Soft Tennis': 'soft tennis and tape ball',
    'Leather Ball': 'leather ball',
};

/** Google shows about 155 characters: what the bat is, its numbers and its price, never cut off half-way */
export const productDescription = (p: ProductFull): string => {
    const price = `${inr(p.price)} with free delivery across India.`;
    const kind = KIND[p.category[0]];
    if (!kind) {
        // Something new added in Admin: the first sentence of its own description
        const first = (p.description || '').replace(/\s+/g, ' ').trim().split(/(?<=\.)\s/)[0];
        return first && first.length < 120 ? `${first} ${price}` : `${p.name} by Wular Sports. ${price}`;
    }
    const facts = [weights([p]), edges([p]) && `${edges([p])} edges`, specOf(p, 'grains'), specOf(p, 'scoop profile').replace(/\s*\(.*?\)/g, '').toLowerCase()].filter(Boolean);
    const text = () => `${shortName(p)}: Kashmir willow ${kind} bat handmade in Srinagar.${facts.length ? ` ${facts.join(', ')}.` : ''} ${price}`;
    while (facts.length && text().length > 160) facts.pop();
    return text();
};

/**
 * Each bat's page, under the price: what the bat does for the player, in one
 * line. The numbers are in the tiles below it. Beginners go by what a bat does,
 * experienced players by its specs, so the page shows both.
 */
export const PRODUCT_BENEFIT: Record<string, string> = {
    'legacy-edition': 'Quick to swing, with thick edges behind your shots. Made for weekend leagues and local hard tennis tournaments.',
    'legacy-edition-2.0': 'More wood behind the ball for bigger hits. Made for regular hard tennis tournament players.',
    'bahubali-edition': 'Made for players who go for the boundary: thick edges and a larger sweet spot.',
    'knight-edition-kashmiri-willow-hard-tennis-bat': 'Our best hard tennis bat, for players who compete seriously: quick to pick up, with thick edges.',
    'ak-47-honeycomb': 'So light that you swing it faster. Made for tape ball, soft tennis ball and rubber ball cricket.',
    'standard-leather-bat': 'All of the wood stays behind the ball. Made for club, school and college matches and long net sessions.',
};

/**
 * Each bat's page: what buyers ask about that bat. {price:id}, {weight:id} and
 * {edge:id} are filled in from the live catalog. A question that needs a bat we
 * no longer sell is left out.
 */
const PRODUCT_FAQ: Record<string, Faq[]> = {
    'legacy-edition': [
        {
            question: 'Who is the Legacy Edition 1.0 for?',
            answer: 'Players who want a quick bat for hard tennis ball cricket: weekend leagues, colony matches and local tournaments. The scooped back and drilled shoulders take wood out of the blade, so it picks up easily at {weight:legacy-edition}, while the edges stay thick at {edge:legacy-edition}.',
        },
        {
            question: 'Should I buy Legacy 1.0 or Legacy 2.0?',
            answer: 'Legacy 1.0 ({price:legacy-edition}) is the lighter and quicker one: {weight:legacy-edition}, with a scooped back, drilled shoulders and a 4.4 inch face. Legacy 2.0 ({price:legacy-edition-2.0}) gives you more power: {weight:legacy-edition-2.0}, willow seasoned for three years, a shallow ramp scoop that leaves more wood in the blade, and a 4.5 inch face.',
        },
        {
            question: 'Can I use the Legacy Edition 1.0 with a tape ball or a leather ball?',
            answer: 'It is made for hard (heavy) tennis balls of about 130–140 g. For light tennis balls and tape balls, the AK-47 Edition ({weight:ak-47-honeycomb}) is quicker to swing. For a leather ball you need a full-profile leather ball bat, because a scoop takes out wood that a leather ball needs behind it.',
        },
    ],
    'legacy-edition-2.0': [
        {
            question: 'Who is the Legacy Edition 2.0 for?',
            answer: 'Regular tournament players who want more power from a hard tennis bat. At {weight:legacy-edition-2.0}, with {edge:legacy-edition-2.0} edges and a 4.5 inch face, it puts plenty of wood behind a heavy tennis ball of about 130–140 g.',
        },
        {
            question: 'What is a ramp scoop?',
            answer: 'A shallow scoop cut into the back of the blade. It takes out less wood than a full scoop, so more weight stays behind the ball, and the bat still picks up more easily than one with a flat back.',
        },
        {
            question: 'Should I buy Legacy 2.0 or the Knight Edition?',
            answer: 'Legacy 2.0 ({price:legacy-edition-2.0}) is the heavier bat at {weight:legacy-edition-2.0}, made from willow seasoned for three years. The Knight Edition ({price:knight-edition-kashmiri-willow-hard-tennis-bat}) is our top model: {weight:knight-edition-kashmiri-willow-hard-tennis-bat}, made from the best 3% of the willow we source, pressed five times, with a drilled back and three rubber strips in the handle.',
        },
    ],
    'bahubali-edition': [
        {
            question: 'Who is the Bahubali Edition for?',
            answer: 'Players who go for the boundary in hard tennis ball cricket. It weighs {weight:bahubali-edition} and has a 4.4 inch face, thick {edge:bahubali-edition} edges for a larger sweet spot and a scooped back for a quicker pickup.',
        },
        {
            question: 'Should I buy the Bahubali Edition or Legacy 1.0?',
            answer: 'Choose the Bahubali Edition ({price:bahubali-edition}) for big hitting: its range goes heavier, {weight:bahubali-edition}. Choose Legacy 1.0 ({price:legacy-edition}) for a quicker pickup: it weighs {weight:legacy-edition}, has drilled shoulders and is made from Grade A Kashmir willow.',
        },
        {
            question: 'Can I use the Bahubali Edition with a tape ball or a leather ball?',
            answer: 'It is made for hard (heavy) tennis balls, and it also suits a heavily taped ball. For a light tennis ball or a lightly taped one, the AK-47 Edition ({weight:ak-47-honeycomb}) is quicker. Do not use it with a leather ball: a scooped bat has less wood behind the ball than a leather ball needs.',
        },
    ],
    'knight-edition-kashmiri-willow-hard-tennis-bat': [
        {
            question: 'Who is the Knight Edition for?',
            answer: 'Players who compete seriously in hard tennis ball cricket and want our best bat. It is made only from the top 3% of the willow clefts we source, pressed five times, and weighs {weight:knight-edition-kashmiri-willow-hard-tennis-bat} with edges of {edge:knight-edition-kashmiri-willow-hard-tennis-bat}.',
        },
        {
            question: 'What does the 6-month handle guarantee cover?',
            answer: 'If the handle breaks or comes loose in normal play within 6 months, we replace the bat with a brand-new one.',
        },
        {
            question: 'What is an arch scoop?',
            answer: 'The back of the Knight Edition is carved in the shape of a Mughal arch, with holes drilled near the shoulders. Both take weight out of the back, so the bat picks up quickly while the edges stay thick.',
        },
        {
            question: 'Is the Knight Edition better than Legacy 2.0?',
            answer: 'It uses better willow and is pressed more: the top 3% of our clefts, pressed five times, for {price:knight-edition-kashmiri-willow-hard-tennis-bat}. Legacy 2.0 ({price:legacy-edition-2.0}) is the one to pick if you like a heavier bat: it weighs {weight:legacy-edition-2.0} and has a shallower scoop.',
        },
    ],
    'ak-47-honeycomb': [
        {
            question: 'Who is the AK-47 Edition for?',
            answer: 'Players who use a light ball: tape ball, soft tennis ball or rubber ball cricket. It weighs only {weight:ak-47-honeycomb}, so you can swing it faster than a hard tennis bat.',
        },
        {
            question: 'Can I use the AK-47 Edition with a hard tennis ball?',
            answer: 'We do not recommend it. A hard tennis ball weighs about 130–140 g and can crack a bat this light. For hard tennis balls, choose a hard tennis bat such as the Legacy Edition 1.0 ({weight:legacy-edition}, {price:legacy-edition}).',
        },
        {
            question: 'What does the honeycomb scoop do?',
            answer: 'It takes wood out of the back of the blade, which keeps the bat down to {weight:ak-47-honeycomb}. The face is still 4.3 inches wide and the edges are {edge:ak-47-honeycomb} thick.',
        },
        {
            question: 'What size is the AK-47 Edition?',
            answer: 'It comes in 35 inch only. If you need a 36 inch bat for tape ball cricket, ask us on WhatsApp about a custom one.',
        },
    ],
    'standard-leather-bat': [
        {
            question: 'What level of cricket is this leather bat for?',
            answer: 'Club, school, college and academy cricket, and long net sessions. Kashmir willow is harder than English willow and lasts well on rough pitches. English willow is lighter with more rebound, which is why professionals use it, but it costs several times more.',
        },
        {
            question: 'Does it need knocking in?',
            answer: 'No, it arrives knocked in and oiled. It is still wise to play one or two net sessions with an older, softer ball before you use it against a new leather ball in a match.',
        },
        {
            question: 'Does this leather bat have a scoop?',
            answer: 'No. It keeps its full profile, so all of the wood stays behind the ball. It weighs {weight:standard-leather-bat} and shows 5 to 12 clear grains on the face.',
        },
        {
            question: 'Can I use it for tennis ball cricket?',
            answer: 'You can, but at {weight:standard-leather-bat} it feels slow against a tennis ball. For hard tennis balls a bat of {weight:legacy-edition} is quicker, and for tape ball cricket one of {weight:ak-47-honeycomb}.',
        },
    ],
};

const FACT = /\{(price|weight|edge):([\w.-]+)\}/g;
const FACTS: Record<string, (p: ProductFull) => string> = { price: p => inr(p.price), weight: p => weights([p]), edge: p => edges([p]) };

export const productFaq = (product: ProductFull, products: ProductFull[]): Faq[] => {
    if (!KIND[product.category[0]]) return [];
    const bat = (id: string) => products.find(p => p.id === id);
    const own = (PRODUCT_FAQ[product.id] || [])
        .filter(f => [...f.answer.matchAll(FACT)].every(m => bat(m[2])))
        .map(f => ({ question: f.question, answer: f.answer.replace(FACT, (_, fact, id) => FACTS[fact](bat(id)!)) }));
    const ball = product.specs.some(s => /^free hard tennis ball/i.test(s));
    return [...own, {
        question: `What does the ${shortName(product)} cost, and what comes with it?`,
        answer: `It costs ${inr(product.price)}, including free delivery anywhere in India. It arrives knocked in and oiled, with a bat cover, a toe guard${ball ? ', an extra grip and a hard tennis ball' : ' and an extra grip'}.`,
    }];
};

/** Homepage, under the heading: who we are, what we make and what it costs */
export const homeIntro = (products: ProductFull[], categories: Category[]): string => {
    const names: Record<string, string> = { 'hard-tennis': 'hard tennis bats', 'soft-tennis': 'soft tennis and tape ball bats', 'leather-ball': 'leather ball bats' };
    const kinds = categories.flatMap(c => {
        const inCat = products.filter(p => p.category.includes(c.name));
        return inCat.length ? [`${names[c.id] || c.title.toLowerCase()} from ${inr(minPrice(inCat))}`] : [];
    });
    const list = kinds.length > 1 ? `${kinds.slice(0, -1).join(', ')} and ${kinds[kinds.length - 1]}` : kinds.join('');
    return `Wular Sports makes Kashmir willow cricket bats by hand in its family factory in Srinagar, Kashmir${list ? `: ${list}` : ''}. Delivery is free across India.`;
};

/** Homepage: the questions people ask about Kashmir willow bats in general */
export const homeFaq = (products: ProductFull[]): Faq[] => [
    {
        question: 'What is a Kashmir willow cricket bat?',
        answer: 'A Kashmir willow bat is made from white willow grown in the Kashmir Valley of India. It is the main alternative to English willow: denser, harder and more durable, and much more affordable. Kashmir willow bats are used for tennis ball cricket and for club-level leather ball cricket across India.',
    },
    {
        question: 'Is a Kashmir willow bat good?',
        answer: 'Yes. A well-made Kashmir willow bat with seasoned wood, proper pressing and a cane handle performs very well for tennis ball cricket and club leather ball cricket, and it usually outlasts English willow on hard Indian pitches. Quality depends on the grade of the cleft, how long it was seasoned and how it was pressed.',
    },
    {
        question: 'What is the difference between Kashmir willow and English willow?',
        answer: 'English willow is lighter and softer with more rebound, which suits professional leather ball cricket but makes it expensive and less durable. Kashmir willow is denser and harder, so bats are slightly heavier but tougher and far cheaper. For tennis ball cricket, Kashmir willow is the better choice.',
    },
    ...(products.length ? [{
        question: 'How much does a Kashmir willow cricket bat cost?',
        answer: `Wular Sports Kashmir willow bats cost ${priceRange(products)}, covering soft tennis, hard tennis and leather ball models. Every price includes free delivery across India, a bat cover, toe guard and an extra grip.`,
    }] : []),
    {
        question: 'Where are Wular Sports bats made?',
        answer: 'Every Wular Sports bat is handcrafted in Srinagar, Jammu and Kashmir, from Kashmir willow that is naturally seasoned, hard-pressed, fitted with a cane handle, and knocked-in and oiled before dispatch.',
    },
    DELIVERY,
];

export const faqSchema = (faq: Faq[]) => ({
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
});
