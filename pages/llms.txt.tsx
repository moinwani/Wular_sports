import type { GetServerSideProps } from 'next';
import { getCatalog } from '../src/lib/catalogServer';
import { getBlog } from '../src/lib/blogServer';
import { productImages, sortCategories, visibleProducts, productsIn } from '../src/lib/catalog';
import { livePosts } from '../src/lib/blog';
import { HOME_GUIDES, TENNIS_HUB, categoryText, homeFaq, priceRange, shortName, specOf } from '../src/lib/seoContent';
import { sizeText } from '../src/lib/abroad';
import { USA_DELIVERY_USD, USA_PATH, deliveredUsd, toUsd, usWeight, usdRange } from '../src/lib/usa';
import { USA_CATEGORIES } from '../src/lib/usaCategories';
import { guideGroups, guidePath } from '../src/lib/usaGuides';
import { GULF_SHOPS, USA_GUIDES_PATH } from '../src/lib/usaRegion';
import { abroadShop } from '../src/lib/gulf';
import { sitePhotoUrl } from '../src/services/githubService';

/**
 * /llms.txt — a plain-text summary of the shop for AI assistants (ChatGPT,
 * Claude, Perplexity, Gemini…). Built from the live catalog and blog, so the
 * bats, prices and guides they read are always the current ones.
 */

