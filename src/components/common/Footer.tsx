import { FC, memo, useState } from 'react';
import Link from 'next/link';
import { thisYear, whatsAppLinkWithRef } from '../../utils/helpers';
import { useVisitorRef } from '../../hooks/useVisitorRef';
import { INSTAGRAM_LINK, PINTEREST_LINK, YOUTUBE_LINK } from '../../data/constants';
import { subscribe } from '../../services/subscribe';
import { useToast } from '../../context/ToastContext';
import { Icon } from './Icon';
import { useCatalog } from '../../context/CatalogContext';
import { GULF_SHOPS, shopMenu, type ShopId } from '../../lib/usaRegion';
import { ShopLink } from './ShopLink';

export const Footer: FC<{ shop: ShopId }> = memo(({ shop }) => {
    const visitorRef = useVisitorRef();
    const { categories } = useCatalog();
    const abroad = shopMenu(shop);
    const { showToast } = useToast();
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        setSubmitting(true);
        const result = await subscribe(email);
        if (result.success) {
            showToast(result.message, 'success');
            setEmail('');
        } else {
            showToast(result.message, result.message.includes('already') ? 'info' : 'error');
        }
        setSubmitting(false);
    };

    return (
        <footer className="footer-master">
            <div className="footer-contact-section">
                <div className="container">
                    <h2 className="footer-section-title">Get In Touch</h2>
                    <div className="footer-title-bar"></div>
                    <p className="footer-contact-hint">Have questions? Reach out to us directly!</p>
                    <a href={whatsAppLinkWithRef("Hello, I have a question.", visitorRef)} target="_blank" rel="noopener noreferrer" className="btn-chat-whatsapp" onClick={() => {
                        import('../../services/leads').then(({ trackWhatsAppClick }) =>
                            trackWhatsAppClick('footer')
                        ).catch(() => { /* best-effort */ });
                    }}>
                        Chat on WhatsApp
                    </a>
                    <p className="footer-email-hint">or email us at: <a href="mailto:wularsports@gmail.com">wularsports@gmail.com</a></p>
                </div>
            </div>

            <div className="footer-subscribe-section">
                <div className="container">
                    <h3 className="subscribe-title">SUBSCRIBE TO OUR EMAILS</h3>
                    <form className="footer-pill-form" onSubmit={handleSubscribe}>
                        <div className="pill-input-wrapper">
                            <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={submitting} />
                            <button type="submit" className="pill-submit-btn" disabled={submitting} aria-label="Subscribe">
                                <Icon name={submitting ? 'fa-spinner' : 'fa-arrow-right'} spin={submitting} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="footer-divider"></div>

            <div className="footer-bottom-bar">
                <div className="container container-flex">
                    <div className="footer-legal">
                    <div className="footer-seo-links" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        {abroad ? abroad.links.map(l => <Link key={l.href} href={l.href} className="legal-link">{l.label} Bats</Link>) : (
                            <>
                                {categories.map(c => (
                                    <Link key={c.id} href={c.path} className="legal-link">{c.title}</Link>
                                ))}
                                <Link href="/tennis-cricket-bats" className="legal-link">Tennis Cricket Bats</Link>
                            </>
                        )}
                        <Link href="/about" className="legal-link">About Us</Link>
                        {abroad ? (
                            <>
                                {abroad.guides && <Link href={abroad.guides} className="legal-link">Guides for {abroad.short} Players</Link>}
                                <ShopLink to="in" className="legal-link">Indian Shop (₹)</ShopLink>
                                {abroad.countries && <Link href={abroad.countries} className="legal-link">Other Countries</Link>}
                            </>
                        ) : (
                            <>
                                <Link href="/blog" className="legal-link">Wular Insights</Link>
                                <Link href="/comparison" className="legal-link">Bat Comparison</Link>
                                <ShopLink to="us" className="legal-link">USA Shop ($)</ShopLink>
                            </>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                        <Link href="/privacy-policy" className="legal-link">Privacy Policy</Link>
                        <Link href="/shipping-policy" className="legal-link">Shipping Policy</Link>
                        <Link href="/return-policy" className="legal-link">Return Policy</Link>
                        <Link href="/terms-conditions" className="legal-link">Terms &amp; Conditions</Link>
                    </div>
                    {!abroad && (
                        <div style={{ display: 'flex', gap: '0.75rem 1.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                            {GULF_SHOPS.map(s => <ShopLink key={s.id} to={s.id} className="legal-link">{s.name} Shop</ShopLink>)}
                        </div>
                    )}
                        <span className="copyright" suppressHydrationWarning>© {thisYear()} WULAR SPORTS</span>
                    </div>
                    <div className="footer-social-group">
                        <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="fa-instagram" /></a>
                        <a href={YOUTUBE_LINK} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Icon name="fa-youtube" /></a>
                        <a href={PINTEREST_LINK} target="_blank" rel="noopener noreferrer" aria-label="Pinterest"><Icon name="fa-pinterest" /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
});

Footer.displayName = 'Footer';
