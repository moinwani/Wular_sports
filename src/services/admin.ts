import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, updateDoc } from 'firebase/firestore';
import { getFirestoreDb } from './firebase-firestore';
import type { CustomerProfileData } from './customers';
import { csvCell } from './customers';
import type { Attribution, Campaign, CouponDef, SpendEntry } from '../lib/marketing';
import type { Category } from '../lib/catalog';
import type { ManagedPost } from '../lib/blog';
import type { RazorpayAnswer } from '../lib/razorpayOrders';
import type { ProductFull } from '../types';

/**
 * Admin Service
 * Functions for admin panel operations
 */

export interface Subscriber {
    id: string;
    email: string;
    status: string;
    subscribedAt: Date;
}

/**
 * Fetch all subscribers from Firestore
 * Admin only - requires admin custom claim
 */
export const getAllSubscribers = async (): Promise<Subscriber[]> => {
    try {
        // Firestore rules only allow subscriber list queries that carry an
        // explicit limit (<= 1000) — without it the query is denied.
        const q = query(
            collection(getFirestoreDb(), 'subscribers'),
            orderBy('subscribedAt', 'desc'),
            limit(1000)
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            email: doc.data().email,
            status: doc.data().status,
            subscribedAt: doc.data().subscribedAt?.toDate() || new Date()
        }));
    } catch (error) {
        console.error('Error fetching subscribers:', error);
        throw error;
    }
};

export interface OrderPatch {
    status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    paymentStatus?: 'pending' | 'completed' | 'failed';
}

/** Change where an order stands (status), whether its money is in (paymentStatus), or both at once */
export const saveOrder = async (orderId: string, patch: OrderPatch): Promise<void> => {
    const ref = doc(getFirestoreDb(), 'orders', orderId);
    const update: Record<string, any> = { ...patch, updatedAt: new Date() };
    if (patch.status !== 'delivered') return updateDoc(ref, update);
    // Remember when it was delivered: "Ask for a review" counts from this date
    try {
        await updateDoc(ref, { ...update, deliveredAt: new Date() });
    } catch {
        // Older Firestore rules don't allow deliveredAt yet: still save the rest
        await updateDoc(ref, update);
    }
};

/** Mark an order as sent, with the India Post number when there is one; returns { error } on failure */
export const markOrderSent = (orderId: string, trackingNumber: string): Promise<{ ok?: true; error?: string }> =>
    adminApi('/api/admin/order-sent', 'POST', { orderId, trackingNumber });

/** Remove a checkout lead (someone who typed their details and left) */
export const deleteLead = (id: string): Promise<void> => deleteDoc(doc(getFirestoreDb(), 'leads', id));

/**
 * Export subscribers to CSV
 */
