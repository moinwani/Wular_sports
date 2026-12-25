import { FC } from 'react';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';
import { cell } from '../components/product/BatTable';
import { useCatalog } from '../context/CatalogContext';
import { productSizes } from '../lib/catalog';
import { edges, shortName, specOf, weights } from '../lib/seoContent';
import type { ProductFull } from '../types';

const KNIGHT = 'knight-edition-kashmiri-willow-hard-tennis-bat';
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const faqsFor = (premium: string) => [
    {
        question: 'Which Wular Sports hard tennis bat is best for power hitting?',
        answer: 'For raw, boundary-clearing power the Bahubali Edition is the go-to — it goes up to 1,100 g and its thick 46–52 mm edges create a large sweet spot. For explosive stroke play with easier pickup, the Legacy Edition 2.0 (ramp scoop, hard-pressed, 3-year seasoned willow) is the best all-round choice.',
    },
    {
        question: 'What is the difference between a ramp scoop and a non-scoop bat?',
        answer: 'A ramp scoop removes a shallow channel of wood from the back of the blade to redistribute weight, improving pickup and balance (Legacy Edition 2.0). A non-scoop (flat) bat keeps that wood in place, adding raw hitting mass behind the ball; all our tennis ball bats are scooped. The Legacy Edition 1.0 has a scoop with drilled shoulders for a lighter pickup.',
    },
    {
        question: 'Is the Legacy Edition 2.0 worth the extra cost over the Legacy 1.0?',
        answer: `For most tournament players, yes. The Legacy 2.0 upgrades to premium willow seasoned for 3 full years, a ramp scoop profile, a premium Singapore cane handle, and hard-pressed processing — all of which improve durability, balance, and power${premium}.`,
    },
    {
        question: 'Is the Knight Edition better than the Legacy Edition 2.0?',
        answer: 'The Knight Edition uses our best willow: only the top 3% of the clefts we source, pressed five times, with an arch scoop, a drilled back and three rubber strips in the handle. The Legacy 2.0 is the heavier bat, with a shallower scoop and willow seasoned for three years. Choose the Knight for the best wood and a quick pickup, and the Legacy 2.0 for more weight behind the ball.',
    },
    {
        question: 'How do I compare a Wular Sports bat with bats from other makers?',
        answer: 'Compare the same things for every bat: how long the willow was seasoned, how the blade was pressed, the exact weight, the edge thickness, the scoop, the handle and what the warranty covers. Every Wular Sports bat is hard-pressed, naturally seasoned, fitted with a Singapore cane handle and shipped knocked-in and oiled, with free delivery and 3-day returns on defective bats.',
    },
    {
        question: 'Do these bats come ready to play out of the box?',
        answer: 'Yes. Every Wular Sports hard tennis bat ships fully knocked-in and oiled, with a premium toe guard, bat bag, and extra grip — match-ready the moment it arrives.',
    },
];

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse' as const,
    margin: '20px 0',
};

const thStyle = {
    padding: '12px',
    textAlign: 'left' as const,
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.08)',
    fontWeight: 600,
};

const tdStyle = {
    padding: '12px',
    border: '1px solid rgba(255,255,255,0.2)',
};

/** What the shop data does not list for every bat, in our own words */
const OWN_WORDS: Record<string, { bestFor: string; handle?: string; pressing?: string }> = {
    [KNIGHT]: { bestFor: 'Our best willow with a quick pickup' },
    'legacy-edition-2.0': { bestFor: 'Tournament all-rounders' },
    'bahubali-edition': { bestFor: 'Aggressive power hitters', handle: 'Singapore cane', pressing: 'Hard pressed' },
    'legacy-edition': { bestFor: 'Value-focused club players', pressing: 'Hard pressed' },
};

const ROWS: [string, (p: ProductFull) => string | undefined][] = [
    ['Price', p => inr(p.price)],
    ['Best for', p => OWN_WORDS[p.id]?.bestFor],
    ['Willow', p => specOf(p, 'wood')],
    ['Weight', p => weights([p])],
    ['Edges', p => edges([p])],
    ['Face width', p => specOf(p, 'face')],
    ['Scoop', p => specOf(p, 'scoop profile')],
    ['Handle', p => specOf(p, 'handle') || OWN_WORDS[p.id]?.handle],
    ['Pressing', p => specOf(p, 'processing') || OWN_WORDS[p.id]?.pressing],
    ['Sizes', p => productSizes(p).join(' / ')],
    ['Warranty', p => specOf(p, 'handle guarantee') || '6-month handle warranty'],
];

