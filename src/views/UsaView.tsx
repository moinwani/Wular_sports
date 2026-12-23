import { FC, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';
import { useCatalog } from '../context/CatalogContext';
import { useVisitorRef } from '../hooks/useVisitorRef';
import { whatsAppLinkWithRef } from '../utils/helpers';
import { getCDNUrl } from '../services/githubService';
import { productsIn } from '../lib/catalog';
import { faqSchema, shortName, specOf } from '../lib/seoContent';
import type { ProductFull } from '../types';
import {
    INR_PER_USD, USA_DELIVERY_USD, USA_PATH, USA_TEAM_MESSAGE, USD_RATE_DATE,
    deliveredUsd, sizeText, toUsd, usaFaq, usaOrderMessage, usdRange, usWeight,
} from '../lib/usa';

const URL = `https://wularsports.com${USA_PATH}`;
const TITLE = 'Cricket Bats USA: Leather & Hard Tennis Bats | Wular Sports';
const DESCRIPTION = `Kashmir willow cricket bats shipped to every US state for $${USA_DELIVERY_USD} a bat. Leather, hard tennis and tape ball bats, priced in dollars.`;

const LAKE_PHOTO = 'assets/images/products/leather-bat/IMG_8444.PNG';
const KNIGHT_PHOTO = 'assets/images/products/knight/knight-edition-front-back.jpg';
/** Photos that show the bat best at a large size; every other bat uses its first shop photo */
const FEATURE_PHOTO: Record<string, string> = {
    'standard-leather-bat': 'assets/images/products/leather-bat/IMG_3629.JPG',
    'ak-47-honeycomb': 'assets/images/products/ak47-honeycomb/IMG_7836.JPG',
    'legacy-edition-2.0': 'assets/images/products/legacy-2.0/photo_6078080698049826304_w.jpg',
    'knight-edition-kashmiri-willow-hard-tennis-bat': KNIGHT_PHOTO,
};
const photoOf = (p: ProductFull) => getCDNUrl(FEATURE_PHOTO[p.id] || (Array.isArray(p.image) ? p.image[0] : p.image) || LAKE_PHOTO);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Opens WhatsApp with the order already started; the click is counted like every other WhatsApp button */
const WhatsAppButton: FC<{ message: string; source: string; product?: ProductFull; children: ReactNode }> = ({ message, source, product, children }) => {
    const visitorRef = useVisitorRef();
    return (
        <a
            href={whatsAppLinkWithRef(message, visitorRef)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn usa-btn"
            onClick={() => {
                import('../services/leads').then(({ trackWhatsAppClick }) =>
                    trackWhatsAppClick(source, product?.name, { type: 'usa_order' })
                ).catch(() => { /* best-effort */ });
            }}
        >
            <Icon name="fa-whatsapp" /> {children}
        </a>
    );
};

const Price: FC<{ product: ProductFull }> = ({ product }) => (
    <p className="usa-price">
        <strong>${deliveredUsd(product.price)}</strong> with delivery
        <span>${toUsd(product.price)} bat + ${USA_DELIVERY_USD} delivery. US duty extra.</span>
    </p>
);

const Specs: FC<{ product: ProductFull }> = ({ product }) => {
    const w = usWeight([product]);
    const scoop = specOf(product, 'scoop profile');
    const rows: [string, string][] = [
        ['Weight', w ? `${w.imperial} (${w.metric})` : ''],
        ['Edges', specOf(product, 'edge').replace(/(\d)\s*mm\s*–\s*(\d+)\s*mm/, '$1–$2 mm')],
        ['Grains', specOf(product, 'grains')],
        ['Back', /^non-?scoop$/i.test(scoop) ? 'Full, no scoop' : scoop],
        ['Size', sizeText(product)],
    ];
    return (
        <dl className="usa-specs">
            {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{cap(v)}</dd></div>)}
        </dl>
    );
};

const Actions: FC<{ product: ProductFull }> = ({ product }) => (
    <div className="usa-actions">
        <WhatsAppButton message={usaOrderMessage(product)} source="usa_page_bat" product={product}>Order this bat</WhatsAppButton>
        <Link href={`/product/${product.id}`} className="usa-more">Photos and full details</Link>
    </div>
);

/** One bat: a large photo beside its details. Several bats: a grid. */
const Bats: FC<{ products: ProductFull[]; flip?: boolean; children?: ReactNode }> = ({ products, flip, children }) => {
    if (products.length === 1) {
        const p = products[0];
        return (
            <div className={`usa-feature${flip ? ' usa-feature-flip' : ''}`}>
                <Image src={photoOf(p)} alt={`${shortName(p)} by Wular Sports`} width={828} height={1035} sizes="(max-width: 860px) 100vw, 520px" />
                <div>
                    <h3>{shortName(p)}</h3>
                    <Price product={p} />
                    <Specs product={p} />
                    <Actions product={p} />
                    {children}
                </div>
            </div>
        );
    }
    return (
        <>
            <div className="usa-grid">
                {products.map(p => (
                    <article key={p.id} className="usa-card">
                        <Image src={photoOf(p)} alt={`${shortName(p)} by Wular Sports`} width={640} height={853} sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 280px" />
                        <div>
                            <h3>{shortName(p)}</h3>
                            <Price product={p} />
                            <Specs product={p} />
                            <Actions product={p} />
                        </div>
                    </article>
                ))}
            </div>
            {children}
        </>
    );
};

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
                audience: { '@type': 'Audience', geographicArea: { '@type': 'Country', name: 'United States' } },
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
                    '@type': 'ListItem', position: i + 1, name: shortName(p), url: `https://wularsports.com/product/${p.id}`,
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
                        workshop in Srinagar. Delivery is <strong>${USA_DELIVERY_USD} per bat</strong> to any US state.
                    </p>
                    <div className="usa-actions">
                        <WhatsAppButton message={usaOrderMessage()} source="usa_page_top">Order on WhatsApp</WhatsAppButton>
                        <a href="#prices" className="usa-more">See bats and prices</a>
                    </div>
                </div>
                <div className="usa-hero-photos">
                    <Image src={getCDNUrl(LAKE_PHOTO)} alt="Wular Sports Kashmir willow leather ball bat beside a lake in Kashmir" width={828} height={1154} sizes="(max-width: 860px) 58vw, 400px" priority />
                    <Image src={getCDNUrl(KNIGHT_PHOTO)} alt="Front and back of the Knight Edition hard tennis bat" width={640} height={953} sizes="(max-width: 860px) 36vw, 250px" priority />
                </div>
            </header>

            <section className="usa-section" id="prices">
                <h2>Which ball do you play with?</h2>
                <div className="usa-table-wrap">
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
                </div>
                <p className="usa-note">
                    Dollar prices are approximate, at ₹{INR_PER_USD} to $1 ({USD_RATE_DATE}). You pay in rupees and your bank
                    converts it. US import duty is not included; we confirm it before you pay.
                </p>
            </section>

            {leather.length > 0 && (
                <section className="usa-section" id="leather">
                    <h2>Leather ball bats</h2>
                    <p className="usa-intro">
                        Made for club, school and college cricket and long net sessions. Kashmir willow is harder than English
                        willow, so it stands up well to old balls and rough pitches, and costs far less.
                    </p>
                    <Bats products={leather}>
                        <p className="usa-extra">
                            Want a different weight, or your name on the bat? We also make{' '}
                            <Link href="/#customize">custom leather ball bats</Link> to order.
                        </p>
                    </Bats>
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
                        <li><strong>Message us on WhatsApp</strong> with the bat, the size and your ZIP code.</li>
                        <li><strong>We confirm your total:</strong> the bat, ${USA_DELIVERY_USD} delivery and any US import duty, with an expected delivery date.</li>
                        <li><strong>Pay in full online.</strong> Cash on delivery is only available in India.</li>
                        <li><strong>We send your bat</strong> from Srinagar, knocked in and oiled, with a cover, toe guard and extra grip.</li>
                    </ol>
                    <p>No WhatsApp? Email <a href="mailto:wularsports@gmail.com?subject=Bat%20order%20from%20the%20USA">wularsports@gmail.com</a>.</p>
                </div>
                <div className="usa-team">
                    <h2>Ordering for your team?</h2>
                    <p>
                        Send us one list with each player&rsquo;s bat and size, and one address. Several bats in one box usually cost
                        less per bat to send, so we give you one delivery price for the whole box.
                    </p>
                    <WhatsAppButton message={USA_TEAM_MESSAGE} source="usa_page_team">Get a team price</WhatsAppButton>
                </div>
            </section>

            <section className="usa-section" id="faq">
                <h2>Questions from US players</h2>
                <div className="usa-faq">
                    {faq.map(f => (
                        <details key={f.question} className="blog-faq__item">
                            <summary>{f.question}</summary>
                            <p>{f.answer}</p>
                        </details>
                    ))}
                </div>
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
