import { FC, useEffect } from 'react';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Icon } from '../components/common/Icon';
import { UsaBuy, UsaPhotos, UsaPrice, UsaSpecs, UsaWhatsApp } from '../components/usa/UsaBat';
import { UsaFaq, UsaGuideLinks } from '../components/usa/UsaBlocks';
import { PlayerReviews, Stars } from '../components/product/PlayerReviews';
import { useCatalog } from '../context/CatalogContext';
import { sitePhotoUrl } from '../services/githubService';
import { visibleProducts } from '../lib/catalog';
import { reviewSchema, starsOf, type PlayerReview } from '../lib/reviews';
import { faqSchema, shortName } from '../lib/seoContent';
import { oaiProductViewed } from '../services/openaiPixel';
import type { ProductFull } from '../types';
import { photoAlt } from '../data/photoAlts';
import { useShop } from '../context/ShopContext';
import { batFaq, batPhotos, batSpecs, batText, deliveredIn, money, priceIn, questionMessage } from '../lib/abroad';
import type { GuideLink } from '../lib/usaGuides';
import { countryAlternates } from '../lib/usaRegion';

const SITE = 'https://wularsports.com';
const MAKER = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Wular Sports' };
const KIND: Record<string, string> = { 'Leather Ball': 'leather ball', 'Hard Tennis': 'hard tennis ball', 'Soft Tennis': 'tape ball' };

interface UsaBatViewProps {
    product: ProductFull;
    reviews: PlayerReview[];
    /** The US shop has a page for each kind of bat, and guides; the Gulf shops don't */
    category?: { name: string; url: string } | null;
    guides?: GuideLink[];
}

