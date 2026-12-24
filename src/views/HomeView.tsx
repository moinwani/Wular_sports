import { FC, useRef, RefObject } from 'react';
import Link from 'next/link';
import { Hero } from '../components/home/Hero';
import { Catalog } from '../components/product/Catalog';
import { VideoTestimonials } from '../components/home/VideoTestimonials';
import { Customization } from '../components/checkout/Customization';
import { About } from '../components/home/About';
import { SEOHead } from '../components/common/SEOHead';
import { organizationSchema, localBusinessSchema, navigationSchema, webSiteSchema } from '../data/schemas';
import { ProductFull } from '../types';
import { useCatalog } from '../context/CatalogContext';
import { faqSchema, Guide, homeFaq } from '../lib/seoContent';
import { countryAlternates } from '../lib/usaRegion';

interface HomeViewProps {
    onShopCollectionClick: () => void;
    onAddToCart: (product: ProductFull, size: string | null) => void;
    onImageClick: (images: string[], startIndex: number) => void;
    onWatchVideo: (url: string, ref: RefObject<HTMLButtonElement>) => void;
    /** Buying guides linked near the foot of the page */
    guides?: Guide[];
}

export const HomeView: FC<HomeViewProps> = ({ onShopCollectionClick, onAddToCart, onImageClick, onWatchVideo, guides }) => {
    const catalogRef = useRef<HTMLElement>(null);

    // Kashmir willow questions, answered with live prices — shown at the foot of
    // the page and given to Google as FAQ data
    const { products } = useCatalog();
    const faq = homeFaq(products);

    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            organizationSchema,
            localBusinessSchema,
            webSiteSchema,
            navigationSchema,
            faqSchema(faq),
        ]
    };

    return (
        <div className="home-page">
            <SEOHead
                title="Handcrafted Kashmir Willow Cricket Bats | Wular Sports"
                description="Handcrafted Kashmir willow cricket bats made in Srinagar — hard tennis, soft tennis and leather ball bats. Free delivery across India."
                keywords="kashmiri willow cricket bat, hard tennis bat Kashmir, soft tennis bat buy online, leather cricket bat Kashmir, scoop bat, non-scoop bat, buy cricket bat India, Wular Sports"
                ogType="website"
                canonicalUrl="https://wularsports.com"
                alternates={countryAlternates('/')}
                structuredData={structuredData}
            />
            <Hero onShopCollectionClick={onShopCollectionClick} />
            <Catalog ref={catalogRef} onAddToCart={onAddToCart} onImageClick={onImageClick} onWatchVideo={onWatchVideo} />
            <VideoTestimonials />
            <Customization />
            <About />
            <section className="category-extra category-faq home-faq">
                <div className="container">
                    <h2>Kashmir willow cricket bats: common questions</h2>
                    {faq.map(f => (
                        <details key={f.question} className="blog-faq__item">
                            <summary>{f.question}</summary>
                            <p>{f.answer}</p>
                        </details>
                    ))}
                </div>
            </section>
            {guides && guides.length > 0 && (
                <section className="category-extra category-guides">
                    <div className="container">
                        <h2>Cricket bat buying guides</h2>
                        <ul>
                            {guides.map(g => <li key={g.id}><Link href={`/blog/${g.id}`}>{g.title}</Link></li>)}
                        </ul>
                    </div>
                </section>
            )}
            <p className="home-usa-link"><Link href="/usa">Buying from the USA?</Link></p>
        </div>
    );
};
