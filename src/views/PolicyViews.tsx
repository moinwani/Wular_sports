import { FC, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { SEOHead } from '../components/common/SEOHead';
import { GULF_SHOPS, USA_DELIVERY_USD, visitorShop, type ShopId } from '../lib/usaRegion';

const DeliveryAbroad = dynamic(() => import('../components/usa/DeliveryAbroad').then(m => m.DeliveryAbroad));

export const PrivacyPolicyView: FC = () => (
    <div className="view policy-view">
        <SEOHead
            title="Privacy Policy | Wular Sports"
            description="The Wular Sports privacy policy: how we collect, use and protect your personal information when you shop for Kashmiri willow cricket bats on wularsports.com."
            canonicalUrl="https://wularsports.com/privacy-policy"
        />
        <div className="container">
            <h1 className="section-title">Privacy Policy</h1>
            <div className="policy-content">
                <p><strong>Effective Date:</strong> 30/12/2026</p>
                <p>At Wular Sports, your privacy is important to us. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website.</p>
                <h3>Information We Collect:</h3>
                <ul>
                    <li>Name, phone number, address, and other order-related information</li>
                    <li>Details you enter on our checkout form are saved securely as you type — including if you don't complete the order — so we can assist you with your purchase and follow up if you had trouble ordering</li>
                    <li>The checkout details are also kept in your own browser, so they are still there if you leave the page and come back. They are removed after you pay, when you tap &ldquo;Clear&rdquo;, or after 7 days</li>
                    <li>Interactions with our website, such as taps on our WhatsApp buttons and the products you were viewing, along with an anonymous reference code that helps us connect your WhatsApp chat to your enquiry</li>
                    <li>Email addresses submitted for our newsletter or discount offers</li>
                    <li>Product reviews you choose to submit (published only after moderation)</li>
                    <li>Payment details (only processed via secure third-party gateways like Razorpay — we never see or store your card/UPI details)</li>
                    <li>Browsing behavior and analytics (for site improvement)</li>
                    <li>The country you visit from (known from your internet connection) and the time zone of your device, to open the shop for your country. If you choose another shop, your browser remembers it for 30 days</li>
                </ul>
                <h3>How We Use It:</h3>
                <ul>
                    <li>To process orders and deliver products</li>
                    <li>For customer service and support, including following up on incomplete orders via WhatsApp or email</li>
                    <li>To improve user experience and website functionality</li>
                    <li>For promotional emails or WhatsApp messages (only if opted-in)</li>
                </ul>
                <h3>Data Security:</h3>
                <p>We implement strict measures to secure your data and never share your information with unauthorized third parties.</p>
                <h3>Third-Party Services:</h3>
                <p>We use trusted services like Razorpay for payment processing and WhatsApp for order communication. To understand how visitors use our site and how well our ads work, we use analytics and advertising measurement tools from Google (Analytics and Tag Manager), Microsoft (Clarity), Meta and OpenAI. After an order, we may also offer you an optional survey from Google Customer Reviews; if you agree, your email address, order number and expected delivery date are shared with Google so it can ask how your purchase went. These services have their own privacy policies.</p>
                <h3>Your Rights:</h3>
                <p>You may request access, correction, or deletion of your personal data at any time.</p>
            </div>
        </div>
    </div>
);

export const ReturnPolicyView: FC = () => (
    <div className="view policy-view">
        <SEOHead
            title="Return Policy | Wular Sports"
            description="Wular Sports return policy: defective bats can be returned within 3 days of delivery. How to report a defect, return shipping, and replacements or refunds."
            canonicalUrl="https://wularsports.com/return-policy"
        />
        <div className="container">
            <h1 className="section-title">Return Policy</h1>
            <div className="policy-content">
                <p><strong>Effective Date:</strong> 26/11/2026</p>
                <p>Every Wular Sports bat is handcrafted and checked before dispatch. If your bat arrives defective, we will put it right. This is our return policy:</p>
                <h3>Which Bats Can Be Returned:</h3>
                <ul>
                    <li>We accept returns of <strong>defective bats only</strong>: a bat with a manufacturing defect, or one damaged in delivery (for example, a cracked blade, a broken or loose handle, or the wrong bat sent).</li>
                    <li>Bats that are not defective cannot be returned. We do not accept returns for a change of mind or a different weight or size preference, so please ask us on WhatsApp before ordering if you are unsure which bat to choose.</li>
                    <li>Wear from playing (surface cracks, marks or dents on the face and edges after use) is not a defect.</li>
                </ul>
                <h3>Return Window:</h3>
                <ul>
                    <li>A defect must be reported within <strong>3 days of delivery</strong>.</li>
                    <li>Requests made after 3 days cannot be accepted.</li>
                </ul>
                <h3>How to Return a Defective Bat:</h3>
                <ol>
                    <li>Within 3 days of delivery, contact us on WhatsApp or email with your Order ID and clear photos or a video of the defect.</li>
                    <li>We will review your request within 24–48 hours and confirm whether the return is approved.</li>
                    <li>Once approved, post the bat back to us in its original packaging, with its cover and accessories.</li>
                </ol>
                <h3>Return Shipping:</h3>
                <p>The customer posts the bat back and pays the return shipping charges. The original delivery charges are not refundable.</p>
                <h3>Replacement or Refund:</h3>
                <ul>
                    <li>When we receive the bat and confirm the defect, we will send a replacement or give a refund, depending on the case.</li>
                    <li>Refunds are initiated within 5–7 business days of receiving the bat, to the original payment method or UPI account.</li>
                </ul>
                <h3>Customised Bats:</h3>
                <p>Customised bats (name engraved, special finishes or custom specifications) follow the same rule: they can be returned only if defective.</p>
                <h3>Handle Warranty:</h3>
                <p>Where a bat comes with a handle warranty, that warranty applies separately under its own terms and is not limited to the 3-day return window.</p>
            </div>
        </div>
    </div>
);

/** Someone in a country with its own shop reads the delivery charge of that country and no other. The page starts out the same for everyone */
const DeliveryByCountry: FC = () => {
    const [shop, setShop] = useState<ShopId>('in');
    useEffect(() => setShop(visitorShop()), []);
    if (shop !== 'in') return <DeliveryAbroad id={shop} />;
    return (
        <>
            <h3>Delivery Within India:</h3>
            <ul>
                <li>Delivery is <strong>free</strong> to every address in India.</li>
                <li>We dispatch orders within 24 hours by India Post. Delivery usually takes 6–7 business days.</li>
                <li>Cash on delivery is available. You pay ₹500 per bat online to book the order. The rest is paid at the door, with a 5% cash on delivery fee on that amount.</li>
            </ul>
            <h3>Delivery to the USA:</h3>
            <ul>
                <li>Delivery is <strong>${USA_DELIVERY_USD} per bat</strong> to any US state. You can order in dollars from our <Link href="/usa">US shop</Link>.</li>
                <li>Teams ordering several bats to one address can ask us for one delivery price for the whole box.</li>
            </ul>
            <h3>Delivery to the Gulf:</h3>
            <ul>
                <li>Six countries have their own shop, with the bat prices and the delivery charge in their own currency: {GULF_SHOPS.map((s, i) => (
                    <span key={s.id}>{i > 0 && (i === GULF_SHOPS.length - 1 ? ' and ' : ', ')}<Link href={s.path} prefetch={false}>{s.name}</Link></span>
                ))}.</li>
                <li>For an address in Saudi Arabia we need your National Address. Parcel companies there no longer take a parcel without it.</li>
            </ul>
            <h3>Delivery to Other Countries:</h3>
            <p>The charge depends on your address. Ask us on WhatsApp or by email and we will confirm it. Orders from outside India are paid in full online.</p>
        </>
    );
};

export const ShippingPolicyView: FC = () => (
    <div className="view policy-view">
        <SEOHead
            title="Shipping Policy | Wular Sports"
            description="Wular Sports shipping policy: free delivery across India, delivery to the USA, the Gulf and other countries, dispatch times, tracking and import duty."
            canonicalUrl="https://wularsports.com/shipping-policy"
        />
        <div className="container">
            <h1 className="section-title">Shipping Policy</h1>
            <div className="policy-content">
                <p><strong>Effective Date:</strong> 30/12/2026</p>
                <p>Every bat is sent from our workshop in Srinagar, Kashmir.</p>
                <DeliveryByCountry />
                <h3>Import Duty and Taxes:</h3>
                <p>Duties and taxes charged by the country the bat is sent to are paid by the buyer. They are not part of our price or our delivery charge. Where they have to be paid before posting, we tell you the amount before we ship your bat.</p>
                <h3>Tracking:</h3>
                <p>We send you a tracking number when your order is dispatched. Delivery times outside India depend on the postal service and on customs. If you need a bat by a certain date, ask us before you order.</p>
                <h3>Damaged in Delivery:</h3>
                <p>If your bat arrives damaged, contact us within 3 days of delivery with photos or a video. Our <Link href="/return-policy">return policy</Link> explains what happens next.</p>
                <h3>Contact:</h3>
                <p>WhatsApp: <a href="https://wa.me/919320622451">+91 93206 22451</a><br />Email: <a href="mailto:wularsports@gmail.com">wularsports@gmail.com</a></p>
                <p><small>The city and state filled in from your PIN code at checkout are adapted from the <a href="https://www.data.gov.in/resource/all-india-pincode-directory-till-last-month" rel="nofollow">All India Pincode Directory</a> of the Department of Posts, Government of India, under the <a href="https://www.data.gov.in/Godl" rel="nofollow">Government Open Data License – India</a>.</small></p>
            </div>
        </div>
    </div>
);

export const TermsAndConditionsView: FC = () => (
    <div className="view policy-view">
        <SEOHead
            title="Terms & Conditions | Wular Sports"
            description="Read the Wular Sports terms and conditions. Our policies cover ordering, payment, delivery, and use of wularsports.com for Kashmiri willow cricket bats."
            canonicalUrl="https://wularsports.com/terms-conditions"
        />
        <div className="container">
            <h1 className="section-title">Terms and Conditions</h1>
            <div className="policy-content">
                <p><strong>Effective Date:</strong> 30/12/2026</p>
                <p>By accessing and using Wular Sports, you agree to the following terms:</p>
                <h3>1. Use of Website:</h3>
                <p>You must be at least 18 years old or have parental supervision to use our site and make purchases.</p>
                <h3>2. Product Accuracy:</h3>
                <p>We strive to display accurate descriptions and images. However, natural wood variations may cause slight differences in actual bats.</p>
                <h3>3. Pricing:</h3>
                <p>Prices are listed in Indian rupees (INR). Our shops for the USA and the Gulf countries list them in the currency of that country. We reserve the right to change prices without prior notice.</p>
                <h3>4. Orders & Payment:</h3>
                <p>Orders are confirmed only after full or partial payment is made. We reserve the right to cancel any order due to unforeseen issues like stock unavailability or payment problems.</p>
                <h3>5. Intellectual Property:</h3>
                <p>All content, including logos, images, and product descriptions, belongs to Wular Sports and cannot be copied or reused without permission.</p>
                <h3>6. Limitation of Liability:</h3>
                <p>We are not liable for any indirect or incidental damages arising from use of the website or products.</p>
                <h3>7. Governing Law:</h3>
                <p>These terms are governed by the laws of India, and any disputes shall be settled under the jurisdiction of Srinagar.</p>
            </div>
        </div>
    </div>
);