export const exportSubscribersCSV = (subscribers: Subscriber[]): void => {
    // Each cell escaped — the date has a comma ("31/10/2026, 3:45 pm") that used to split it
    const csvHeader = 'Email,Status,Subscribed Date\n';
    const csvRows = subscribers.map(sub =>
        [sub.email, sub.status, sub.subscribedAt.toLocaleString('en-IN')].map(csvCell).join(',')
    ).join('\n');

    const csvContent = csvHeader + csvRows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `wular-sports-subscribers-${Date.now()}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/** Orders matching a name, phone, email, city, bat or any number the buyer or the post may quote */
export const searchOrders = (orders: any[], term: string): any[] => {
    const words = term.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return orders;
    // Phone search ignores spaces and +91: "98765 43210" finds +919876543210
    const digits = term.replace(/\D/g, '');
    return orders.filter(o => {
        const text = [
            o.customerName, o.customerEmail, o.customerAddress?.city, o.customerAddress?.state,
            // The ID customers see on their confirmation page and email
            o.orderNumber, o.receipt, o.id, o.trackingNumber, ...(o.items || []).map((i: any) => i.productName),
        ].filter(Boolean).join(' ').toLowerCase();
        return words.every(w => text.includes(w)) ||
            (digits.length >= 4 && String(o.customerPhone || '').replace(/\D/g, '').includes(digits));
    });
};

export type EmailStatus = { admin?: string; customer?: string };

/**
 * Call the admin email tools endpoint (test email / confirm stuck order /
 * resend order emails). Requires the signed-in owner account.
 */
export const adminOrderEmails = (
    action: 'test' | 'confirm' | 'resend',
    orderId?: string
): Promise<{ emails?: EmailStatus; error?: string }> =>
    adminApi('/api/admin/order-emails', 'POST', { action, orderId });

export type PaymentCheck = Partial<RazorpayAnswer> & { error?: string };

/** What Razorpay knows about an order that isn't paid yet (the server confirms it if the money did arrive) */
export const checkOrderPayment = (orderId: string): Promise<PaymentCheck> =>
    adminApi('/api/admin/order-payment', 'POST', { orderId });

/** Authenticated call to an admin-only API route as the signed-in owner. */
async function adminApi(path: string, method: 'GET' | 'POST', body?: unknown): Promise<any> {
    const { getCurrentUser } = await import('./auth');
    const user = getCurrentUser();
    if (!user) return { error: 'Not signed in' };
    const token = await user.getIdToken();
    const res = await fetch(path, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || `Request failed (${res.status})` };
    return data;
}

/** Tags, notes and contact history the owner keeps per customer. */
export const fetchCustomerProfiles = async (): Promise<Record<string, CustomerProfileData>> => {
    const data = await adminApi('/api/admin/customer-profiles', 'GET');
    if (data.error) throw new Error(data.error);
    return data.profiles || {};
};

export const saveCustomerProfile = (
    key: string,
    patch: { tags?: string[]; notes?: string; contact?: { template: string } }
): Promise<{ profile?: CustomerProfileData; error?: string }> =>
    adminApi('/api/admin/customer-profiles', 'POST', { key, ...patch });

export interface VisitorTrail {
    ref: string;
    attribution: Attribution | null;
    whatsappClicks: number;
    startedCheckout: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface MarketingData {
    campaigns: Campaign[];
    spend: SpendEntry[];
    coupons: CouponDef[];
    visitors: VisitorTrail[];
    metaConfigured: boolean;
    openaiConfigured?: boolean;
    /** Private link Google Ads imports WhatsApp sales from */
    googleAdsFeedUrl?: string;
}

export const fetchMarketing = async (): Promise<MarketingData> => {
    const data = await adminApi('/api/admin/marketing', 'GET');
    if (data.error) throw new Error(data.error);
    return data;
};

/** Run one marketing action (save campaign, record sale, …); returns { error } on failure. */
export const marketingAction = (action: string, payload: Record<string, unknown>): Promise<any> =>
    adminApi('/api/admin/marketing', 'POST', { action, ...payload });

/* ───────────── Products & categories ───────────── */

export interface AdminCatalog {
    products: ProductFull[];
    categories: Category[];
    /** false until the first change copies the built-in list into the database */
    managed: boolean;
    /** Photo storage (Vercel Blob) is connected */
    photosReady: boolean;
}

export const fetchAdminCatalog = async (): Promise<AdminCatalog> => {
    const data = await adminApi('/api/admin/products', 'GET');
    if (data.error) throw new Error(data.error);
    return data;
};

/** Save / delete / reorder products and categories, approve / delete reviews; returns { error } on failure. */
export const productAction = (action: string, payload: Record<string, unknown>): Promise<any> =>
    adminApi('/api/admin/products', 'POST', { action, ...payload });

/** Shrink a photo in the browser (max 1600px, WebP or JPEG) so uploads are fast and pages stay light. */
async function shrinkPhoto(file: File): Promise<Blob> {
    const MAX = 1600;
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) return file;
    const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const encode = (type: string) => new Promise<Blob | null>(r => canvas.toBlob(r, type, 0.85));
    const webp = await encode('image/webp');
    const out = webp && webp.type === 'image/webp' ? webp : await encode('image/jpeg');
    return out && out.size < file.size ? out : file;
}

/**
 * Upload one photo; returns its public address. A photo of a bat is saved under
 * our brand and the bat's name: picture searches read the file name, and the
 * phone's own ("WhatsApp Image 2026…") tells them nothing.
 */
export const uploadProductPhoto = async (file: File, productId: string, bat?: string): Promise<{ url?: string; error?: string }> => {
    const { getCurrentUser } = await import('./auth');
    const user = getCurrentUser();
    if (!user) return { error: 'Not signed in' };
    if (!file.type.startsWith('image/')) return { error: `${file.name} isn’t a photo` };
    const blob = await shrinkPhoto(file);
    const type = ['image/jpeg', 'image/png', 'image/webp'].includes(blob.type) ? blob.type : 'image/jpeg';
    const ext = type.split('/')[1].replace('jpeg', 'jpg');
    const name = (bat === undefined ? file.name.replace(/\.[^.]+$/, '') : `Wular Sports ${bat.trim() || 'cricket bat'}`) + '.' + ext;
    const res = await fetch(`/api/admin/upload?product=${encodeURIComponent(productId || 'new')}&name=${encodeURIComponent(name)}`, {
        method: 'POST',
        headers: { 'Content-Type': type, Authorization: `Bearer ${await user.getIdToken()}` },
        body: blob,
    });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { url: data.url } : { error: data.error || `Upload failed (${res.status})` };
};

/** Remove an uploaded photo that was never saved on a product. Best-effort. */
export const discardProductPhoto = async (url: string): Promise<void> => {
    try {
        const { getCurrentUser } = await import('./auth');
        const user = getCurrentUser();
        if (!user) return;
        await fetch('/api/admin/upload', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` },
            body: JSON.stringify({ url }),
        });
    } catch { /* best-effort */ }
};

/* ───────────── Blog ───────────── */

export const fetchAdminBlog = async (): Promise<{ posts: ManagedPost[]; managed: boolean }> => {
    const data = await adminApi('/api/admin/blog', 'GET');
    if (data.error) throw new Error(data.error);
    return data;
};

/** Save / delete a blog post; returns { error } on failure. */
export const blogAction = (action: string, payload: Record<string, unknown>): Promise<any> =>
    adminApi('/api/admin/blog', 'POST', { action, ...payload });

/** Human-readable one-liner for an email status result */
export const describeEmail = (r?: string): string =>
    !r ? 'not sent yet' : r === 'sent' ? '✓ sent' : r === 'skipped' ? 'skipped (no customer email)' : `✗ ${r.replace(/^failed: /, 'failed — ')}`;
