import { FC, useCallback, useState, useEffect, useRef } from 'react';
import { REVIEW_OPTIN_KEY } from '../services/googleCustomerReviews';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { CartItem } from '../types';
import { CHECKOUT_BOXES, CheckoutForm, EMPTY_CHECKOUT_FORM, checkDetails, formProblems, isReadyToPay, toDetails } from '../lib/checkoutForm';
import { CHECKOUT_FORM_KEY, clearSavedForm, useSavedForm } from '../hooks/useSavedForm';
import { useDeliveryBy } from '../hooks/useDeliveryBy';
import { rememberOrder } from '../utils/lastOrder';
import { readBagLink } from '../lib/bagLink';
import { chooseShop, shopFor, shopShort, visitorPath, visitorShop, type AbroadId } from '../lib/usaRegion';
import { getVisitorRef } from '../utils/helpers';
import { normalizeCouponCode } from '../data/coupons';
import { couponDiscount, CouponType } from '../lib/marketing';
import { getAttribution } from '../utils/attributionCapture';
import { PAYMENT_LOGO, WHATSAPP_NUMBER } from '../data/constants';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';
import { CheckoutAuth } from '../components/checkout/CheckoutAuth';
import { CheckoutFields, boxId } from '../components/checkout/CheckoutFields';
import { OrderItems } from '../components/checkout/OrderItems';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { oaiCheckoutStarted, oaiOrderCreated } from '../services/openaiPixel';
import {
    PendingPayment, clearPending, fetchOrderStatus, loadPending, loadRazorpayScript, orderToken, savePending, verifyPayment,
} from '../services/payment';

/** Downloaded only for buyers in a country with its own shop, or with an address there */
const UsaOrder = dynamic(() => import('../components/usa/UsaOrder').then(m => ({ default: m.UsaOrder })), { ssr: false });

/** Google Ads conversion action "Purchase" (account AW-18597608223) */
const GOOGLE_ADS_PURCHASE = 'AW-18597608223/oZd5CKnq38AdEJ_2g6RF';

const hashData = async (value: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(value.trim().toLowerCase());
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
};

const COUNTRY_CODES = [
    { code: '+91', country: 'India' },
    { code: '+93', country: 'Afghanistan' },
    { code: '+355', country: 'Albania' },
    { code: '+213', country: 'Algeria' },
    { code: '+376', country: 'Andorra' },
    { code: '+244', country: 'Angola' },
    { code: '+54', country: 'Argentina' },
    { code: '+374', country: 'Armenia' },
    { code: '+61', country: 'Australia' },
    { code: '+43', country: 'Austria' },
    { code: '+994', country: 'Azerbaijan' },
    { code: '+973', country: 'Bahrain' },
    { code: '+880', country: 'Bangladesh' },
    { code: '+375', country: 'Belarus' },
    { code: '+32', country: 'Belgium' },
    { code: '+501', country: 'Belize' },
    { code: '+229', country: 'Benin' },
    { code: '+975', country: 'Bhutan' },
    { code: '+591', country: 'Bolivia' },
    { code: '+387', country: 'Bosnia & Herzegovina' },
    { code: '+267', country: 'Botswana' },
    { code: '+55', country: 'Brazil' },
    { code: '+673', country: 'Brunei' },
    { code: '+359', country: 'Bulgaria' },
    { code: '+226', country: 'Burkina Faso' },
    { code: '+257', country: 'Burundi' },
    { code: '+855', country: 'Cambodia' },
    { code: '+237', country: 'Cameroon' },
    { code: '+1', country: 'Canada' },
    { code: '+238', country: 'Cape Verde' },
    { code: '+236', country: 'Central African Republic' },
    { code: '+235', country: 'Chad' },
    { code: '+56', country: 'Chile' },
    { code: '+86', country: 'China' },
    { code: '+57', country: 'Colombia' },
    { code: '+242', country: 'Congo' },
    { code: '+506', country: 'Costa Rica' },
    { code: '+385', country: 'Croatia' },
    { code: '+53', country: 'Cuba' },
    { code: '+357', country: 'Cyprus' },
    { code: '+420', country: 'Czech Republic' },
    { code: '+243', country: 'DR Congo' },
    { code: '+45', country: 'Denmark' },
    { code: '+253', country: 'Djibouti' },
    { code: '+1-809', country: 'Dominican Republic' },
    { code: '+593', country: 'Ecuador' },
    { code: '+20', country: 'Egypt' },
    { code: '+503', country: 'El Salvador' },
    { code: '+291', country: 'Eritrea' },
    { code: '+372', country: 'Estonia' },
    { code: '+251', country: 'Ethiopia' },
    { code: '+679', country: 'Fiji' },
    { code: '+358', country: 'Finland' },
    { code: '+33', country: 'France' },
    { code: '+241', country: 'Gabon' },
    { code: '+220', country: 'Gambia' },
    { code: '+995', country: 'Georgia' },
    { code: '+49', country: 'Germany' },
    { code: '+233', country: 'Ghana' },
    { code: '+30', country: 'Greece' },
    { code: '+502', country: 'Guatemala' },
    { code: '+224', country: 'Guinea' },
    { code: '+592', country: 'Guyana' },
    { code: '+509', country: 'Haiti' },
    { code: '+504', country: 'Honduras' },
    { code: '+852', country: 'Hong Kong' },
    { code: '+36', country: 'Hungary' },
    { code: '+354', country: 'Iceland' },
    { code: '+62', country: 'Indonesia' },
    { code: '+98', country: 'Iran' },
    { code: '+964', country: 'Iraq' },
    { code: '+353', country: 'Ireland' },
    { code: '+972', country: 'Israel' },
    { code: '+39', country: 'Italy' },
    { code: '+225', country: 'Ivory Coast' },
    { code: '+1-876', country: 'Jamaica' },
    { code: '+81', country: 'Japan' },
    { code: '+962', country: 'Jordan' },
    { code: '+7', country: 'Kazakhstan' },
    { code: '+254', country: 'Kenya' },
    { code: '+965', country: 'Kuwait' },
    { code: '+996', country: 'Kyrgyzstan' },
    { code: '+856', country: 'Laos' },
    { code: '+371', country: 'Latvia' },
    { code: '+961', country: 'Lebanon' },
    { code: '+266', country: 'Lesotho' },
    { code: '+231', country: 'Liberia' },
    { code: '+218', country: 'Libya' },
    { code: '+370', country: 'Lithuania' },
    { code: '+352', country: 'Luxembourg' },
    { code: '+853', country: 'Macau' },
    { code: '+261', country: 'Madagascar' },
    { code: '+265', country: 'Malawi' },
    { code: '+60', country: 'Malaysia' },
    { code: '+960', country: 'Maldives' },
    { code: '+223', country: 'Mali' },
    { code: '+356', country: 'Malta' },
    { code: '+222', country: 'Mauritania' },
    { code: '+230', country: 'Mauritius' },
    { code: '+52', country: 'Mexico' },
    { code: '+373', country: 'Moldova' },
    { code: '+377', country: 'Monaco' },
    { code: '+976', country: 'Mongolia' },
    { code: '+382', country: 'Montenegro' },
    { code: '+212', country: 'Morocco' },
    { code: '+258', country: 'Mozambique' },
    { code: '+95', country: 'Myanmar' },
    { code: '+264', country: 'Namibia' },
    { code: '+977', country: 'Nepal' },
    { code: '+31', country: 'Netherlands' },
    { code: '+64', country: 'New Zealand' },
    { code: '+505', country: 'Nicaragua' },
    { code: '+227', country: 'Niger' },
    { code: '+234', country: 'Nigeria' },
    { code: '+850', country: 'North Korea' },
    { code: '+389', country: 'North Macedonia' },
    { code: '+47', country: 'Norway' },
    { code: '+968', country: 'Oman' },
    { code: '+92', country: 'Pakistan' },
    { code: '+970', country: 'Palestine' },
    { code: '+507', country: 'Panama' },
    { code: '+675', country: 'Papua New Guinea' },
    { code: '+595', country: 'Paraguay' },
    { code: '+51', country: 'Peru' },
    { code: '+63', country: 'Philippines' },
    { code: '+48', country: 'Poland' },
    { code: '+351', country: 'Portugal' },
    { code: '+974', country: 'Qatar' },
    { code: '+40', country: 'Romania' },
    { code: '+7', country: 'Russia' },
    { code: '+250', country: 'Rwanda' },
    { code: '+966', country: 'Saudi Arabia' },
    { code: '+221', country: 'Senegal' },
    { code: '+381', country: 'Serbia' },
    { code: '+232', country: 'Sierra Leone' },
    { code: '+65', country: 'Singapore' },
    { code: '+421', country: 'Slovakia' },
    { code: '+386', country: 'Slovenia' },
    { code: '+252', country: 'Somalia' },
    { code: '+27', country: 'South Africa' },
    { code: '+82', country: 'South Korea' },
    { code: '+211', country: 'South Sudan' },
    { code: '+34', country: 'Spain' },
    { code: '+94', country: 'Sri Lanka' },
    { code: '+249', country: 'Sudan' },
    { code: '+597', country: 'Suriname' },
    { code: '+268', country: 'Swaziland' },
    { code: '+46', country: 'Sweden' },
    { code: '+41', country: 'Switzerland' },
    { code: '+963', country: 'Syria' },
    { code: '+886', country: 'Taiwan' },
    { code: '+992', country: 'Tajikistan' },
    { code: '+255', country: 'Tanzania' },
    { code: '+66', country: 'Thailand' },
    { code: '+228', country: 'Togo' },
    { code: '+216', country: 'Tunisia' },
    { code: '+90', country: 'Turkey' },
    { code: '+993', country: 'Turkmenistan' },
    { code: '+256', country: 'Uganda' },
    { code: '+380', country: 'Ukraine' },
    { code: '+971', country: 'United Arab Emirates' },
    { code: '+44', country: 'United Kingdom' },
    { code: '+1', country: 'United States' },
    { code: '+598', country: 'Uruguay' },
    { code: '+998', country: 'Uzbekistan' },
    { code: '+58', country: 'Venezuela' },
    { code: '+84', country: 'Vietnam' },
    { code: '+967', country: 'Yemen' },
    { code: '+260', country: 'Zambia' },
    { code: '+263', country: 'Zimbabwe' },
];

