import React, { FC, useState, useMemo } from 'react';
import Link from 'next/link';
import { ProductFull } from '../types';
import { Faq, Guide, categoryPageTitle, faqSchema, shortName, specOf } from '../lib/seoContent';
import { ProductCard } from '../components/product/ProductCard';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Icon } from '../components/common/Icon';
import { countryAlternates } from '../lib/usaRegion';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name-asc';
type ScoopFilter = 'all' | 'scoop' | 'non-scoop';

interface CategoryViewProps {
    title: string;
    h1Title: string;
    description: string;
    bodyText: string;
    keywords: string;
    canonicalUrl: string;
    products: ProductFull[];
    /** Keyword-led page title (the starting price and brand are added to it) */
    seoTitle?: string;
    /** Questions and answers shown on the page and given to Google as FAQ data */
    faq?: Faq[];
    faqHeading?: string;
    /** Blog posts linked as buying guides */
    guides?: Guide[];
    /** Shortcut links under the intro (the tennis hub links to its two categories) */
    links?: { href: string; label: string }[];
    /** Show which ball each bat is for in the comparison table (pages mixing categories) */
    showCategory?: boolean;
    onImageClick: (images: string[], startIndex: number) => void;
    onAddToCart: (product: ProductFull, size: string | null) => void;
    onWatchVideo: (url: string, ref: React.RefObject<HTMLButtonElement>) => void;
}

function getScoopType(product: ProductFull): 'scoop' | 'non-scoop' {
    const scoopSpec = product.specs.find(s => s.toLowerCase().startsWith('scoop profile'));
    if (!scoopSpec) return 'non-scoop';
    const value = scoopSpec.toLowerCase();
    return value.includes('non-scoop') ? 'non-scoop' : 'scoop';
}

