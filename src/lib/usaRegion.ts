import GULF from '../data/gulfShops.json';
import USA from '../data/usaPages.json';

/**
 * The shops abroad: the USA (/usa) and six Gulf countries (/uae, /saudi-arabia,
 * /qatar, /kuwait, /oman, /bahrain), each with its own money. This file says
 * which pages belong to which shop, which page is the same page in another
 * shop, and which shop a visitor belongs to. Prices and texts are in usa.ts and
 * gulf.ts; this is apart because it loads on every page of the site.
 */
export type GulfId = 'ae' | 'sa' | 'qa' | 'kw' | 'om' | 'bh';
/** The shops abroad */
export type AbroadId = 'us' | GulfId;
/** 'in' is the main site, in rupees */
export type ShopId = 'in' | AbroadId;

/** `country` is how orders and the checkout write it, `zone` the clock there. next.config.mjs reads the same file */
export interface GulfPlace { id: GulfId; path: string; country: string; name: string; zone: string }
export const GULF_SHOPS = GULF.shops as GulfPlace[];

export const isUsaPath = (pathname: string) => pathname === '/usa' || pathname.startsWith('/usa/');
const gulfShopAt = (pathname: string): GulfPlace | undefined =>
    GULF_SHOPS.find(s => pathname === s.path || pathname.startsWith(`${s.path}/`));
/** The shop a page belongs to. Articles, policies and the rest of the main site: 'in' */
export const shopAt = (pathname: string): ShopId => (isUsaPath(pathname) ? 'us' : gulfShopAt(pathname)?.id || 'in');
/** Its language, for <html lang>: "en-US", "en-AE" */
export const pageLang = (pathname: string): string => {
    const shop = shopAt(pathname);
    return shop === 'in' ? 'en' : `en-${shop.toUpperCase()}`;
};

/** Delivery to any US state, per bat, in US dollars (set by the owner, December 2026) */
export const USA_DELIVERY_USD = 30;
/** The USA in the country list at checkout and on orders */
export const USA_COUNTRY = 'United States';

/** The US shop's own menu, so a buyer there never lands on a rupee page by accident */
export const USA_NAV = [
    { href: '/usa/leather-cricket-bats', label: 'Leather' },
    { href: '/usa/hard-tennis-bats', label: 'Hard Tennis' },
    { href: '/usa/tape-ball-bats', label: 'Tape Ball' },
];
export const USA_GUIDES_PATH = '/usa/guides';

export interface ShopMenu { home: string; name: string; short: string; links: { href: string; label: string }[]; guides?: string; countries?: string }
/** The menu of a shop abroad (null for the main one) */
export const shopMenu = (shop: ShopId): ShopMenu | null => {
    if (shop === 'us') return { home: '/usa', name: 'USA', short: 'US', links: USA_NAV, guides: USA_GUIDES_PATH };
    const gulf = GULF_SHOPS.find(s => s.id === shop);
    return gulf ? {
        home: gulf.path,
        name: gulf.name,
        short: gulf.name,
        links: [
            { href: `${gulf.path}#hard-tennis`, label: 'Hard Tennis' },
            { href: `${gulf.path}#tape-ball`, label: 'Tape Ball' },
            { href: `${gulf.path}#leather`, label: 'Leather' },
        ],
        countries: `${gulf.path}#countries`,
    } : null;
};

/** "US", "UAE", "Saudi Arabia": as in "your US order" and "UAE shop" */
export const shopShort = (shop: AbroadId): string => (shop === 'us' ? 'US' : GULF_SHOPS.find(s => s.id === shop)!.name);

/** The shop abroad that sends to this country, written as on orders and in the country list at checkout */
export const shopFor = (country?: string): AbroadId | undefined =>
    country === USA_COUNTRY ? 'us' : GULF_SHOPS.find(s => s.country === country)?.id;
/** The two-letter code of a country on an order, for ad reports. Our shop ids are those codes; undefined where we have no shop */
export const isoCountry = (country?: string): ShopId | undefined => (!country || /india/i.test(country) ? 'in' : shopFor(country));

/**
 * Indian page → its US version (src/data/usaPages.json, which next.config.mjs
 * reads too). Google is told about each pair (hreflang), so searchers in the
 * USA are shown the US page and everyone else the Indian one, and the two never
 * compete. Bat pages (/product/x → /usa/x) are not listed.
 */
const US_TWIN: Record<string, string> = USA.twins;
const INDIAN_TWIN = Object.fromEntries(Object.entries(US_TWIN).map(([indian, us]) => [us, indian]));
/**
 * What visitors in the USA see in place of an Indian page: its US version, or
 * for pages that have none ("closest" in the same file) the US page that answers
 * the same question. Google is not told about those: it wants true pairs only.
 */
const US_PAGES: Record<string, string> = { ...US_TWIN, ...USA.closest };

/** The bat a page is about, whichever shop the page is in */
const BAT_PAGE = new RegExp(`^(?:/product|/usa|${GULF_SHOPS.map(s => s.path).join('|')})/(?!(?:guides|checkout|thank-you)$)([^/]+)$`);
const GULF_PAGES: Record<string, string> = GULF.pages;
const batOn = (path: string): string | undefined => (path in GULF_PAGES ? undefined : path.match(BAT_PAGE)?.[1]);

