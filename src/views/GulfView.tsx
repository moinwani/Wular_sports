import { FC } from 'react';
import { SEOHead } from '../components/common/SEOHead';
import { ShopLink } from '../components/common/ShopLink';
import { BatPhoto } from '../components/common/Photo';
import { UsaBats, UsaWhatsApp } from '../components/usa/UsaBat';
import { UsaFaq, UsaHowToOrder, UsaMaker } from '../components/usa/UsaBlocks';
import { useCatalog } from '../context/CatalogContext';
import { useShop } from '../context/ShopContext';
import { getCDNUrl } from '../services/githubService';
import { productsIn } from '../lib/catalog';
import { photoAlt } from '../lib/photos';
import { faqSchema, shortName } from '../lib/seoContent';
import { deliveredIn, deliveredRange, inGrams, money, questionMessage, unbroken } from '../lib/abroad';
import { COUNTRY_TEXT, HEAT_TIPS, gulfFaq } from '../lib/gulfTexts';
import { GULF_SHOPS, countryAlternates, type GulfId, type ShopId } from '../lib/usaRegion';

const SITE = 'https://wularsports.com';
const LAKE_PHOTO = 'assets/images/products/legacy-1.0/photo_6078080698049826391_w.jpg';
const KNIGHT_PHOTO = 'assets/images/products/knight/knight-edition-front-back.jpg';

const OTHER_COUNTRIES: { id: ShopId; name: string }[] = [...GULF_SHOPS, { id: 'us', name: 'USA' }, { id: 'in', name: 'India' }];

