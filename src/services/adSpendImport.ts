/** Reads an ad report exported from Meta Ads Manager (.csv). Pure functions, no network. */

/** Minimal CSV parser: quoted fields, escaped quotes, CRLF. */
export const parseCsv = (text: string): string[][] => {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;
    const s = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (quoted) {
            if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
            else if (ch === '"') quoted = false;
            else cell += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(cell); cell = ''; }
        else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && s[i + 1] === '\n') i++;
            row.push(cell); cell = '';
            if (row.some(c => c.trim())) rows.push(row);
            row = [];
        } else cell += ch;
    }
    row.push(cell);
    if (row.some(c => c.trim())) rows.push(row);
    return rows;
};

export interface ImportRow { campaignName: string; from: string; to: string; amount: number; results?: number; }
export type ImportLevel = 'campaign' | 'ad set' | 'ad';

const toDay = (v: string): string | null => {
    const t = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
    const dmy = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
    if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    // Local calendar date (toISOString would shift "Oct 5" to Oct 4 in India)
    const d = new Date(t);
    return isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Rows are grouped by campaign name, or (when the report has no campaign column)
 * by ad set name, then ad name. Dates come from "Day" (daily breakdown) or
 * "Reporting starts/ends". Rows for the same name and period are added together;
 * the unnamed totals row Meta puts at the top is skipped.
 */
export const parseMetaExport = (text: string): { rows: ImportRow[]; level?: ImportLevel; error?: string } => {
    const table = parseCsv(text);
    if (table.length < 2) return { rows: [], error: 'The file looks empty.' };
    const head = table[0].map(h => h.trim().toLowerCase());
    const col = (re: RegExp) => head.findIndex(h => re.test(h));
    const hasValues = (i: number) => i >= 0 && table.slice(1).some(r => (r[i] || '').trim());
    const levels: [ImportLevel, number][] = [
        ['campaign', col(/^campaign name$/)],
        ['ad set', col(/^ad set name$/)],
        ['ad', col(/^ad name$/)],
    ];
    const found = levels.find(([, i]) => hasValues(i));
    const cSpend = col(/^amount spent/);
    const cDay = col(/^day$/);
    const cStart = col(/^reporting starts$/);
    const cEnd = col(/^reporting ends$/);
    const cResults = col(/^results$/);
    const cChats = col(/^messaging conversations started$/);
    if (cSpend < 0) return { rows: [], error: 'The “Amount spent” column is missing. Keep it when you export from Ads Manager.' };
    if (!found) return { rows: [], error: 'There’s no “Campaign name”, “Ad set name” or “Ad name” column in this file.' };
    if (cDay < 0 && (cStart < 0 || cEnd < 0)) return { rows: [], error: 'The dates are missing. Keep the “Reporting starts” and “Reporting ends” columns when you export.' };
    const [level, cName] = found;
    const num = (v?: string) => Number(String(v ?? '').replace(/[^\d.]/g, ''));

    const merged = new Map<string, ImportRow>();
    for (const r of table.slice(1)) {
        const name = (r[cName] || '').trim();
        if (!name) continue; // Meta's totals row has no name
        const from = toDay(cDay >= 0 ? r[cDay] || '' : r[cStart] || '');
        const to = toDay(cDay >= 0 ? r[cDay] || '' : r[cEnd] || '');
        const amount = num(r[cSpend]);
        if (!from || !to || !Number.isFinite(amount)) continue;
        // Prefer WhatsApp chats started: "Results" means chats for one campaign and
        // link clicks for another, so adding them up would distort cost per chat
        const rawResults = cChats >= 0 && (r[cChats] || '').trim() ? r[cChats] : cResults >= 0 ? r[cResults] : '';
        const results = (rawResults || '').trim() ? num(rawResults) : NaN;
        const key = `${name.toLowerCase()}|${from}|${to}`;
        const cur = merged.get(key) || { campaignName: name, from, to, amount: 0 };
        cur.amount += amount;
        if (Number.isFinite(results)) cur.results = (cur.results || 0) + results;
        merged.set(key, cur);
    }
    const rows = [...merged.values()].filter(r => r.amount > 0 || (r.results || 0) > 0);
    return rows.length ? { rows, level } : { rows: [], error: 'No ad spend was found in this file.' };
};
