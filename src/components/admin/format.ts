export const inr = (n: number) => '₹' + Math.round(n || 0).toLocaleString('en-IN');

/** ₹1.2L or ₹45K, for the axis of a chart */
export const inrShort = (n: number) => {
    const v = Math.round(n || 0);
    const cut = (x: number, unit: string) => `₹${x.toFixed(x < 10 && x % 1 ? 1 : 0)}${unit}`;
    return v >= 10000000 ? cut(v / 10000000, 'Cr') : v >= 100000 ? cut(v / 100000, 'L') : v >= 1000 ? cut(v / 1000, 'K') : `₹${v}`;
};

/** "+91 98111 00001"; other countries' numbers stay as typed */
export const phoneText = (raw: string): string => {
    const m = String(raw || '').replace(/[^\d+]/g, '').match(/^(?:\+?91)?(\d{5})(\d{5})$/);
    return m ? `+91 ${m[1]} ${m[2]}` : String(raw || '').trim();
};

/** "3 orders", "1 order" */
export const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;

const toTime = (d: Date | string | number | null | undefined) => (d ? new Date(d).getTime() : NaN);
const startOfDay = (t: number) => new Date(t).setHours(0, 0, 0, 0);

/** "today", "yesterday", "5 days ago", "3 months ago", counted in calendar days */
export const ago = (d: Date | string | number | null | undefined, now = Date.now()): string => {
    const t = toTime(d);
    if (isNaN(t)) return '';
    const days = Math.round((startOfDay(now) - startOfDay(t)) / 86400000);
    if (days <= 0) return 'today';
    if (days === 1) return 'yesterday';
    if (days < 60) return `${days} days ago`;
    if (days < 730) return `${Math.floor(days / 30.4)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
};

/** "28 Dec 2026" */
export const shortDate = (d: Date | string | number | null | undefined) =>
    (isNaN(toTime(d)) ? '' : new Date(d!).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }));

/** "28 Dec, 2:30 pm" (with the year when it isn't this one) */
export const dayAndTime = (d: Date | string | number | null | undefined, now = Date.now()) => {
    if (isNaN(toTime(d))) return '';
    const x = new Date(d!);
    const year = x.getFullYear() === new Date(now).getFullYear() ? undefined : 'numeric' as const;
    return x.toLocaleString('en-IN', { day: 'numeric', month: 'short', year, hour: 'numeric', minute: '2-digit' });
};