export const ComparisonView: FC = () => {
    const { products } = useCatalog();
    // Dearest first; a hard tennis bat added in Admin joins the table by itself
    const bats = products.filter(p => p.category.includes('Hard Tennis')).sort((a, b) => b.price - a.price);
    const names = bats.map(p => shortName(p).replace(/ Edition\b/, ''));
    const heading = `Hard Tennis Bat Comparison: ${names.join(' vs ')}`;
    const price = (id: string) => bats.find(p => p.id === id)?.price;
    const extra = (price('legacy-edition-2.0') || 0) - (price('legacy-edition') || 0);
    const faqs = faqsFor(extra > 0 ? ` for ${inr(extra)} more` : '');
    const description = `Compare our ${bats.length} hard tennis bats: ${names.join(', ')}. Willow, weight, edges, scoop, handle and price side by side, and which one suits you.`;

    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebPage',
                name: heading,
                url: 'https://wularsports.com/comparison',
                description,
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://wularsports.com' },
                    { '@type': 'ListItem', position: 2, name: 'Hard Tennis Bat Comparison', item: 'https://wularsports.com/comparison' },
                ],
            },
            {
                '@type': 'FAQPage',
                mainEntity: faqs.map(f => ({
                    '@type': 'Question',
                    name: f.question,
                    acceptedAnswer: { '@type': 'Answer', text: f.answer },
                })),
            },
            {
                '@type': 'ItemList',
                name: 'Wular Sports Hard Tennis Bat Range',
                itemListElement: bats.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: shortName(p), url: `https://wularsports.com/product/${p.id}` })),
            },
        ],
    };

    return (
        <div className="view comparison-page">
            <SEOHead
                title={`${heading} | Wular Sports`}
                description={description}
                keywords="hard tennis bat comparison, best hard tennis bat India, Kashmiri willow bat comparison, scoop vs flat hard tennis bat"
                canonicalUrl="https://wularsports.com/comparison"
                structuredData={structuredData}
            />

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
                <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', marginBottom: '0.5rem' }}>
                    {heading}
                </h1>
                <p style={{ fontSize: '1.05rem', opacity: 0.85, marginBottom: '2rem' }}>
                    Our hard tennis bats compared detail by detail, followed by which one to choose and what to
                    check when you compare any hard tennis bat. All of them are handmade in Srinagar from Kashmir
                    willow, scooped at the back, and made for heavy tennis balls of about 130–140 g.
                </p>

                <h2>Wular Sports Hard Tennis Bat Range Compared</h2>
                <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th scope="col" style={thStyle}>Detail</th>
                                {bats.map(p => <th key={p.id} scope="col" style={{ ...thStyle, minWidth: '8.5rem' }}><Link href={`/product/${p.id}`} style={{ color: 'var(--golden)' }}>{shortName(p)}</Link></th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {ROWS.map(([label, get]) => (
                                <tr key={label}>
                                    <th scope="row" style={{ ...tdStyle, textAlign: 'left', fontWeight: 600 }}>{label}</th>
                                    {bats.map(p => <td key={p.id} style={tdStyle}>{cell(get(p))}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', margin: '1.5rem 0' }}>
                    {bats.map(p => (
                        <Link key={p.id} href={`/product/${p.id}`} className="btn">
                            <Icon name="fa-shopping-bag" /> Shop {shortName(p).replace(/ Edition\b/, '')} — {inr(p.price)}
                        </Link>
                    ))}
                </div>

                <h2>What to Check When You Compare Any Hard Tennis Bat</h2>
                <p>
                    Photos and stickers make most bats look alike. Ask every seller for the same details: seasoning,
                    pressing, exact weight, edge size, scoop and handle, and what the warranty actually covers. Our
                    guide to the <Link href="/blog/best-hard-tennis-bat">best hard tennis bat for 2027</Link> walks
                    through each one. Here is how we build ours:
                </p>
                <ul style={{ lineHeight: 1.9, marginBottom: '1.5rem' }}>
                    <li><strong>Hard-pressed blades</strong> — compressed for density, durability, and power on the hard tennis ball.</li>
                    <li><strong>1–3 years natural seasoning</strong> — air-dried in the Srinagar workshop, never rushed.</li>
                    <li><strong>Singapore cane handles</strong> — superior shock absorption on mishits.</li>
                    <li><strong>Four scoop shapes</strong> — arch scoop, ramp scoop, scooped back or drilled shoulders, so you can choose a quicker pickup or more power.</li>
                    <li><strong>Ready to play out of the box</strong> — every bat ships fully knocked and oiled with a toe guard, bat bag, and extra grip.</li>
                    <li><strong>6-month handle warranty, free India-wide delivery, 3-day returns on defective bats, and COD</strong> — so buying online carries little risk.</li>
                </ul>

                <h2>Which One Should You Choose?</h2>
                <p>
                    Choose the <Link href={`/product/${KNIGHT}`}>Knight Edition</Link> if you want our best willow, pressed
                    five times, with a quick pickup. Choose the <Link href="/product/legacy-edition-2.0">Legacy Edition 2.0</Link>{' '}
                    if you want an all-round tournament bat with 3-year seasoned willow and a ramp scoop. Choose the{' '}
                    <Link href="/product/legacy-edition">Legacy Edition 1.0</Link> if you want a scooped bat with a light
                    pickup at the lowest price. Choose the <Link href="/product/bahubali-edition">Bahubali Edition</Link> if you are an
                    aggressive hitter who wants maximum sweet spot and raw power.
                </p>
                <p>
                    Browse our full <Link href="/hard-tennis-bats">hard tennis bat collection</Link> or read our{' '}
                    <Link href="/blog">buying guides</Link> to go deeper on weight, scoop, and ball choice.
                </p>

                <h2 style={{ marginTop: '3rem' }}>Frequently Asked Questions</h2>
                {faqs.map(f => (
                    <div key={f.question} style={{ marginBottom: '1.25rem' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>{f.question}</h3>
                        <p style={{ opacity: 0.85 }}>{f.answer}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};
