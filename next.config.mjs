import { readFileSync } from 'fs';
/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'cdn.jsdelivr.net' },
            // Product photos uploaded from the admin panel
            { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
            // YouTube thumbnails on the reviews strip — resized, WebP, cached a month (YouTube's own cache is 2h)
            { protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' },
        ],
        formats: ['image/webp', 'image/avif'],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
        // Photo links carry a fingerprint (?v=…) or are unique uploads, so a
        // resized photo can be kept for a month instead of being redone every minute
        minimumCacheTTL: 2678400,
        // Show resized photos as images, not as a file download (Next's default is
        // 'attachment', which made AI tools and some apps treat them as downloads)
        contentDispositionType: 'inline',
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
            "connect-src 'self' https://accounts.google.com https://*.firebaseio.com https://*.googleapis.com https://api.razorpay.com https://*.clarity.ms https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://script.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.facebook.com https://bzrcdn.openai.com https://bzr.openai.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://google.com https://pagead2.googlesyndication.com https://www.google.co.in",
            "media-src 'self' https://cdn.jsdelivr.net",
        ].join('; ');

        return [
            {
                // Font files never change under the same name
                source: '/fonts/:file*',
                headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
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
