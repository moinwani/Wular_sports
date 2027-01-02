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
import { homeShop, pageLang, shopAt, visitorShop, type ShopId } from '../src/lib/usaRegion';

declare global {
    interface Window {
        dataLayer: any[];
    }
}

const CartSidebar = dynamic(() => import('../src/components/checkout/CartSidebar').then(m => ({ default: m.CartSidebar })), { ssr: false });
const FloatingButtons = dynamic(() => import('../src/components/common/FloatingButtons').then(m => ({ default: m.FloatingButtons })), { ssr: false });
const FloatingCallButton = dynamic(() => import('../src/components/common/FloatingButtons').then(m => ({ default: m.FloatingCallButton })), { ssr: false });
const BagReminder = dynamic(() => import('../src/components/checkout/BagReminder').then(m => ({ default: m.BagReminder })), { ssr: false });
const AbroadVisitor = dynamic(() => import('../src/components/usa/AbroadVisitor').then(m => ({ default: m.AbroadVisitor })), { ssr: false });
const ExitIntentPopup = dynamic(() => import('../src/components/common/ExitIntentPopup').then(m => ({ default: m.ExitIntentPopup })), { ssr: false });

const ORDER_PAGE = /\/(checkout|thank-you|order-success)$/;

function AppShell({ Component, pageProps }: AppProps) {
    const router = useRouter();
    const { cart, cartTotal, isCartOpen, openCart, closeCart, addToCart, removeFromCart, updateQuantity } = useCart();
    const { toast, clearToast } = useToast();
    const atCheckout = router.pathname.endsWith('/checkout');

    // Where the visitor is, is asked in the browser only, so the page itself is the same for everyone, Google included
    const [home, setHome] = useState<ShopId | null>(null);
    useEffect(() => setHome(homeShop()), []);

    // The shop around the page: its menu, its footer and its bag. Articles, About and the
    // policies are the same for all countries, so visitors from abroad keep their own shop there
    const own = home ? visitorShop() : 'in';
    const shop = own === 'in' || ORDER_PAGE.test(router.pathname) ? shopAt(router.pathname) : own;
    const abroad = shop !== 'in';

    // _document sets this for the first page; moving between the shops changes it
    const lang = pageLang(router.pathname);
    useEffect(() => { document.documentElement.lang = lang; }, [lang]);

    // A tap on a link must never look ignored: until the next page is there, a thin
    // gold line runs along the top (.is-loading in index.css). On a weak connection
    // that takes seconds, and without a sign people tap again or leave
    useEffect(() => {
        const loading = (on: boolean) => document.documentElement.classList.toggle('is-loading', on);
        const start = (_url: string, { shallow }: { shallow: boolean }) => loading(!shallow);
        const end = () => loading(false);
        router.events.on('routeChangeStart', start);
        router.events.on('routeChangeComplete', end);
        router.events.on('routeChangeError', end);
        return () => {
            router.events.off('routeChangeStart', start);
            router.events.off('routeChangeComplete', end);
            router.events.off('routeChangeError', end);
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
            <Header shop={shop} />
            <main>
                <Component {...pageProps} />
            </main>
            {/* A focused checkout: no footer links pulling shoppers away */}
            {!atCheckout && <Footer shop={shop} />}

            {/* The shops abroad have their own bag, in their own money */}
            {!abroad && (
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
                    {/* A call to India from abroad is expensive, and the button covers the price on phones */}
                    {!abroad && home === 'in' && <><FloatingCallButton /><BagReminder /></>}
                </>
            )}
            {home && home !== 'in' && <AbroadVisitor home={home} />}
            {/* Its coupon is for the Indian shop */}
            {!abroad && home === 'in' && <ExitIntentPopup />}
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
