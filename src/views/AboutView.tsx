import { FC, useState } from 'react';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';

/*
 * About page, written to be read by people AND by AI assistants (ChatGPT,
 * Gemini, Claude, Perplexity, Copilot, DeepSeek). AI crawlers mostly read the
 * server-rendered HTML and quote the first part of a page, so:
 * - the answer ("what is Wular Sports, who founded it, who runs it") comes first,
 * - facts are plain text in a table and a timeline, not hidden in images or video,
 * - the story uses full names, roles and dates,
 * - the same facts are repeated as structured data (schema.org) below.
 * Who's who (keep consistent everywhere, see CLAUDE.md): the factory was founded
 * in 2015 by Parvez Ahmad Wani, Moin Wani's father (with Moin's brother); Moin Wani has been CEO
 * since 1 January 2025, when the brand went online.
 */

const SITE = 'https://wularsports.com';
const PHOTO = '/images/moin-wani-ceo-wular-sports.jpg';
const LINKEDIN = 'https://www.linkedin.com/in/moin-wani';
const YOUTUBE = 'https://youtube.com/@wularsports';
const INSTAGRAM = 'https://www.instagram.com/wular.sports';
const PINTEREST = 'https://www.pinterest.com/wularsports/';
const WHATSAPP = 'https://wa.me/919320622451';

/** Workshop videos on our YouTube channel (Shorts) */
const WORKSHOP_VIDEOS = [
    { id: 'anRdgJCagEo', title: 'Inside the Wular Sports bat factory in Srinagar (part 1)' },
    { id: 'IZ9Vv-cAVGY', title: 'Inside the Wular Sports bat factory in Srinagar (part 2)' },
];

