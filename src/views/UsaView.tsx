import { FC, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { UsaBuy, UsaPhotos, UsaPrice, UsaSpecs, UsaWhatsApp } from '../components/usa/UsaBat';
import { useCatalog } from '../context/CatalogContext';
import { getCDNUrl } from '../services/githubService';
import { productsIn } from '../lib/catalog';
import { faqSchema, shortName } from '../lib/seoContent';
import type { ProductFull } from '../types';
import { USA_COUNTRY, USA_DELIVERY_USD, USA_PATH, USA_TEAM_MESSAGE, deliveredUsd, usaFaq, usaQuestionMessage, usdRange, usWeight } from '../lib/usa';

const URL = `https://wularsports.com${USA_PATH}`;
const TITLE = 'Cricket Bats USA: Leather & Hard Tennis Bats | Wular Sports';
const DESCRIPTION = `Kashmir willow cricket bats shipped to every US state for $${USA_DELIVERY_USD} a bat. Leather, hard tennis and tape ball bats, priced in dollars.`;

const LAKE_PHOTO = 'assets/images/products/leather-bat/IMG_8444.PNG';
const KNIGHT_PHOTO = 'assets/images/products/knight/knight-edition-front-back.jpg';

const Details: FC<{ product: ProductFull }> = ({ product }) => (
    <>
        <h3><Link href={`${USA_PATH}/${product.id}`}>{shortName(product)}</Link></h3>
        <UsaPrice product={product} />
        <UsaSpecs product={product} />
        <UsaBuy product={product} />
        <Link href={`${USA_PATH}/${product.id}`} className="usa-more">More about this bat</Link>
    </>
);

/** One bat: large photos beside its details. Several bats: a grid. */
const Bats: FC<{ products: ProductFull[]; flip?: boolean; children?: ReactNode }> = ({ products, flip, children }) => (
    products.length === 1 ? (
        <div className={`usa-feature${flip ? ' usa-feature-flip' : ''}`}>
            <UsaPhotos product={products[0]} sizes="(max-width: 860px) 100vw, 520px" />
            <div><Details product={products[0]} />{children}</div>
        </div>
    ) : (
        <>
            <div className="usa-grid">
                {products.map(p => (
                    <article key={p.id} className="usa-card">
                        <UsaPhotos product={p} sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 280px" />
                        <Details product={p} />
                    </article>
                ))}
            </div>
            {children}
        </>
    )
);

export const UsaView: FC = () => {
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
        { id: 'leather', ball: 'Leather ball', note: 'Club, school and college matches, nets', bats: leather },
        { id: 'hard-tennis', ball: 'Hard tennis ball', note: 'Also for heavily taped balls', bats: hard },
        { id: 'tape-ball', ball: 'Tape ball or soft tennis ball', note: 'Light balls and quick swings', bats: soft },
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
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://wularsports.com' },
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
                structuredData={structuredData}
            />

            <header className="usa-hero">
                <div className="usa-hero-text">
                    <h1>Cricket bats for players in the USA</h1>
                    <p>
                        Leather ball, hard tennis ball and tape ball bats, handmade from Kashmir willow in our family
                        workshop in Srinagar. Pay in dollars. Delivery is <strong>${USA_DELIVERY_USD} per bat</strong> to any US state.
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
                            <tr key={k.id}>
                                <th scope="row"><a href={`#${k.id}`}>{k.ball}</a><span>{k.note}</span></th>
                                <td>{usWeight(k.bats)?.imperial}<span>{usWeight(k.bats)?.metric}</span></td>
                                <td>{usdRange(k.bats, deliveredUsd)}<span>{k.bats.length === 1 ? shortName(k.bats[0]) : `${k.bats.length} bats`}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className="usa-note">US import duty is not included. We tell you the amount before we ship your bat.</p>
            </section>

            {leather.length > 0 && (
                <section className="usa-section" id="leather">
                    <h2>Leather ball bats</h2>
                    <p className="usa-intro">
                        Made for club, school and college cricket and long net sessions. Kashmir willow is harder than English
                        willow, so it stands up well to old balls and rough pitches, and costs far less.
                    </p>
                    <Bats products={leather} />
                </section>
            )}

            {hard.length > 0 && (
                <section className="usa-section" id="hard-tennis">
                    <h2>Hard tennis ball bats</h2>
                    <p className="usa-intro">
                        For hard tennis balls and heavily taped balls. Every one is hard-pressed, with thick edges and a scooped
                        back for a quicker pickup.
                    </p>
                    <Bats products={hard} />
                </section>
            )}

            {soft.length > 0 && (
                <section className="usa-section" id="tape-ball">
                    <h2>Tape ball and soft tennis bats</h2>
                    <p className="usa-intro">For light tennis balls and lightly taped balls, where a fast swing matters more than weight.</p>
                    <Bats products={soft} flip />
                </section>
            )}

            <section className="usa-section usa-split">
                <div>
                    <h2>How to order from the USA</h2>
                    <ol className="usa-steps">
                        <li><strong>Choose your bat and size</strong> and tap Buy now.</li>
                        <li><strong>Enter your US address</strong> and pay in dollars by card.</li>
                        <li><strong>We tell you the import duty,</strong> if any, before we ship.</li>
                        <li><strong>We send your bat</strong> from Srinagar, knocked in and oiled, with a cover, toe guard and extra grip.</li>
                    </ol>
                    <p>Rather order with a person? <UsaWhatsApp message={usaQuestionMessage()} source="usa_page_steps" className="">Message us on WhatsApp</UsaWhatsApp> or email <a href="mailto:wularsports@gmail.com?subject=Bat%20order%20from%20the%20USA">wularsports@gmail.com</a>.</p>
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

            <section className="usa-section" id="faq">
                <h2>Questions from US players</h2>
                <UsaFaq faq={faq} />
                <p className="usa-links">
                    More help: <Link href="/blog/buy-kashmir-willow-tennis-bat-usa-uk-canada">buying a bat from abroad</Link>,{' '}
                    <Link href="/blog/kashmir-willow-leather-bat-buying-guide">choosing a leather ball bat</Link>,{' '}
                    <Link href="/blog/how-to-make-tape-ball-cricket">making a tape ball</Link>,{' '}
                    <Link href="/return-policy">return policy</Link> and <Link href="/about">our family story</Link>.
                </p>
            </section>
        </div>
    );
};

export const UsaFaq: FC<{ faq: { question: string; answer: string }[] }> = ({ faq }) => (
    <div className="usa-faq">
        {faq.map(f => (
            <details key={f.question} className="blog-faq__item">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
            </details>
        ))}
    </div>
);
