import { FC, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { BlogPost } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { isoDateOf, isTeamPost, ManagedPost, pageTitleFor } from '../lib/blog';
import { photoAlt } from '../lib/photos';
import { getCDNUrl } from '../services/githubService';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Icon } from '../components/common/Icon';
import { BatPhoto, Photo } from '../components/common/Photo';
import { useToast } from '../context/ToastContext';
import { countryAlternates, visitorPath } from '../lib/usaRegion';

/** "Best …" buying guides linked from every post (general search phrases bring buyers) */
const BUYING_GUIDES: { id: string; label: string }[] = [
    { id: 'best-cricket-bat-2027', label: 'Best cricket bat for 2027' },
    { id: 'best-hard-tennis-bat', label: 'Best hard tennis cricket bat' },
    { id: 'best-kashmiri-willow-cricket-bat-under-3000', label: 'Best cricket bat under ₹3,000' },
    { id: 'best-tennis-cricket-bat-2027', label: 'Best tennis cricket bat' },
    { id: 'best-soft-tennis-bat-2027', label: 'Best soft tennis bat' },
    { id: 'best-leather-cricket-bat-2027', label: 'Best leather cricket bat' },
    { id: 'best-hard-tennis-bat-under-3000', label: 'Best hard tennis bat under ₹3,000' },
    { id: 'best-hard-tennis-bat-under-4000', label: 'Best hard tennis bat under ₹4,000' },
    { id: 'best-cricket-bat-under-2000', label: 'Best cricket bat under ₹2,000' },
    { id: 'best-kashmir-willow-bat', label: 'Best Kashmir willow bat' },
    { id: 'kashmir-willow-bat-price-india', label: 'Kashmir willow bat price' },
    { id: 'kashmir-willow-vs-english-willow-tennis-ball-cricket', label: 'Kashmir willow vs English willow' },
];

interface BlogPostViewProps {
    post: BlogPost;
    relatedPosts: BlogPost[];
    articleSchema: object;
}

