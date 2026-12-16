import { FC, useState } from 'react';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';

const FOUNDER_PHOTO = '/images/founder-moin-wani.jpg';
const FOUNDER_LINKEDIN = 'https://www.linkedin.com/in/moin-wani';

/** Workshop videos on our YouTube channel (Shorts) */
const WORKSHOP_VIDEOS = [
    { id: 'anRdgJCagEo', title: 'Inside the Wular Sports workshop in Srinagar (part 1)' },
    { id: 'IZ9Vv-cAVGY', title: 'Inside the Wular Sports workshop in Srinagar (part 2)' },
];

const founder = {
    "@type": "Person",
    "@id": "https://wularsports.com/about#founder",
    "name": "Moin Wani",
    "jobTitle": "Founder",
    "image": `https://wularsports.com${FOUNDER_PHOTO}`,
    "worksFor": { "@type": "Organization", "name": "Wular Sports", "url": "https://wularsports.com" },
    "homeLocation": { "@type": "Place", "name": "Srinagar, Jammu and Kashmir, India" },
    "sameAs": [FOUNDER_LINKEDIN],
};

const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About Wular Sports",
    "url": "https://wularsports.com/about",
    "description": "Meet Moin Wani, founder of Wular Sports, and look inside the Srinagar workshop where we handcraft Kashmir willow hard tennis, soft tennis and leather ball cricket bats.",
    "primaryImageOfPage": { "@type": "ImageObject", "url": `https://wularsports.com${FOUNDER_PHOTO}`, "width": 720, "height": 960 },
    "mainEntity": {
        "@type": "Organization",
        "name": "Wular Sports",
        "foundingDate": "2015",
        "founder": founder,
        "foundingLocation": {
            "@type": "Place",
            "name": "Srinagar, Jammu and Kashmir, India"
        },
        "address": {
            "@type": "PostalAddress",
            "addressLocality": "Srinagar",
            "addressRegion": "Jammu and Kashmir",
            "addressCountry": "IN"
        },
        "description": "Premium handcrafted Kashmiri willow cricket bat manufacturer based in Srinagar, Kashmir. Specialising in hard tennis, soft tennis, and leather ball bats for cricketers across India.",
        "url": "https://wularsports.com",
        "sameAs": [
            "https://www.instagram.com/wular.sports",
            "https://youtube.com/@wularsports",
            "https://www.wikidata.org/wiki/Q141623106"
        ]
    }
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
            title="About Wular Sports | Founder Moin Wani & Our Srinagar Workshop"
            description="Meet founder Moin Wani and see inside the Srinagar workshop where Wular Sports has handcrafted Kashmir willow cricket bats since 2015."
            keywords="about Wular Sports, Kashmiri willow bat manufacturer, cricket bat makers Kashmir, Srinagar cricket bats, handcrafted cricket bats India"
            canonicalUrl="https://wularsports.com/about"
            structuredData={structuredData}
        />

        <div className="about-page-hero">
            <div className="container">
                <h1 className="about-page-title">About Wular Sports</h1>
                <p className="about-page-subtitle">Handcrafting Kashmiri Willow Cricket Bats from the Heart of Kashmir</p>
            </div>
        </div>

        <div className="container about-page-content">

            <section className="about-section about-founder" id="founder">
                <h2>Meet the Founder</h2>
                <div className="about-founder-grid">
                    <figure className="about-founder-photo">
                        <img src={FOUNDER_PHOTO} alt="Moin Wani, founder of Wular Sports, holding two Wular Sports Kashmir willow bats at the nets" width={720} height={960} />
                        <figcaption>Moin Wani with two Wular Sports bats at the nets.</figcaption>
                    </figure>
                    <div className="about-founder-text">
                        <p>
                            <strong>Wular Sports was founded by Moin Wani in Srinagar, Kashmir.</strong> The workshop has been handcrafting Kashmir willow cricket bats since 2015. In 2025 it went online, so cricketers across India and abroad can buy straight from the people who make the bats.
                        </p>
                        <p>
                            Moin runs the Srinagar workshop and oversees every bat from the willow cleft to the finished, knocked-in bat. The name comes from Wular Lake, the largest freshwater lake in Jammu and Kashmir, a reminder of where the willow and the craft come from.
                        </p>
                        <p>
                            The promise is simple: honest, handcrafted bats at honest prices, with no shortcuts on the willow. Every bat is knocked in and oiled before dispatch, carries a 6-month handle warranty, and ships free across India.
                        </p>
                        <p className="about-founder-links">
                            <a href={FOUNDER_LINKEDIN} target="_blank" rel="noopener noreferrer"><Icon name="fa-linkedin" /> Moin Wani on LinkedIn</a>
                            <a href="https://wa.me/919320622451" target="_blank" rel="noopener noreferrer"><Icon name="fa-whatsapp" /> Talk to us on WhatsApp</a>
                        </p>
                    </div>
                </div>
            </section>

            <section className="about-section" id="workshop">
                <h2>Inside Our Srinagar Workshop</h2>
                <p>
                    These short videos were filmed in our workshop in Srinagar. They show the bats being made by hand, the way every Wular Sports bat is made. For the step-by-step story, read <a href="/blog/behind-the-craft-wular-sports-srinagar">how Wular Sports makes handcrafted bats in Srinagar</a>.
                </p>
                <div className="about-video-grid">
                    {WORKSHOP_VIDEOS.map(v => <WorkshopVideo key={v.id} {...v} />)}
                </div>
            </section>

            <section className="about-section">
                <h2>Who We Are</h2>
                <p>
                    Wular Sports is a cricket bat manufacturer based in <strong>Srinagar, Jammu and Kashmir, India</strong> — the heartland of Kashmiri willow craftsmanship. We design and handcraft premium cricket bats from Grade A and Grade A+ Kashmiri willow wood, built for every format of the game: hard tennis, soft tennis, tape ball, and professional leather ball cricket.
                </p>
                <p>
                    Every bat that leaves our workshop is a product of skilled hands, carefully selected willow, and an obsession with quality. We believe that every cricketer in India deserves a bat that performs at the highest level — without paying the premium of English willow. That is what Wular Sports was built to deliver.
                </p>
            </section>

            <section className="about-section">
                <h2>Why Kashmiri Willow?</h2>
                <p>
                    Kashmir Valley has been producing world-class cricket bat willow for decades. The cool Himalayan climate, clean water, and rich soil create willow with exceptional density, natural durability, and striking grain patterns — qualities that translate directly into bat performance and longevity.
                </p>
                <p>
                    Kashmiri willow is denser than English willow, making it naturally more resistant to cracking on Indian pitches — which are often abrasive, hard, or concrete. Our bats are naturally seasoned for <strong>1 to 3 years</strong> before crafting, which compresses the wood fibers and develops the hitting power the willow is capable of.
                </p>
                <p>
                    While English willow commands a price of ₹8,000 to ₹50,000+, premium Kashmiri willow bats from Wular Sports deliver comparable club-level performance at a fraction of the cost — making serious cricket accessible to every player.
                </p>
            </section>

            <section className="about-section">
                <h2>Our Craft</h2>
                <p>
                    Each Wular Sports bat goes through a rigorous manufacturing process:
                </p>
                <ul className="about-process-list">
                    <li>
                        <strong>Wood Selection:</strong> We hand-select every willow cleft for grain count, density, and absence of defects. Only Grade A and A+ willow makes the cut.
                    </li>
                    <li>
                        <strong>Natural Seasoning:</strong> Selected clefts are air-dried for 1–3 years in our Srinagar workshop. No artificial kiln drying — only time and mountain air.
                    </li>
                    <li>
                        <strong>Hard Pressing:</strong> For our hard tennis range, blades are machine-pressed to increase surface density and durability, creating the power-hitting surface the format demands.
                    </li>
                    <li>
                        <strong>Scoop Profiles:</strong> Our craftsmen shape scoop profiles — ramp scoop for premium hard tennis bats, honeycomb scoop for soft tennis bats — by hand for precise weight distribution.
                    </li>
                    <li>
                        <strong>Cane Handles:</strong> Our hard tennis bats use Singapore cane handles (the Knight Edition's has three rubber strips), and custom bats can be ordered with an Alpine or Singapore cane handle.
                    </li>
                    <li>
                        <strong>Knocking & Oiling:</strong> Every bat ships fully knocked and oiled — ready for match play out of the box.
                    </li>
                </ul>
            </section>

            <section className="about-section">
                <h2>Our Range</h2>
                <p>We currently manufacture three categories of Kashmiri willow cricket bats:</p>
                <div className="about-categories">
                    <div className="about-category-card">
                        <h3>Hard Tennis Bats</h3>
                        <p>Built for tournament-level hard tennis ball cricket. Heavier, denser, hard-pressed Kashmiri willow with scooped backs (ramp, arch and drilled designs). Weights range from 950g to 1100g.</p>
                        <a href="/hard-tennis-bats" className="btn">Shop Hard Tennis Bats</a>
                    </div>
                    <div className="about-category-card">
                        <h3>Soft Tennis Bats</h3>
                        <p>Lightweight Kashmiri willow bats with honeycomb scoop designs for maximum bat speed. Weights range from 820g to 950g. Built for tape ball and soft tennis cricket.</p>
                        <a href="/soft-tennis-bats" className="btn">Shop Soft Tennis Bats</a>
                    </div>
                    <div className="about-category-card">
                        <h3>Leather Cricket Bats</h3>
                        <p>Grade A+ Kashmiri willow with 5–12 clear grains. Professional-grade leather ball bats built for club cricket, league matches, and serious practice.</p>
                        <a href="/leather-cricket-bats" className="btn">Shop Leather Bats</a>
                    </div>
                </div>
            </section>

            <section className="about-section">
                <h2>Customisation</h2>
                <p>
                    We offer full bat customisation for both tennis and leather ball formats. You can choose blade type, scoop profile, finish (polished, raw, burned), weight range, height, handle type, toe guard, sticker design, and bat bag. Every customised bat is handmade to order from our Srinagar workshop.
                </p>
                <p>
                    To place a custom order, visit the customisation section on our homepage or reach out to us directly on WhatsApp.
                </p>
            </section>

            <section className="about-section about-contact-section">
                <h2>Get In Touch</h2>
                <p>We are based in <strong>Srinagar, Jammu and Kashmir, India</strong> and deliver free across India.</p>
                <div className="about-contact-grid">
                    <div className="about-contact-item">
                        <Icon name="fa-whatsapp" />
                        <div>
                        <strong>WhatsApp</strong>
                        <a href="https://wa.me/919320622451" target="_blank" rel="noopener noreferrer" onClick={() => {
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
                            <a href="https://www.instagram.com/wular.sports" target="_blank" rel="noopener noreferrer">@wular.sports</a>
                        </div>
                    </div>
                    <div className="about-contact-item">
                        <Icon name="fa-youtube" />
                        <div>
                            <strong>YouTube</strong>
                            <a href="https://youtube.com/@wularsports" target="_blank" rel="noopener noreferrer">@wularsports</a>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    </div>
);
