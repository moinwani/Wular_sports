/**
 * What the thank-you page says about the order just placed. Kept only in this
 * tab (sessionStorage) and only used when the order id in the address matches.
 */
export interface LastOrder {
    id: string;
    bats: number;
    /** Rupees to pay when the bat arrives; 0 = paid in full */
    dueAtDoor: number;
    country: string;
}

const KEY = 'ws_last_order';

export const rememberOrder = (order: LastOrder) => { try { sessionStorage.setItem(KEY, JSON.stringify(order)); } catch { /* private mode */ } };

export const readLastOrder = (id: string): LastOrder | null => {
    try {
        const order = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        return order?.id === id ? order : null;
    } catch {
        return null;
    }
};