/** First page of a Gulf shop: every bat with its price in that country's money, delivery and how to order */
export const GulfView: FC = () => {
    const shop = useShop();
    const { products, categories } = useCatalog();
    const inCategory = (id: string) => {
        const c = categories.find(x => x.id === id);
        return c ? productsIn(products, c) : [];
    };
    const hard = inCategory('hard-tennis');
    const soft = inCategory('soft-tennis');
    const leather = inCategory('leather-ball');
    const bats = [...hard, ...soft, ...leather];
    const text = COUNTRY_TEXT[shop.id as GulfId];
    const faq = gulfFaq(shop, leather, hard, soft);
    const kinds = [
        { id: 'hard-tennis', ball: 'Hard tennis ball', note: 'Also for heavily taped balls', bats: hard },
        { id: 'tape-ball', ball: 'Tape ball or soft tennis ball', note: 'Light balls and quick swings', bats: soft },
        { id: 'leather', ball: 'Leather ball', note: 'Club, school and academy matches, nets', bats: leather },
    ].filter(k => k.bats.length);

    const url = `${SITE}${shop.path}`;
    const from = money(shop, Math.min(...bats.map(p => deliveredIn(shop, p))));
    const delivery = money(shop, shop.delivery);
    // The longest country name leaves no room for "Bats" in a search result
    const title = `Cricket Bats ${shop.name}: Hard Tennis & Leather${shop.name.length > 8 ? '' : ' Bats'} | Wular Sports`;
    const description = `Kashmir willow cricket bats for ${shop.place}: hard tennis, tape ball and leather ball bats from ${from} with delivery. Pay by card ${shop.inMoney} or order on WhatsApp.`;
    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebPage',
                '@id': url,
                url,
                name: `Cricket bats for players in ${shop.place}`,
                description,
                inLanguage: `en-${shop.iso}`,
                audience: { '@type': 'Audience', geographicArea: { '@type': 'Country', name: shop.country } },
                about: { '@id': `${url}#store` },
            },
            {
                '@type': 'OnlineStore',
                '@id': `${url}#store`,
                name: `Wular Sports ${shop.name}`,
                url,
                description: `Kashmir willow cricket bats for hard tennis ball, tape ball and leather ball cricket, made in Srinagar, Kashmir and shipped ${shop.anywhere} for ${delivery} per bat. Pay by card ${shop.inMoney} or order on WhatsApp.`,
                parentOrganization: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Wular Sports', url: `${SITE}/` },
                areaServed: { '@type': 'Country', name: shop.country },
                currenciesAccepted: shop.currency,
                paymentAccepted: 'Credit card, debit card',
                contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+91-93206-22451', email: 'wularsports@gmail.com', areaServed: shop.iso, availableLanguage: ['English', 'Hindi', 'Urdu'] },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
                    { '@type': 'ListItem', position: 2, name: `Cricket Bats ${shop.name}`, item: url },
                ],
            },
            {
                '@type': 'ItemList',
                name: `Kashmir willow cricket bats shipped to ${shop.place}`,
                itemListElement: bats.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: shortName(p), url: `${url}/${p.id}` })),
            },
            faqSchema(faq),
        ],
    };

    return (
        <div className="view usa-page">
            <SEOHead
                title={title}
                description={description}
                keywords={`cricket bats ${shop.name}, buy cricket bat ${shop.name}, hard tennis bat ${shop.name}, tape ball bat ${shop.name}, leather cricket bat ${shop.name}, Kashmir willow bat ${shop.name}`}
                canonicalUrl={url}
                locale={`en_${shop.iso}`}
                alternates={countryAlternates('/')}
                structuredData={structuredData}
            />

            <header className="usa-hero">
                <div className="usa-hero-text">
                    <h1>Cricket bats for players in {shop.place}</h1>
                    <p>
                        Hard tennis ball, tape ball and leather ball bats, handmade from Kashmir willow in our family
                        workshop in Srinagar. Pay by card {shop.inMoney} or order on WhatsApp. Delivery is <strong>{delivery} per bat</strong> to {text.cities}.
                    </p>
                    <div className="usa-actions">
                        <a href="#prices" className="btn usa-btn">Shop bats</a>
                        <UsaWhatsApp message={questionMessage(shop)} source="page_top">Ask us on WhatsApp</UsaWhatsApp>
                    </div>
                </div>
                <div className="usa-hero-photos">
                    <BatPhoto shop={shop.path} src={getCDNUrl(LAKE_PHOTO)} alt={photoAlt(LAKE_PHOTO, 'Wular Sports hard tennis bat')} width={828} height={1104} sizes="(max-width: 860px) 58vw, 400px" priority />
                    <BatPhoto shop={shop.path} src={getCDNUrl(KNIGHT_PHOTO)} alt={photoAlt(KNIGHT_PHOTO, 'Wular Sports Knight Edition')} width={640} height={953} sizes="(max-width: 860px) 36vw, 250px" priority />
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
                                <td>{inGrams(k.bats)}</td>
                                <td>{unbroken(deliveredRange(shop, k.bats))}<span>{k.bats.length === 1 ? shortName(k.bats[0]) : `${k.bats.length} bats`}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {hard.length > 0 && (
                <section className="usa-section" id="hard-tennis">
                    <h2>Hard tennis ball bats</h2>
                    <p className="usa-intro">
                        For hard tennis balls and heavily taped balls. Every one is hard-pressed, with thick edges and a scooped
                        back for a quicker pickup.
                    </p>
                    <UsaBats products={hard} />
                </section>
            )}

            {soft.length > 0 && (
                <section className="usa-section" id="tape-ball">
                    <h2>Tape ball and soft tennis bats</h2>
                    <p className="usa-intro">
                        For light tennis balls and lightly taped balls, where a fast swing matters more than weight.
                    </p>
                    <UsaBats products={soft} />
                </section>
            )}

            {leather.length > 0 && (
                <section className="usa-section" id="leather">
                    <h2>Leather ball bats</h2>
                    <p className="usa-intro">
                        Made for club, school and academy cricket and long net sessions. Kashmir willow is harder than English
                        willow, so it stands up well to old balls and rough pitches, and costs far less.
                    </p>
                    <UsaBats products={leather} flip />
                </section>
            )}

            <UsaHowToOrder pay={shop.inMoney} />

            <section className="usa-section usa-split">
                <div>
                    <h2>Keep your bat safe in the heat</h2>
                    <ul className="usa-steps">
                        {HEAT_TIPS.map(t => <li key={t.title}><strong>{t.title}</strong> {t.text}</li>)}
                    </ul>
                </div>
                <div>
                    <h2>Cricket in {shop.place}</h2>
                    <p>{text.cricket}</p>
                    <p className="usa-source">
                        {text.sources.length > 1 ? 'Sources' : 'Source'}: {text.sources.map((s, i) => (
                            <span key={s.url}>{i > 0 && ', '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>
                        ))}
                    </p>
                </div>
            </section>

            <UsaMaker />

            <section className="usa-section" id="faq">
                <h2>Questions from players in {shop.place}</h2>
                <UsaFaq faq={faq} />
            </section>

            <section className="usa-section" id="countries">
                <h2>Not in {shop.place}?</h2>
                <p>Choose where your bat should go. Each shop has its own prices.</p>
                <ul className="usa-countries">
                    {OTHER_COUNTRIES.filter(c => c.id !== shop.id).map(c => <li key={c.id}><ShopLink to={c.id}>{c.name}</ShopLink></li>)}
                </ul>
            </section>
        </div>
    );
};