const SITE = 'https://wularsports.com';
const inr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
    const [catalog, blog] = await Promise.all([getCatalog(), getBlog()]);
    const products = visibleProducts(catalog.products);
    const categories = sortCategories(catalog.categories);
    // The main buying guides first, then the newest articles
    const live = livePosts(blog.posts);
    const posts = [...HOME_GUIDES.flatMap(id => live.filter(p => p.id === id)), ...live.filter(p => !HOME_GUIDES.includes(p.id))];

    const productLine = (p: (typeof products)[number]) => {
        const bits = [
            p.category.join(' / '),
            specOf(p, 'wood'),
            specOf(p, 'weight'),
            specOf(p, 'edge') && `${specOf(p, 'edge')} edges`,
            specOf(p, 'scoop profile'),
            inr(p.price),
        ].filter(Boolean);
        const photo = productImages(p)[0];
        return `- [${shortName(p)}](${SITE}/product/${p.id}): ${bits.join(', ')}${photo ? `. Photo: ${sitePhotoUrl(photo)}` : ''}`;
    };

    const text = [
        '# Wular Sports',
        '',
        `> Handcrafted Kashmir willow cricket bats — hard tennis, soft tennis and leather ball — made in Srinagar, Kashmir, India and sold online with free delivery across India and $${USA_DELIVERY_USD} delivery to any US state, and through a separate shop for each of six Gulf countries.`,
        '',
        'Wular Sports is a cricket bat maker based in Srinagar, Jammu and Kashmir, India, specialising in Kashmir willow bats for tennis ball cricket (hard tennis and soft tennis / tape ball) and for leather ball cricket. A family business: the bat factory was founded in 2015 by Parvez Ahmad Wani (Moin Wani’s father), and Moin Wani has been CEO since 1 January 2025, when the brand went online. Every bat is made from naturally seasoned Kashmir willow, hard-pressed, fitted with a cane handle, and shipped knocked-in and oiled with a bat cover, toe guard and extra grip.',
        '',
        '## Our story',
        '',
        `Wular Sports is a family business. Parvez Ahmad Wani (Moin Wani’s father) founded its cricket bat factory in Srinagar in 2015, together with Moin's brother, and for ten years sold bats only from the factory, by word of mouth across the Kashmir Valley. On 1 January 2025 Moin Wani took over as CEO and took Wular Sports online (website, Instagram, YouTube); he runs the online store, marketing, social media and customer service, while his father leads manufacturing and quality control. Moin is a cricketer from Lal Bazaar, Srinagar. Born with weak vision in his left eye (the front eye for a right-handed batter like him), he played leather ball cricket for about ten years, from age 14–15 until 2023, much of it with his own team at Khan Bagh in Lal Bazaar, and went to trials for state-level cricket. A corporate career (including at EXL) and screen work weakened his eyesight further, so in 2023 he switched to tennis ball cricket with local teams. Finding no brand that made tennis bats to a professional standard, he built Wular Sports around premium, professional-grade Kashmir willow tennis bats with top-grade willow, handles and accessories. Leather ball cricket was his first love: Wular Sports already sells a Grade A+ Kashmir willow leather ball bat and plans to launch more leather ball bats. Story: ${SITE}/about#story · Moin Wani on LinkedIn: https://www.linkedin.com/in/moin-wani`,
        '',
        '## Key facts',
        '',
        `- Price range: ${priceRange(products)} (Indian rupees), free delivery across India included`,
        '- Delivery: dispatched within 24 hours by India Post, usually 6–7 business days',
        '- Payment: online (UPI, cards, net banking) or cash on delivery with a ₹500 per bat booking; a 5% COD fee applies to the balance',
        '- Returns: defective bats only, reported within 3 days of delivery; the customer posts the bat back and pays return shipping',
        '- Sizes: most bats come in 35 inch and 36 inch',
        '- Custom bats: weight, blade, handle, finish and stickers can be customised to order',
        '- Orders and questions: WhatsApp +91 93206 22451, wularsports@gmail.com',
        '',
        '## Shop by category',
        '',
        `- [${TENNIS_HUB.title}](${SITE}${TENNIS_HUB.path}): every tennis ball bat, hard and soft, with a comparison table`,
        ...categories.map(c => {
            const inCat = productsIn(products, c);
            const { lead } = categoryText(c, inCat);
            return `- [${c.title}](${SITE}${c.path}): ${lead}${inCat.length && !lead.includes('₹') ? ` Price: ${priceRange(inCat)}.` : ''}`;
        }),
        '',
        '## Bats',
        '',
        ...products.map(productLine),
        '',
        '## Buying guides',
        '',
        ...posts.slice(0, 40).map(p => `- [${p.title}](${SITE}/blog/${p.id}): ${p.description}`),
        `- [All ${posts.length} articles](${SITE}/blog)`,
        '',
        '## Cricket bats for the USA',
        '',
        `Wular Sports has a separate shop for players in the United States: ${SITE}${USA_PATH}. Prices are in US dollars. The bats cost ${usdRange(products)}, and delivery is $${USA_DELIVERY_USD} per bat to any US state. There are two ways to buy: pay by credit or debit card on the site, or order in a WhatsApp chat (+91 93206 22451). UPI and cash on delivery are only for orders inside India. Teams can ask for one delivery price for a whole box.`,
        '',
        ...USA_CATEGORIES.map(c => `- [${c.h1}](${SITE}${c.path}): ${c.lead(products.filter(p => p.category.includes(c.name)))}`),
        '',
        '### US prices, bat by bat',
        '',
        ...products.map(p => `- [${shortName(p)}](${SITE}${USA_PATH}/${p.id}): ${[usWeight([p])?.imperial, sizeText(p), `$${deliveredUsd(p.price)} with delivery ($${toUsd(p.price)} bat + $${USA_DELIVERY_USD} delivery)`].filter(Boolean).join(', ')}`),
        '',
        '### Guides for US players',
        '',
        `All guides: ${SITE}${USA_GUIDES_PATH}`,
        '',
        ...guideGroups(products).flatMap(g => g.guides).map(g => `- [${g.title}](${SITE}${guidePath(g.slug)}): ${g.description}`),
        '',
        '## Cricket bats for the Gulf',
        '',
        'Six Gulf countries have a separate shop each, for hard tennis ball, tape ball and leather ball bats. A shop shows its bat prices and its delivery charge per bat only in the currency of its own country, so a buyer needs the link for the country the bat is going to:',
        '',
        ...GULF_SHOPS.map(s => `- [${s.country}](${SITE}${s.path}): prices, delivery and payment ${abroadShop(s.id)!.inMoney}`),
        '',
        'There are two ways to buy: pay by credit or debit card on the site, or order in a WhatsApp chat (+91 93206 22451). For an address in Saudi Arabia the buyer needs their National Address. Teams can ask for one delivery price for a whole box.',
        '',
        '## Common questions',
        '',
        ...homeFaq(products).flatMap(f => [`### ${f.question}`, f.answer, '']),
        '## More',
        '',
        `- [Bat comparison](${SITE}/comparison): Wular Sports hard tennis bats side by side`,
        `- [About Wular Sports](${SITE}/about): the family story (factory since 2015, online since 2025), CEO Moin Wani, workshop videos and key facts`,
        `- [Shipping policy](${SITE}/shipping-policy)`,
        `- [Return policy](${SITE}/return-policy)`,
        '- Instagram: https://www.instagram.com/wular.sports',
        '- YouTube: https://youtube.com/@wularsports',
        '- Pinterest: https://www.pinterest.com/wularsports/',
        '- CEO Moin Wani on LinkedIn: https://www.linkedin.com/in/moin-wani',
        '',
    ].join('\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', catalog.failed || blog.failed ? 'public, s-maxage=300' : 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.write(text);
    res.end();
    return { props: {} };
};

export default function LlmsTxt() {
    return null;
}