const COD_BOOKING_PER_BAT = 500;
const COD_FEE_PERCENT = 0.05;

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

type Details = ReturnType<typeof toDetails>;

interface CheckoutViewProps {
    cart: CartItem[];
    total: number;
    onPlaceOrder: (orderDetails: any) => void;
}


export const CheckoutView: FC<CheckoutViewProps> = ({ cart, total, onPlaceOrder }) => {
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);
    // Phones: show what's being bought up front (most carts are one or two bats)
    const [isSummaryExpanded, setIsSummaryExpanded] = useState(true);

    // Pull the newest prices so the cart shows exactly what Razorpay will charge
    const { products, loaded: catalogLoaded, refresh: refreshCatalog } = useCatalog();
    useEffect(() => { refreshCatalog(); }, [refreshCatalog]);

    const [form, setForm] = useState<CheckoutForm>(EMPTY_CHECKOUT_FORM);
    const update = useCallback(
        (change: (form: CheckoutForm) => Partial<CheckoutForm>) => setForm(prev => ({ ...prev, ...change(prev) })),
        []
    );
    // Someone who went back to look at the bat, or reloaded, finds their details still here
    const saved = useSavedForm(CHECKOUT_FORM_KEY, EMPTY_CHECKOUT_FORM, form, setForm);
    const [isEditing, setIsEditing] = useState(false);

    const problems = formProblems(form);
    const isComplete = Object.keys(problems).length === 0;
    // Back with everything filled in: show the address as a card, so only paying is left
    const showCard = !isEditing && isComplete && isReadyToPay(saved.restored);
    const [showProblems, setShowProblems] = useState(false);

    /** What happened with the payment, shown right above the Pay button (help: also offer WhatsApp) */
    const [notice, setNotice] = useState<{ kind: 'error' | 'cancelled' | 'info'; text: string; help?: boolean } | null>(null);
    const noticeRef = useRef<HTMLDivElement>(null);
    useEffect(() => { if (notice) noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [notice]);
    const showError = (text: string, help = false) => setNotice({ kind: 'error', text, help });
    /** Bats, coupon or way to pay changed: the message was about the order before that */
    const clearNotice = () => setNotice(null);

    const [pendingWhatsApp, setPendingWhatsApp] = useState<{ whatsappUrl: string; dueAtDoor: number } | null>(null);
    const [whatsAppReminderVisible, setWhatsAppReminderVisible] = useState(false);
    const savedOrderIdRef = useRef<string>('');
    const submitLockRef = useRef(false);
    // Payment flow: the success callback has fired / the order has been shown as placed
    const paidRef = useRef(false);
    const finishedRef = useRef(false);
    // Razorpay reported a payment whose signature didn't check out (payment id)
    const [paymentProblem, setPaymentProblem] = useState<string | null>(null);
    const [authedEmail, setAuthedEmail] = useState<string | null>(null);
    const { ready: cartReady, buyNow, clearCart, unavailable, dismissUnavailable } = useCart();
    const arrivesBy = useDeliveryBy();

    // Release the synchronous double-submit lock whenever processing ends
    useEffect(() => {
        if (!isProcessing) submitLockRef.current = false;
    }, [isProcessing]);

    // A "finish your order" link from us (see lib/bagLink) fills an empty bag. A bag the
    // buyer already has in this browser is left as it is.
    const [bagFromLink, setBagFromLink] = useState('');
    useEffect(() => {
        const bag = new URLSearchParams(window.location.search).get('bag');
        if (!bag) return;
        setBagFromLink(bag);
        // The bat list didn't arrive (weak signal): don't keep the buyer waiting on it
        const timer = setTimeout(() => setBagFromLink(''), 12000);
        return () => clearTimeout(timer);
    }, []);
    useEffect(() => {
        if (!bagFromLink || !cartReady || !(cart.length || catalogLoaded)) return;
        if (!cart.length) readBagLink(bagFromLink, products).forEach(l => buyNow(l.product, l.size, l.quantity));
        setBagFromLink('');
        setLinkUsed(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bagFromLink, cartReady, catalogLoaded]);
    // The link's bag then leaves the address, so going back after paying doesn't fill the bag
    // again. Not before the router is ready: on a slow connection it would put it back.
    const [linkUsed, setLinkUsed] = useState(false);
    useEffect(() => {
        if (linkUsed && router.isReady) router.replace('/checkout', undefined, { shallow: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [linkUsed, router.isReady]);

    // Back on the checkout with a payment that wasn't finished here (e.g. Android
    // closed the tab while the buyer was in their UPI app): if it went through,
    // show the order instead of asking them to pay again
    // (once the cart and details are back, so the sale is counted with its real value)
    const isLoaded = cartReady && !saved.loading && !(bagFromLink && !cart.length);
    useEffect(() => {
        const pending = isLoaded && loadPending();
        if (!pending) return;
        let cancelled = false;
        fetchOrderStatus(pending.firestoreOrderId).then(status => {
            if (cancelled || !status?.paid) return;
            finishPaidOrder(pending.firestoreOrderId, pending.isCOD, '', (checkDetails(form).sanitized || undefined) as Details | undefined);
        });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoaded]);

    // Get the payment window ready while the buyer is still typing, so it opens at once on Pay
    const hasStarted = !!(form.name || form.phone || form.email || form.zip);
    useEffect(() => { if (hasStarted) loadRazorpayScript(); }, [hasStarted]);

    // Lead capture: once the visitor has entered a reachable contact detail
    // (phone or email), save the partial form (debounced) so we can follow up
    // even if they never complete the order.
    useEffect(() => {
        if (isProcessing || pendingWhatsApp || !cart.length) return;
        const hasContact = form.phone.replace(/\D/g, '').length >= 7 || form.email.includes('@');
        if (!hasContact) return;

        const timer = setTimeout(() => {
            import('../services/leads')
                .then(({ saveCheckoutLead }) => saveCheckoutLead(toDetails(form), cart, total))
                .catch(() => { /* best-effort */ });
        }, 2500);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form, cart, isProcessing, pendingWhatsApp]);

    // When WhatsApp is open and the user returns to this tab, remind them to send the message
    useEffect(() => {
        if (!pendingWhatsApp) return;
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                setWhatsAppReminderVisible(true);
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [pendingWhatsApp]);

    const tagItems = () => cart.map(item => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        quantity: item.quantity,
    }));

    // GA4 / GTM: track begin_checkout when page loads with items in cart
    useEffect(() => {
        if (!(cart.length > 0 && typeof window !== 'undefined' && window.dataLayer)) return;
        (async () => {
            const userData: Record<string, string> = {};
            try {
                const { getCurrentUser } = await import('../services/auth');
                const user = getCurrentUser();
                if (user?.email) {
                    userData.em = await hashData(user.email);
                }
            } catch { /* silent */ }

            const payload: Record<string, any> = {
                event: 'begin_checkout',
                ecommerce: { currency: 'INR', value: total, items: tagItems() }
            };
            if (Object.keys(userData).length > 0) {
                payload.user_data = userData;
            }
            window.dataLayer.push(payload);
        })();
        oaiCheckoutStarted(cart.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })), total);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // The next two steps of the same report: address filled in, then Pay tapped
    const shippingReported = useRef(false);
    useEffect(() => {
        if (!isComplete || !cart.length || shippingReported.current) return;
        shippingReported.current = true;
        window.dataLayer?.push({ event: 'add_shipping_info', ecommerce: { currency: 'INR', value: total, items: tagItems() } });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isComplete, cart.length]);

    // Live auth state — optional convenience: prefill email when signed in.
    // Guests can always type their email and check out without an account.
    useEffect(() => {
        let unsubscribe: (() => void) | undefined;
        let accountEmail = '';
        (async () => {
            try {
                const { subscribeToAuthChanges } = await import('../services/auth');
                unsubscribe = subscribeToAuthChanges((user) => {
                    if (user && user.email && !user.isAnonymous) {
                        accountEmail = user.email;
                        setAuthedEmail(accountEmail);
                        setForm(prev => (prev.email ? prev : { ...prev, email: user.email! }));
                    } else {
                        setAuthedEmail(null);
                        // Signed out: take the account's email out again, but never one the buyer typed
                        const old = accountEmail;
                        accountEmail = '';
                        if (old) setForm(prev => (prev.email === old ? { ...prev, email: '' } : prev));
                    }
                });
            } catch {
                // Auth unavailable — guest checkout still works
            }
        })();
        return () => { if (unsubscribe) unsubscribe(); };
    }, []);

    const isIndiaOrder = form.country === 'India';
    // An order to a country with its own shop is paid in that shop's checkout. Buyers there are asked first: some send a bat to family in India
    const shopThere = shopFor(form.country);
    const [askAbout, setAskAbout] = useState<AbroadId | null>(null);
    useEffect(() => {
        const theirs = visitorShop();
        setAskAbout(theirs === 'in' ? null : theirs);
    }, []);
    const isCOD = form.paymentMethod === 'cod' && isIndiaOrder;

    // Coupon state — server revalidates and recomputes the discount
    const [couponOpen, setCouponOpen] = useState(false);
    const [couponInput, setCouponInput] = useState('');
    const [activeCoupon, setActiveCoupon] = useState<{ code: string; type: CouponType; value: number } | null>(null);
    const [couponError, setCouponError] = useState('');
    const [couponChecking, setCouponChecking] = useState(false);
    const appliedCoupon = activeCoupon?.code || null;
    const cartBats = cart.reduce((acc, item) => acc + item.quantity, 0);
    const discount = activeCoupon ? couponDiscount(activeCoupon, total, cartBats) : 0;
    const payable = total - discount;
    // Cash on delivery: a booking amount now, the rest plus the courier's fee at the door
    const booking = cartBats * COD_BOOKING_PER_BAT;
    const remaining = payable - booking;
    const codFee = Math.round(remaining * COD_FEE_PERCENT);
    const dueAtDoor = remaining + codFee;

    const handleApplyCoupon = async () => {
        const code = normalizeCouponCode(couponInput);
        if (!code || couponChecking) return;
        setCouponChecking(true);
        try {
            const res = await fetch(`/api/coupon?code=${encodeURIComponent(code)}`);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setCouponError(data.error || 'Invalid coupon code');
                return;
            }
            setActiveCoupon({ code: data.code, type: data.type, value: data.value });
            clearNotice();
            setCouponError('');
            setCouponInput('');
            if (typeof window !== 'undefined' && window.dataLayer) {
                window.dataLayer.push({ event: 'coupon_applied', coupon: data.code });
            }
        } catch {
            setCouponError('Could not check the coupon. Please try again.');
        } finally {
            setCouponChecking(false);
        }
    };

    // WhatsApp messages: plain \n newlines — the whole message is URL-encoded
    // at the end so &, #, + in addresses can't truncate it
    const whatsApp = (lines: string[]) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    const itemLines = () => cart.map((item, idx) =>
        `${idx + 1}. ${item.name} (${item.size || 'N/A'}) x${item.quantity} - ${rupees(item.price * item.quantity)}`
    );
    const couponLines = () => (discount > 0 ? [`*Coupon (${appliedCoupon}):* −${rupees(discount)}`] : []);
    const fullName = (d: Details) => `${d.firstName} ${d.lastName || ''}`.trim();
    const addressLine = (d: Details) => `${d.address}, ${d.city}, ${d.state} - ${d.zip}, ${d.country || 'India'}`;

    /** Cash on delivery: the booking is paid, the buyer sends us the order to confirm */
    const buildWhatsAppUrl = (orderId: string, details: Details): string => whatsApp([
        `*New Order Request (COD)! 🏏*`, '',
        `*Order ID:* ${orderId}`,
        `*Customer:* ${fullName(details)}`,
        `*Phone:* ${details.countryCode || '+91'}${details.phone}`,
        `*Address:* ${addressLine(details)}`, '',
        `*Items:*`, ...itemLines(), '',
        `*Payment Method:* Cash on Delivery (COD)`,
        ...couponLines(),
        `*Booking Amount (Pre-paid):* ${rupees(booking)} (₹${COD_BOOKING_PER_BAT}/bat)`,
        `*Remaining:* ${rupees(remaining)}`,
        `*COD Convenience Fee (5%):* ${rupees(codFee)} (charged by courier)`,
        `*Amount Due at Delivery:* ${rupees(dueAtDoor)}`, '',
        'I have paid the booking amount. Please confirm my order.',
    ]);

    /** The payment didn't work out: the same order in a chat instead */
    const buildPaymentHelpUrl = (): string => {
        const d = toDetails(form);
        return whatsApp([
            "Hi Wular Sports, I'd like to order this, but the payment on the website didn't go through.", '',
            '*Items:*', ...itemLines(), ...couponLines(), `*Total:* ${rupees(payable)}`, '',
            '*Send it to:*', fullName(d), `${d.countryCode}${d.phone}`, addressLine(d), '',
            'How can I pay?',
            ...(getVisitorRef() ? ['', `(Ref: ${getVisitorRef()})`] : []),
        ]);
    };

    const buildDeliveryInquiryUrl = (details: Details): string => whatsApp([
        `*International Delivery Inquiry 🌍*`, '',
        `Hi Wular Sports, I'd like to know the delivery charges for shipping to my address before placing my order.`, '',
        `*Name:* ${fullName(details)}`,
        `*Email:* ${details.email}`,
        `*Phone:* ${details.countryCode || '+91'}${details.phone}`,
        `*Shipping Address:*`, addressLine(details), '',
        `*Items I want to order:*`, ...itemLines(), '',
        `*Order Subtotal:* ${rupees(total)}`, '',
        `Please confirm the delivery charges for this address. Thank you!`,
        ...(getVisitorRef() ? ['', `(Ref: ${getVisitorRef()})`] : []),
    ]);

    /** Marks every box that needs attention and takes the buyer to the first one */
    const goToFirstProblem = () => {
        setNotice(null);
        setShowProblems(true);
        const first = CHECKOUT_BOXES.find(([name]) => problems[name]);
        const box = first && document.getElementById(boxId(first[0]));
        box?.focus({ preventScroll: true });
        box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const handleDeliveryInquiry = () => {
        const checked = checkDetails(form);
        if (!checked.valid) { goToFirstProblem(); return; }
        const url = buildDeliveryInquiryUrl(checked.sanitized! as Details);
        import('../services/leads').then(({ trackWhatsAppClick }) =>
            trackWhatsAppClick('delivery_inquiry', form.country, { type: 'delivery_inquiry', total })
        ).catch(() => { /* best-effort */ });
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const openRazorpay = (
        razorpayOrderId: string,
        amountPaise: number,
        description: string,
        details: Details,
        onSuccess: (paymentId: string, rzpOrderId: string, signature: string) => void,
        onDismiss: () => void
    ) => {
        const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            amount: amountPaise,
            currency: 'INR',
            name: 'Wular Sports',
            image: PAYMENT_LOGO,
            description,
            order_id: razorpayOrderId,
            handler: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
                onSuccess(response.razorpay_payment_id, response.razorpay_order_id, response.razorpay_signature);
            },
            prefill: {
                name: fullName(details),
                contact: `${details.countryCode || '+91'}${details.phone}`,
                email: details.email || '',
            },
            config: {
                display: {
                    hide: [{ method: 'emi' }, { method: 'paylater' }],
                    preferences: { show_default_blocks: true }
                }
            },
            theme: { color: '#C9A84C' },
            modal: { ondismiss: onDismiss }
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    };

    /** The order is paid: thank the buyer, track the purchase once, empty the cart */
    const finishPaidOrder = async (firestoreOrderId: string, isCOD: boolean, paymentId: string, details?: Details) => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        // No second tap on Pay while the thank-you page loads
        setIsProcessing(true);
        setNotice({ kind: 'info', text: 'Payment received. Confirming your order…' });
        clearPending();
        clearSavedForm(CHECKOUT_FORM_KEY);

        // What the thank-you page tells the buyer about this order
        if (details) {
            rememberOrder({ id: firestoreOrderId, bats: cartBats, dueAtDoor: isCOD ? dueAtDoor : 0, country: details.country });
        }

        // Google Customer Reviews: the confirmation page offers the buyer a
        // Google survey after delivery (India orders, where we know the
        // delivery time). Session only, read once, never stored elsewhere.
        if (details?.email && (details.country || 'India') === 'India') {
            try { sessionStorage.setItem(REVIEW_OPTIN_KEY, JSON.stringify({ id: firestoreOrderId, email: details.email })); } catch { /* private mode */ }
        }

        // This visitor is now a customer — stop showing them as a lead
        import('../services/leads')
            .then(({ markLeadConverted }) => markLeadConverted())
            .catch(() => { /* best-effort */ });

        // Order emails and the Meta purchase are sent by the server (verify
        // endpoint + Razorpay webhook), so they go out even if this page dies.
        // Same event id the server uses for Meta, so the pixel and the server
        // copy are counted once.
        const eventId = `purchase_${firestoreOrderId}`;
        if (typeof window !== 'undefined' && window.dataLayer) {
            const userData: Record<string, string> = {};
            if (details?.email) {
                try { userData.em = await hashData(details.email); } catch { /* silent */ }
            }
            if (details?.phone) {
                try {
                    const phone = `${details.countryCode || '+91'}${details.phone}`.replace(/\D/g, '');
                    userData.ph = await hashData(phone);
                } catch { /* silent */ }
            }
            const payload: Record<string, any> = {
                event: 'purchase',
                event_id: eventId,
                ecommerce: {
                    transaction_id: firestoreOrderId,
                    value: payable,
                    currency: 'INR',
                    coupon: appliedCoupon || undefined,
                    payment_type: isCOD ? 'cod' : 'full',
                    items: tagItems(),
                }
            };
            if (Object.keys(userData).length > 0) payload.user_data = userData;
            window.dataLayer.push(payload);
        }
        oaiOrderCreated(firestoreOrderId, cart.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })), payable);

        // Google Ads purchase conversion (the Google tag is loaded in _document).
        // Full order value, and the order id so Google never counts one order twice.
        const gtag = typeof window !== 'undefined' ? (window as any).gtag : undefined;
        if (typeof gtag === 'function') {
            gtag('event', 'conversion', {
                send_to: GOOGLE_ADS_PURCHASE,
                value: payable,
                currency: 'INR',
                transaction_id: firestoreOrderId,
            });
        }

        if (isCOD && details) {
            window.dataLayer?.push({
                event: 'whatsapp_order_confirm',
                source: 'checkout_cod',
                type: 'order_confirmation',
                order_id: firestoreOrderId,
                total: payable,
            });
            const whatsappUrl = buildWhatsAppUrl(firestoreOrderId, details);
            savedOrderIdRef.current = firestoreOrderId;
            // Booking is paid and the order is saved — clear the cart now
            clearCart();
            setPendingWhatsApp({ whatsappUrl, dueAtDoor });
            setIsProcessing(false);
            window.scrollTo(0, 0);
        } else {
            onPlaceOrder({ id: firestoreOrderId, items: cart, total: payable, paymentId });
        }
    };

    /** Razorpay's window was closed without a success callback */
    const handleDismiss = async (pending: PendingPayment, details: Details) => {
        if (paidRef.current) return; // the success callback is already handling it
        // A UPI payment can complete after the window is closed — check first
        const status = await fetchOrderStatus(pending.firestoreOrderId);
        if (status?.paid) {
            await finishPaidOrder(pending.firestoreOrderId, pending.isCOD, '', details);
            return;
        }
        setIsProcessing(false);
        if (status?.processing) {
            showError('Your bank is still confirming the payment. Please wait a minute, then tap Pay again. You won’t be charged twice.');
            return;
        }
        window.dataLayer?.push({ event: 'payment_closed', payment_type: pending.isCOD ? 'cod' : 'full' });
        setNotice({ kind: 'cancelled', text: `Payment not finished. Your ${cartBats === 1 ? 'bat' : 'bats'} and your details are saved here, and you won’t be charged twice.` });
    };

    /** Razorpay says the payment went through */
    const handlePaid = async (pending: PendingPayment, details: Details, paymentId: string, rzpOrderId: string, signature: string) => {
        paidRef.current = true;
        setIsProcessing(true);
        setNotice({ kind: 'info', text: 'Payment received. Confirming your order…' });
        const result = await verifyPayment({
            razorpay_order_id: rzpOrderId,
            razorpay_payment_id: paymentId,
            razorpay_signature: signature,
            firestoreOrderId: pending.firestoreOrderId,
        });
        if (result === 'invalid') {
            setPaymentProblem(paymentId);
            setIsProcessing(false);
            return;
        }
        // Verified — or the check couldn't get through on a weak signal. Either way the
        // money has been taken and the server confirms the order itself (Razorpay
        // webhook), so never offer to pay again: show the order as placed.
        await finishPaidOrder(pending.firestoreOrderId, pending.isCOD, paymentId, details);
    };

    const startPayment = (pending: PendingPayment, details: Details) => {
        paidRef.current = false;
        openRazorpay(
            pending.razorpayOrderId,
            pending.chargeAmount * 100,
            pending.description,
            details,
            (paymentId, rzpOrderId, signature) => { handlePaid(pending, details, paymentId, rzpOrderId, signature); },
            () => { handleDismiss(pending, details); }
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const checked = checkDetails(form);
        if (!checked.valid) { goToFirstProblem(); return; }

        // Synchronous lock: the isProcessing state alone can't stop two submits
        // landing in the same tick (double-click / Enter + click), which would
        // open two payment modals and risk a double charge.
        if (submitLockRef.current) return;
        submitLockRef.current = true;

        const details = checked.sanitized! as Details;
        setNotice(null);
        setShowProblems(false);
        setIsProcessing(true);
        window.dataLayer?.push({ event: 'add_payment_info', ecommerce: { currency: 'INR', value: payable, payment_type: isCOD ? 'cod' : 'full', items: tagItems() } });

        try {
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                showError('The payment window did not load. Please check your connection and tap Pay again.', true);
                setIsProcessing(false);
                return;
            }

            const items = cart.map(item => ({ id: item.id, quantity: item.quantity, size: item.size }));
            const customer = {
                firstName: details.firstName,
                lastName: details.lastName,
                email: details.email,
                phone: details.phone,
                countryCode: details.countryCode,
                address: details.address,
                city: details.city,
                state: details.state,
                zip: details.zip,
                country: details.country,
            };
            const key = JSON.stringify({ items, method: details.paymentMethod, coupon: appliedCoupon || '', customer });

            // A payment that wasn't finished: was it paid after all? If not, and nothing
            // changed since, retry it with the same Razorpay order (which can never be
            // paid twice) instead of starting a second one.
            const pending = loadPending();
            if (pending) {
                const status = await fetchOrderStatus(pending.firestoreOrderId);
                if (status?.paid) {
                    await finishPaidOrder(pending.firestoreOrderId, pending.isCOD, '', details);
                    return;
                }
                if (status && pending.key === key) {
                    startPayment(pending, details);
                    return;
                }
                if (status?.processing) {
                    showError('Your bank is still confirming your last payment. Please wait a minute, then tap Pay again. You won’t be charged twice.');
                    setIsProcessing(false);
                    return;
                }
                // Something changed (e.g. cash on delivery instead), or we couldn't check — a new order, below
            }

            // Create the Razorpay order on the server — the amount is computed there.
            // Shipping details go with it so the order is saved BEFORE payment and a
            // paid order can never be lost even if this browser dies mid-payment.
            const res = await fetch('/api/create-razorpay-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${await orderToken()}`,
                },
                body: JSON.stringify({
                    items,
                    paymentMethod: details.paymentMethod,
                    coupon: appliedCoupon || undefined,
                    // Which ad / post brought this buyer (for Admin → Reports and Meta)
                    attribution: getAttribution(),
                    customer,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                // The server's message says what to fix (a size, a bat no longer sold, a coupon…)
                showError(res.status === 401
                    ? 'Your session expired. Please tap Pay again.'
                    : data.error || 'Something went wrong. Please try again or order on WhatsApp.', res.status !== 401);
                setIsProcessing(false);
                return;
            }

            // The server prices every order from the live catalog. If a price changed
            // since this page loaded, show the new total before taking any money.
            if (Number(data.orderTotal) !== payable) {
                refreshCatalog();
                showError(`A price was just updated — your total is now ₹${Number(data.orderTotal).toLocaleString('en-IN')}. Please check it and tap Pay again.`);
                setIsProcessing(false);
                return;
            }

            const next: PendingPayment = {
                firestoreOrderId: data.firestoreOrderId,
                razorpayOrderId: data.orderId,
                chargeAmount: Number(data.chargeAmount),
                isCOD,
                description: isCOD
                    ? `COD Booking — ₹${COD_BOOKING_PER_BAT} × ${cartBats} bat(s)`
                    : `Full Payment — Wular Sports Order`,
                key,
                createdAt: Date.now(),
            };
            savePending(next);
            startPayment(next, details);
        } catch (error: any) {
            console.error('Order process failed:', error);
            showError(/authenticat|Unable to process/i.test(error?.message || '')
                ? 'Unable to start your order. Please refresh the page and try again.'
                : 'Something went wrong. Please check your connection and tap Pay again.', true);
            setIsProcessing(false);
        }
    };

    const seo = (
        <SEOHead
            title="Checkout | Wular Sports — Kashmiri Willow Cricket Bats"
            description="Complete your order for premium Kashmiri willow cricket bats from Wular Sports. Free delivery across India. Secure checkout via WhatsApp."
            canonicalUrl="https://wularsports.com/checkout"
            robots="noindex, nofollow"
        />
    );

    // WhatsApp confirmation step — shown after order is submitted and WhatsApp
    // is opened. Must be checked BEFORE the empty-cart screen because the cart
    // is cleared as soon as the COD order is saved.
    if (pendingWhatsApp) {
        return (
            <div className="checkout-page">
                {seo}
                <div className="container">
                    <div className="whatsapp-confirm-step">
                        <div className="whatsapp-confirm-icon">
                            <Icon name="fa-whatsapp" />
                        </div>
                        <h2>Order placed — booking paid ✅</h2>
                        <p>One last step: <strong>send us your order on WhatsApp</strong> so we can confirm your delivery details. The message is already written — just tap Send.</p>

                        {whatsAppReminderVisible && (
                            <div className="whatsapp-reminder-banner">
                                <Icon name="fa-exclamation-circle" /> Please send the WhatsApp message — it helps us confirm your delivery quickly.
                            </div>
                        )}

                        <div className="whatsapp-confirm-actions">
                        <a
                            href={pendingWhatsApp.whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn whatsapp-retry-btn"
                            onClick={() => {
                                setWhatsAppReminderVisible(false);
                                window.dataLayer.push({
                                    event: 'whatsapp_retry',
                                    source: 'checkout_retry',
                                    type: 'whatsapp_retry',
                                });
                            }}
                        >
                            <Icon name="fa-whatsapp" /> Send Order on WhatsApp
                        </a>
                        <button
                            className="btn btn-confirm-sent"
                            onClick={() => {
                                window.dataLayer.push({
                                    event: 'whatsapp_confirmed',
                                    source: 'checkout_confirmed',
                                    type: 'whatsapp_sent',
                                });
                                onPlaceOrder({ id: savedOrderIdRef.current });
                            }}
                        >
                            <Icon name="fa-check-circle" /> Done — I've Sent It
                        </button>
                        </div>
                        <p className="whatsapp-confirm-note">Once we receive your message, we'll process and ship your order within 24 hours.{arrivesBy && ` It usually arrives by ${arrivesBy}.`} Please keep <strong>{rupees(pendingWhatsApp.dueAtDoor)}</strong> ready to pay when it does.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (paymentProblem) {
        const help = whatsApp([`Hi Wular Sports, I paid for my order but the website couldn't confirm it. Payment ID: ${paymentProblem}`]);
        return (
            <div className="container checkout-empty">
                {seo}
                <h2>We've received a payment but couldn't confirm it automatically</h2>
                <p style={{ color: '#bbb', margin: '1rem 0' }}>Please don't pay again. Send us your payment ID on WhatsApp and we'll confirm your order right away.</p>
                <p style={{ margin: '0 0 1.5rem' }}>Payment ID: <strong>{paymentProblem}</strong></p>
                <a className="btn" href={help} target="_blank" rel="noopener noreferrer">Message Us on WhatsApp</a>
            </div>
        );
    }

    // The cart and the saved details live in the buyer's browser, so the stored page can't know them yet
    if (!isLoaded) {
        return (
            <div className="container checkout-empty" role="status">
                {seo}
                <p><Icon name="fa-spinner" spin /> Opening your checkout…</p>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="container checkout-empty">
                {seo}
                {unavailable.length > 0 && (
                    <p className="checkout-unavailable" role="status">
                        {unavailable.join(', ')} {unavailable.length === 1 ? 'is' : 'are'} no longer available and {unavailable.length === 1 ? 'was' : 'were'} removed from your cart.
                    </p>
                )}
                <h2>Your cart is empty</h2>
                <button className="btn" onClick={() => router.push(visitorPath('/'))}>Continue Shopping</button>
            </div>
        );
    }

    const delivery = isIndiaOrder ? `Free${arrivesBy ? `, usually by ${arrivesBy}` : ''}` : shopThere ? `Included in the ${shopShort(shopThere)} total` : 'Quoted on WhatsApp';
    const included = `Includes a bat cover, toe guard and extra grip${cartBats > 1 ? ' with every bat' : ''}. Knocked in and oiled.`;
    const toCheck = CHECKOUT_BOXES.filter(([name]) => problems[name]).map(([, label]) => label);

    return (
        <div className="checkout-page">
            {seo}
            <div className="container">
                <div className="checkout-header-mobile">
                    <button className="back-btn-simple" onClick={() => router.back()} aria-label="Back">
                        <Icon name="fa-arrow-left" />
                    </button>
                    <h1 className="page-title">Checkout</h1>
                </div>

                {askAbout && !shopThere && (
                    <UsaOrder to={askAbout} form={form} disabled={isProcessing} india={{ total: rupees(payable), choose: () => { chooseShop('in'); setAskAbout(null); } }} />
                )}

                <ol className="checkout-steps">
                    <li className="is-done"><Icon name="fa-check" /> Bag</li>
                    <li className={isComplete ? 'is-done' : 'is-now'} aria-current={isComplete ? undefined : 'step'}>{isComplete ? <Icon name="fa-check" /> : '2'} Address</li>
                    <li className={isComplete ? 'is-now' : ''} aria-current={isComplete ? 'step' : undefined}>3 Payment</li>
                </ol>

                {/* Mobile Order Summary (Collapsible) */}
                <div className={`checkout-summary-mobile ${isSummaryExpanded ? 'expanded' : ''}`}>
                    <button
                        className="summary-toggle"
                        onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                        aria-expanded={isSummaryExpanded}
                    >
                        <div className="toggle-left">
                            <Icon name="fa-shopping-cart" />
                            <span>{isSummaryExpanded ? 'Hide' : 'Show'} Order Summary</span>
                            <Icon name={isSummaryExpanded ? 'fa-chevron-up' : 'fa-chevron-down'} />
                        </div>
                        {!shopThere && <span className="toggle-total">{rupees(payable)}</span>}
                    </button>

                    <div className="summary-collapsible-content">
                        <OrderItems cart={cart} disabled={isProcessing} onChange={clearNotice} />
                        {discount > 0 && (
                            <div className="summary-row-mini" style={{ color: '#4ade80' }}>
                                <span>Coupon {appliedCoupon}</span>
                                <span>−{rupees(discount)}</span>
                            </div>
                        )}
                        <div className="summary-row-mini">
                            <span>Delivery</span>
                            <span className="summary-delivery">{delivery}</span>
                        </div>
                        <p className="summary-included">{included}</p>
                    </div>
                </div>
                {unavailable.length > 0 && (
                    <div className="checkout-unavailable" role="status">
                        <span>{unavailable.join(', ')} {unavailable.length === 1 ? 'is' : 'are'} no longer available and {unavailable.length === 1 ? 'was' : 'were'} removed from your cart.</span>
                        <button type="button" onClick={dismissUnavailable} aria-label="Dismiss">×</button>
                    </div>
                )}

                <div className="checkout-grid">
                    {/* Left Column: Shipping Details */}
                    <div className="checkout-form-section">
                        {showCard ? (
                            <div className="address-card">
                                <h2 className="section-title-compact">Welcome back, {toDetails(form).firstName}</h2>
                                <p className="address-card__left">Your details are saved on this device. Only the payment is left.</p>
                                <div className="address-card__to">
                                    <p>
                                        <strong>{form.name.trim()}</strong><br />
                                        {form.address}, {form.city}, {form.state} {form.zip}{!isIndiaOrder && `, ${form.country}`}<br />
                                        {form.countryCode} {form.phone}<br />
                                        {form.email}
                                    </p>
                                    <button type="button" onClick={() => setIsEditing(true)} disabled={isProcessing}>Edit</button>
                                </div>
                                <p className="address-card__clear">Not you? <button type="button" onClick={saved.clear} disabled={isProcessing}>Clear these details</button></p>
                                {/* Pay submits this form, whichever way the details are shown */}
                                <form id="checkout-form" onSubmit={handleSubmit} />
                            </div>
                        ) : (
                            <>
                                <h2 className="section-title-compact">Where should we send it?</h2>
                                <p className="checkout-privacy-note">
                                    <Icon name="fa-lock" /> {saved.restored && hasStarted
                                        ? <span>Welcome back. We kept what you typed on this device. <button type="button" onClick={saved.clear} disabled={isProcessing}>Clear</button></span>
                                        : <span>Your details are saved securely as you type, so we can assist you with your order.</span>}
                                </p>

                                <CheckoutAuth authedEmail={authedEmail} disabled={isProcessing} />

                                <CheckoutFields
                                    form={form}
                                    update={update}
                                    countries={COUNTRY_CODES}
                                    showAll={showProblems}
                                    disabled={isProcessing}
                                    emailFromAccount={!!authedEmail && form.email === authedEmail}
                                    onSubmit={handleSubmit}
                                />
                            </>
                        )}
                    </div>

                    {/* Right Column: Order Summary & Payment */}
                    <div className="checkout-summary-section">
                        <div className="desktop-only">
                            <h2 className="section-title-compact">Order Summary</h2>
                            <OrderItems cart={cart} disabled={isProcessing} onChange={clearNotice} />
                            <p className="summary-included">{included}</p>

                            {!shopThere && <div className="summary-totals">
                                <div className="total-row">
                                    <span>Subtotal</span>
                                    <span>{rupees(total)}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="total-row" style={{ color: '#4ade80' }}>
                                        <span>Coupon {appliedCoupon}</span>
                                        <span>−{rupees(discount)}</span>
                                    </div>
                                )}
                                <div className="total-row">
                                    <span>Delivery</span>
                                    <span className="summary-delivery">{delivery}</span>
                                </div>
                                <div className="total-row grand-total">
                                    <span>Total</span>
                                    <span>{rupees(payable)}</span>
                                </div>
                            </div>}
                        </div>

                        <div className="payment-section">
                            <h3>How would you like to pay?</h3>

                            {shopThere && <UsaOrder to={shopThere} form={form} disabled={isProcessing} />}
                            {!isIndiaOrder && !shopThere && (
                                <div className="intl-notice">
                                    <Icon name="fa-globe" />
                                    <div>
                                        <strong>International Order</strong>
                                        <p>Cash on Delivery is only available within India. For international orders, full payment is required. Delivery charges will be communicated to you via WhatsApp or email after your order is placed.</p>
                                    </div>
                                </div>
                            )}

                            {!shopThere && <div className="payment-options">
                                <label className={`payment-option ${isCOD ? '' : 'selected'}`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="full"
                                        checked={!isCOD}
                                        onChange={() => { clearNotice(); update(() => ({ paymentMethod: 'full' })); }}
                                        disabled={isProcessing}
                                    />
                                    <div className="payment-option-content">
                                        <span><Icon name="fa-lock" /> Pay online now</span>
                                        <small>UPI, card or net banking. No extra charges.</small>
                                        {isIndiaOrder && <span className="payment-save-badge">Save {rupees(codFee)} vs COD</span>}
                                    </div>
                                </label>
                                {isIndiaOrder && (
                                    <label className={`payment-option ${isCOD ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="cod"
                                            checked={isCOD}
                                            onChange={() => { clearNotice(); update(() => ({ paymentMethod: 'cod' })); }}
                                            disabled={isProcessing}
                                        />
                                        <div className="payment-option-content">
                                            <span><Icon name="fa-money-bill-wave" /> Cash on Delivery</span>
                                            <small>Pay ₹{COD_BOOKING_PER_BAT}/bat now + balance at door</small>
                                        </div>
                                    </label>
                                )}
                            </div>}

                            {isCOD ? (
                                <div className="cod-breakdown">
                                    <div className="cod-row">
                                        <span>Order total{discount > 0 ? ' (after coupon)' : ''}</span>
                                        <span>{rupees(payable)}</span>
                                    </div>
                                    <div className="cod-row">
                                        <span>Booking amount <em>(paid now via Razorpay)</em></span>
                                        <span className="cod-booking">− {rupees(booking)}</span>
                                    </div>
                                    <div className="cod-row">
                                        <span>Remaining at delivery</span>
                                        <span>{rupees(remaining)}</span>
                                    </div>
                                    <div className="cod-row cod-fee-row">
                                        <span>
                                            COD convenience fee (5%)
                                            <span className="cod-fee-note"> — charged by India Post / DTDC, not by Wular Sports</span>
                                        </span>
                                        <span className="cod-fee">+ {rupees(codFee)}</span>
                                    </div>
                                    <div className="cod-row cod-total-door">
                                        <span><strong>Amount due at delivery</strong></span>
                                        <span><strong>{rupees(dueAtDoor)}</strong></span>
                                    </div>
                                    <p className="cod-save-hint">
                                        <Icon name="fa-lightbulb" /> Choose <strong>Pay online now</strong> and save {rupees(codFee)} in COD charges.
                                    </p>
                                </div>
                            ) : !isIndiaOrder && !shopThere && (
                                <div className="full-payment-note">
                                    <Icon name="fa-check-circle" />
                                    <p>Pay {rupees(payable)} securely via Razorpay now. Delivery charges for your country will be confirmed via WhatsApp or email after order placement.</p>
                                </div>
                            )}
                        </div>

                        {/* Coupon: out of the way, so nobody leaves to hunt for a code */}
                        {shopThere ? null : appliedCoupon ? (
                            <div className="coupon-box">
                                <div className="coupon-applied">
                                    <span><Icon name="fa-check-circle" /> Coupon <strong>{appliedCoupon}</strong> applied — you save {rupees(discount)}</span>
                                    <button
                                        type="button"
                                        onClick={() => { setActiveCoupon(null); setCouponError(''); clearNotice(); }}
                                        disabled={isProcessing}
                                        aria-label="Remove coupon"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        ) : couponOpen ? (
                            <div className="coupon-box">
                                <div className="coupon-input-row">
                                    <input
                                        type="text"
                                        value={couponInput}
                                        onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError(''); }}
                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleApplyCoupon(); } }}
                                        placeholder="Coupon code"
                                        aria-label="Coupon code"
                                        disabled={isProcessing}
                                        autoComplete="off"
                                        autoFocus
                                    />
                                    <button type="button" onClick={handleApplyCoupon} disabled={isProcessing || couponChecking || !couponInput.trim()}>
                                        {couponChecking ? 'Checking…' : 'Apply'}
                                    </button>
                                </div>
                                {couponError && <span className="error-message" role="alert">{couponError}</span>}
                            </div>
                        ) : (
                            <button type="button" className="coupon-link" onClick={() => setCouponOpen(true)} disabled={isProcessing}>Have a coupon code?</button>
                        )}

                        {notice ? (
                            <div className={`pay-notice pay-notice--${notice.kind}`} role="alert" ref={noticeRef}>
                                <p>{notice.text}</p>
                                {(notice.kind === 'cancelled' || notice.help) && (
                                    <div className="pay-notice__ways">
                                        {notice.kind === 'cancelled' && isIndiaOrder && !isCOD && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    update(() => ({ paymentMethod: 'cod' }));
                                                    setNotice({ kind: 'info', text: `Cash on delivery chosen: ${rupees(booking)} now and ${rupees(dueAtDoor)} when the ${cartBats === 1 ? 'bat arrives' : 'bats arrive'}.` });
                                                }}
                                            >
                                                Pay on delivery instead ({rupees(booking)} now)
                                            </button>
                                        )}
                                        <a
                                            href={buildPaymentHelpUrl()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={() => {
                                                import('../services/leads').then(({ trackWhatsAppClick }) =>
                                                    trackWhatsAppClick('checkout_payment_help', undefined, { type: 'order_help', total: payable })
                                                ).catch(() => { /* best-effort */ });
                                            }}
                                        >
                                            <Icon name="fa-whatsapp" /> Order on WhatsApp
                                        </a>
                                    </div>
                                )}
                            </div>
                        ) : showProblems && toCheck.length > 0 && (
                            <div className="pay-notice pay-notice--error" role="status">
                                <p>Please check: {toCheck.join(', ')}.</p>
                            </div>
                        )}

                        {!shopThere && <button
                            type="submit"
                            form="checkout-form"
                            className="btn-place-order"
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <span className="btn-spinner"><Icon name="fa-spinner" spin /> Processing...</span>
                            ) : (
                                <><Icon name="fa-lock" /> {isCOD
                                    ? `Pay ${rupees(booking)} booking & place order`
                                    : `Pay ${rupees(payable)} & place order`}</>
                            )}
                        </button>}
                        <ul className="checkout-promises">
                            <li><Icon name="fa-lock" /> Secure payment by Razorpay. We never see your card or bank details.</li>
                            {isIndiaOrder && <li><Icon name="fa-truck-fast" /> Free delivery{arrivesBy && `, usually by ${arrivesBy}`}</li>}
                            {isIndiaOrder && <li><Icon name="fa-shield-alt" /> 6-month handle warranty</li>}
                            <li><Icon name="fa-undo-alt" /> <span>Defective bats returnable within 3 days (<a href="/return-policy" target="_blank" rel="noopener">return policy</a>)</span></li>
                            <li><Icon name="fa-box-open" /> Made and packed in our own factory in Srinagar, Kashmir</li>
                        </ul>

                        <p className="checkout-help">
                            Questions before you pay?{' '}
                            <a href={whatsApp([`Hi! I have a question before placing my order.${getVisitorRef() ? ` (Ref: ${getVisitorRef()})` : ''}`])} target="_blank" rel="noopener noreferrer">
                                Chat with us on WhatsApp
                            </a>
                        </p>

                        {!isIndiaOrder && !shopThere && (
                            <button
                                type="button"
                                className="btn-delivery-inquiry"
                                onClick={handleDeliveryInquiry}
                                disabled={isProcessing}
                                title="Ask us about delivery charges before placing your order"
                            >
                                <Icon name="fa-whatsapp" /> Ask Delivery Charges on WhatsApp
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
