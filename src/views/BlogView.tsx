import { FC, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { BlogPost } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { subscribe } from '../services/subscribe';
import { useToast } from '../context/ToastContext';
import { getCDNUrl } from '../services/githubService';
import { Icon } from '../components/common/Icon';
import { Photo } from '../components/common/Photo';
import { countryAlternates, visitorPath } from '../lib/usaRegion';
import { photoAlt } from '../lib/photos';

interface BlogViewProps {
    blogs: BlogPost[];
}

export const BlogView: FC<BlogViewProps> = ({ blogs }) => {
    const router = useRouter();
    const { showToast } = useToast();
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        setSubmitting(true);
        const result = await subscribe(email);
        showToast(result.message, result.success ? 'success' : (result.message.includes('already') ? 'info' : 'error'));
        if (result.success) setEmail('');
        setSubmitting(false);
    };

    return (
        <div className="blog-page">
            <SEOHead
                title="Cricket Bat Guides & Buying Tips | Wular Insights"
                description="Expert guides on Kashmiri willow cricket bats — how to choose the right bat, scoop vs non-scoop, bat maintenance, and insider tips from Wular Sports craftsmen."
                keywords="kashmiri willow cricket bat guide, cricket bat buying guide, scoop bat guide, hard tennis bat tips, soft tennis bat, cricket bat maintenance"
                canonicalUrl="https://wularsports.com/blog"
                alternates={countryAlternates('/blog')}
            />
            <section className="blog-hero">
                <div className="container">
                    <h1 className="blog-main-title">Wular <span>Insights</span></h1>
                    <p className="blog-hero-desc">Cricket bat buying guides, bat care and tennis ball cricket tips from Wular Sports, a family that has made Kashmir willow bats in Srinagar since 2015.</p>
                </div>
            </section>
            <section className="blog-grid-section">
                <div className="container">
                    <div className="blog-grid">
                        {blogs.map(post => (
                            <article key={post.id} className="blog-card" onClick={() => router.push(visitorPath(`/blog/${post.id}`))} style={{ cursor: 'pointer' }}>
                                <div className="blog-card-image">
                                    <Photo src={getCDNUrl(post.image)} alt={photoAlt(post.image, post.title)} width={400} height={250} sizes="(max-width: 768px) 100vw, 400px" />
                                    <span className="blog-category-tag">{post.category}</span>
                                </div>
                                <div className="blog-card-content">
                                    <div className="blog-meta">
                                        <span><Icon name="fa-calendar" /> {post.date}</span>
                                        <span><Icon name="fa-clock" /> {post.readTime}</span>
                                    </div>
                                    <h2 className="blog-card-title">
                                        <Link href={`/blog/${post.id}`} onClick={e => e.stopPropagation()} style={{ color: 'inherit', textDecoration: 'none' }}>{post.title}</Link>
                                    </h2>
                                    <p className="blog-card-desc">{post.description}</p>
                                    <button className="blog-read-more">Read Article <Icon name="fa-arrow-right" /></button>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
            <section className="blog-cta">
                <div className="container">
                    <div className="blog-cta-box">
                        <h3>Stay in the Loop</h3>
                        <p>Get the latest bat maintenance tips and exclusive offers delivered to your inbox.</p>
                        <form className="blog-newsletter-form" onSubmit={handleSubscribe}>
                            <input type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={submitting} />
                            <button type="submit" className="btn" disabled={submitting}>{submitting ? 'Subscribing...' : 'Subscribe'}</button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
};
