import { FC, Fragment } from 'react';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { BatPhoto } from '../components/common/Photo';
import { UsaPick, UsaWhatsApp } from '../components/usa/UsaBat';
import { UsaFaq, UsaGuideLinks } from '../components/usa/UsaBlocks';
import { useCatalog } from '../context/CatalogContext';
import { getCDNUrl, sitePhotoUrl } from '../services/githubService';
import { photoAlt } from '../lib/photos';
import { faqSchema, shortName } from '../lib/seoContent';
import type { GuidePage } from '../lib/usaGuides';
import { questionMessage } from '../lib/abroad';
import { USA_PATH, USA_SHOP } from '../lib/usa';
import { USA_GUIDES_PATH, countryAlternates } from '../lib/usaRegion';

const SITE = 'https://wularsports.com';
const usDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** One article for US players: the answer first, then the detail, with bats to buy where they fit */
export const UsaGuideView: FC<{ guide: GuidePage }> = ({ guide }) => {
    const { products } = useCatalog();
    const path = `${USA_GUIDES_PATH}/${guide.slug}`;
    const url = `${SITE}${path}`;
    const bat = (id: string) => products.find(p => p.id === id);
    const listed = [...new Set(guide.parts.flatMap(p => (typeof p === 'string' ? [] : p.bats.map(b => b.id))))].filter(bat);

    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                '@id': `${url}#article`,
                headline: guide.title.slice(0, 110),
                description: guide.description,
                abstract: guide.answer,
                image: [sitePhotoUrl(guide.photo)],
                datePublished: guide.published,
                dateModified: guide.updated,
                inLanguage: 'en-US',
                articleSection: guide.group,
                wordCount: guide.words,
                author: {
                    '@type': 'Person', '@id': `${SITE}/about#ceo`, name: 'Moin Wani', jobTitle: 'CEO, Wular Sports',
                    url: `${SITE}/about#ceo`, sameAs: ['https://www.linkedin.com/in/moin-wani'],
                },
                publisher: {
                    '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Wular Sports',
                    logo: { '@type': 'ImageObject', url: `${SITE}/api/photo/repo/assets/images/brand/logo-badge.png` },
                },
                mainEntityOfPage: { '@type': 'WebPage', '@id': url },
                ...(guide.sources.length ? { citation: guide.sources.map(s => s.url) } : {}),
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Cricket Bats USA', item: `${SITE}${USA_PATH}` },
                    { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE}${USA_GUIDES_PATH}` },
                    { '@type': 'ListItem', position: 3, name: guide.seoTitle, item: url },
                ],
            },
            ...(listed.length > 1 ? [{
                '@type': 'ItemList',
                name: 'Bats in this guide',
                itemListElement: listed.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: shortName(bat(id)!), url: `${SITE}${USA_PATH}/${id}` })),
            }] : []),
            faqSchema(guide.faq),
        ],
    };

    return (
        <div className="view usa-page">
            <SEOHead
                title={`${guide.seoTitle} | Wular Sports`}
                description={guide.description}
                keywords={`${guide.seoTitle}, cricket bats USA, Wular Sports`}
                canonicalUrl={url}
                ogImage={guide.photo}
                imageAlt={photoAlt(guide.photo, guide.title)}
                ogType="article"
                locale="en_US"
                alternates={countryAlternates(path)}
                structuredData={structuredData}
                article={{ publishedTime: guide.published, modifiedTime: guide.updated, section: guide.group, author: 'Moin Wani' }}
            />
            <Breadcrumb items={[{ name: 'Cricket bats USA', url: USA_PATH }, { name: 'Guides', url: USA_GUIDES_PATH }, { name: guide.group }]} />

            <article>
                <header className="usa-guide-head">
                    <div>
                        <h1>{guide.title}</h1>
                        <p className="usa-guide-answer">{guide.answer}</p>
                        <p className="usa-guide-by">
                            By <Link href="/about#ceo">Moin Wani</Link>, CEO of Wular Sports. Updated <time dateTime={guide.updated}>{usDate(guide.updated)}</time>
                        </p>
                    </div>
                    <BatPhoto shop={USA_PATH} src={getCDNUrl(guide.photo)} alt={photoAlt(guide.photo, guide.title)} width={828} height={1035} sizes="(max-width: 860px) 100vw, 360px" priority />
                </header>
                <div className="usa-prose">
                    {guide.parts.map((part, i) => (typeof part === 'string'
                        ? <div key={i} dangerouslySetInnerHTML={{ __html: part /* our own text, from src/data/usaGuides*.ts */ }} />
                        : (
                            <ul key={i} className="usa-picks">
                                {part.bats.map(b => {
                                    const p = bat(b.id);
                                    return <Fragment key={b.id}>{p && <UsaPick product={p} note={b.note} />}</Fragment>;
                                })}
                            </ul>
                        )
                    ))}
                </div>
            </article>

            <section className="usa-section usa-prose">
                <h2>Common questions</h2>
                <UsaFaq faq={guide.faq} />
                <p className="usa-links">Still not sure? <UsaWhatsApp message={questionMessage(USA_SHOP)} source="guide" className="">Ask us on WhatsApp</UsaWhatsApp> and tell us your ball and your height.</p>
            </section>

            {guide.sources.length > 0 && (
                <section className="usa-section usa-prose usa-sources">
                    <h2>Sources</h2>
                    <ul>{guide.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.label}</a></li>)}</ul>
                </section>
            )}

            <section className="usa-section usa-prose">
                <h2>Read next</h2>
                <UsaGuideLinks guides={guide.related} />
                <p className="usa-links"><Link href={USA_GUIDES_PATH}>All guides</Link></p>
            </section>
        </div>
    );
};
