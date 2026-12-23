import Link from 'next/link';
import { useRouter } from 'next/router';
import { SEOHead } from '../../src/components/common/SEOHead';
import { UsaWhatsApp } from '../../src/components/usa/UsaBat';

/** Shown after a paid order from the US checkout */
export default function UsaThankYouPage() {
    const id = String(useRouter().query.id || '');
    return (
        <div className="view usa-page usa-message">
            <SEOHead title="Order placed | Wular Sports USA" robots="noindex, nofollow" canonicalUrl="https://wularsports.com/usa/thank-you" locale="en_US" />
            <h1>Thank you, your order is placed</h1>
            <p>Your payment went through and a confirmation is on its way to your email. Next, we will tell you the US import duty, if any, and then ship your order from Srinagar.</p>
            {id && <p>Order ID: <strong>{id}</strong></p>}
            <div className="usa-actions">
                <Link href="/usa" className="btn usa-btn">Back to the bats</Link>
                <UsaWhatsApp message={`Hi Wular Sports, I have a question about my US order${id ? ` ${id}` : ''}:\n\n`} source="usa_thank_you">Ask about your order</UsaWhatsApp>
            </div>
        </div>
    );
}
