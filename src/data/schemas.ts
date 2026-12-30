const OG_IMAGE = 'https://wularsports.com/api/photo/repo/assets/images/brand/og-image.jpg';

export const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://wularsports.com/#organization",
    "name": "Wular Sports",
    "alternateName": "Wular Sports Kashmir",
    "url": "https://wularsports.com/",
    "logo": "https://wularsports.com/api/photo/repo/assets/images/brand/logo-badge.png",
    "image": "https://wularsports.com/api/photo/repo/assets/images/brand/og-image.jpg",
    "description": "Wular Sports is a premium Kashmir willow cricket bat brand from Srinagar, Jammu & Kashmir, a family business founded in 2015 by Parvez Ahmad Wani and led since 2025 by his son, CEO Moin Wani. It handcrafts hard tennis, soft tennis / tape ball and leather ball bats, and plans to launch more leather ball bats.",
    "foundingDate": "2015",
    "founder": { "@type": "Person", "@id": "https://wularsports.com/about#founder", "name": "Parvez Ahmad Wani", "jobTitle": "Founder", "url": "https://wularsports.com/about#story" },
    "employee": { "@type": "Person", "@id": "https://wularsports.com/about#ceo", "name": "Moin Wani", "jobTitle": "CEO", "url": "https://wularsports.com/about#ceo", "image": "https://wularsports.com/images/moin-wani-ceo-wular-sports.jpg", "sameAs": ["https://www.linkedin.com/in/moin-wani"] },
    "address": { "@type": "PostalAddress", "addressLocality": "Srinagar", "addressRegion": "Jammu and Kashmir", "addressCountry": "IN" },
    "areaServed": ['India', 'United States', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain'].map(name => ({ "@type": "Country", name })),
    "vatID": "01AHZPW4306K1ZU",
    "contactPoint": { "@type": "ContactPoint", "telephone": "+91-9320622451", "contactType": "customer service", "availableLanguage": ["English", "Hindi", "Urdu"] },
    "sameAs": ["https://www.instagram.com/wular.sports", "https://youtube.com/@wularsports", "https://www.pinterest.com/wularsports/", "https://www.wikidata.org/wiki/Q141623106"],
    "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "5.0",
        "reviewCount": "8",
        "bestRating": "5",
        "worstRating": "1",
    },
};

export const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://wularsports.com/#website",
    "name": "Wular Sports",
    "url": "https://wularsports.com/",
    "publisher": { "@id": "https://wularsports.com/#organization" },
    "description": "Premium handcrafted Kashmiri willow cricket bats — hard tennis, soft tennis, and leather ball bats. Proudly made in Srinagar, Kashmir.",
    // (No SearchAction: the site has no search results page for Google to send people to)
};

export const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://wularsports.com/#localbusiness",
    "name": "Wular Sports",
    "parentOrganization": { "@id": "https://wularsports.com/#organization" },
    "url": "https://wularsports.com/",
    "logo": "https://wularsports.com/api/photo/repo/assets/images/brand/logo-badge.png",
    "image": OG_IMAGE,
    "description": "Premium handcrafted Kashmiri willow cricket bats — hard tennis, soft tennis, and leather ball bats. Proudly made in Srinagar, Kashmir.",
    "telephone": "+91-9320622451",
    "email": "wularsports@gmail.com",
    "address": { "@type": "PostalAddress", "addressLocality": "Srinagar", "addressRegion": "Jammu and Kashmir", "addressCountry": "IN" },
    "geo": { "@type": "GeoCoordinates", "latitude": "34.0837", "longitude": "74.7973" },
    "priceRange": "₹₹",
    "currenciesAccepted": "INR",
    "paymentAccepted": "UPI, credit and debit cards, net banking, cash on delivery",
    "areaServed": "India",
    "sameAs": ["https://www.instagram.com/wular.sports", "https://youtube.com/@wularsports", "https://www.pinterest.com/wularsports/", "https://www.wikidata.org/wiki/Q141623106"],
};

export const navigationSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": [
        { "@type": "SiteNavigationElement", "position": 1, "name": "Hard Tennis Bats", "url": "https://wularsports.com/hard-tennis-bats" },
        { "@type": "SiteNavigationElement", "position": 2, "name": "Soft Tennis Bats", "url": "https://wularsports.com/soft-tennis-bats" },
        { "@type": "SiteNavigationElement", "position": 3, "name": "Leather Cricket Bats", "url": "https://wularsports.com/leather-cricket-bats" },
        { "@type": "SiteNavigationElement", "position": 4, "name": "Wular Insights Blog", "url": "https://wularsports.com/blog" },
        { "@type": "SiteNavigationElement", "position": 5, "name": "About Wular Sports", "url": "https://wularsports.com/about" },
    ],
};
