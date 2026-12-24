import { FC } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { UsaBats, UsaWhatsApp } from '../components/usa/UsaBat';
import { UsaFaq, UsaGuideLinks } from '../components/usa/UsaBlocks';
import { useCatalog } from '../context/CatalogContext';
import { getCDNUrl } from '../services/githubService';
import { productsIn } from '../lib/catalog';
import { faqSchema, shortName } from '../lib/seoContent';
import type { GuideLink } from '../lib/usaGuides';
import { USA_COUNTRY, USA_DELIVERY_USD, USA_PATH, USA_TEAM_MESSAGE, deliveredUsd, usaFaq, usaQuestionMessage, usdRange, usWeight } from '../lib/usa';
import { USA_GUIDES_PATH, countryAlternates } from '../lib/usaRegion';

const SITE = 'https://wularsports.com';
const URL = `${SITE}${USA_PATH}`;
const TITLE = 'Cricket Bats USA: Leather & Hard Tennis Bats | Wular Sports';
const DESCRIPTION = `Kashmir willow cricket bats shipped to every US state for $${USA_DELIVERY_USD} a bat. Leather, hard tennis and tape ball bats, priced in dollars.`;

const LAKE_PHOTO = 'assets/images/products/leather-bat/IMG_8444.PNG';
const KNIGHT_PHOTO = 'assets/images/products/knight/knight-edition-front-back.jpg';