/** One bat in a shop abroad: all its photos, the price in that country's money and "Buy now" */
export const UsaBatView: FC<UsaBatViewProps> = ({ product, reviews, category, guides = [] }) => {
    const { products } = useCatalog();
    const shop = useShop();
    const name = shortName(product);
    const kind = KIND[product.category[0]] || 'cricket';
    const url = `${SITE}${shop.path}/${product.id}`;
    const text = batText(product);
    const weight = shop.weight([product]);
    const price = priceIn(shop, product);
    const photos = batPhotos(product);
    const stars = starsOf(reviews);
    const description = `${name}: Kashmir willow ${kind} bat${weight ? `, ${weight}` : ''}. ${money(shop, price)} plus ${money(shop, shop.delivery)} delivery ${shop.anywhere}. Pay by card or order on WhatsApp.`;
    const others = visibleProducts(products).filter(p => p.id !== product.id);
    const faq = batFaq(shop, product);

    useEffect(() => {
        const inr = shop.books.price(product.price);
        window.dataLayer?.push({ event: 'view_item', ecommerce: { items: [{ item_id: product.id, item_name: product.name, price: inr, item_category: product.category }] } });
        oaiProductViewed({ id: product.id, name: product.name, price: inr });
    }, [product.id, product.name, product.price, product.category, shop]);

    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Product',
                '@id': `${url}#product`,
                url,
                name: product.name,
                sku: product.sku,
                material: 'Kashmir willow',
                countryOfOrigin: 'IN',
                image: photos.map(sitePhotoUrl),
                description: text.join(' '),
                ...reviewSchema(reviews),
                brand: { '@type': 'Brand', name: 'Wular Sports' },
                manufacturer: MAKER,
                additionalProperty: batSpecs(shop, product).map(([key, value]) => ({ '@type': 'PropertyValue', name: key, value })),
                offers: {
                    '@type': 'Offer',
                    url,
                    priceCurrency: shop.currency,
                    price,
                    priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
                    availability: 'https://schema.org/InStock',
                    itemCondition: 'https://schema.org/NewCondition',
                    eligibleRegion: { '@type': 'Country', name: shop.iso },
                    seller: MAKER,
                    shippingDetails: {
                        '@type': 'OfferShippingDetails',
                        shippingRate: { '@type': 'MonetaryAmount', value: shop.delivery, currency: shop.currency },
                        shippingDestination: { '@type': 'DefinedRegion', addressCountry: shop.iso },
                    },
                    // Same terms as the Return Policy page: defective bats only, 3 days from delivery
                    hasMerchantReturnPolicy: {
                        '@type': 'MerchantReturnPolicy',
                        applicableCountry: shop.iso,
                        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                        merchantReturnDays: 3,
                        itemCondition: 'https://schema.org/DamagedCondition',
                        returnMethod: 'https://schema.org/ReturnByMail',
                        returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
                    },
                },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: `Cricket Bats ${shop.name}`, item: `${SITE}${shop.path}` },
                    ...(category ? [{ '@type': 'ListItem', position: 2, name: category.name, item: `${SITE}${category.url}` }] : []),
                    { '@type': 'ListItem', position: category ? 3 : 2, name, item: url },
                ],
            },
            faqSchema(faq),
        ],
    };

    return (
        <div className="view usa-page">
            <SEOHead
                title={`${name} in ${shop.place}: ${money(shop, price)} | Wular Sports`}
                description={description}
                keywords={`${name} ${shop.name}, ${kind} cricket bat ${shop.name}, Kashmir willow bat ${shop.name}`}
                ogImage={photos[0]}
                imageAlt={photoAlt(photos[0], `${name} by Wular Sports`)}
                ogType="product"
                price={{ amount: price, currency: shop.currency }}
                locale={`en_${shop.iso}`}
                canonicalUrl={url}
                alternates={countryAlternates(`/product/${product.id}`)}
                structuredData={structuredData}
            />
            <Breadcrumb items={[{ name: `Cricket bats ${shop.name}`, url: shop.path }, ...(category ? [category] : []), { name }]} />
            <div className="usa-feature usa-bat">
                <UsaPhotos key={product.id} product={product} sizes="(max-width: 860px) 100vw, 540px" priority />
                <div>
                    <h1>{name}</h1>
                    {stars && (
                        <a href="#reviews" className="product-rating-line" aria-label={`Rated ${stars.ratingValue} out of 5, read the reviews`}>
                            <Stars value={Number(stars.ratingValue)} />
                            <strong>{stars.ratingValue}</strong>
                            <span>· {stars.reviewCount} review{stars.reviewCount > 1 && 's'}</span>
                        </a>
                    )}
                    <UsaPrice product={product} />
                    <UsaBuy key={product.id} product={product} />
                    <ul className="checkout-promises">
                        <li><Icon name="fa-truck-fast" /> Delivered {shop.everywhere}</li>
                        <li><Icon name="fa-lock" /> Secure card payment {shop.inMoney}</li>
                        <li><Icon name="fa-undo-alt" /> Defective or damaged bats returnable within 3 days</li>
                    </ul>
                    <UsaWhatsApp message={questionMessage(shop, product)} source="bat_page" product={product}>Ask about this bat</UsaWhatsApp>
                    {text.map(t => <p key={t} className="usa-text">{t}</p>)}
                    <UsaSpecs product={product} />
                    <p className="usa-text">Arrives knocked in and oiled, with a bat cover, toe guard and extra grip.</p>
                </div>
            </div>

            {stars && (
                <section className="usa-section" id="reviews">
                    <h2>What players say</h2>
                    <PlayerReviews reviews={reviews} />
                </section>
            )}

            <section className="usa-section">
                <h2>Before you order</h2>
                <UsaFaq faq={faq} />
            </section>

            {guides.length > 0 && (
                <section className="usa-section">
                    <h2>Guides that help</h2>
                    <UsaGuideLinks guides={guides} />
                </section>
            )}

            <section className="usa-section">
                <h2>Other bats we ship to {shop.place}</h2>
                <ul className="usa-others">
                    {others.map(p => (
                        <li key={p.id}>
                            <Link href={`${shop.path}/${p.id}`}>{shortName(p)}</Link>
                            <span>{p.category.map(c => KIND[c] || c).join(', ')}</span>
                            <span>{money(shop, deliveredIn(shop, p))} with delivery</span>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
};
