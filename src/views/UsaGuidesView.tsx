import { FC } from 'react';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { UsaGuideLinks } from '../components/usa/UsaBlocks';
import type { GuideLink } from '../lib/usaGuides';
import { USA_NAV, USA_GUIDES_PATH, countryAlternates } from '../lib/usaRegion';
import { USA_PATH } from '../lib/usa';

const SITE = 'https://wularsports.com';
const URL = `${SITE}${USA_GUIDES_PATH}`;
const DESCRIPTION = 'Cricket guides for players in the USA: choosing and sizing a bat in pounds and inches, what bats cost in dollars, leagues, pitches, gear and rules.';

/** Every article for US players, by subject */
export const UsaGuidesView: FC<{ groups: { name: string; guides: GuideLink[] }[] }> = ({ groups }) => {
    const all = groups.flatMap(g => g.guides);
    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': URL,
                url: URL,
                name: 'Cricket guides for US players',
                description: DESCRIPTION,
                inLanguage: 'en-US',
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: all.length,
                    itemListElement: all.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: `${URL}/${g.slug}` })),
                },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Cricket Bats USA', item: `${SITE}${USA_PATH}` },
                    { '@type': 'ListItem', position: 2, name: 'Guides', item: URL },
                ],
            },
        ],
    };
    return (
        <div className="view usa-page">
            <SEOHead
                title="Cricket Guides for US Players: Bats, Leagues, Gear | Wular Sports"
                description={DESCRIPTION}
                keywords="cricket guide USA, cricket bat guide, how to play cricket in the USA, cricket leagues USA"
                canonicalUrl={URL}
                ogImage="assets/images/brand/og-usa.jpg"
                locale="en_US"
                alternates={countryAlternates(USA_GUIDES_PATH)}
                structuredData={structuredData}
            />
            <Breadcrumb items={[{ name: 'Cricket bats USA', url: USA_PATH }, { name: 'Guides' }]} />
            <header className="usa-category">
                <h1>Cricket guides for US players</h1>
                <p>Written by the people who make our bats, in pounds, inches and dollars. Start with the ball you play with, or go straight to the {USA_NAV.map((l, i) => (
                    <span key={l.href}>{i > 0 && (i === USA_NAV.length - 1 ? ' and ' : ', ')}<Link href={l.href}>{l.label.toLowerCase()}</Link></span>
                ))} bats.</p>
            </header>
            {groups.map(g => (
                <section key={g.name} className="usa-section">
                    <h2>{g.name}</h2>
                    <UsaGuideLinks guides={g.guides} />
                </section>
            ))}
        </div>
    );
};
