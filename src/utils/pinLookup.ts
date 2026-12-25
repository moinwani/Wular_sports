/**
 * City and state for an Indian PIN code, from the small files in public/pin
 * (one per first two digits, about 2 KB; see the README there).
 */
type Region = Record<string, number[]>;
const regions = new Map<string, Promise<Region | null>>();

const loadRegion = (prefix: string): Promise<Region | null> => {
    let region = regions.get(prefix);
    if (!region) {
        region = fetch(`/pin/${prefix}.json`)
            .then(r => (r.ok ? r.json() : r.status === 404 ? {} : null))
            .catch(() => null);
        regions.set(prefix, region);
        // A failed download is tried again next time
        region.then(r => { if (!r) regions.delete(prefix); });
    }
    return region;
};

/** Fetch the file as soon as two digits are in, so the answer is ready at the sixth */
export const warmPin = (pin: string) => { if (/^[1-8]\d/.test(pin)) loadRegion(pin.slice(0, 2)); };

/**
 * The place, with empty text for a part we don't know. 'unknown' = the PIN code
 * isn't in India Post's directory; null = couldn't check.
 */
export async function lookupPin(pin: string): Promise<{ city: string; state: string } | 'unknown' | null> {
    // 9xxxxx are army post offices, which the directory doesn't list
    if (!/^[1-8]\d{5}$/.test(pin)) return null;
    const region = await loadRegion(pin.slice(0, 2));
    if (!region) return null;
    const last = Number(pin.slice(2));
    const place = Object.keys(region).find(k => region[k].includes(last));
    if (place === undefined) return 'unknown';
    const [city, state] = place.split('|');
    return { city, state };
}