export const CategoryView: FC<CategoryViewProps> = ({
    title,
    h1Title,
    description,
    bodyText,
    keywords,
    canonicalUrl,
    products,
    seoTitle,
    faq,
    faqHeading,
    guides,
    links,
    showCategory,
    onImageClick,
    onAddToCart,
    onWatchVideo
}) => {
    const [sortBy, setSortBy] = useState<SortOption>('default');
    const [aboutOpen, setAboutOpen] = useState(false);
    const [scoopFilter, setScoopFilter] = useState<ScoopFilter>('all');

    const hasBothScoopTypes = useMemo(() => {
        const types = new Set(products.map(getScoopType));
        return types.has('scoop') && types.has('non-scoop');
    }, [products]);

    const displayedProducts = useMemo(() => {
        let list = [...products];
        if (scoopFilter !== 'all') {
            list = list.filter(p => getScoopType(p) === scoopFilter);
        }
        if (sortBy === 'price-asc') return list.sort((a, b) => a.price - b.price);
        if (sortBy === 'price-desc') return list.sort((a, b) => b.price - a.price);
        if (sortBy === 'name-asc') return list.sort((a, b) => a.name.localeCompare(b.name));
        return list;
    }, [products, sortBy, scoopFilter]);

    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "name": title,
                "description": description,
                "url": canonicalUrl,
                "numberOfItems": products.length,
                "mainEntity": {
                    "@type": "ItemList",
                    "itemListElement": products.map((product, index) => ({
                        "@type": "ListItem",
                        "position": index + 1,
                        "url": `https://wularsports.com/product/${product.id}`
                    }))
                }
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Home",
                        "item": "https://wularsports.com"
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": "Collection",
                        "item": "https://wularsports.com/collection"
                    },
                    {
                        "@type": "ListItem",
                        "position": 3,
                        "name": h1Title,
                        "item": canonicalUrl
                    }
                ]
            },
            ...(faq && faq.length ? [faqSchema(faq)] : []),
        ]
    };

    return (
        <div className="view category-view">
            <SEOHead
                title={seoTitle
                    ? categoryPageTitle(seoTitle, products)
                    : `${/kashmir/i.test(title) ? title : `Kashmir Willow ${title}`} | Wular Sports`}
                description={description}
                keywords={keywords}
                ogType="website"
                canonicalUrl={canonicalUrl}
                alternates={countryAlternates(new URL(canonicalUrl).pathname)}
                structuredData={structuredData}
            />

            <div className="container" style={{ paddingTop: '2rem' }}>
                <Breadcrumb items={[
                    { name: 'Home', url: '/' },
                    { name: 'Collection', url: '/collection' },
                    { name: h1Title },
                ]} />
            </div>

            {/* Short intro so the bats show on the first screen; the long text sits below them */}
            <section className="category-hero">
                <div className="container">
                    <h1 className="section-title category-h1">{h1Title}</h1>
                    <p className="category-lede">{description}</p>
                    <ul className="category-perks">
                        <li>Handcrafted in Kashmir</li>
                        <li>Free delivery</li>
                        <li>Cash on delivery (₹500/bat booking)</li>
                        <li>3-day returns on defective bats</li>
                    </ul>
                    {links && links.length > 0 && (
                        <p className="category-sublinks">
                            {links.map(l => <Link key={l.href} href={l.href}>{l.label}</Link>)}
                        </p>
                    )}
                </div>
            </section>

            <section className="category-products" style={{ paddingTop: '0', background: 'var(--black)' }}>
                <div className="container">
                    {products.length > 1 && (
                        <div className="category-toolbar">
                            <div className="category-toolbar-left">
                                <span className="category-count">{displayedProducts.length} product{displayedProducts.length !== 1 ? 's' : ''}</span>
                                {hasBothScoopTypes && (
                                    <div className="scoop-filter-chips">
                                        {(['all', 'scoop', 'non-scoop'] as ScoopFilter[]).map(opt => (
                                            <button
                                                key={opt}
                                                className={`scoop-chip ${scoopFilter === opt ? 'active' : ''}`}
                                                onClick={() => setScoopFilter(opt)}
                                            >
                                                {opt === 'all' ? 'All' : opt === 'scoop' ? 'Scoop' : 'Non-Scoop'}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="category-sort">
                                <label htmlFor="sort-select">Sort by:</label>
                                <select
                                    id="sort-select"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                                >
                                    <option value="default">Featured</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                    <option value="name-asc">Name: A–Z</option>
                                </select>
                            </div>
                        </div>
                    )}
                    <div className="collection-grid">
                        {displayedProducts.length > 0 ? (
                            displayedProducts.map(product => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onAddToCart={onAddToCart}
                                    onImageClick={onImageClick}
                                    onWatchVideo={onWatchVideo}
                                />
                            ))
                        ) : (
                            <div className="no-products-found" style={{ textAlign: 'center', padding: '4rem' }}>
                                <Icon name="fa-search" style={{ fontSize: '3rem', color: '#333', marginBottom: '1rem' }} />
                                <p style={{ color: '#888' }}>No products found for this filter.</p>
                                <button className="btn" style={{ marginTop: '2rem' }} onClick={() => setScoopFilter('all')}>
                                    Clear Filter
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Side-by-side specs: easy for shoppers to scan, and for Google / AI tools to quote */}
            {products.length > 1 && (
                <section className="category-extra category-compare">
                    <div className="container">
                        <h2>Compare our {title.toLowerCase()}</h2>
                        <div className="category-compare__scroll">
                            <table>
                                <thead>
                                    <tr>
                                        <th scope="col">Bat</th>
                                        {showCategory && <th scope="col">For</th>}
                                        <th scope="col">Weight</th>
                                        <th scope="col">Edges</th>
                                        <th scope="col">Profile</th>
                                        <th scope="col">Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id}>
                                            <th scope="row"><Link href={`/product/${p.id}`}>{shortName(p)}</Link></th>
                                            {showCategory && <td>{p.category.join(', ')}</td>}
                                            <td>{specOf(p, 'weight') || '—'}</td>
                                            <td>{specOf(p, 'edge') || '—'}</td>
                                            <td>{specOf(p, 'scoop profile') || '—'}</td>
                                            <td>₹{p.price.toLocaleString('en-IN')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}

            {bodyText && (
                <section className="category-about">
                    <div className="container">
                        <h2>About our {title.toLowerCase()}</h2>
                        <p className={aboutOpen ? '' : 'is-clamped'}>{bodyText}</p>
                        <button type="button" className="category-about__more" onClick={() => setAboutOpen(o => !o)} aria-expanded={aboutOpen}>
                            {aboutOpen ? 'Show less' : 'Read more'}
                        </button>
                    </div>
                </section>
            )}

            {faq && faq.length > 0 && (
                <section className="category-extra category-faq">
                    <div className="container">
                        <h2>{faqHeading || `${title}: common questions`}</h2>
                        {faq.map(f => (
                            <details key={f.question} className="blog-faq__item">
                                <summary>{f.question}</summary>
                                <p>{f.answer}</p>
                            </details>
                        ))}
                    </div>
                </section>
            )}

            {guides && guides.length > 0 && (
                <section className="category-extra category-guides">
                    <div className="container">
                        <h2>Buying guides</h2>
                        <ul>
                            {guides.map(g => <li key={g.id}><Link href={`/blog/${g.id}`}>{g.title}</Link></li>)}
                        </ul>
                    </div>
                </section>
            )}
        </div>
    );
};
