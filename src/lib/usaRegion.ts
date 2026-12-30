/**
 * Which pages belong to the US shop, and which Indian page each one is the US
 * version of. Kept apart from usa.ts because the header, menu and footer load
 * on every page and need only this.
 */
export const isUsaPath = (pathname: string) => pathname === '/usa' || pathname.startsWith('/usa/');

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

/**
 * Indian page → its US version. Google is told about each pair (hreflang), so
 * searchers in the USA are shown the US page and everyone else the Indian one,
 * and the two never compete. Bat pages (/product/x → /usa/x) are not listed.
 */
const US_TWIN: Record<string, string> = {
    '/': '/usa',
    '/leather-cricket-bats': '/usa/leather-cricket-bats',
    '/hard-tennis-bats': '/usa/hard-tennis-bats',
    '/soft-tennis-bats': '/usa/tape-ball-bats',
    '/blog': '/usa/guides',
    '/blog/best-cricket-bat-2027': '/usa/guides/best-cricket-bats',
    '/blog/best-hard-tennis-bat': '/usa/guides/best-hard-tennis-bat',
    '/blog/best-soft-tennis-bat-2027': '/usa/guides/best-tape-ball-bat',
    '/blog/kashmir-willow-leather-bat-buying-guide': '/usa/guides/how-to-choose-a-leather-ball-bat',
    '/blog/best-cricket-bat-for-beginners': '/usa/guides/best-cricket-bat-for-beginners',
    '/blog/cricket-bats-for-teams-academies-tournaments': '/usa/guides/cricket-bats-for-teams',
    '/blog/cricket-bat-gift-guide-personalised': '/usa/guides/cricket-gifts',
    '/blog/choosing-the-right-bat-weight': '/usa/guides/how-heavy-is-a-cricket-bat',
    '/blog/cricket-bat-size-guide-india': '/usa/guides/cricket-bat-size-chart',
    '/blog/breaking-the-willow-myth': '/usa/guides/kashmir-willow-vs-english-willow',
    '/blog/best-scoop-bat-tennis-cricket': '/usa/guides/scoop-cricket-bats',
    '/blog/hard-tennis-vs-soft-tennis-vs-tape-ball-bat-guide': '/usa/guides/leather-hard-tennis-or-tape-ball',
    '/blog/how-to-store-a-cricket-bat': '/usa/guides/cricket-bat-care',
    '/blog/best-bat-for-concrete-matting-cement-pitch': '/usa/guides/cricket-pitches',
};
const INDIAN_TWIN = Object.fromEntries(Object.entries(US_TWIN).map(([indian, us]) => [us, indian]));

/** The US version of an Indian page, if there is one */
export const usaTwinOf = (path: string): string | undefined =>
    path.startsWith('/product/') ? `/usa/${path.slice('/product/'.length)}` : US_TWIN[path];
export const indianTwinOf = (path: string): string | undefined => INDIAN_TWIN[path];

/** Indian pages without a US version, and the US page that comes closest. Not told to Google: it wants true pairs only */
const US_CLOSEST: Record<string, string> = {
    '/collection': '/usa',
    '/tennis-cricket-bats': '/usa/hard-tennis-bats',
};
export const usaPageFor = (path: string): string | undefined => usaTwinOf(path) || US_CLOSEST[path];

/** hreflang links for a page and its version for the other country (none if it has no pair) */
export const countryAlternates = (path: string) => {
    const indian = isUsaPath(path) ? INDIAN_TWIN[path] : path;
    const us = indian && usaTwinOf(indian);
    if (!us) return undefined;
    const url = (p: string) => `https://wularsports.com${p === '/' ? '' : p}`;
    return [
        { hrefLang: 'en-IN', href: url(indian) },
        { hrefLang: 'en-US', href: url(us) },
        { hrefLang: 'x-default', href: url(indian) },
    ];
};

/** Is this browser's clock set to a US time zone? */
const US_ZONES = /^(US\/.+|Pacific\/Honolulu|America\/(New_York|Detroit|Chicago|Menominee|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Indianapolis|Louisville|(Indiana|Kentucky|North_Dakota)\/.+))$/;
export const inUsaTimeZone = (): boolean => {
    try { return US_ZONES.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { return false; }
};

/** The shop a visitor in the USA picked: some buy a bat for family in India */
const SHOP_KEY = 'ws_shop';
let picked = ''; // for this visit, in case the browser can't save it (private mode)
export const chooseShop = (shop: 'in' | 'us') => {
    picked = shop;
    try { localStorage.setItem(SHOP_KEY, shop); } catch { /* private mode */ }
};
const choseIndia = (): boolean => {
    try { return (picked || localStorage.getItem(SHOP_KEY)) === 'in'; } catch { return picked === 'in'; }
};

/**
 * A visitor in the USA who hasn't picked the Indian shop. Ask only in the browser,
 * and never to redirect by itself: Google's crawler visits from the USA too, and
 * would no longer see the Indian pages it shows in India.
 */
export const isUsaVisitor = (): boolean => inUsaTimeZone() && !choseIndia();

/** Where a tap on something that leads to `path` takes this visitor: visitors in the USA get the US page */
export const visitorPath = (path: string): string => (isUsaVisitor() && usaPageFor(path)) || path;