/** This page in another shop: the same bat, or that shop's first page */
export const samePageIn = (shop: ShopId, path: string): string => {
    const bat = batOn(path);
    if (shop === 'in') return bat ? `/product/${bat}` : '/';
    const home = shop === 'us' ? '/usa' : GULF_SHOPS.find(s => s.id === shop)!.path;
    return bat ? `${home}/${bat}` : home;
};

/** Every shop's page about this bat: /product/x, /usa/x, /uae/x … */
export const batPages = (id: string): string[] =>
    (['in', 'us', ...GULF_SHOPS.map(s => s.id)] as ShopId[]).map(shop => samePageIn(shop, `/product/${id}`));

/**
 * The page of a visitor's own shop that takes the place of a page with another
 * country's prices. undefined: there is none (general articles, policies), or
 * the page is part of an order.
 */
const ownPageFor = (shop: AbroadId, path: string): string | undefined => {
    if (shop === 'us' && path in US_PAGES) return US_PAGES[path];
    if (shop !== 'us' && path in GULF_PAGES) return samePageIn(shop, '/') + GULF_PAGES[path];
    return batOn(path) || path.startsWith('/category/') || GULF_SHOPS.some(s => s.path === path) ? samePageIn(shop, path) : undefined;
};

/** hreflang links for a page and its versions for other countries (none if it has no other version) */
export const countryAlternates = (path: string) => {
    const indian = isUsaPath(path) ? INDIAN_TWIN[path] : path;
    const us = indian && (indian.startsWith('/product/') ? samePageIn('us', indian) : US_TWIN[indian]);
    if (!us) return undefined;
    const url = (p: string) => `https://wularsports.com${p === '/' ? '' : p}`;
    // The Gulf shops have a first page and a page for every bat
    const inGulf = indian === '/' || !!batOn(indian);
    return [
        { hrefLang: 'en-IN', href: url(indian) },
        { hrefLang: 'en-US', href: url(us) },
        ...(inGulf ? GULF_SHOPS.map(s => ({ hrefLang: `en-${s.id.toUpperCase()}`, href: url(samePageIn(s.id, indian)) })) : []),
        { hrefLang: 'x-default', href: url(indian) },
    ];
};

/** Cookies, because the server reads them too: the country it saw the visitor in (if it has its own shop), and the shop they picked */
const cookie = (name: string): string => {
    try { return document.cookie.match(new RegExp(`(?:^|; )${name}=(\\w+)`))?.[1].toLowerCase() || ''; } catch { return ''; }
};
const isShop = (id: string): id is ShopId => id === 'in' || id === 'us' || GULF_SHOPS.some(s => s.id === id);

/** The clock of a device → its shop. India's clock has two names */
export const CLOCKS: Record<string, ShopId> = {
    'Asia/Kolkata': 'in',
    'Asia/Calcutta': 'in',
    ...Object.fromEntries(GULF_SHOPS.map(s => [s.zone, s.id])),
};

/**
 * The shop of the country a visitor is in. The server sees the country of the
 * internet connection (ws_where, set in next.config.mjs). A Gulf address decides.
 * With a US address the clock is asked too: company networks and VPNs make many
 * people in India and the Gulf look as if they were in the USA. Ask only in the
 * browser: the page itself is the same for everyone, Google included.
 */
let home: ShopId | undefined; // kept, because the cookie may run out while the page stays open
export const homeShop = (): ShopId => {
    if (home) return home;
    const seen = cookie('ws_where');
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* old browser */ }
    home = isShop(seen) && seen !== 'us' ? seen : CLOCKS[zone] || (seen === 'us' ? 'us' : 'in');
    return home;
};

/** A link can name its shop: "?shop=in", as in our Google shopping feeds (see next.config.mjs). It counts for this visit */
function shopInLink(): ShopId | '' {
    try {
        const id = new URLSearchParams(window.location.search).get('shop') || '';
        return isShop(id) ? id : '';
    } catch { return ''; }
}

/** The shop a visitor picked by hand: some buy a bat for family in India. Remembered for 30 days, unless it is the one they get anyway */
let picked: ShopId | '' = shopInLink(); // for this visit, in case the browser keeps no cookies
export const chooseShop = (shop: ShopId) => {
    picked = shop;
    // The server goes by the address alone, so a shop that only the clock points to is remembered as well
    const days = shop === homeShop() && shop === (cookie('ws_where') || 'in') ? 0 : 30;
    try { document.cookie = `ws_shop=${shop}; Path=/; Max-Age=${days * 86400}; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`; } catch { /* no cookies */ }
};

/** Whose prices this visitor sees: their own country's, or the shop they picked */
export const visitorShop = (): ShopId => {
    if (homeShop() === 'in') return 'in';
    const pick = picked || cookie('ws_shop');
    return isShop(pick) ? pick : homeShop();
};

/** Where a tap on something that leads to `path` takes this visitor: the same page in their own shop */
export const visitorPath = (path: string): string => {
    const shop = visitorShop();
    return (shop !== 'in' && ownPageFor(shop, path)) || path;
};