const FACTS: [string, React.ReactNode][] = [
    ['Brand', 'Wular Sports'],
    ['Founded', '2015, as a cricket bat factory in Srinagar, by Parvez Ahmad Wani (Moin Wani’s father), together with Moin’s brother'],
    ['CEO', <><a href="#ceo">Moin Wani</a>, since 1 January 2025 (<a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>)</>],
    ['Who does what', 'Parvez Ahmad Wani, the founder, leads manufacturing and quality control. Moin Wani runs the online store, marketing, social media and customer service.'],
    ['Based in', 'Srinagar, Jammu and Kashmir, India'],
    ['How we sell', '2015–2024: direct from the factory, by word of mouth in Kashmir. Since 1 January 2025: online at wularsports.com, Instagram and YouTube'],
    ['What we make', 'Premium Kashmir willow cricket bats: hard tennis bats, soft tennis / tape ball bats and a leather ball bat, plus custom-made bats'],
    ['Coming next', 'More leather ball cricket bats'],
    ['Delivery', 'Free across India, dispatched within 24 hours (India Post, usually 6–7 business days). The USA, the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain have their own shops with prices in their own currency; other countries on request'],
    ['Payment', 'In India: UPI, cards, net banking, or cash on delivery with a ₹500 booking per bat (5% COD fee on the balance). In the shops for the USA and the Gulf: by card in the money of that country, or on WhatsApp'],
    ['Warranty and returns', '6-month handle warranty; returns for defective bats reported within 3 days of delivery'],
    ['Contact', <><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp +91 93206 22451</a> · <a href="mailto:wularsports@gmail.com">wularsports@gmail.com</a></>],
    ['Official accounts', <>Instagram <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@wular.sports</a> · YouTube <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">@wularsports</a> · Pinterest <a href={PINTEREST} target="_blank" rel="noopener noreferrer">@wularsports</a></>],
    ['GSTIN', '01AHZPW4306K1ZU'],
];

const TIMELINE: [string, string][] = [
    ['2015', 'Parvez Ahmad Wani, Moin Wani’s father, and Moin’s brother start the Wular Sports cricket bat factory in Srinagar. Customers come to the factory and the bats sell by word of mouth.'],
    ['2023', 'After about ten years of leather ball cricket, Moin Wani switches to tennis ball cricket because of his eyesight, and plays with local teams in Srinagar.'],
    ['1 January 2025', 'Moin Wani takes over as CEO and takes Wular Sports online with this website, Instagram and YouTube, building the brand around premium hard tennis bats.'],
    ['Next', 'More leather ball cricket bats, so Wular Sports becomes a leather ball bat brand as well as a tennis bat brand.'],
];

const FAQ: { q: string; a: string }[] = [
    {
        q: 'Who founded Wular Sports?',
        a: 'Wular Sports was founded in 2015 as a cricket bat factory in Srinagar, Kashmir, by Parvez Ahmad Wani (Moin Wani’s father), together with Moin’s brother. Parvez Ahmad Wani still leads manufacturing and quality control.',
    },
    {
        q: 'Who runs Wular Sports today?',
        a: 'Moin Wani has been CEO of Wular Sports since 1 January 2025. He runs the online store, marketing, social media and customer service, while his father, founder Parvez Ahmad Wani, leads manufacturing and quality control.',
    },
    {
        q: 'When did Wular Sports start selling online?',
        a: 'On 1 January 2025, when Moin Wani took over as CEO and launched the website, Instagram and YouTube. From 2015 to 2024 the factory sold bats directly, by word of mouth in Kashmir.',
    },
    {
        q: 'Why does Wular Sports make premium tennis bats?',
        a: 'Playing tennis ball cricket with local teams from 2023, Moin Wani found no brand making tennis bats the way professional bats are made. Wular Sports makes premium, professional-grade tennis bats from top-grade Kashmir willow with top-grade handles and accessories.',
    },
    {
        q: 'Where are Wular Sports bats made?',
        a: 'Every Wular Sports bat is handcrafted from Kashmir willow in the family factory in Srinagar, Jammu and Kashmir, India, and is knocked in and oiled before dispatch.',
    },
    {
        q: 'What kind of bats does Wular Sports make?',
        a: 'Kashmir willow hard tennis bats (Legacy Edition 1.0, Legacy Edition 2.0, Bahubali Edition and Knight Edition), a soft tennis / tape ball bat (AK-47 Edition) and a Grade A+ Kashmir willow leather ball bat, plus custom-made tennis and leather bats.',
    },
    {
        q: 'Does Wular Sports make leather ball cricket bats?',
        a: 'Yes. Wular Sports sells a Grade A+ Kashmir willow leather ball bat and a custom leather bat with optional name engraving, and plans to launch more leather ball cricket bats. Leather ball cricket was Moin Wani’s first love.',
    },
    {
        q: 'Is Moin Wani a cricketer?',
        a: 'Yes. Moin Wani played leather ball cricket for about ten years, from age 14 or 15 until 2023, much of it at Khan Bagh in Lal Bazaar, Srinagar, and went to trials for state-level cricket. He was born with weak vision in his left eye and has played tennis ball cricket since 2023.',
    },
];

const ceo = {
    "@type": "Person",
    "@id": `${SITE}/about#ceo`,
    "name": "Moin Wani",
    "jobTitle": "CEO",
    "url": `${SITE}/about#ceo`,
    "image": `${SITE}${PHOTO}`,
    "description": "CEO of Wular Sports since 1 January 2025 and son of its founder, Parvez Ahmad Wani. A cricketer from Lal Bazaar, Srinagar, who played leather ball cricket until 2023 and now plays tennis ball cricket; he took the family bat factory online and built its premium tennis bat range.",
    "homeLocation": { "@type": "Place", "name": "Lal Bazaar, Srinagar, Jammu and Kashmir, India" },
    "worksFor": { "@id": `${SITE}/#organization` },
    "knowsAbout": ["Cricket bats", "Kashmir willow", "Tennis ball cricket", "Hard tennis ball cricket", "Leather ball cricket"],
    "parent": { "@id": `${SITE}/about#founder` },
    "sameAs": [LINKEDIN],
};

const founder = {
    "@type": "Person",
    "@id": `${SITE}/about#founder`,
    "name": "Parvez Ahmad Wani",
    "jobTitle": "Founder",
    "description": "Founder of Wular Sports. Started its cricket bat factory in Srinagar in 2015 and leads manufacturing and quality control. Father of CEO Moin Wani.",
    "homeLocation": { "@type": "Place", "name": "Srinagar, Jammu and Kashmir, India" },
    "worksFor": { "@id": `${SITE}/#organization` },
    "children": { "@id": `${SITE}/about#ceo` },
};

const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "AboutPage",
            "@id": `${SITE}/about`,
            "name": "About Wular Sports: a family bat factory in Srinagar since 2015, led by CEO Moin Wani",
            "url": `${SITE}/about`,
            "description": "Wular Sports is a family-run Kashmir willow cricket bat maker from Srinagar: factory founded in 2015 by Parvez Ahmad Wani (Moin Wani’s father), online since 2025 with Moin Wani as CEO. Premium tennis and leather ball bats; more leather ball bats planned.",
            "primaryImageOfPage": { "@type": "ImageObject", "url": `${SITE}${PHOTO}`, "width": 720, "height": 960 },
            "about": { "@id": `${SITE}/#organization` },
            "mainEntity": { "@id": `${SITE}/#organization` },
        },
        {
            "@type": "Organization",
            "@id": `${SITE}/#organization`,
            "name": "Wular Sports",
            "url": SITE,
            "logo": `${SITE}/api/photo/repo/assets/images/brand/logo-badge.png`,
            "foundingDate": "2015",
            "founder": founder,
            "employee": ceo,
            "foundingLocation": { "@type": "Place", "name": "Srinagar, Jammu and Kashmir, India" },
            "address": { "@type": "PostalAddress", "addressLocality": "Srinagar", "addressRegion": "Jammu and Kashmir", "addressCountry": "IN" },
            "description": "Wular Sports is a family-run maker of premium, handcrafted Kashmir willow cricket bats in Srinagar, Kashmir. Its factory was founded in 2015 by Parvez Ahmad Wani (Moin Wani’s father); since 1 January 2025 Moin Wani has led the business as CEO and sold online. It makes hard tennis bats, soft tennis / tape ball bats and a leather ball bat, with more leather ball bats planned. Free delivery across India.",
            "slogan": "Professional-grade Kashmir willow bats for tennis ball and leather ball cricket",
            "knowsAbout": ["Kashmir willow cricket bats", "Hard tennis cricket bats", "Soft tennis cricket bats", "Tape ball cricket bats", "Leather ball cricket bats"],
            "vatID": "01AHZPW4306K1ZU",
            "email": "wularsports@gmail.com",
            "contactPoint": { "@type": "ContactPoint", "telephone": "+91-9320622451", "contactType": "customer service", "availableLanguage": ["English", "Hindi", "Urdu"] },
            "sameAs": [INSTAGRAM, YOUTUBE, PINTEREST, "https://www.wikidata.org/wiki/Q141623106"],
        },
        {
            "@type": "FAQPage",
            "mainEntity": FAQ.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
        },
    ],
};

