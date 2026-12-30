import type { GetServerSideProps } from 'next';
import { getCatalog } from '../../src/lib/catalogServer';
import { visibleProducts } from '../../src/lib/catalog';
import { sitePhotoUrl } from '../../src/services/githubService';
import { batPhotos, batText, sizeText } from '../../src/lib/abroad';
import { USA_DELIVERY_USD, USA_PATH, toUsd, usaSpecs } from '../../src/lib/usa';
import { batName } from '../../src/lib/usaGuides';

/**
 * The US product feed: the same bats as google-merchant.xml, with US texts,
 * dollar prices, US delivery and links to the US pages. For Google Merchant
 * Center (country: United States), Microsoft Merchant Center and other shopping
 * services that read Google's format. The Indian feed is separate and unchanged.
 */

const SITE = 'https://wularsports.com';
const KIND: Record<string, string> = { 'Leather Ball': 'Leather Ball', 'Hard Tennis': 'Hard Tennis Ball', 'Soft Tennis': 'Tape Ball' };
/** Shopping services can reject a listing whose name looks like a weapon, so this bat goes by its scoop */
const FEED_NAME: Record<string, string> = { 'ak-47-honeycomb': 'Honeycomb Scoop' };

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const usd = (n: number) => `${n.toFixed(2)} USD`;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
    const catalog = await getCatalog();
    const items = visibleProducts(catalog.products).map(p => {
        const name = FEED_NAME[p.id] || batName(p);
        const kind = KIND[p.category[0]] || '';
        const title = `Wular Sports ${/\bbat$/i.test(name) ? name : `${name} ${kind} Cricket Bat`}, Kashmir Willow`;
        const details = usaSpecs(p).filter(([k]) => k !== 'Size').map(([k, v]) => `${k}: ${v}.`);
        const description = [
            ...batText(p), ...details, `Length: ${sizeText(p)}.`,
            'Arrives knocked in and oiled, with a cover, a toe guard and an extra grip.',
        ].join(' ');
        const images = batPhotos(p).map(sitePhotoUrl);
        return [
            '<item>',
            `<g:id>${esc(`${p.sku || p.id}-US`)}</g:id>`,
            `<g:title>${esc(title.replace(/ {2,}/g, ' ').slice(0, 150))}</g:title>`,
            `<g:description>${esc(description.slice(0, 4900))}</g:description>`,
            `<g:link>${SITE}${USA_PATH}/${esc(p.id)}?shop=us</g:link>`,
            images[0] ? `<g:image_link>${esc(images[0])}</g:image_link>` : '',
            ...images.slice(1, 10).map(u => `<g:additional_image_link>${esc(u)}</g:additional_image_link>`),
            '<g:availability>in_stock</g:availability>',
            '<g:condition>new</g:condition>',
            `<g:price>${usd(toUsd(p.price))}</g:price>`,
            '<g:brand>Wular Sports</g:brand>',
            p.sku ? `<g:mpn>${esc(p.sku)}</g:mpn>` : '<g:identifier_exists>no</g:identifier_exists>',
            '<g:google_product_category>Sporting Goods &gt; Athletics &gt; Cricket &gt; Cricket Bats</g:google_product_category>',
            `<g:product_type>${esc(`Cricket Bats > ${kind || 'Cricket'} Bats`)}</g:product_type>`,
            '<g:material>Kashmir willow</g:material>',
            `<g:shipping><g:country>US</g:country><g:price>${usd(USA_DELIVERY_USD)}</g:price></g:shipping>`,
            '<g:ships_from_country>IN</g:ships_from_country>',
            '</item>',
        ].filter(Boolean).join('\n');
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>Wular Sports USA: Kashmir Willow Cricket Bats</title>
<link>${SITE}${USA_PATH}</link>
<description>Leather ball, hard tennis ball and tape ball cricket bats, shipped to every US state</description>
${items.join('\n')}
</channel>
</rss>
`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', catalog.failed ? 'public, s-maxage=300' : 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.write(xml);
    res.end();
    return { props: {} };
};

export default function UsaMerchantFeed() {
    return null;
}
