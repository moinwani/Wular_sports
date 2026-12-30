import { readFileSync } from 'fs';

/** Vercel says in this header which country a visitor is in */
const inCountry = code => ({ type: 'header', key: 'x-vercel-ip-country', value: code });
/** Set in the browser when a visitor picks another country's shop by hand (chooseShop in src/lib/usaRegion.ts) */
const pickedNoShop = { type: 'cookie', key: 'ws_shop' };

/**
 * Visitors in a Gulf country go straight to their own country's shop, so nobody
 * there sees another country's prices: from the main shop, the US shop and the
 * shops of the other Gulf countries, and from a bat to the same bat. Articles,
 * policies and checkouts stay open to everyone. This is only for a page opened
 * from outside (Google, Instagram, a shared link); inside the site it is up to
 * src/components/usa/AbroadVisitor.tsx.
 */
const GULF = JSON.parse(readFileSync(new URL('./src/data/gulfShops.json', import.meta.url), 'utf8'));
const BAT = ':id((?!(?:guides|checkout|thank-you)$)[^/]+)';
const gulfRedirects = GULF.shops.flatMap(({ id, path }) => {
    const others = GULF.shops.filter(s => s.id !== id).map(s => s.path.slice(1)).join('|');
    return [
        ...Object.entries(GULF.pages).map(([page, section]) => [page, path + section]),
        ['/category/:slug*', path],
        [`/(product|usa)/${BAT}`, `${path}/:id`],
        [`/(${others})`, path],
        [`/(${others})/${BAT}`, `${path}/:id`],
        ['/shop', path],
    ].map(([source, destination]) => ({ source, destination, has: [inCountry(id.toUpperCase())], missing: [pickedNoShop], permanent: false }));
});

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    images: {
        // Photos are resized WITHOUT Vercel Image Optimization (metered on the free
        // plan): repo photos are resized at build time (scripts/resize-images.mjs →
        // public/img), admin uploads by /api/photo/products?w=… — see the loader.
        // deviceSizes + imageSizes must match WIDTHS in the loader and the script.
        loader: 'custom',
        loaderFile: './src/utils/imageLoader.ts',
        deviceSizes: [640, 828, 1200, 1600],
        imageSizes: [128, 256, 384],
    },
    async rewrites() {
        // Repo photos are served from the site itself (not jsDelivr), so the GitHub
        // repo can be private: /assets/images/<file> → a 1200px copy made at build
        // time (see /api/photo/repo and scripts/resize-images.mjs)
        const photos = [{ source: '/assets/images/:path*', destination: '/api/photo/repo/assets/images/:path*' }];
        return {
            // /sitemap.xml is the address submitted in Search Console: serve the live list
            // of every page there, ahead of the build's own file (12 fixed pages only)
            beforeFiles: [{ source: '/sitemap.xml', destination: '/server-sitemap.xml' }],
            afterFiles: photos,
            fallback: [],
        };
    },
    async redirects() {
        // Blog posts taken off the site → the post that replaced each one
        const retired = JSON.parse(readFileSync(new URL('./src/data/retiredPosts.json', import.meta.url), 'utf8'));
        return [
            ...Object.entries(retired).map(([from, to]) => ({ source: `/blog/${from}`, destination: to, permanent: true })),
            {
                // One address for Google: www.wularsports.com → wularsports.com (permanent).
                // /api is left alone so payment webhooks posted to the www address keep working.
                source: '/:path((?!api/).*)',
                has: [{ type: 'host', value: 'www.wularsports.com' }],
                destination: 'https://wularsports.com/:path',
                permanent: true,
            },
            {
                // The old test address (still linked from our GitHub page) → wularsports.com,
                // so those links count for the real site. /api and /admin are left alone.
                source: '/:path((?!api/|admin).*)',
                has: [{ type: 'host', value: 'wular-sports.vercel.app' }],
                destination: 'https://wularsports.com/:path',
                permanent: true,
            },
            ...gulfRedirects,
            // One link for everyone, such as in the Instagram profile: it opens the shop of the visitor's country
            { source: '/shop', destination: '/usa', has: [inCountry('US')], missing: [pickedNoShop], permanent: false },
            { source: '/shop', destination: '/', permanent: false },
            // TEMPORARY, only for a preview: the Gulf rules, for visitors from the USA
            { source: '/shop-check', destination: '/api/shop-check#leather', has: [inCountry('US')], missing: [pickedNoShop], permanent: false },
            { source: `/shop-check/(product|usa)/${BAT}`, destination: '/usa/:id', has: [inCountry('US')], missing: [pickedNoShop], permanent: false },
        ];
    },
    async headers() {
        const csp = [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' https://*.clarity.ms https://apis.google.com https://accounts.google.com https://checkout.razorpay.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://*.googletagmanager.com https://*.google-analytics.com https://connect.facebook.net https://bzrcdn.openai.com https://www.gstatic.com https://ssl.gstatic.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com",
            // accounts.google.com: Google sign-in (One Tap, "Sign in with Google" on checkout and admin)
            // needs its stylesheet, its iframe and its status check — all three were blocked before
            "style-src 'self' 'unsafe-inline' https://accounts.google.com https://fonts.googleapis.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net",
            "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com",
            "img-src 'self' data: blob: https://cdn.jsdelivr.net https://*.public.blob.vercel-storage.com https://*.clarity.ms https://i.ytimg.com https://*.google-analytics.com https://*.googletagmanager.com https://www.facebook.com https://bzr.openai.com https://www.gstatic.com https://ssl.gstatic.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://www.google.co.in",
            // www.google.com: the Google Customer Reviews survey opt-in on the order confirmation page
            "frame-src 'self' https://www.google.com https://accounts.google.com https://www.youtube.com https://api.razorpay.com https://*.googletagmanager.com https://td.doubleclick.net",
            // Google Ads (Google tag GTM-PMX4WSX4 / AW-18597608223) reports visits and conversions to
            // googleadservices.com, doubleclick.net and google.com (Google's CSP guide for Google Ads)
            // *.analytics.google.com: Google Analytics 4 also sends data there (Google's own CSP guide)
            // lumberjack.razorpay.com: Razorpay's own log of what happens in the payment window
            "connect-src 'self' https://accounts.google.com https://*.firebaseio.com https://*.googleapis.com https://api.razorpay.com https://lumberjack.razorpay.com https://*.clarity.ms https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://script.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.facebook.com https://bzrcdn.openai.com https://bzr.openai.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://google.com https://pagead2.googlesyndication.com https://www.google.co.in",
            "media-src 'self' https://cdn.jsdelivr.net",
        ].join('; ');

        return [
            {
                // Tells the browser which Gulf country the visitor is in (homeShop in
                // src/lib/usaRegion.ts). Visitors anywhere else don't get this cookie
                source: '/((?!_next/|api/|img/|fonts/|pin/).*)',
                has: [inCountry(`(?<country>${GULF.shops.map(s => s.id.toUpperCase()).join('|')})`)],
                headers: [{ key: 'Set-Cookie', value: 'ws_where=:country; Path=/; Max-Age=7200; SameSite=Lax; Secure' }],
            },
            {
                // TEMPORARY, only for a preview: the cookie rule, for visitors from the USA
                source: '/shop-check-cookie',
                has: [inCountry('(?<country>US|CA)')],
                headers: [{ key: 'Set-Cookie', value: 'ws_check=:country; Path=/shop-check-cookie; Max-Age=60; SameSite=Lax; Secure' }],
            },
            {
                // Font files never change under the same name
                source: '/fonts/:file*',
                headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
            },
            {
                // Resized photos (scripts/resize-images.mjs): links carry the photo's
                // fingerprint (?v=…), so a replaced photo gets a new link
                source: '/img/:file*',
                headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
            },
            {
                // PIN code → city and state lists for the checkout (public/pin); they change rarely
                source: '/pin/:file*',
                headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
            },
            {
                source: '/(.*)',
                headers: [
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
                    { key: 'Content-Security-Policy', value: csp },
                    { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
                ],
            },
        ];
    },
};

export default nextConfig;
