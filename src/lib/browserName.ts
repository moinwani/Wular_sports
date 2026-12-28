/**
 * Which browser a buyer was in, from the browser's own description of itself.
 * Pages opened inside another app (Instagram, Facebook) come first: Razorpay
 * says its payment window can fail to open there.
 */
const BROWSERS: [RegExp, string][] = [
    [/Instagram/, 'Inside Instagram'],
    [/FBAN|FBAV|FB_IAB/, 'Inside Facebook'],
    [/GSA\//, 'Google app'],
    [/; wv\)/, 'Inside another app'],
    [/SamsungBrowser/, 'Samsung Internet'],
    [/OPR\/|Opera/, 'Opera'],
    [/Edg/, 'Edge'],
    [/CriOS|Chrome/, 'Chrome'],
    [/FxiOS|Firefox/, 'Firefox'],
    [/Safari/, 'Safari'],
];

const DEVICES: [RegExp, string][] = [
    [/iPhone/, 'iPhone'],
    [/iPad/, 'iPad'],
    [/Android/, 'Android'],
    [/Windows/, 'Windows'],
    [/Macintosh/, 'Mac'],
];

const find = (list: [RegExp, string][], userAgent: string) => list.find(([looks]) => looks.test(userAgent))?.[1] || '';

/** "Inside Instagram", "Chrome"… */
export const browserName = (userAgent: string): string => find(BROWSERS, userAgent) || 'Other';

/** "Inside Instagram, Android" */
export const browserAndDevice = (userAgent: string): string =>
    [browserName(userAgent), find(DEVICES, userAgent)].filter(Boolean).join(', ');
