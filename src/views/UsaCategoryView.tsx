import { FC } from 'react';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { UsaBats, UsaWhatsApp } from '../components/usa/UsaBat';
import { UsaCompare, UsaFaq, UsaGuideLinks } from '../components/usa/UsaBlocks';
import { useCatalog } from '../context/CatalogContext';
import { visibleProducts } from '../lib/catalog';
import { faqSchema, shortName } from '../lib/seoContent';
import type { GuideLink } from '../lib/usaGuides';
import { USA_CATEGORIES } from '../lib/usaCategories';
import { batPhotos, questionMessage } from '../lib/abroad';
import { USA_COUNTRY, USA_PATH, USA_SHOP, deliveredUsd, usdRange } from '../lib/usa';
import { countryAlternates } from '../lib/usaRegion';

const SITE = 'https://wularsports.com';

/** All US bats for one kind of ball: which to buy, side by side, with both ways to pay */
export const UsaCategoryView: FC<{ id: string; guides: GuideLink[] }> = ({ id, guides }) => {
    const all = visibleProducts(useCatalog().products);
    const page = USA_CATEGORIES.find(c => c.id === id)!;
    const bats = all.filter(p => p.category.includes(page.name));
    const url = `${SITE}${page.path}`;
    const faq = page.faq(bats);

    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': url,
                url,
                name: page.h1,
                description: page.description(bats),
                inLanguage: 'en-US',
                isPartOf: { '@id': `${SITE}${USA_PATH}#store` },
                audience: { '@type': 'Audience', geographicArea: { '@type': 'Country', name: USA_COUNTRY } },
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: bats.length,
                    itemListElement: bats.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: shortName(p), url: `${SITE}${USA_PATH}/${p.id}` })),
                },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Cricket Bats USA', item: `${SITE}${USA_PATH}` },
                    { '@type': 'ListItem', position: 2, name: page.crumb, item: url },
                ],
            },
            faqSchema(faq),
        ],
    };

    return (
        <div className="view usa-page">
            <SEOHead
                title={page.title(bats)}
                description={page.description(bats)}
                keywords={`${page.crumb} USA, ${page.h1}, Kashmir willow cricket bat USA`}
                canonicalUrl={url}
                ogImage={bats[0] ? batPhotos(bats[0])[0] : undefined}
                locale="en_US"
                alternates={countryAlternates(page.path)}
                structuredData={structuredData}
            />
            <Breadcrumb items={[{ name: 'Cricket bats USA', url: USA_PATH }, { name: page.crumb }]} />

            <header className="usa-category">
                <h1>{page.h1}</h1>
                <p>{page.lead(bats)}</p>
            </header>
            <UsaBats products={bats} priority />

            {bats.length > 1 && (
                <section className="usa-section">
                    <h2>Compare the bats</h2>
                    <UsaCompare products={bats} />
                </section>
            )}

            {page.sections.map(s => (
                <section key={s.h2} className="usa-section usa-prose">
                    <h2>{s.h2}</h2>
                    <div dangerouslySetInnerHTML={{ __html: s.html /* our own text, from usaCategories.ts */ }} />
                </section>
            ))}

            <section className="usa-section">
                <h2>Common questions</h2>
                <UsaFaq faq={faq} />
                <p className="usa-links">Something else? <UsaWhatsApp message={questionMessage(USA_SHOP)} source="category" className="">Ask us on WhatsApp</UsaWhatsApp></p>
            </section>

            <section className="usa-section">
                <h2>Read before you buy</h2>
                <UsaGuideLinks guides={guides} />
            </section>

            <section className="usa-section">
                <h2>Playing with a different ball?</h2>
                <ul className="usa-others">
                    {USA_CATEGORIES.filter(c => c.id !== id).map(c => {
                        const others = all.filter(p => p.category.includes(c.name));
                        return others.length > 0 && (
                            <li key={c.id}>
                                <Link href={c.path}>{c.crumb}</Link>
                                <span>{others.length === 1 ? '1 bat' : `${others.length} bats`}</span>
                                <span>{usdRange(others, deliveredUsd)} with delivery</span>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
};