export const UsaView: FC<{ guides: GuideLink[] }> = ({ guides }) => {
    const { products, categories } = useCatalog();
    const inCategory = (id: string) => {
        const c = categories.find(x => x.id === id);
        return c ? productsIn(products, c) : [];
    };
    const leather = inCategory('leather-ball');
    const hard = inCategory('hard-tennis');
    const soft = inCategory('soft-tennis');
    const faq = usaFaq(leather, hard, soft);
    const kinds = [
        { path: '/usa/leather-cricket-bats', ball: 'Leather ball', note: 'Club, school and college matches, nets', bats: leather },
        { path: '/usa/hard-tennis-bats', ball: 'Hard tennis ball', note: 'Also for heavily taped balls', bats: hard },
        { path: '/usa/tape-ball-bats', ball: 'Tape ball or soft tennis ball', note: 'Light balls and quick swings', bats: soft },
    ].filter(k => k.bats.length);

    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebPage',
                '@id': URL,
                url: URL,
                name: 'Cricket bats for players in the USA',
                description: DESCRIPTION,
                inLanguage: 'en-US',
                audience: { '@type': 'Audience', geographicArea: { '@type': 'Country', name: USA_COUNTRY } },
                about: { '@id': `${URL}#store` },
            },
            {
                '@type': 'OnlineStore',
                '@id': `${URL}#store`,
                name: 'Wular Sports USA',
                url: URL,
                description: `Kashmir willow cricket bats for leather ball, hard tennis ball and tape ball cricket, made in Srinagar, Kashmir and shipped to every US state for $${USA_DELIVERY_USD} per bat. Pay by card in US dollars or order on WhatsApp.`,
                parentOrganization: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Wular Sports', url: `${SITE}/` },
                areaServed: { '@type': 'Country', name: USA_COUNTRY },
                currenciesAccepted: 'USD',
                paymentAccepted: 'Credit card, debit card',
                contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+91-93206-22451', email: 'wularsports@gmail.com', areaServed: 'US', availableLanguage: ['English', 'Hindi', 'Urdu'] },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
                    { '@type': 'ListItem', position: 2, name: 'Cricket Bats USA', item: URL },
                ],
            },
            {
                '@type': 'ItemList',
                name: 'Kashmir willow cricket bats shipped to the USA',
                itemListElement: [...leather, ...hard, ...soft].map((p, i) => ({
                    '@type': 'ListItem', position: i + 1, name: shortName(p), url: `${URL}/${p.id}`,
                })),
            },
            faqSchema(faq),
        ],
    };

    return (
        <div className="view usa-page">
            <SEOHead
                title={TITLE}
                description={DESCRIPTION}
                keywords="cricket bats USA, buy cricket bat USA, leather cricket bat USA, hard tennis ball bat USA, tape ball bat USA, Kashmir willow bat USA"
                canonicalUrl={URL}
                ogImage="assets/images/brand/og-usa.jpg"
                locale="en_US"
                alternates={countryAlternates('/')}
                structuredData={structuredData}
            />

            <header className="usa-hero">
                <div className="usa-hero-text">
                    <h1>Cricket bats for players in the USA</h1>
                    <p>
                        Leather ball, hard tennis ball and tape ball bats, handmade from Kashmir willow in our family
                        workshop in Srinagar. Pay by card in dollars or order on WhatsApp. Delivery is <strong>${USA_DELIVERY_USD} per bat</strong> to any US state.
                    </p>
                    <div className="usa-actions">
                        <a href="#prices" className="btn usa-btn">Shop bats</a>
                        <UsaWhatsApp message={usaQuestionMessage()} source="usa_page_top">Ask us on WhatsApp</UsaWhatsApp>
                    </div>
                </div>
                <div className="usa-hero-photos">
                    <Image src={getCDNUrl(LAKE_PHOTO)} alt="Wular Sports Kashmir willow leather ball bat beside a lake in Kashmir" width={828} height={1154} sizes="(max-width: 860px) 58vw, 400px" priority />
                    <Image src={getCDNUrl(KNIGHT_PHOTO)} alt="Front and back of the Knight Edition hard tennis bat" width={640} height={953} sizes="(max-width: 860px) 36vw, 250px" priority />
                </div>
            </header>

            <section className="usa-section" id="prices">
                <h2>Which ball do you play with?</h2>
                <table className="usa-table">
                    <thead><tr><th scope="col">Ball</th><th scope="col">Bat weight</th><th scope="col">Price with delivery</th></tr></thead>
                    <tbody>
                        {kinds.map(k => (
                            <tr key={k.path}>
                                <th scope="row"><Link href={k.path}>{k.ball}</Link><span>{k.note}</span></th>
                                <td>{usWeight(k.bats)?.imperial}<span>{usWeight(k.bats)?.metric}</span></td>
                                <td>{usdRange(k.bats, deliveredUsd)}<span>{k.bats.length === 1 ? shortName(k.bats[0]) : `${k.bats.length} bats`}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {leather.length > 0 && (
                <section className="usa-section" id="leather">
                    <h2>Leather ball bats</h2>
                    <p className="usa-intro">
                        Made for club, school and college cricket and long net sessions. Kashmir willow is harder than English
                        willow, so it stands up well to old balls and rough pitches, and costs far less.{' '}
                        <Link href="/usa/leather-cricket-bats">More about our leather ball bats</Link>
                    </p>
                    <UsaBats products={leather} />
                </section>
            )}

            {hard.length > 0 && (
                <section className="usa-section" id="hard-tennis">
                    <h2>Hard tennis ball bats</h2>
                    <p className="usa-intro">
                        For hard tennis balls and heavily taped balls. Every one is hard-pressed, with thick edges and a scooped
                        back for a quicker pickup. <Link href="/usa/hard-tennis-bats">Compare our hard tennis bats</Link>
                    </p>
                    <UsaBats products={hard} />
                </section>
            )}

            {soft.length > 0 && (
                <section className="usa-section" id="tape-ball">
                    <h2>Tape ball and soft tennis bats</h2>
                    <p className="usa-intro">
                        For light tennis balls and lightly taped balls, where a fast swing matters more than weight.{' '}
                        <Link href="/usa/tape-ball-bats">Which bat for which tape ball?</Link>
                    </p>
                    <UsaBats products={soft} flip />
                </section>
            )}

            <section className="usa-section usa-split">
                <div>
                    <h2>How to order from the USA</h2>
                    <ol className="usa-steps">
                        <li><strong>Choose your bat and size.</strong> Not sure? Ask us, we will help you pick.</li>
                        <li><strong>Buy it your way.</strong> Tap Buy now to pay in dollars by card, or Buy on WhatsApp to order in a chat with us.</li>
                        <li><strong>We send your bat</strong> from Srinagar, knocked in and oiled, with a cover, toe guard and extra grip, and give you a tracking number.</li>
                    </ol>
                    <p>You can also email us at <a href="mailto:wularsports@gmail.com?subject=Bat%20order%20from%20the%20USA">wularsports@gmail.com</a>.</p>
                </div>
                <div className="usa-team">
                    <h2>Ordering for your team?</h2>
                    <p>
                        Send us one list with each player&rsquo;s bat and size, and one address. Several bats in one box usually cost
                        less per bat to send, so we give you one delivery price for the whole box.
                    </p>
                    <UsaWhatsApp message={USA_TEAM_MESSAGE} source="usa_page_team" className="btn usa-btn">Get a team price</UsaWhatsApp>
                </div>
            </section>

            <section className="usa-section usa-maker">
                <Image src="/images/moin-wani-ceo-wular-sports.jpg" alt="Moin Wani, CEO of Wular Sports" width={640} height={800} sizes="(max-width: 860px) 100vw, 340px" />
                <div>
                    <h2>Who makes your bat</h2>
                    <p>
                        We are a family business in Srinagar, Kashmir. Parvez Ahmad Wani started the factory in 2015 and leads
                        manufacturing and quality control. His son Moin Wani runs the online shop and customer service. Moin played
                        leather ball cricket for about ten years and has played tennis ball cricket since 2023.
                    </p>
                    <p>
                        So when you message us, you talk to the people who make the bat. <Link href="/about">See the workshop on video</Link>
                    </p>
                </div>
            </section>

            <section className="usa-section" id="guides">
                <h2>Guides for US players</h2>
                <UsaGuideLinks guides={guides} />
                <p className="usa-links"><Link href={USA_GUIDES_PATH}>See all guides</Link></p>
            </section>

            <section className="usa-section" id="faq">
                <h2>Questions from US players</h2>
                <UsaFaq faq={faq} />
            </section>
        </div>
    );
};
