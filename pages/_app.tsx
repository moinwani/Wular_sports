import type { AppProps } from 'next/app';
import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { CartProvider, useCart } from '../src/context/CartContext';
import { ToastProvider, useToast } from '../src/context/ToastContext';
import { Header } from '../src/components/common/Header';
import { Footer } from '../src/components/common/Footer';
import { Toast } from '../src/components/common/Toast';
import { captureAttribution } from '../src/utils/attributionCapture';
import { startGoogleOneTap } from '../src/services/googleIdentity';
import { CatalogProvider } from '../src/context/CatalogContext';
import '../index.css';
import { oaiPageViewed } from '../src/services/openaiPixel';
import { isUsaPath } from '../src/lib/usaRegion';

declare global {
    interface Window {
        dataLayer: any[];
    }
}

const CartSidebar = dynamic(() => import('../src/components/checkout/CartSidebar').then(m => ({ default: m.CartSidebar })), { ssr: false });
const FloatingButtons = dynamic(() => import('../src/components/common/FloatingButtons').then(m => ({ default: m.FloatingButtons })), { ssr: false });
const FloatingCallButton = dynamic(() => import('../src/components/common/FloatingButtons').then(m => ({ default: m.FloatingCallButton })), { ssr: false });
const BagReminder = dynamic(() => import('../src/components/checkout/BagReminder').then(m => ({ default: m.BagReminder })), { ssr: false });
const UsaBar = dynamic(() => import('../src/components/usa/UsaBar').then(m => ({ default: m.UsaBar })), { ssr: false });
const ExitIntentPopup = dynamic(() => import('../src/components/common/ExitIntentPopup').then(m => ({ default: m.ExitIntentPopup })), { ssr: false });

function AppShell({ Component, pageProps }: AppProps) {
    const router = useRouter();
    const { cart, cartTotal, isCartOpen, openCart, closeCart, addToCart, removeFromCart, updateQuantity } = useCart();
    const { toast, showToast, clearToast } = useToast();
    const atCheckout = router.pathname === '/checkout' || router.pathname === '/usa/checkout';
    const usa = isUsaPath(router.pathname);

    // _document sets this for the first page; moving between the two shops changes it
    useEffect(() => { document.documentElement.lang = usa ? 'en-US' : 'en'; }, [usa]);

    // Google One Tap ("Continue as …") — 4 seconds after the page has loaded, so
    // it never competes with the page itself. Not on checkout (it would cover the
    // form) or admin (it has its own sign-in). Firebase loads only if they tap it.
    // Signing in only pre-fills checkout: it does NOT subscribe anyone to emails
    // (the privacy policy promises newsletters only to people who opt in).
    useEffect(() => {
        const excluded = () => /^\/(checkout|usa\/checkout|admin)/.test(window.location.pathname);
        if (excluded()) return;

        const handleCredential = async (credential: string) => {
            try {
                const { signInWithGoogle } = await import('../src/services/auth');
                const user = await signInWithGoogle(credential);
                showToast(`Welcome, ${user.displayName || 'friend'}! Your details will be ready at checkout.`, 'success');
            } catch { /* silent */ }
        };

        let timer: ReturnType<typeof setTimeout> | undefined;
        // Checked again when it fires: the visitor may have reached checkout by then
        const begin = () => { timer = setTimeout(() => { if (!excluded()) startGoogleOneTap(handleCredential); }, 4000); };
        if (document.readyState === 'complete') begin();
        else window.addEventListener('load', begin, { once: true });
        return () => {
            window.removeEventListener('load', begin);
            clearTimeout(timer);
        };
    }, []);

    useEffect(() => {
        captureAttribution();

        const handleRouteChange = (url: string) => {
            if (window.dataLayer) {
                window.dataLayer.push({ event: 'page_view', page: url });
            }
            oaiPageViewed(url);
        };

        handleRouteChange(window.location.pathname);
        router.events.on('routeChangeComplete', handleRouteChange);
        return () => {
            router.events.off('routeChangeComplete', handleRouteChange);
        };
    }, []);

    return (
        <div className="app">
            <Head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </Head>
            <Header />
            <main>
                <Component {...pageProps} />
            </main>
            {/* A focused checkout: no footer links pulling shoppers away */}
            {!atCheckout && <Footer />}

            {/* The US shop has its own bag, in dollars */}
            {!usa && (
                <CartSidebar
                    isOpen={isCartOpen}
                    onClose={closeCart}
                    cart={cart}
                    onUpdateQuantity={updateQuantity}
                    onRemoveItem={removeFromCart}
                    onCheckout={() => {
                        closeCart();
                        router.push('/checkout');
                    }}
                    total={cartTotal}
                />
            )}

            <Toast
                message={toast?.message || ''}
                // "Added to cart" is noise once the shopper is already at checkout, and on
                // phones it covered the open bag's "Proceed to Checkout" button
                isVisible={!!toast && !atCheckout && !isCartOpen}
                type={toast?.type}
                onClose={clearToast}
            />
            {/* Contact buttons would cover admin tables and distract at checkout (it has its own WhatsApp link) */}
            {!router.pathname.startsWith('/admin') && !atCheckout && (
                <>
                    <FloatingButtons />
                    {/* A call to India from the USA is expensive, and the button covers the price on phones */}
                    {!usa && <><FloatingCallButton /><UsaBar /><BagReminder /></>}
                </>
            )}
            <ExitIntentPopup />
        </div>
    );
}

export default function App(props: AppProps) {
    return (
        <CatalogProvider initial={props.pageProps?.catalog || null}>
            <CartProvider>
                <ToastProvider>
                    <AppShell {...props} />
                </ToastProvider>
            </CartProvider>
        </CatalogProvider>
    );
}
