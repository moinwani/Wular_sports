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
import { USA_DELIVERY_USD, USA_PATH, deliveredUsd, toUsd, usaBatFaq, usaInr, usaPhotos, usaQuestionMessage, usaSpecs, usaText, usWeight } from '../lib/usa';
import type { GuideLink } from '../lib/usaGuides';
import { usaCategoryOf } from '../lib/usaCategories';
import { countryAlternates } from '../lib/usaRegion';

const SITE = 'https://wularsports.com';
const MAKER = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Wular Sports' };
const KIND: Record<string, string> = { 'Leather Ball': 'leather ball', 'Hard Tennis': 'hard tennis ball', 'Soft Tennis': 'tape ball' };

/** One bat for US buyers: all its photos, a dollar price and "Buy now" */
export const UsaBatView: FC<{ product: ProductFull; reviews: PlayerReview[]; guides: GuideLink[] }> = ({ product, reviews, guides }) => {
    const { products } = useCatalog();
    const name = shortName(product);
    const kind = KIND[product.category[0]] || 'cricket';
    const category = usaCategoryOf(product);
    const url = `${SITE}${USA_PATH}/${product.id}`;
    const text = usaText(product);
    const weight = usWeight([product]);
    const stars = starsOf(reviews);
    const description = `${name}: Kashmir willow ${kind} bat${weight ? `, ${weight.imperial}` : ''}. $${toUsd(product.price)} plus $${USA_DELIVERY_USD} delivery to any US state. Pay by card or order on WhatsApp.`;
    const others = visibleProducts(products).filter(p => p.id !== product.id);
    const faq = usaBatFaq(product);

    useEffect(() => {
        window.dataLayer?.push({ event: 'view_item', ecommerce: { items: [{ item_id: product.id, item_name: product.name, price: usaInr(product.price), item_category: product.category }] } });
        oaiProductViewed({ id: product.id, name: product.name, price: usaInr(product.price) });
    }, [product.id, product.name, product.price, product.category]);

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
                image: usaPhotos(product).map(sitePhotoUrl),
                description: text.join(' '),
                ...reviewSchema(reviews),
                brand: { '@type': 'Brand', name: 'Wular Sports' },
                manufacturer: MAKER,
                additionalProperty: usaSpecs(product).map(([key, value]) => ({ '@type': 'PropertyValue', name: key, value })),
                offers: {
                    '@type': 'Offer',
                    url,
                    priceCurrency: 'USD',
                    price: toUsd(product.price),
                    priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
                    availability: 'https://schema.org/InStock',
                    itemCondition: 'https://schema.org/NewCondition',
                    eligibleRegion: { '@type': 'Country', name: 'US' },
                    seller: MAKER,
                    shippingDetails: {
                        '@type': 'OfferShippingDetails',
                        shippingRate: { '@type': 'MonetaryAmount', value: USA_DELIVERY_USD, currency: 'USD' },
                        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
                    },
                    // Same terms as the Return Policy page: defective bats only, 3 days from delivery
                    hasMerchantReturnPolicy: {
                        '@type': 'MerchantReturnPolicy',
                        applicableCountry: 'US',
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
                    { '@type': 'ListItem', position: 1, name: 'Cricket Bats USA', item: `${SITE}${USA_PATH}` },
                    ...(category ? [{ '@type': 'ListItem', position: 2, name: category.crumb, item: `${SITE}${category.path}` }] : []),
                    { '@type': 'ListItem', position: category ? 3 : 2, name, item: url },
                ],
            },
            faqSchema(faq),
        ],
    };

    return (
        <div className="view usa-page">
            <SEOHead
                title={`${name} in the USA: $${toUsd(product.price)} | Wular Sports`}
                description={description}
                keywords={`${name} USA, ${kind} cricket bat USA, Kashmir willow bat USA`}
                ogImage={usaPhotos(product)[0]}
                imageAlt={photoAlt(usaPhotos(product)[0], `${name} by Wular Sports`)}
                ogType="product"
                price={{ amount: toUsd(product.price), currency: 'USD' }}
                locale="en_US"
                canonicalUrl={url}
                alternates={countryAlternates(`/product/${product.id}`)}
                structuredData={structuredData}
            />
            <Breadcrumb items={[{ name: 'Cricket bats USA', url: USA_PATH }, ...(category ? [{ name: category.crumb, url: category.path }] : []), { name }]} />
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
                        <li><Icon name="fa-truck-fast" /> Delivered to every US state</li>
                        <li><Icon name="fa-lock" /> Secure card payment in US dollars</li>
                        <li><Icon name="fa-undo-alt" /> Defective or damaged bats returnable within 3 days</li>
                    </ul>
                    <UsaWhatsApp message={usaQuestionMessage(product)} source="usa_bat_page" product={product}>Ask about this bat</UsaWhatsApp>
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
                <h2>Other bats we ship to the USA</h2>
                <ul className="usa-others">
                    {others.map(p => (
                        <li key={p.id}>
                            <Link href={`${USA_PATH}/${p.id}`}>{shortName(p)}</Link>
                            <span>{p.category.map(c => KIND[c] || c).join(', ')}</span>
                            <span>${deliveredUsd(p.price)} with delivery</span>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
};
