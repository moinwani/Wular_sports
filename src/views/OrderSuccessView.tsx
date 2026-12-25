import { FC, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { SEOHead } from '../components/common/SEOHead';
import { Icon } from '../components/common/Icon';
import { useDeliveryBy } from '../hooks/useDeliveryBy';
import { useVisitorRef } from '../hooks/useVisitorRef';
import { showReviewOptIn } from '../services/googleCustomerReviews';
import { whatsAppLinkWithRef } from '../utils/helpers';
import { LastOrder, readLastOrder } from '../utils/lastOrder';

export const OrderSuccessView: FC = () => {
    const router = useRouter();
    const orderId = router.query.id as string || '';
    const visitorRef = useVisitorRef();
    const arrivesBy = useDeliveryBy();
    const [order, setOrder] = useState<LastOrder | null>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Google Customer Reviews survey offer (only right after checkout)
    useEffect(() => {
        if (!router.isReady) return;
        setOrder(readLastOrder(orderId));
        showReviewOptIn(orderId);
    }, [router.isReady, orderId]);

    const many = !!order && order.bats > 1;

    return (
        <div className="view order-success-view">
            <SEOHead
                title="Order Confirmed | Wular Sports"
                description="Thank you for your order. We have received your request."
                canonicalUrl="https://wularsports.com/order-success"
                robots="noindex, nofollow"
            />
            <div className="container order-success">
                <div className="success-icon"><Icon name="fa-check-circle" /></div>
                <h1>Order Placed Successfully!</h1>
                <p className="order-success__thanks">Thank you for choosing a Wular Sports bat.</p>
                {orderId && <p className="order-success__id">Your Order ID: <strong>{orderId}</strong></p>}

                <h2>What happens next</h2>
                {order && order.country !== 'India' ? (
                    <ol className="order-success__next">
                        <li>We confirm the delivery charge for your country on WhatsApp or email.</li>
                        <li>We pack your {many ? 'bats' : 'bat'} at our factory in Srinagar, Kashmir and send you the tracking number.</li>
                    </ol>
                ) : (
                    <ol className="order-success__next">
                        <li>We pack your {many ? 'bats' : 'bat'} at our factory in Srinagar, Kashmir and post {many ? 'them' : 'it'} within 24 hours.</li>
                        <li>You get the India Post tracking ID on WhatsApp.</li>
                        <li>
                            {many ? 'They usually arrive' : 'It usually arrives'} {arrivesBy ? <>by <strong>{arrivesBy}</strong></> : 'in 6–7 business days'}.
                            {!!order?.dueAtDoor && <> Please keep <strong>₹{order.dueAtDoor.toLocaleString('en-IN')}</strong> ready to pay at the door.</>}
                        </li>
                    </ol>
                )}

                <div className="actions">
                    <button className="btn" onClick={() => router.push('/collection')}>Continue Shopping</button>
                    <button className="btn btn-outline" onClick={() => router.push('/')}>Back to Home</button>
                </div>
                <p className="checkout-help">
                    Question about your order?{' '}
                    <a href={whatsAppLinkWithRef(`Hi, I have a question about my order${orderId ? ` ${orderId}` : ''}:\n\n`, visitorRef)} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
                </p>
            </div>
        </div>
    );
};