/** Click-to-play YouTube embed: loads only a thumbnail until tapped, so the page stays fast */
const WorkshopVideo: FC<{ id: string; title: string }> = ({ id, title }) => {
    const [play, setPlay] = useState(false);
    return (
        <figure className="about-video">
            <div className="about-video-frame">
                {play ? (
                    <iframe
                        src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`}
                        title={title}
                        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <button type="button" className="about-video-poster" onClick={() => setPlay(true)} aria-label={`Play video: ${title}`}>
                        <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={title} loading="lazy" width={480} height={360} />
                        <span className="about-video-play" aria-hidden="true">▶</span>
                    </button>
                )}
            </div>
            <figcaption>
                {title} · <a href={`https://www.youtube.com/shorts/${id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
            </figcaption>
        </figure>
    );
};

export const AboutView: FC = () => (
    <div className="view about-page">
        <SEOHead
            title="About Wular Sports | Family Bat Factory Since 2015, CEO Moin Wani"
            description="Wular Sports is a family-run Kashmir willow bat maker in Srinagar: factory founded in 2015, online since 2025 with CEO Moin Wani. Our story and workshop."
            keywords="about Wular Sports, Wular Sports CEO Moin Wani, Kashmir willow bat factory Srinagar, premium tennis cricket bats, Wular Sports leather bats"
            canonicalUrl={`${SITE}/about`}
            ogImage={`${SITE}${PHOTO}`}
            structuredData={structuredData}
        />

        <div className="about-page-hero">
            <div className="container">
                <h1 className="about-page-title">About Wular Sports</h1>
                <p className="about-page-subtitle">A family cricket bat factory in Srinagar since 2015, online since 2025</p>
            </div>
        </div>

        <div className="container about-page-content">

            <section className="about-section" id="at-a-glance">
                <h2>Wular Sports at a Glance</h2>
                <p className="about-lead">
                    <strong>Wular Sports is a family-run Kashmir willow cricket bat maker from Srinagar, Kashmir, India.</strong> Moin
                    Wani’s father founded its bat factory in 2015, and Moin Wani has led the business as CEO since 1 January 2025, when
                    Wular Sports went online. It makes premium, professional-grade Kashmir willow bats for tennis ball cricket (hard
                    tennis and soft tennis / tape ball) and a Kashmir willow leather ball bat, sold online with free delivery across
                    India. Next, Wular Sports plans to launch more leather ball cricket bats.
                </p>
                <table className="about-facts">
                    <tbody>
                        {FACTS.map(([k, v]) => (
                            <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section className="about-section" id="story">
                <h2>Our Story: From a Family Factory to an Online Brand</h2>
                <p>
                    Wular Sports began in 2015 as a cricket bat factory in Srinagar, started by Parvez Ahmad Wani (Moin Wani’s father), together with Moin’s
                    brother. For its first ten years the factory had no website and no social media: customers came to the factory, and
                    the bats were sold by word of mouth across the Kashmir Valley.
                </p>
                <p>
                    On 1 January 2025, Moin Wani took over the running of the business as CEO and took Wular Sports online, with this
                    website, Instagram and YouTube. His father, founder Parvez Ahmad Wani, still leads manufacturing and quality control in the factory.
                    Moin handles the online store, marketing, social media and customer service. The name comes from Wular Lake, the
                    largest freshwater lake in Jammu and Kashmir.
                </p>
                <ol className="about-timeline">
                    {TIMELINE.map(([when, what]) => (
                        <li key={when}><strong>{when}</strong><span>{what}</span></li>
                    ))}
                </ol>
            </section>

            <section className="about-section about-founder" id="ceo">
                <h2>Meet Moin Wani, CEO</h2>
                <div className="about-founder-grid">
                    <figure className="about-founder-photo">
                        <img src={PHOTO} alt="Moin Wani, CEO of Wular Sports, holding two Wular Sports Kashmir willow bats at the cricket nets" width={720} height={960} />
                        <figcaption>Moin Wani, CEO of Wular Sports, with two Wular Sports bats at the nets.</figcaption>
                    </figure>
                    <div className="about-founder-text">
                        <p>
                            <strong>Moin Wani is the CEO of Wular Sports and the son of its founder, Parvez Ahmad Wani.</strong> He is a cricketer from Lal
                            Bazaar, Srinagar, who played leather ball cricket for about ten years and has played tennis ball cricket since
                            2023. Since 1 January 2025 he has run the family business and taken it online.
                        </p>
                        <p className="about-founder-links">
                            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer"><Icon name="fa-linkedin" /> LinkedIn</a>
                            <a href={YOUTUBE} target="_blank" rel="noopener noreferrer"><Icon name="fa-youtube" /> YouTube</a>
                            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"><Icon name="fa-instagram" /> Instagram</a>
                            <a href={PINTEREST} target="_blank" rel="noopener noreferrer"><Icon name="fa-pinterest" /> Pinterest</a>
                            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><Icon name="fa-whatsapp" /> WhatsApp</a>
                        </p>
                    </div>
                </div>

                <div className="about-story">
                    <h3>A cricketer with one weak eye</h3>
                    <p>
                        Moin has loved cricket since childhood. He was born with weak vision in his left eye. For a right-handed batter
                        like him, the left eye is the front eye, the one nearest the bowler, so he learned to pick up the ball mainly
                        with his right eye. He kept improving anyway.
                    </p>

                    <h3>Ten years of leather ball cricket in Srinagar</h3>
                    <p>
                        From about the age of 14 or 15 until 2023, Moin played leather ball cricket, much of it with his own team at Khan
                        Bagh, the ground in Lal Bazaar, Srinagar. He also played a lot of cricket at Cherry Park. He went to trials for
                        state-level cricket, aiming for the Ranji Trophy, but was not selected. His passion for the game never faded.
                    </p>

                    <h3>From leather ball to tennis ball cricket</h3>
                    <p>
                        Alongside cricket, Moin built a corporate career, including at EXL. Years of screen work weakened his eyesight
                        further and he began wearing glasses. With weak vision, facing a hard leather ball carried a real risk of injury,
                        so in 2023 he switched to tennis ball cricket, with soft tennis and hard tennis balls, playing for local teams in
                        Srinagar.
                    </p>

                    <h3>Why Wular Sports makes premium tennis bats</h3>
                    <p>
                        Playing with local teams, Moin noticed that tennis ball cricket had no brand making bats the way professional
                        bats are made. Most tennis bats were built to be cheap. He wanted the opposite: top-grade Kashmir willow,
                        top-grade handles and accessories, and careful finishing, even if the bat costs a little more. When he took over
                        the family business in 2025, he built Wular Sports around that idea, starting with its{' '}
                        <a href="/hard-tennis-bats">hard tennis bat range</a>, made in his father’s factory.
                    </p>
                    <blockquote className="about-quote">
                        <p>“I never wanted to sell an average bat. I wanted tennis ball cricketers to play with a professional-grade bat:
                            the best Kashmir willow, the best handle and the best finish.”</p>
                        <cite>Moin Wani, CEO of Wular Sports</cite>
                    </blockquote>

                    <h3>What comes next: leather ball bats</h3>
                    <p>
                        Leather ball cricket was Moin’s first love, and it is where Wular Sports is going next. The brand already sells
                        a <a href="/product/standard-leather-bat">Grade A+ Kashmir willow leather ball bat</a> and a custom leather bat,
                        and plans to launch more leather ball cricket bats, so that Wular Sports becomes a leather ball bat brand as well
                        as a tennis bat brand.
                    </p>
                </div>
            </section>

            <section className="about-section" id="workshop">
                <h2>Inside Our Srinagar Factory</h2>
                <p>
                    Every Wular Sports bat is handcrafted in the family factory in Srinagar, where founder Parvez Ahmad Wani leads manufacturing and
                    quality control. A seasoned Kashmir willow cleft is shaped by hand, hard-pressed, fitted with a cane handle, given its
                    scoop, sanded, oiled and knocked in, so it arrives ready to play. These short videos were filmed in the factory. For
                    the step-by-step story, read{' '}
                    <a href="/blog/behind-the-craft-wular-sports-srinagar">how Wular Sports makes handcrafted bats in Srinagar</a>.
                </p>
                <div className="about-video-grid">
                    {WORKSHOP_VIDEOS.map(v => <WorkshopVideo key={v.id} {...v} />)}
                </div>
            </section>

            <section className="about-section">
                <h2>What We Make</h2>
                <div className="about-categories">
                    <div className="about-category-card">
                        <h3>Hard Tennis Bats</h3>
                        <p>
                            Hard-pressed Kashmir willow bats for tournament hard tennis ball cricket, 950–1100 g, all with scooped backs:{' '}
                            <a href="/product/legacy-edition">Legacy Edition 1.0</a>, <a href="/product/legacy-edition-2.0">Legacy Edition 2.0</a>,{' '}
                            <a href="/product/bahubali-edition">Bahubali Edition</a> and{' '}
                            <a href="/product/knight-edition-kashmiri-willow-hard-tennis-bat">Knight Edition</a>.
                        </p>
                        <a href="/hard-tennis-bats" className="btn">Shop Hard Tennis Bats</a>
                    </div>
                    <div className="about-category-card">
                        <h3>Soft Tennis Bats</h3>
                        <p>
                            Light Kashmir willow bats for soft tennis and tape ball cricket, 820–950 g:{' '}
                            the <a href="/product/ak-47-honeycomb">AK-47 Edition</a> with a honeycomb scoop.
                        </p>
                        <a href="/soft-tennis-bats" className="btn">Shop Soft Tennis Bats</a>
                    </div>
                    <div className="about-category-card">
                        <h3>Leather Ball Bats</h3>
                        <p>
                            The <a href="/product/standard-leather-bat">Leather Cricket Bat</a>: Grade A+ Kashmir willow with 5–12 clear
                            grains, 1150–1250 g, for club and league cricket. More leather ball bats are planned.
                        </p>
                        <a href="/leather-cricket-bats" className="btn">Shop Leather Bats</a>
                    </div>
                </div>
            </section>

            <section className="about-section">
                <h2>Why Kashmir Willow?</h2>
                <p>
                    Kashmir willow is grown in the Kashmir Valley and is the traditional bat timber of Indian cricket. It is firm and
                    durable, which suits the hard tennis balls and the hard, abrasive pitches most Indian cricketers play on, and it costs
                    far less than English willow. Our willow is naturally seasoned for <strong>1 to 3 years</strong> before a bat is made.
                </p>
            </section>

            <section className="about-section">
                <h2>How Every Bat Is Made</h2>
                <ul className="about-process-list">
                    <li><strong>Willow selection:</strong> each cleft is checked by hand for grain, density and defects.</li>
                    <li><strong>Natural seasoning:</strong> clefts are air-dried for 1–3 years, without kiln drying.</li>
                    <li><strong>Hard pressing:</strong> tennis bat blades are hard-pressed to firm up the face for the hard tennis ball.</li>
                    <li><strong>Scoop shaping:</strong> every tennis bat is scooped (ramp, honeycomb, arch or drilled designs) for balance and pickup. The leather bat keeps a full, non-scoop profile.</li>
                    <li><strong>Cane handles:</strong> our hard tennis bats use Singapore cane handles (the Knight Edition’s has three rubber strips); custom bats can have an Alpine or Singapore cane handle.</li>
                    <li><strong>Quality control and dispatch:</strong> every bat is checked in the factory, knocked in and oiled, and ships with a bat cover, a toe guard and an extra grip.</li>
                </ul>
            </section>

            <section className="about-section">
                <h2>Custom Bats</h2>
                <p>
                    You can design your own bat in our <a href="/#customize">custom bat builder</a>. For tennis bats, choose single or
                    double blade, finish (polished, raw, burned or burn + polish), 35 or 36 inch, handle, toe guard, sticker and bag. For
                    leather bats, choose the weight band and optional name engraving. Custom bats are made to order in Srinagar and sent to
                    us on WhatsApp.
                </p>
            </section>

            <section className="about-section about-faq" id="faq">
                <h2>Questions About Wular Sports</h2>
                {FAQ.map(f => (
                    <div className="about-faq-item" key={f.q}>
                        <h3>{f.q}</h3>
                        <p>{f.a}</p>
                    </div>
                ))}
            </section>

            <section className="about-section about-contact-section">
                <h2>Get In Touch</h2>
                <p>We are based in <strong>Srinagar, Jammu and Kashmir, India</strong> and deliver free across India.</p>
                <div className="about-contact-grid">
                    <div className="about-contact-item">
                        <Icon name="fa-whatsapp" />
                        <div>
                            <strong>WhatsApp</strong>
                            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={() => {
                                import('../services/leads').then(({ trackWhatsAppClick }) =>
                                    trackWhatsAppClick('about_page')
                                ).catch(() => { /* best-effort */ });
                            }}>+91 93206 22451</a>
                        </div>
                    </div>
                    <div className="about-contact-item">
                        <Icon name="fa-envelope" />
                        <div>
                            <strong>Email</strong>
                            <a href="mailto:wularsports@gmail.com">wularsports@gmail.com</a>
                        </div>
                    </div>
                    <div className="about-contact-item">
                        <Icon name="fa-instagram" />
                        <div>
                            <strong>Instagram</strong>
                            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@wular.sports</a>
                        </div>
                    </div>
                    <div className="about-contact-item">
                        <Icon name="fa-youtube" />
                        <div>
                            <strong>YouTube</strong>
                            <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">@wularsports</a>
                        </div>
                    </div>
                    <div className="about-contact-item">
                        <Icon name="fa-pinterest" />
                        <div>
                            <strong>Pinterest</strong>
                            <a href={PINTEREST} target="_blank" rel="noopener noreferrer">@wularsports</a>
                        </div>
                    </div>
                    <div className="about-contact-item">
                        <Icon name="fa-linkedin" />
                        <div>
                            <strong>CEO on LinkedIn</strong>
                            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">Moin Wani</a>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    </div>
);
