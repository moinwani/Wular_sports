import { FC } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { SEOHead } from '../components/common/SEOHead';
import { UsaWhatsApp } from '../components/usa/UsaBat';
import { useShop } from '../context/ShopContext';

/** Shown after a paid order from a shop abroad */
export const UsaThankYouView: FC = () => {
    const shop = useShop();
    const id = String(useRouter().query.id || '');
    return (
        <div className="view usa-page usa-message">
            <SEOHead title={`Order placed | Wular Sports ${shop.name}`} robots="noindex, nofollow" canonicalUrl={`https://wularsports.com${shop.path}/thank-you`} locale={`en_${shop.iso}`} />
            <h1>Thank you, your order is placed</h1>
            <p>Your payment went through and a confirmation is on its way to your email. We ship your order from Srinagar and send you a tracking number.</p>
            {id && <p>Order ID: <strong>{id}</strong></p>}
            <div className="usa-actions">
                <Link href={shop.path} className="btn usa-btn">Back to the bats</Link>
                <UsaWhatsApp message={`Hi Wular Sports, I have a question about my ${shop.short} order${id ? ` ${id}` : ''}:\n\n`} source="thank_you">Ask about your order</UsaWhatsApp>
            </div>
        </div>
    );
};
