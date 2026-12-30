import type { AppProps } from 'next/app';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { CartProvider, useCart } from '../src/context/CartContext';
import { ToastProvider, useToast } from '../src/context/ToastContext';
import { Header } from '../src/components/common/Header';
import { Footer } from '../src/components/common/Footer';
import { Toast } from '../src/components/common/Toast';
import { captureAttribution } from '../src/utils/attributionCapture';
import { CatalogProvider } from '../src/context/CatalogContext';
import '../index.css';
import { oaiPageViewed } from '../src/services/openaiPixel';
import { inUsaTimeZone, isUsaPath } from '../src/lib/usaRegion';

declare global {
    interface Window {
        dataLayer: any[];
    }
}

const CartSidebar = dynamic(() => import('../src/components/checkout/CartSidebar').then(m => ({ default: m.CartSidebar })), { ssr: false });
const FloatingButtons = dynamic(() => import('../src/components/common/FloatingButtons').then(m => ({ default: m.FloatingButtons })), { ssr: false });
const FloatingCallButton = dynamic(() => import('../src/components/common/FloatingButtons').then(m => ({ default: m.FloatingCallButton })), { ssr: false });
const BagReminder = dynamic(() => import('../src/components/checkout/BagReminder').then(m => ({ default: m.BagReminder })), { ssr: false });
const UsaVisitor = dynamic(() => import('../src/components/usa/UsaVisitor').then(m => ({ default: m.UsaVisitor })), { ssr: false });
const ExitIntentPopup = dynamic(() => import('../src/components/common/ExitIntentPopup').then(m => ({ default: m.ExitIntentPopup })), { ssr: false });

function AppShell({ Component, pageProps }: AppProps) {
    const router = useRouter();
    const { cart, cartTotal, isCartOpen, openCart, closeCart, addToCart, removeFromCart, updateQuantity } = useCart();
    const { toast, clearToast } = useToast();
    const atCheckout = router.pathname === '/checkout' || router.pathname === '/usa/checkout';
    const usa = isUsaPath(router.pathname);

    // Only the browser knows the visitor's clock, so the page itself is the same for everyone, Google included
    const [fromUsa, setFromUsa] = useState<boolean | null>(null);
    useEffect(() => setFromUsa(inUsaTimeZone()), []);

    // _document sets this for the first page; moving between the two shops changes it
    useEffect(() => { document.documentElement.lang = usa ? 'en-US' : 'en'; }, [usa]);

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

    // The owner's admin panel has its own frame: no shop menu, bag, footer or pop-ups around it
    if (router.pathname === '/admin') {
        return (
            <>
                <Head>
                    <meta name="viewport" content="width=device-width, initial-scale=1" />
                </Head>
                <Component {...pageProps} />
            </>
        );
    }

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
            {/* Contact buttons would distract at checkout (it has its own WhatsApp link) */}
            {!atCheckout && (
                <>
                    <FloatingButtons />
                    {/* A call to India from the USA is expensive, and the button covers the price on phones */}
                    {!usa && fromUsa === false && <><FloatingCallButton /><BagReminder /></>}
                </>
            )}
            {fromUsa && <UsaVisitor />}
            {/* Its coupon is for the Indian shop */}
            {fromUsa === false && <ExitIntentPopup />}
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
