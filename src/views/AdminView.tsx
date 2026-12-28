import { FC, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { AdminRoute } from '../components/admin/AdminRoute';
import { I } from '../components/admin/AdminIcon';
import { CustomersPage } from '../components/admin/CustomersPage';
import { CustomerSheet } from '../components/admin/CustomerSheet';
import { HomePage } from '../components/admin/HomePage';
import { MorePage, SUB_PAGES, useSignOut } from '../components/admin/MorePage';
import { OrdersPage } from '../components/admin/OrdersPage';
import { OrderSheet } from '../components/admin/OrderSheet';
import { ReportsPage } from '../components/admin/ReportsPage';
import { SaleForm } from '../components/admin/SaleForm';
import { Loading, Notice, UiProvider } from '../components/admin/ui';
import { AdminDataProvider, useAdminData } from '../hooks/useAdminData';
import { AdminPlaceProvider, usePlace } from '../hooks/useAdminPlace';

const loading = () => <Loading />;
const later = (load: () => Promise<FC>) => dynamic(load, { ssr: false, loading });

/** Pages under More are fetched when they're opened */
const SUB: Record<string, ReturnType<typeof later>> = {
    products: later(() => import('../components/admin/ProductsPage').then(m => m.ProductsPage)),
    reviews: later(() => import('../components/admin/ReviewsPage').then(m => m.ReviewsPage)),
    coupons: later(() => import('../components/admin/CouponsPage').then(m => m.CouponsPage)),
    ads: later(() => import('../components/admin/AdsPage').then(m => m.AdsPage)),
    blog: later(() => import('../components/admin/BlogPage').then(m => m.BlogPage)),
    newsletter: later(() => import('../components/admin/NewsletterPage').then(m => m.NewsletterPage)),
    settings: later(() => import('../components/admin/SettingsPage').then(m => m.SettingsPage)),
};

const MENU = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'orders', label: 'Orders', icon: 'box-open' },
    { id: 'customers', label: 'Customers', icon: 'users' },
    { id: 'reports', label: 'Reports', icon: 'chart' },
    { id: 'more', label: 'More', icon: 'bars' },
];

const Page: FC = () => {
    const { page } = usePlace();
    const Sub = SUB[page.page];
    if (Sub) return <Sub />;
    switch (page.page) {
        case 'orders': return <OrdersPage tab={page.arg} />;
        case 'customers': return <CustomersPage />;
        case 'reports': return <ReportsPage />;
        case 'more': return <MorePage />;
        default: return <HomePage />;
    }
};

const Frame: FC = () => {
    const { page, sheet, go } = usePlace();
    const { loading: starting, failed, refresh, work, saleDraft, closeSale } = useAdminData();
    const signOut = useSignOut();
    const main = useRef<HTMLElement>(null);
    const here = MENU.some(m => m.id === page.page) ? page.page : SUB_PAGES.some(p => p.id === page.page) ? 'more' : 'home';

    // Another page: the keyboard and the screen reader go to it too
    const shown = useRef(page.page);
    useEffect(() => {
        if (shown.current === page.page) return;
        shown.current = page.page;
        main.current?.focus({ preventScroll: true });
    }, [page.page]);

    return (
        <div className="ws-frame">
            <nav className="ws-nav" aria-label="Admin">
                <p className="ws-nav__brand"><img src="/icon-192.png" alt="" width={32} height={32} />Wular Sports</p>
                <div className="ws-nav__menu">
                    {MENU.map(m => (
                        <button key={m.id} type="button" aria-current={here === m.id ? 'page' : undefined} onClick={() => go(m.id)}>
                            <I name={m.icon} /><span>{m.label}</span>
                            {m.id === 'orders' && work.pack.length > 0 && <span className="ws-count" aria-label={`${work.pack.length} to pack`}>{work.pack.length}</span>}
                        </button>
                    ))}
                </div>
                <div className="ws-nav__end">
                    <a href="/" target="_blank" rel="noopener noreferrer"><I name="external-link-alt" /><span>Open your shop</span></a>
                    <button type="button" onClick={signOut}><I name="sign-out" /><span>Sign out</span></button>
                </div>
            </nav>
            <main className="ws-main" ref={main} tabIndex={-1}>
                {starting ? <Loading what="Loading your shop…" /> : (
                    <>
                        {failed.length > 0 && (
                            <Notice tone="red">
                                <p><strong>Not everything could be loaded:</strong> {failed.join(', ')}. The numbers may be incomplete.</p>
                                <div className="ws-acts"><button type="button" className="ws-btn" onClick={() => (failed.includes('orders') ? window.location.reload() : refresh())}>Try again</button></div>
                            </Notice>
                        )}
                        <Page />
                    </>
                )}
            </main>
            {!starting && sheet?.page === 'order' && <OrderSheet key={sheet.arg} id={sheet.arg} />}
            {!starting && sheet?.page === 'customer' && <CustomerSheet key={sheet.arg} id={sheet.arg} />}
            {saleDraft && <SaleForm draft={saleDraft} onClose={closeSale} />}
        </div>
    );
};

export const AdminView: FC = () => (
    <div className="ws">
        <AdminRoute>
            <UiProvider>
                <AdminPlaceProvider>
                    <AdminDataProvider>
                        <Frame />
                    </AdminDataProvider>
                </AdminPlaceProvider>
            </UiProvider>
        </AdminRoute>
    </div>
);
