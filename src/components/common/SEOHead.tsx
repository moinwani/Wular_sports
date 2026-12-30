import Head from 'next/head';
import { FC } from 'react';
import { sitePhotoUrl } from '../../services/githubService';

/** JSON-LD inside <script>: escape "<" so text like "</script>" in a product
 *  description or post can never end the script tag early */
const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');

interface SEOHeadProps {
    title?: string;
    description?: string;
    keywords?: string;
    ogImage?: string;
    /** What the share photo shows */
    imageAlt?: string;
    ogType?: 'website' | 'product' | 'article';
    canonicalUrl?: string;
    structuredData?: object;
    robots?: string;
    /** Open Graph language_COUNTRY; Indian English unless a page is for another country */
    locale?: string;
    /** The same page for other countries */
    alternates?: { hrefLang: string; href: string }[];
    /** Article dates/section for blog posts (Open Graph article tags) */
    article?: { publishedTime?: string; modifiedTime?: string; section?: string; author?: string };
    /** Price of the bat on this page (read by Pinterest, Facebook and AI shopping tools) */
    price?: { amount: number; currency: string };
}

export const SEOHead: FC<SEOHeadProps> = ({
    title = 'Wular Sports — Handcrafted Kashmiri Willow Cricket Bats',
    description = 'Buy premium handcrafted Kashmiri willow cricket bats online. Hard tennis, soft tennis & leather ball bats made in Srinagar, Kashmir. Free delivery across India.',
    keywords = 'kashmiri willow cricket bat, hard tennis bat Kashmir, soft tennis bat buy online, leather cricket bat Kashmir, scoop bat, Wular Sports',
    ogImage = 'assets/images/brand/og-image.jpg',
    imageAlt,
    ogType = 'website',
    canonicalUrl,
    structuredData,
    // Search and AI answers may show our photos large and quote as much text as they need
    robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    locale = 'en_IN',
    alternates,
    article,
    price,
}) => {
    // Share previews (WhatsApp, Facebook, X) need a full https:// address —
    // photos uploaded from the admin panel are stored as /api/photo/… paths
    const image = sitePhotoUrl(ogImage);
    return (
    <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords} />
        <meta name="author" content="Wular Sports" />
        <meta name="robots" content={robots} />

        <meta property="og:type" content={ogType} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        {imageAlt && <meta property="og:image:alt" content={imageAlt} />}
        <meta property="og:site_name" content="Wular Sports" />
        <meta property="og:locale" content={locale} />
        {/* Bing reads the country of a page from this tag */}
        {locale !== 'en_IN' && <meta httpEquiv="content-language" content={locale.toLowerCase().replace('_', '-')} />}
        {article?.publishedTime && <meta property="article:published_time" content={article.publishedTime} />}
        {article?.modifiedTime && <meta property="article:modified_time" content={article.modifiedTime} />}
        {article?.section && <meta property="article:section" content={article.section} />}
        {article?.author && <meta property="article:author" content={article.author} />}
        {price && <meta property="product:price:amount" content={String(price.amount)} />}
        {price && <meta property="product:price:currency" content={price.currency} />}
        {price && <meta property="product:availability" content="in stock" />}
        {price && <meta property="product:condition" content="new" />}
        {price && <meta property="product:brand" content="Wular Sports" />}
        {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        {imageAlt && <meta name="twitter:image:alt" content={imageAlt} />}

        {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
        {alternates?.map(a => <link key={a.hrefLang} rel="alternate" hrefLang={a.hrefLang} href={a.href} />)}

        {structuredData && (
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
            />
        )}
    </Head>
    );
};