export const BlogPostView: FC<BlogPostViewProps> = ({ post, relatedPosts, articleSchema }) => {
    const router = useRouter();

    const { showToast } = useToast();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [post.id]);

    // Phones: the native share sheet (WhatsApp, Instagram, copy…). Elsewhere: copy the
    // link. Only say "copied" when it really was — in-app browsers often block the clipboard.
    const sharePost = async () => {
        const url = `https://wularsports.com/blog/${post.id}`;
        window.dataLayer?.push({ event: 'blog_share_link', post_id: post.id });
        if (navigator.share) {
            try { await navigator.share({ title: post.title, url }); return; }
            catch (err: any) { if (err?.name === 'AbortError') return; /* fall back to copying */ }
        }
        try {
            await navigator.clipboard.writeText(url);
            showToast('Link copied — paste it anywhere to share', 'success');
        } catch {
            showToast(`Copy this link: ${url}`, 'info');
        }
    };

    return (
        <div className="blog-post-page">
            <SEOHead
                title={pageTitleFor(post as ManagedPost)}
                description={post.description}
                canonicalUrl={`https://wularsports.com/blog/${post.id}`}
                alternates={countryAlternates(`/blog/${post.id}`)}
                ogImage={post.image}
                imageAlt={photoAlt(post.image, post.title)}
                ogType="article"
                keywords={`${post.category}, ${post.title}, kashmir willow cricket bat, Wular Sports`}
                structuredData={articleSchema}
                article={{
                    publishedTime: isoDateOf(post as ManagedPost) || undefined,
                    modifiedTime: (post as ManagedPost).modifiedAt || isoDateOf(post as ManagedPost) || undefined,
                    section: post.category,
                    author: post.author,
                }}
            />
            <div className="container">
                <Breadcrumb items={[
                    { name: 'Home', url: '/' },
                    { name: 'Blog', url: '/blog' },
                    { name: post.title },
                ]} />
            </div>

            <article className="blog-post-container">
                <header className="blog-post-header">
                    <div className="container">
                        <button className="blog-back-btn" onClick={() => router.push(visitorPath('/blog'))}>
                            <Icon name="fa-chevron-left" /> Back to Blog
                        </button>
                        <div className="blog-post-meta-top">
                            <span className="post-category">{post.category}</span>
                            <span className="post-dot"></span>
                            <span className="post-read-time">{post.readTime}</span>
                        </div>
                        <h1 className="blog-post-title">{post.title}</h1>
                        <div className="blog-post-author-row">
                            <div className="author-avatar"><Icon name="fa-user-circle" /></div>
                            <div className="author-info">
                                {/* Who wrote it, with a way to check: Google and AI tools weigh an article by its author */}
                                <Link href={post.author === 'Moin Wani' ? '/about#ceo' : '/about'} className="author-name">{post.author}</Link>
                                {post.author === 'Moin Wani' && <span className="post-date">CEO of Wular Sports, a family bat maker in Srinagar</span>}
                                {isTeamPost(post) && <span className="post-date">Family bat makers in Srinagar, Kashmir</span>}
                                <span className="post-date">{post.date}</span>
                                {(() => {
                                    // Show "Updated" when the post was revised after it was published
                                    const mod = (post as ManagedPost).modifiedAt;
                                    const pub = isoDateOf(post as ManagedPost);
                                    if (!mod || !pub || mod.slice(0, 10) <= pub.slice(0, 10)) return null;
                                    const d = new Date(mod.slice(0, 10) + 'T00:00:00Z');
                                    if (isNaN(d.getTime())) return null;
                                    return <span className="post-date"> · Updated <time dateTime={mod.slice(0, 10)}>{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time></span>;
                                })()}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="blog-post-main-image">
                    <div className="container">
                        <BatPhoto shop="/product" src={getCDNUrl(post.image)} alt={photoAlt(post.image, post.title)} width={800} height={450} sizes="(max-width: 768px) 100vw, 800px" priority />
                    </div>
                </div>

                <div className="blog-post-content-wrapper">
                    <div className="container narrow">
                        <div className="blog-content-body" dangerouslySetInnerHTML={{ __html: post.content /* cleaned on the server in getStaticProps */ }} />
                        {/* Visible FAQ — Google only shows FAQ results when the answers are on the page */}
                        {post.faq && post.faq.length > 0 && (
                            <section className="blog-faq" aria-labelledby="blog-faq-title">
                                <h2 id="blog-faq-title">Frequently asked questions</h2>
                                {post.faq.map((f, i) => (
                                    <details key={i} className="blog-faq__item" open={i === 0}>
                                        <summary>{f.question}</summary>
                                        <p>{f.answer}</p>
                                    </details>
                                ))}
                            </section>
                        )}
                        {/* Buying guides on every post: internal links with the general search
                            phrases ("best hard tennis bat"), not only "Kashmir willow" ones */}
                        <nav className="blog-buying-guides" aria-labelledby="blog-guides-title">
                            <h2 id="blog-guides-title">Buying guides</h2>
                            <ul>
                                {BUYING_GUIDES.filter(g => g.id !== post.id).map(g => (
                                    <li key={g.id}><a href={`/blog/${g.id}`}>{g.label}</a></li>
                                ))}
                            </ul>
                        </nav>
                        <div className="blog-post-footer">
                            <div className="share-post">
                                <span>Share this article:</span>
                                <div className="share-links">
                                <a href={`https://wa.me/?text=${encodeURIComponent(post.title + ' https://wularsports.com/blog/' + post.id)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" onClick={() => {
                                    window.dataLayer?.push({ event: 'blog_share_whatsapp', post_id: post.id, post_title: post.title });
                                }}>
                                    <Icon name="fa-whatsapp" />
                                </a>
                                    <button type="button" className="share-link-btn" aria-label="Share or copy the link to this article" onClick={sharePost}>
                                        <Icon name="fa-link" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </article>

            {relatedPosts.length > 0 && (
                <section className="more-articles">
                    <div className="container">
                        <h2 className="more-articles-title">Continue Reading</h2>
                        <div className="blog-grid">
                            {relatedPosts.map(p => (
                                <article key={p.id} className="blog-card" onClick={() => router.push(visitorPath(`/blog/${p.id}`))} style={{ cursor: 'pointer' }}>
                                    <div className="blog-card-image">
                                        <Photo src={getCDNUrl(p.image)} alt={photoAlt(p.image, p.title)} width={400} height={250} sizes="(max-width: 768px) 100vw, 400px" />
                                    </div>
                                    <div className="blog-card-content">
                                        <h3 className="blog-card-title">
                                            <Link href={`/blog/${p.id}`} onClick={e => e.stopPropagation()} style={{ color: 'inherit', textDecoration: 'none' }}>{p.title}</Link>
                                        </h3>
                                        <button className="blog-read-more">Read Article</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};
