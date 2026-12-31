import { readFileSync } from 'fs';

/** Vercel says in this header which country a visitor is in */
const inCountry = code => ({ type: 'header', key: 'x-vercel-ip-country', value: code });
/**
 * A visitor stays where they are if they picked a shop by hand (chooseShop in
 * src/lib/usaRegion.ts), or if the link names one: "?shop=in". The links in our
 * Google shopping feeds do. Google wants those pages to be the same for everyone,
 * in the currency of the feed, wherever they are opened.
 */
const pickedNoShop = [{ type: 'cookie', key: 'ws_shop' }, { type: 'query', key: 'shop' }];

/**
 * Visitors in the USA and in the Gulf countries get their own country's shop
 * while the page is still loading, so nobody there sees another country's
 * prices: in place of the main shop and the shops of the other countries, and
 * for a bat the same bat. General articles, policies and checkouts stay open to
 * everyone. This is for a page opened from outside (Google, Instagram, a shared
 * link); inside the site it is up to src/components/usa/AbroadVisitor.tsx.
 */
const read = file => JSON.parse(readFileSync(new URL(`./src/data/${file}.json`, import.meta.url), 'utf8'));
const GULF = read('gulfShops');
const USA = read('usaPages');
const BAT = ':id((?!(?:guides|checkout|thank-you)$)[\\w.-]+)';
const pathsOf = shops => shops.map(s => s.path.slice(1)).join('|');

const gulfRedirects = GULF.shops.flatMap(({ id, path }) => {
    const others = pathsOf(GULF.shops.filter(s => s.id !== id));
    return [
        ...Object.entries(GULF.pages).map(([page, section]) => [page, path + section]),
        ['/category/:slug*', path],
        [`/(product|usa)/${BAT}`, `${path}/:id`],
        [`/(${others})`, path],
        [`/(${others})/${BAT}`, `${path}/:id`],
        ['/shop', path],
    ].map(([source, destination]) => ({ source, destination, has: [inCountry(id.toUpperCase())], missing: pickedNoShop, permanent: false }));
});

/**
 * In the USA this is for people only. Google's crawler and most AI assistants
 * visit from the USA: moved along, they would lose sight of the Indian pages,
 * and those would drop out of Google in India. So a robot always gets the page
 * it asks for. Browsers say that somebody is opening a page (sec-fetch-dest),
 * simple robots don't; robots that work with a real browser say who they are
 * (user-agent: "compatible; …Bot", with a web address) or sign their visits
 * (signature-agent).
 */
const notRobots = [
    { type: 'header', key: 'user-agent', value: '.*(?:compatible;|http|[Bb]ot|[Cc]rawl|[Ss]pider|[Pp]review|Google-|-Google|GoogleOther|GoogleAgent|-User/|facebookexternal|meta-external|Lighthouse|Headless).*' },
    { type: 'header', key: 'signature-agent' },
];
const peopleInUsa = {
    has: [inCountry('US'), { type: 'header', key: 'sec-fetch-dest', value: 'document' }],
    missing: [...pickedNoShop, ...notRobots],
};
/** [page, the US page in its place, the page as the visitor asked for it] */
const usaPages = [
    ...Object.entries({ ...USA.twins, ...USA.closest }).map(([page, usPage]) => [page, usPage, page]),
    ['/category/:slug([\\w-]+)', '/usa', '/category/:slug'],
    [`/:shop(product|${pathsOf(GULF.shops)})/${BAT}`, '/usa/:id', '/:shop/:id'],
    [`/:shop(${pathsOf(GULF.shops)})`, '/usa', '/:shop'],
    ['/shop', '/usa', '/shop'],
];
const usaRedirects = usaPages.map(([source, destination]) => ({ source, destination, ...peopleInUsa, permanent: false }));

/** Pages, not the files they are made of */
const ANY_PAGE = '/((?!_next/|api/|img/|fonts/|pin/).*)';
const setCookie = (name, value, seconds) => ({ key: 'Set-Cookie', value: `${name}=${value}; Path=/; Max-Age=${seconds}; SameSite=Lax; Secure` });
/**
 * ws_where tells the browser which country the server saw the visitor in
 * (homeShop in src/lib/usaRegion.ts). Visitors in India and in countries without
 * a shop of their own don't get it. ws_asked names the page that a US page took
 * the place of: somebody whose clock says India gets it back (pages/_document.tsx).
 * One answer may keep only its last cookie, so ws_asked comes last; the US page
 * that follows sets ws_where.
 */
const countryCookies = [
    { source: ANY_PAGE, has: [inCountry(`(?<country>${GULF.shops.map(s => s.id.toUpperCase()).join('|')})`)], headers: [setCookie('ws_where', ':country', 7200)] },
    { source: ANY_PAGE, has: [inCountry('US')], missing: notRobots, headers: [setCookie('ws_where', 'US', 7200)] },
    ...usaPages.map(([source, , asked]) => ({ source, ...peopleInUsa, headers: [setCookie('ws_asked', asked, 300)] })),
];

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
        return [
            ...Object.entries(read('retiredPosts')).map(([from, to]) => ({ source: `/blog/${from}`, destination: to, permanent: true })),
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
            ...usaRedirects,
            // One link for everyone, such as in the Instagram profile: it opens the shop of the visitor's country
            { source: '/shop', destination: '/usa', has: [inCountry('US')], missing: pickedNoShop, permanent: false },
            { source: '/shop', destination: '/', permanent: false },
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
            ...countryCookies,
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
                // Bat photos under their own names, for search engines, link previews and AI
                // tools (src/lib/photos.ts). No fingerprint: the address stays the same for good
                source: '/photos/:file*',
                headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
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
