/**
 * Browser side of a Razorpay payment, shared by the Indian checkout
 * (/checkout, rupees) and the US checkout (/usa/checkout, dollars).
 */

let razorpayScript: Promise<boolean> | null = null;
/**
 * Razorpay's payment window. The checkouts call this early, while the buyer is
 * still typing, so the window opens straight away on Pay. Loaded once; after a
 * failure (weak signal) the next call tries again.
 */
export function loadRazorpayScript(): Promise<boolean> {
    if ((window as any).Razorpay) return Promise.resolve(true);
    razorpayScript ??= new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => { razorpayScript = null; script.remove(); resolve(false); };
        document.body.appendChild(script);
    });
    return razorpayScript;
}

/*
 * Unfinished payments. Before the Razorpay window opens, the order it pays for
 * is remembered in this browser. If the window is closed, the page reloads
 * (e.g. Android closed the tab while the buyer was in their UPI app) or the
 * payment check doesn't get through, the checkout asks the server whether that
 * order was paid before letting the buyer pay again — and a retry reuses the
 * same Razorpay order, which Razorpay never lets anyone pay twice.
 */
const PENDING_KEY = 'ws_pending_payment';
/** The US checkout keeps its own, so neither checkout picks up the other's order */
export const USA_PENDING_KEY = 'ws_usa_pending_payment';
const PENDING_MAX_AGE_MS = 45 * 60 * 1000;

export interface PendingPayment {
    firestoreOrderId: string;
    razorpayOrderId: string;
    /** rupees (dollars for a US order) */
    chargeAmount: number;
    isCOD: boolean;
    description: string;
    /** what was being bought, so a changed cart or address gets a new order */
    key: string;
    createdAt: number;
}

export const loadPending = (storageKey = PENDING_KEY): PendingPayment | null => {
    try {
        const p = JSON.parse(localStorage.getItem(storageKey) || 'null');
        return p && p.firestoreOrderId && Date.now() - p.createdAt < PENDING_MAX_AGE_MS ? p : null;
    } catch {
        return null;
    }
};
export const savePending = (p: PendingPayment, storageKey = PENDING_KEY) => { try { localStorage.setItem(storageKey, JSON.stringify(p)); } catch { /* private mode */ } };
export const clearPending = (storageKey = PENDING_KEY) => { try { localStorage.removeItem(storageKey); } catch { /* private mode */ } };

/** Firebase sign-in token for the order APIs; `fresh` forces a new one (after a 401) */
export async function orderToken(fresh = false): Promise<string> {
    const { ensureAuthenticated, getCurrentUser } = await import('./auth');
    await ensureAuthenticated();
    const user = getCurrentUser();
    return user ? user.getIdToken(fresh) : '';
}

/** Ask the server whether an order has been paid (null = couldn't find out) */
export async function fetchOrderStatus(firestoreOrderId: string): Promise<{ paid: boolean; processing?: boolean } | null> {
    try {
        const res = await fetch('/api/order-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await orderToken()}` },
            body: JSON.stringify({ firestoreOrderId }),
        });
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/**
 * Confirm a payment with the server, retrying through weak signal, an expired
 * sign-in or a busy server. 'invalid' = Razorpay's signature didn't match.
 * The sign-in token is only refreshed when the server says it expired — a
 * dropped connection just retries with the token already in hand.
 */
export async function verifyPayment(body: Record<string, string>): Promise<'ok' | 'invalid' | 'unreachable'> {
    let token = await orderToken().catch(() => '');
    for (let attempt = 0; attempt < 4; attempt++) {
        if (attempt) await wait([0, 1500, 3000, 5000][attempt]);
        try {
            const res = await fetch('/api/verify-razorpay-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(body),
            });
            if (res.ok) return 'ok';
            if (res.status === 400) return 'invalid';
            if (res.status === 401) token = await orderToken(true).catch(() => token);
        } catch { /* network — try again */ }
    }
    return 'unreachable';
}
