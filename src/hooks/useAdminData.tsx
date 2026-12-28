import { createContext, FC, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { getFirestoreDb } from '../services/firebase-firestore';
import { useAllOrders } from './useOrders';
import { useCatalog } from '../context/CatalogContext';
import { deleteLead, fetchCustomerProfiles, fetchMarketing, getAllSubscribers, MarketingData, OrderPatch, saveCustomerProfile, saveOrder } from '../services/admin';
import { getAllReviews } from '../services/reviews';
import { buildCustomers, Customer, CustomerProfileData, whatsappLink } from '../services/customers';
import { templateById, setTemplateBats, setTemplateOffer } from '../services/whatsappTemplates';
import { couponLabel, couponLive } from '../lib/marketing';
import { attributeOrders, AttributedOrder } from '../services/marketing';
import { needsCheck, stageOf, Unfinished, Work, workOf } from '../services/shopNumbers';
import { useUi } from '../components/admin/ui';

/**
 * One shared data source for the admin panel: live orders plus leads,
 * subscribers, reviews, the owner's customer notes and marketing data — loaded once and
 * shared by every page, so all of them show the same people and the same numbers.
 */

/** What the "Add a WhatsApp sale" form opens with */
export interface SaleDraft {
    name?: string;
    phone?: string;
    email?: string;
    city?: string;
    state?: string;
    /** Ref code from their WhatsApp message, linking the sale to their website visit */
    ref?: string;
}

interface AdminData {
    /** The time the numbers are worked out for; moves on by itself */
    now: number;
    orders: any[];
    leads: any[];
    subscribers: any[];
    reviews: any[];
    customers: Customer[];
    /** The customer an order belongs to */
    ownerOf: (order: any) => Customer | undefined;
    /** Every sale with the source and campaign it is credited to */
    sold: AttributedOrder[];
    /** Everything waiting to be done; Home and the order lists both use this */
    work: Work;
    loading: boolean;
    /** What couldn't be loaded, in plain words */
    failed: string[];
    refresh: () => void;
    /** Change an order and say so, with Undo; false when it couldn't be saved */
    changeOrder: (order: any, patch: OrderPatch, said: string) => Promise<boolean>;
    saveProfile: (key: string, patch: { tags?: string[]; notes?: string }) => Promise<string | null>;
    /** Open WhatsApp with a message and note it down; false when the number can't be used */
    contact: (c: Customer, templateId: string, message?: string) => boolean;
    /** Note down a message that was sent another way (an email) */
    logContact: (c: Customer, templateId: string) => void;
    /** Take someone off the "didn't finish paying" list */
    removeUnfinished: (u: Unfinished) => Promise<boolean>;
    setReviews: (update: (list: any[]) => any[]) => void;
    setSubscribers: (update: (list: any[]) => any[]) => void;
    /** Campaigns, ad spend, coupons and website visitor trails */
    marketing: MarketingData;
    setMarketing: (update: (m: MarketingData) => MarketingData) => void;
    /** Open the "Add a WhatsApp sale" form, optionally with a person filled in */
    openSale: (draft?: SaleDraft) => void;
    saleDraft: SaleDraft | null;
    closeSale: () => void;
}

const EMPTY_MARKETING: MarketingData = { campaigns: [], spend: [], coupons: [], visitors: [], metaConfigured: false };

const Ctx = createContext<AdminData | null>(null);

const fetchLeads = async () => {
    const snap = await getDocs(query(collection(getFirestoreDb(), 'leads'), orderBy('updatedAt', 'desc'), limit(1000)));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const AdminDataProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const { toast, fail } = useUi();
    const { orders, loading: ordersLoading, error: ordersError } = useAllOrders();
    const [leads, setLeads] = useState<any[]>([]);
    const [subscribers, setSubscribers] = useState<any[]>([]);
    const [reviews, setReviews] = useState<any[]>([]);
    const [profiles, setProfiles] = useState<Record<string, CustomerProfileData>>({});
    const [extraLoading, setExtraLoading] = useState(true);
    const [failed, setFailed] = useState<string[]>([]);
    const [version, setVersion] = useState(0);
    const [marketing, setMarketing] = useState<MarketingData>(EMPTY_MARKETING);
    const [saleDraft, setSaleDraft] = useState<SaleDraft | null>(null);

    // The panel can stay open for days: move the clock on, and at once when the owner comes back to it
    const [clock, setClock] = useState(() => Date.now());
    useEffect(() => {
        const tick = () => { if (!document.hidden) setClock(Date.now()); };
        const t = setInterval(tick, 5 * 60000);
        document.addEventListener('visibilitychange', tick);
        return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
    }, []);
    // New data can be newer than the last tick
    const now = useMemo(() => Math.max(clock, Date.now()), [clock, orders, leads, profiles]);

    useEffect(() => {
        let cancelled = false;
        setExtraLoading(true);
        const errors: string[] = [];
        const settle = <T,>(name: string, p: Promise<T>, set: (v: T) => void) =>
            p.then(v => { if (!cancelled) set(v); }).catch(err => {
                console.error(`Admin data: failed to load ${name}`, err);
                errors.push(name);
            });
        Promise.all([
            settle('unfinished checkouts', fetchLeads(), setLeads),
            settle('the newsletter list', getAllSubscribers(), setSubscribers),
            settle('reviews', getAllReviews(), setReviews),
            settle('customer notes', fetchCustomerProfiles(), setProfiles),
            settle('ads and coupons', fetchMarketing(), setMarketing),
        ]).finally(() => {
            if (cancelled) return;
            setFailed(errors);
            setExtraLoading(false);
        });
        return () => { cancelled = true; };
    }, [version]);

    const customers = useMemo(
        () => buildCustomers(orders, leads, subscribers, profiles, now),
        [orders, leads, subscribers, profiles, now]
    );

    const owners = useMemo(() => new Map(customers.flatMap(c => c.orders.map(o => [o.id, c] as const))), [customers]);
    const ownerOf = useCallback((o: any) => owners.get(o?.id), [owners]);

    const sold = useMemo(() => attributeOrders(orders, marketing.campaigns), [orders, marketing.campaigns]);
    const work = useMemo(() => workOf(orders, customers, ownerOf, now), [orders, customers, ownerOf, now]);

    // Messages only promise the welcome coupon while it's switched on
    useEffect(() => {
        if (!marketing.coupons.length) return;
        const w = marketing.coupons.find(c => c.code === 'WELCOME100');
        setTemplateOffer(w && couponLive(w) ? { code: w.code, text: couponLabel(w) } : null);
    }, [marketing.coupons]);

    // "Finish your order" messages link to a checkout with the same bats in it
    const { products } = useCatalog();
    useEffect(() => { setTemplateBats(products); }, [products]);

    const changeOrder = useCallback(async (order: any, patch: OrderPatch, said: string) => {
        const before: OrderPatch = { status: order.status, paymentStatus: order.paymentStatus || 'pending' };
        try {
            await saveOrder(order.id, { ...before, ...patch });
        } catch (err) {
            console.error('Order not saved', err);
            fail('Not saved. Check your connection and try again.');
            return false;
        }
        toast(said, () => {
            saveOrder(order.id, before)
                .then(() => toast('Changed back'))
                .catch(() => fail('Couldn’t change it back. Check your connection and try again.'));
        });
        return true;
    }, [toast, fail]);

    const saveProfile = useCallback(async (key: string, patch: { tags?: string[]; notes?: string }) => {
        const res = await saveCustomerProfile(key, patch).catch(() => ({ error: 'Not saved. Check your connection and try again.', profile: undefined }));
        if (res.error) return res.error;
        if (res.profile) setProfiles(p => ({ ...p, [key]: res.profile! }));
        return null;
    }, []);

    const logContact = useCallback((c: Customer, templateId: string) => {
        // Shown as messaged straight away; the saved copy follows
        const at = new Date().toISOString();
        setProfiles(p => {
            const old = p[c.key] || c.profile || {};
            return { ...p, [c.key]: { ...old, contacts: [{ at, template: templateId }, ...(old.contacts || [])], lastContactedAt: at } };
        });
        saveCustomerProfile(c.key, { contact: { template: templateId } })
            .then(res => {
                if (res.error) throw new Error(res.error);
                if (res.profile) setProfiles(p => ({ ...p, [c.key]: res.profile! }));
            })
            .catch(err => {
                console.error('Message not noted down', err);
                fail('WhatsApp opened, but the message couldn’t be noted down. This person may show up here again.');
            });
    }, [fail]);

    const contact = useCallback((c: Customer, templateId: string, message?: string) => {
        const text = message ?? templateById(templateId)?.build(c) ?? '';
        const link = whatsappLink(c.phone, text);
        if (!link) {
            fail(c.phone ? `WhatsApp can’t open this number: ${c.phone}` : `No phone number for ${c.name}`);
            return false;
        }
        window.open(link, '_blank', 'noopener,noreferrer');
        logContact(c, templateId);
        return true;
    }, [logContact, fail]);

    const removeUnfinished = useCallback(async (u: Unfinished) => {
        try {
            const unpaid = u.customer.orders.filter(o => stageOf(o) === 'unpaid' && !needsCheck(o));
            await Promise.all(unpaid.map(o => saveOrder(o.id, { status: 'cancelled', paymentStatus: o.paymentStatus || 'pending' })));
            if (u.lead) {
                await deleteLead(u.lead.id);
                setLeads(list => list.filter(l => l.id !== u.lead.id));
            }
            toast(`${u.customer.name} is off the list`);
            return true;
        } catch (err) {
            console.error('Not removed', err);
            fail('Not removed. Check your connection and try again.');
            return false;
        }
    }, [toast, fail]);

    const refresh = useCallback(() => setVersion(v => v + 1), []);
    const openSale = useCallback((draft?: SaleDraft) => setSaleDraft(draft || {}), []);
    const closeSale = useCallback(() => setSaleDraft(null), []);

    // Keep the first full load on screen while a refresh runs
    const loadedOnce = useRef(false);
    if (!ordersLoading && !extraLoading) loadedOnce.current = true;

    const value = useMemo<AdminData>(() => ({
        now, orders, leads, subscribers, reviews, customers, ownerOf, sold, work,
        loading: !loadedOnce.current,
        // If orders can't load, say so — otherwise every number would silently read ₹0
        failed: ordersError ? ['orders', ...failed] : failed,
        refresh, changeOrder, saveProfile, contact, logContact, removeUnfinished,
        setReviews, setSubscribers, marketing, setMarketing, openSale, saleDraft, closeSale,
    }), [now, orders, leads, subscribers, reviews, customers, ownerOf, sold, work, ordersLoading, extraLoading, ordersError, failed,
        refresh, changeOrder, saveProfile, contact, logContact, removeUnfinished, marketing, openSale, saleDraft, closeSale]);

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useAdminData = (): AdminData => {
    const v = useContext(Ctx);
    if (!v) throw new Error('useAdminData must be used inside AdminDataProvider');
    return v;
};
