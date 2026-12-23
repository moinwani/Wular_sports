/**
 * Which pages belong to the US shop. Kept apart from usa.ts because the header,
 * menu and footer load on every page and need only this.
 */
export const isUsaPath = (pathname: string) => pathname === '/usa' || pathname.startsWith('/usa/');

/** The US shop's own menu, so a buyer there never lands on a rupee page by accident */
export const USA_NAV = [
    { href: '/usa#leather', label: 'Leather' },
    { href: '/usa#hard-tennis', label: 'Hard Tennis' },
    { href: '/usa#tape-ball', label: 'Tape Ball' },
];

/** Tells Google that a bat's Indian page and US page are the same bat for two countries */
export const usaAlternates = (id: string) => [
    { hrefLang: 'en-IN', href: `https://wularsports.com/product/${id}` },
    { hrefLang: 'en-US', href: `https://wularsports.com/usa/${id}` },
    { hrefLang: 'x-default', href: `https://wularsports.com/product/${id}` },
];
