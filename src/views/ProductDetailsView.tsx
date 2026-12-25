import { FC, useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ProductFull } from '../types';
import { whatsAppLinkWithRef } from '../utils/helpers';
import { useVisitorRef } from '../hooks/useVisitorRef';
import { getYouTubeId, testimonialsFor } from '../data/testimonials';
import { useCatalog, categoryPathFor } from '../context/CatalogContext';
import { productHighlights, productSizes, productsIn, sizeHelp, splitProductName } from '../lib/catalog';
import { type Guide, PRODUCT_BENEFIT, faqSchema, productDescription, productFaq, shortName } from '../lib/seoContent';
import { photoAlt } from '../data/photoAlts';
import { countryAlternates } from '../lib/usaRegion';
import { useRouter } from 'next/router';
import { useCart } from '../context/CartContext';
import { useDeliveryBy } from '../hooks/useDeliveryBy';
import { useDetailsSaved } from '../hooks/useSavedForm';
import { Lightbox } from '../components/common/Lightbox';
import { VerticalImageGallery } from '../components/product/VerticalImageGallery';
import { HorizontalImageGallery } from '../components/product/HorizontalImageGallery';
import { SEOHead } from '../components/common/SEOHead';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Icon } from '../components/common/Icon';
import { WatchBuyVideo } from '../components/product/WatchBuyVideo';
import { ProductReviews } from '../components/product/ProductReviews';
import { ProductCard } from '../components/product/ProductCard';
import { getCDNUrl, sitePhotoUrl } from '../services/githubService';
import { oaiProductViewed, oaiItemsAdded } from '../services/openaiPixel';

export interface ProductDetailsViewProps {
    product: ProductFull;
    onAddToCart: (product: ProductFull, size: string, quantity?: number) => void;
    /** Buying guides for this bat */
    guides?: Guide[];
}

type ScrollPhase = 'images' | 'content' | 'normal';

const TABS: [string, string][] = [
    ['description', 'DESCRIPTION'],
    ['included', "WHAT'S INCLUDED"],
    ['shipping', 'SHIPPING'],
    ['returns', 'RETURNS'],
    ['contact', 'CONTACT'],
];

export const ProductDetailsView: FC<ProductDetailsViewProps> = ({ product, onAddToCart, guides }) => {
    const { products, categories } = useCatalog();
    const categoryPath = categoryPathFor(categories, product?.category[0]);
    const router = useRouter();
    const { cart, ready: cartReady, buyNow } = useCart();
    const arrivesBy = useDeliveryBy();
    const detailsSaved = useDetailsSaved();

    // Phones: a buy bar slides up once the main "Buy now" button scrolls out of view
    const ctaRef = useRef<HTMLDivElement>(null);
    const [showBuyBar, setShowBuyBar] = useState(false);
    useEffect(() => {
        const el = ctaRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(([e]) => setShowBuyBar(!e.isIntersecting && e.boundingClientRect.top < 0));
        io.observe(el);
        return () => io.disconnect();
    }, []);
    const [selectedSize, setSelectedSize] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    // Back from the checkout: the size and number picked before are still picked
    useEffect(() => {
        const inCart = cartReady ? cart.filter(item => item.id === product?.id) : [];
        const line = inCart.find(item => item.buyNow) || inCart[0];
        if (!line) return;
        if (line.size && productSizes(product).includes(line.size)) setSelectedSize(line.size);
        if (line.buyNow) setQuantity(line.quantity);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cartReady]);
    const [sizeError, setSizeError] = useState(false);
    const [openSection, setOpenSection] = useState<string | null>('description');
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);
    const [scrollPhase] = useState<ScrollPhase>('normal');
    const [isMobile, setIsMobile] = useState(false);
    const visitorRef = useVisitorRef();
    useEffect(() => {
        document.body.classList.toggle('has-buy-bar', showBuyBar && isMobile);
        return () => document.body.classList.remove('has-buy-bar');
    }, [showBuyBar, isMobile]);
    const imageGalleryRef = useRef<HTMLDivElement | null>(null);
    const imageScrollContainerRef = useRef<HTMLDivElement | null>(null);
    const contentSectionRef = useRef<HTMLDivElement>(null);
    const productPageRef = useRef<HTMLDivElement>(null);
    const isScrollingRef = useRef(false);
    const imageScrollProgressRef = useRef(0);
    const contentScrollProgressRef = useRef(0);

    const id = product?.id;

    // Check if mobile on mount and resize
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // GA4 / GTM: track product view
    useEffect(() => {
        if (typeof window !== 'undefined' && window.dataLayer && product) {
            window.dataLayer.push({
                event: 'view_item',
                ecommerce: {
                    items: [{
                        item_id: product.id,
                        item_name: product.name,
                        price: product.price,
                        item_category: product.category || 'bat',
                    }]
                }
            });
        }
        if (product) oaiProductViewed({ id: product.id, name: product.name, price: product.price });
    }, []);

    // Store scroll container ref from VerticalImageGallery
    const handleImageScrollContainerRef = useCallback((ref: HTMLDivElement | null) => {
        imageScrollContainerRef.current = ref;
    }, []);

    // Handle wheel event — REMOVED (scroll-lock was blocking conversion)
    // Gallery still works as normal scrollable sidebar on desktop

    if (!product) {
        return <div className="container">Product not found</div>;
    }

    const toggleSection = (section: string) => {
        setOpenSection(openSection === section ? null : section);
    };
    // Every tab is in the page and CSS shows the open one: AI tools read the page
    // without tapping, so delivery and returns used to be missing for them
    const panel = (section: string) => ({ id: `tab-${section}`, className: `tab-panel${openSection === section ? ' active' : ''}` });

    if (!product) return null;

    // One size (e.g. AK-47 is only 35 inch) is added automatically; several → customer picks
    const sizes = productSizes(product);
    const [titleMain, titleSub] = splitProductName(product.name);
    // Star rating = the customer video reviews shown on this page (Google only
    // allows ratings that the page itself shows); a rating typed into the admin
    // panel is only used for the line under the name when there are none
    const videoReviews = testimonialsFor(product.id);
    const rating = videoReviews.rating || product.aggregateRating;
    const highlights = productHighlights(product);
    const singleSize = sizes.length === 1 ? sizes[0] : null;
    const hasSizes = sizes.length > 1;
    const discountPercentage = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    const handleAddToCartClick = (goToCheckout = false) => {
        if (hasSizes && !selectedSize) {
            setSizeError(true);
            setTimeout(() => {
                const sizeSelector = document.querySelector('.size-selector-premium');
                if (sizeSelector) {
                    sizeSelector.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 100);
            return;
        }
        setSizeError(false);
        const size = singleSize || selectedSize;
        // "Buy now" skips the cart drawer
        if (goToCheckout) buyNow(product, size, quantity);
        else onAddToCart(product, size, quantity);

        // GA4 / GTM: track add_to_cart
        if (typeof window !== 'undefined' && window.dataLayer) {
            window.dataLayer.push({
                event: 'add_to_cart',
                ecommerce: {
                    currency: 'INR',
                    value: product.price * quantity,
                    items: [{
                        item_id: product.id,
                        item_name: product.name,
                        price: product.price,
                        quantity,
                        item_variant: size,
                        item_category: product.category?.[0] || '',
                    }]
                }
            });
        }
        oaiItemsAdded([{ id: product.id, name: product.name, price: product.price, quantity }]);

        if (goToCheckout) router.push('/checkout');
    };

    /** Bottom bar on phones: pick a size first if needed, otherwise buy */
    const buyFromBar = () => {
        if (hasSizes && !selectedSize) {
            setSizeError(true);
            document.querySelector('.size-selector-premium')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        handleAddToCartClick(true);
    };

    const increaseQuantity = () => setQuantity(prev => prev + 1);
    const decreaseQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

    const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedSize(e.target.value);
        setSizeError(false);
    };

    // Extract key specs for visual display
    /* getWeightSpec is unused
    const getWeightSpec = () => {
        const weightSpec = product.specs.find(s => s.toLowerCase().includes('weight'));
        return weightSpec ? weightSpec.split(':')[1]?.trim() : null;
    };
    */

    /* getEdgeSpec is unused
    const getEdgeSpec = () => {
        const edgeSpec = product.specs.find(s => s.toLowerCase().includes('edge'));
        return edgeSpec ? edgeSpec.split(':')[1]?.trim() : null;
    };
    */

    // Product structured data for SEO
    const productImage = Array.isArray(product.image) ? product.image[0] : product.image;
    const url = `https://wularsports.com/product/${product.id}`;
    const maker = { "@type": "Organization", "@id": "https://wularsports.com/#organization", "name": "Wular Sports" };
    const faq = productFaq(product, products);
    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Product",
                "@id": `${url}#product`,
                "url": url,
                "name": product.name,
                "sku": product.sku,
                "category": product.category.join(", "),
                "material": "Kashmiri Willow",
                "countryOfOrigin": "IN",
                // Full https:// addresses (admin-uploaded photos are stored as /api/photo/… paths)
                "image": (Array.isArray(product.image) ? product.image : [product.image]).map(img => sitePhotoUrl(img)),
                "description": product.description,
                "aggregateRating": videoReviews.rating ? {
                    "@type": "AggregateRating",
                    "ratingValue": videoReviews.rating.ratingValue,
                    "reviewCount": videoReviews.rating.reviewCount,
                    "bestRating": 5,
                    "worstRating": 1,
                } : undefined,
                "review": videoReviews.reviews.length ? videoReviews.reviews.map(t => ({
                    "@type": "Review",
                    "author": { "@type": "Person", "name": t.name },
                    "reviewRating": { "@type": "Rating", "ratingValue": t.rating, "bestRating": 5, "worstRating": 1 },
                    "reviewBody": t.comment,
                })) : undefined,
                "brand": {
                    "@type": "Brand",
                    "name": "Wular Sports"
                },
                // We make every bat ourselves: assistants look for "the maker" when they list sellers
                "manufacturer": maker,
                "additionalProperty": [
                    ...product.specs.filter(spec => spec.includes(':')).map(spec => ({
                        "@type": "PropertyValue",
                        "name": spec.slice(0, spec.indexOf(':')).trim(),
                        "value": spec.slice(spec.indexOf(':') + 1).trim(),
                    })),
                    ...(sizes.length ? [{ "@type": "PropertyValue", "name": "Sizes", "value": sizes.join(', ') }] : []),
                ],
                "offers": {
                    "@type": "Offer",
                    "url": url,
                    "priceCurrency": "INR",
                    "price": product.price,
                    // Rolls forward on its own (pages are rebuilt every few minutes) — a fixed
                    // date makes Google treat the price as expired once it passes
                    "priceValidUntil": `${new Date().getFullYear() + 1}-12-31`,
                    "availability": "https://schema.org/InStock",
                    "itemCondition": "https://schema.org/NewCondition",
                    "seller": maker,
                    // Free delivery across India: dispatched within 24 hours, 6–7 business days by India Post
                    "shippingDetails": {
                        "@type": "OfferShippingDetails",
                        "shippingRate": { "@type": "MonetaryAmount", "value": 0, "currency": "INR" },
                        "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "IN" },
                        "deliveryTime": {
                            "@type": "ShippingDeliveryTime",
                            "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
                            "transitTime": { "@type": "QuantitativeValue", "minValue": 6, "maxValue": 7, "unitCode": "DAY" }
                        }
                    },
                    // Same terms as the Return Policy page: defective bats only, 3 days from delivery
                    "hasMerchantReturnPolicy": {
                        "@type": "MerchantReturnPolicy",
                        "applicableCountry": "IN",
                        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
                        "merchantReturnDays": 3,
                        // Only defective (damaged) bats are accepted back
                        "itemCondition": "https://schema.org/DamagedCondition",
                        "returnMethod": "https://schema.org/ReturnByMail",
                        // The buyer posts the bat back and shipping is non-refundable (Return Policy page)
                        "returnFees": "https://schema.org/ReturnFeesCustomerResponsibility"
                    }
                }
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://wularsports.com" },
                    { "@type": "ListItem", "position": 2, "name": "Collection", "item": "https://wularsports.com/collection" },
                    { "@type": "ListItem", "position": 3, "name": product.category.join(" & "), "item": `https://wularsports.com${categoryPath}` },
                    { "@type": "ListItem", "position": 4, "name": product.name },
                ]
            },
            ...(faq.length ? [faqSchema(faq)] : []),
        ]
    };


    return (
        <div className="product-details-page" ref={productPageRef}>
            <SEOHead
                title={`${product.name} | Wular Sports`}
                description={productDescription(product)}
                keywords={`${product.name}, buy ${product.name}, ${product.category.join(', ')}, cricket bat price, Kashmir willow bat`}
                ogImage={productImage}
                imageAlt={photoAlt(productImage, product.name)}
                ogType="product"
                price={{ amount: product.price, currency: 'INR' }}
                canonicalUrl={url}
                alternates={countryAlternates(`/product/${product.id}`)}
                structuredData={structuredData}
            />
            <div className="container">
                <Breadcrumb items={[
                    { name: 'Home', url: '/' },
                    { name: 'Collection', url: '/collection' },
                    { name: product.category.join(' & '), url: categoryPath },
                    { name: product.name },
                ]} />
                <div className={`product-details-grid-vertical ${isMobile ? 'mobile-layout' : ''}`}>
                    {/* Left Column: Images (Vertical on Desktop, Horizontal Swipe on Mobile) */}
                    <div
                        ref={imageGalleryRef}
                        className="product-gallery-section-vertical"
                    >
                        {/* Both galleries are in the page; the screen size (CSS) picks one, so
                            the first photo shows straight away instead of after JavaScript runs.
                            Both start with the same photo, so it downloads once. */}
                        {Array.isArray(product.image) ? (
                            <>
                                <HorizontalImageGallery
                                    images={product.image.map(img => getCDNUrl(img))}
                                    altText={product.name}
                                    onImageClick={(index) => {
                                        setLightboxIndex(index);
                                        setIsLightboxOpen(true);
                                    }}
                                />
                                <VerticalImageGallery
                                    images={product.image.map(img => getCDNUrl(img))}
                                    altText={product.name}
                                    onImageClick={(index) => {
                                        setLightboxIndex(index);
                                        setIsLightboxOpen(true);
                                    }}
                                    onScrollContainerRef={handleImageScrollContainerRef}
                                />
                            </>
                        ) : (
                            <div className={isMobile ? "horizontal-image-gallery-mobile" : "vertical-gallery-scroll-container"}>
                                <div
                                    className={isMobile ? "horizontal-gallery-slide" : "vertical-gallery-image-item"}
                                    onClick={() => {
                                        setLightboxIndex(0);
                                        setIsLightboxOpen(true);
                                    }}
                                >
                                    <Image
                                        src={product.image}
                                        alt={photoAlt(product.image, product.name)}
                                        className={isMobile ? "horizontal-gallery-image" : "vertical-gallery-image"}
                                        width={600}
                                        height={600}
                                        sizes="(max-width: 768px) 100vw, 600px"
                                        priority
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Product Info - Sticky */}
                    <div
                        ref={contentSectionRef}
                        className="product-info-section-sticky"
                    >
                        {/* Above the Fold Section - Clean & Premium */}
                        <div className="product-header-clean">
                            <h1 className="product-title-premium">
                                {titleMain}
                                {titleSub && <>{' '}<span className="product-title-sub">{titleSub}</span></>}
                            </h1>

                            {rating && rating.reviewCount > 0 ? (
                                <button
                                    type="button"
                                    className="product-rating-line"
                                    onClick={() => (document.getElementById('video-reviews') || document.getElementById('product-reviews'))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                                    aria-label={`${rating.ratingValue} · ${rating.reviewCount} review${rating.reviewCount === 1 ? '' : 's'} — rated ${rating.ratingValue} out of 5, read reviews`}
                                >
                                    <span className="product-rating-stars" aria-hidden="true">★★★★★</span>
                                    <strong>{rating.ratingValue}</strong>
                                    <span>· {rating.reviewCount} review{rating.reviewCount === 1 ? '' : 's'}</span>
                                </button>
                            ) : (
                                <p className="product-subtitle-premium">
                                    {product.category.join(' | ')} Cricket Bat
                                </p>
                            )}

                            {/* Price Section */}
                            <div className="product-price-section-premium">
                                <div className="price-main-premium">₹{product.price.toLocaleString('en-IN')}</div>
                                {product.originalPrice > product.price && (
                                    <div className="price-secondary-premium">
                                        <span className="price-original-strike">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                                        <span className="discount-badge-premium">Save {discountPercentage}%</span>
                                    </div>
                                )}
                            </div>

                            {PRODUCT_BENEFIT[product.id] && <p className="product-benefit">{PRODUCT_BENEFIT[product.id]}</p>}

                            {highlights.length > 0 && (
                                <ul className="product-highlights">
                                    {highlights.map(h => (
                                        <li key={h.label}><span>{h.label}</span><strong>{h.value}</strong></li>
                                    ))}
                                </ul>
                            )}

                            {/* Size Selector */}
                            {hasSizes && (
                                <div className={`size-selector-premium ${sizeError ? 'error-state' : ''}`}>
                                    <label className="size-label-premium">
                                        Select Size <span className="required-asterisk">*</span>
                                    </label>
                                    <div className="size-options-premium">
                                        {sizes.map(size => (
                                            <label key={size} className={`size-option-premium ${selectedSize === size ? 'selected' : ''} ${sizeError ? 'error' : ''}`}>
                                                <input
                                                    type="radio"
                                                    name="bat-size"
                                                    value={size}
                                                    checked={selectedSize === size}
                                                    onChange={handleSizeChange}
                                                />
                                                <span>{size}</span>
                                            </label>
                                        ))}
                                    </div>
                                    {sizeHelp(product) && <p className="size-help">{sizeHelp(product)}</p>}
                                    {sizeError && (
                                        <p className="size-error-premium">
                                            <Icon name="fa-exclamation-circle" /> Please select a size
                                        </p>
                                    )}
                                </div>
                            )}

                            <ul className="trust-strip-pdp">
                                <li><Icon name="fa-truck-fast" /> Free delivery across India{arrivesBy && `, usually by ${arrivesBy}`}</li>
                                <li><Icon name="fa-money-bill-wave" /> Cash on delivery (₹500/bat booking)</li>
                                <li><Icon name="fa-undo-alt" /> Defective bats returnable within 3 days</li>
                                <li><Icon name="fa-shield-alt" /> 6-month handle warranty</li>
                            </ul>

                            {/* Primary CTA with Quantity */}
                            <div className="actions-row-premium" ref={ctaRef} style={{ display: 'flex', gap: '1rem', alignItems: 'stretch' }}>
                                {/* Quantity Selector */}
                                <div className="quantity-selector-premium" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '8px',
                                    background: 'rgba(0,0,0,0.2)'
                                }}>
                                    <button
                                        onClick={decreaseQuantity}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: 'white',
                                            padding: '0 1rem',
                                            fontSize: '1.2rem',
                                            cursor: 'pointer',
                                            height: '100%'
                                        }}
                                        aria-label="Decrease quantity"
                                    >
                                        −
                                    </button>
                                    <span style={{
                                        color: 'white',
                                        fontSize: '1.1rem',
                                        fontWeight: '600',
                                        minWidth: '2rem',
                                        textAlign: 'center'
                                    }}>{quantity}</span>
                                    <button
                                        onClick={increaseQuantity}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: 'white',
                                            padding: '0 1rem',
                                            fontSize: '1.2rem',
                                            cursor: 'pointer',
                                            height: '100%'
                                        }}
                                        aria-label="Increase quantity"
                                    >
                                        +
                                    </button>
                                </div>

                                <button className="btn-primary-premium" onClick={() => handleAddToCartClick(true)} style={{ flex: 1, margin: 0 }}>
                                    <Icon name="fa-shopping-bag" />
                                    BUY NOW - ₹{(product.price * quantity).toLocaleString('en-IN')}
                                </button>
                            </div>
                            {detailsSaved && <p className="pdp-details-saved"><Icon name="fa-check-circle" /> Your delivery details are saved. Only the payment is left.</p>}
                            <button type="button" className="pdp-add-link" onClick={() => handleAddToCartClick(false)}>
                                or add to cart and keep shopping
                            </button>

                            {/* Order on WhatsApp Button */}
                        <a
                            href={whatsAppLinkWithRef(`Hi, I want to order: ${product.name} (Qty: ${quantity})`, visitorRef)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-whatsapp-order-premium"
                            onClick={() => {
                                import('../services/leads').then(({ trackWhatsAppClick }) =>
                                    trackWhatsAppClick('product_order', product.name, {
                                        type: 'product_order',
                                        product_id: product.id,
                                        quantity,
                                    })
                                ).catch(() => { /* best-effort */ });
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.8rem',
                                width: '100%',
                                padding: '1rem',
                                marginTop: '1rem',
                                backgroundColor: '#25D366',
                                color: '#05301a', // dark text: white on this green is hard to read (contrast 2:1)
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '1.1rem',
                                fontWeight: '600',
                                textDecoration: 'none',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                transition: 'transform 0.2s ease'
                            }}
                        >
                            <Icon name="fa-whatsapp" style={{ fontSize: '1.4rem' }} />
                            ORDER ON WHATSAPP
                        </a>
                        </div>

                        {/* Tabs Section */}
                        <div className="product-tabs-container">
                            <div className="product-tabs">
                                {TABS.map(([section, label]) => (
                                    <button
                                        key={section}
                                        type="button"
                                        className={`product-tab ${openSection === section ? 'active' : ''}`}
                                        onClick={() => toggleSection(section)}
                                        aria-expanded={openSection === section}
                                        aria-controls={`tab-${section}`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>

                            {/* Tab Content */}
                            <div className="product-tab-content">
                                {/* DESCRIPTION Tab */}
                                <div {...panel('description')}>
                                    <div className="product-specs-clean">
                                        <h2 className="specs-title">Product Details</h2>
                                        <ul className="specs-list-clean">
                                            {product.specs
                                                .filter(spec =>
                                                    !spec.toLowerCase().includes('free') &&
                                                    !spec.toLowerCase().includes('delivery') &&
                                                    !spec.toLowerCase().includes('included')
                                                )
                                                .map((spec, index) => (
                                                    <li key={index}>
                                                        <Icon name="fa-check" />
                                                        <span>{spec}</span>
                                                    </li>
                                                ))
                                            }
                                        </ul>
                                        <div className="description-text-clean">
                                            <p>{product.description}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* WHAT'S INCLUDED Tab */}
                                <div {...panel('included')}>
                                    <div className="included-section-clean">
                                        <h2 className="included-title">What Comes With Your Bat</h2>
                                        <ul className="included-list-clean">
                                            <li>
                                                <div className="included-item-left">
                                                    <Icon name="fa-check-circle" />
                                                    <span>Free Bat Cover</span>
                                                </div>
                                                <span className="included-item-value">₹300</span>
                                            </li>
                                            <li>
                                                <div className="included-item-left">
                                                    <Icon name="fa-check-circle" />
                                                    <span>Premium Toe Guard</span>
                                                </div>
                                                <span className="included-item-value">₹100</span>
                                            </li>
                                            <li>
                                                <div className="included-item-left">
                                                    <Icon name="fa-check-circle" />
                                                    <span>Extra Grip</span>
                                                </div>
                                                <span className="included-item-value">₹100</span>
                                            </li>
                                            <li>
                                                <div className="included-item-left">
                                                    <Icon name="fa-check-circle" />
                                                    <span>Fully Knocked & Oiled (Ready to Play)</span>
                                                </div>
                                                <span className="included-item-value">₹100</span>
                                            </li>
                                            <li>
                                                <div className="included-item-left">
                                                    <Icon name="fa-check-circle" />
                                                    <span>Free Shipping</span>
                                                </div>
                                                <span className="included-item-value">₹200</span>
                                            </li>
                                        </ul>
                                        <div className="value-highlight">
                                            <strong>Total Value: ₹{(product.price + 800).toLocaleString('en-IN')}</strong>
                                            <span className="you-save">You Save: ₹800 (All Free)</span>
                                        </div>
                                    </div>
                                </div>

                                {/* SHIPPING Tab */}
                                <div {...panel('shipping')}>
                                    <div className="shipping-section-clean">
                                        <h2 className="shipping-title">When Will I Get My Order?</h2>

                                        <div className="shipping-steps">
                                            <div className="shipping-step">
                                                <div className="step-icon">
                                                    <Icon name="fa-box-open" />
                                                </div>
                                                <div className="step-content">
                                                    <h4>1. Fast Dispatch</h4>
                                                    <p>We dispatch your bat within <strong>24 hours</strong> of placing the order.</p>
                                                </div>
                                            </div>

                                            <div className="shipping-step">
                                                <div className="step-icon">
                                                    <Icon name="fa-shipping-fast" />
                                                </div>
                                                <div className="step-content">
                                                    <h4>2. Reliable Delivery</h4>
                                                    <p>Shipped via <strong>India Post</strong> for secure and reliable handling. Expected delivery in <strong>6-7 business days</strong>.</p>
                                                </div>
                                            </div>

                                            <div className="shipping-step">
                                                <div className="step-icon">
                                                    <Icon name="fa-map-marker-alt" />
                                                </div>
                                                <div className="step-content">
                                                    <h4>3. Live Tracking</h4>
                                                    <p>You will receive a <strong>Tracking ID</strong> within 24 hours. You can track your package daily on the India Post website.</p>
                                                    <a
                                                        href="https://www.indiapost.gov.in/home"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="track-btn-india-post"
                                                        style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            marginTop: '0.8rem',
                                                            padding: '0.6rem 1rem',
                                                            backgroundColor: '#fff',
                                                            color: '#d00202', /* India Post Red */
                                                            border: '1px solid #d00202',
                                                            borderRadius: '5px',
                                                            textDecoration: 'none',
                                                            fontWeight: 'bold',
                                                            fontSize: '0.9rem',
                                                            transition: 'all 0.2s'
                                                        }}
                                                    >
                                                        Track on India Post <Icon name="fa-external-link-alt" />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="shipping-note-box">
                                            <p><Icon name="fa-shield-alt" /> <strong>Safe & Secure:</strong> We ensure premium packaging so your bat reaches you in perfect condition.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* RETURNS Tab */}
                                <div {...panel('returns')}>
                                    <div className="returns-section-clean">
                                        <h2 className="returns-title">Returns for Defective Bats</h2>

                                        <div className="returns-info">
                                            <div className="policy-note">
                                                <Icon name="fa-undo-alt" />
                                                <p>If your bat arrives <strong>defective</strong>, report it within <strong>3 days of delivery</strong> and we will replace it or refund you.</p>
                                            </div>

                                            <div className="return-conditions">
                                                <h4>Return Conditions</h4>
                                                <ul>
                                                    <li>Only <strong>defective</strong> bats can be returned: a manufacturing defect, or damage in delivery.</li>
                                                    <li>Bats that are not defective cannot be returned, so ask us on WhatsApp before ordering if you are unsure.</li>
                                                    <li>Wear from playing is not a defect. You post the bat back and pay the return shipping.</li>
                                                </ul>
                                            </div>

                                            <div className="return-process">
                                                <h4>How to Initiate a Return</h4>
                                                <p>Contact us on <strong>WhatsApp</strong> within 3 days of delivery. Please provide:</p>
                                                <ol>
                                                    <li>Your Order ID.</li>
                                                    <li>Clear photos or a video of the defect.</li>
                                                </ol>
                                            </div>
                                        </div>

                                        <div className="returns-note-box">
                                            <p><Icon name="fa-info-circle" /> Our team will review your request and guide you through the next steps within 24-48 hours.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* CONTACT Tab */}
                                <div {...panel('contact')}>
                                    <div className="contact-section-clean">
                                        <h2 className="contact-title">Need Help Choosing?</h2>
                                        <p className="contact-subtitle">Contact us for personalized assistance</p>

                                        <div className="contact-options-clean">
                                        <a
                                            href={whatsAppLinkWithRef(`Hi, I'm interested in ${product.name}`, visitorRef)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="contact-option-btn whatsapp"
                                            onClick={() => {
                                                import('../services/leads').then(({ trackWhatsAppClick }) =>
                                                    trackWhatsAppClick('contact_tab_chat', product.name, {
                                                        type: 'product_inquiry',
                                                        product_id: product.id,
                                                    })
                                                ).catch(() => { /* best-effort */ });
                                            }}
                                        >
                                            <Icon name="fa-whatsapp" />
                                            <div>
                                                <strong>Chat on WhatsApp</strong>
                                                <span>Typically replies within 5 minutes</span>
                                            </div>
                                        </a>

                                        <a
                                            href={whatsAppLinkWithRef(`Hi, I want to see ${product.name} on Video Call`, visitorRef)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="contact-option-btn video"
                                            onClick={() => {
                                                import('../services/leads').then(({ trackWhatsAppClick }) =>
                                                    trackWhatsAppClick('contact_tab_video', product.name, {
                                                        type: 'video_call',
                                                        product_id: product.id,
                                                    })
                                                ).catch(() => { /* best-effort */ });
                                            }}
                                        >
                                            <Icon name="fa-video" />
                                            <div>
                                                <strong>Video Call</strong>
                                                <span>See the bat live before buying</span>
                                            </div>
                                        </a>

                                            <a
                                                href="tel:+919320622451"
                                                className="contact-option-btn call"
                                            >
                                                <Icon name="fa-phone" />
                                                <div>
                                                    <strong>Call Us</strong>
                                                    <span>+91 9320622451</span>
                                                </div>
                                            </a>
                                        </div>

                                        <div className="shipping-info-clean">
                                            <p className="shipping-note-clean">
                                                <Icon name="fa-info-circle" />
                                                <strong>Note:</strong> Orders are dispatched within 24 hours by India Post and usually arrive in 6–7 business days.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customer video reviews of this bat (also what the star rating is based on) */}
            {videoReviews.reviews.length > 0 && (
                <div className="container">
                    <section className="product-reviews pdp-video-reviews" id="video-reviews">
                        <h2 className="section-title">What Players Say</h2>
                        <div className="reviews-summary">
                            <span className="reviews-avg">{videoReviews.rating!.ratingValue}</span>
                            <div>
                                <span className="review-stars" aria-label={`${videoReviews.rating!.ratingValue} out of 5 stars`}>{[1, 2, 3, 4, 5].map(n => <span key={n} className={n <= Math.round(Number(videoReviews.rating!.ratingValue)) ? 'star-on' : 'star-off'}>★</span>)}</span>
                                <p className="reviews-count">{videoReviews.rating!.reviewCount} video review{videoReviews.rating!.reviewCount === 1 ? '' : 's'} from players</p>
                            </div>
                        </div>
                        <div className="reviews-list">
                            {videoReviews.reviews.map(t => (
                                <div key={t.id} className="review-item">
                                    <div className="review-item__head">
                                        <span className="review-stars" aria-label={`${t.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map(n => <span key={n} className={n <= t.rating ? 'star-on' : 'star-off'}>★</span>)}</span>
                                        <span className="review-item__meta">{t.name}{t.isRepeatCustomer ? ' · Repeat customer' : ''}</span>
                                    </div>
                                    <p className="review-item__text">{t.comment}</p>
                                    <a
                                        href={`https://www.youtube.com/shorts/${getYouTubeId(t.url)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="pdp-video-review-link"
                                    >
                                        <Icon name="fa-play" /> Watch {t.name.split(' ')[0]}&apos;s video
                                    </a>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {/* Customer Reviews */}
            <div className="container">
                <ProductReviews key={product.id} productId={product.id} />
            </div>

            {faq.length > 0 && (
                <section className="category-extra category-faq pdp-questions">
                    <div className="container">
                        <h2>Questions about the {shortName(product)}</h2>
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
                        <h2>Guides for this bat</h2>
                        <ul>
                            {guides.map(g => <li key={g.id}><Link href={`/blog/${g.id}`}>{g.title}</Link></li>)}
                        </ul>
                    </div>
                </section>
            )}

            {/* RELATED PRODUCTS Section */}
            <div className="related-products-section">
                <div className="container">
                    <h2 className="related-title">More to Explore</h2>

                    <div className="related-categories">
                        {categories.map(c => ({ title: c.id === 'leather-ball' ? 'Leather Bat Collection' : c.title, type: c.name, cat: c })).map(category => {
                            const otherProducts = productsIn(products, category.cat).filter(p => p.id !== product.id);

                            if (otherProducts.length === 0) return null;

                            return (
                                <div key={category.type} className="related-category-group">
                                    <h3 className="related-category-title">{category.title}</h3>
                                    <div className="catalog-grid">
                                        {otherProducts.map(p => (
                                            <ProductCard
                                                key={p.id}
                                                product={p}
                                                onAddToCart={(prod, size) => onAddToCart(prod, size || '')}
                                                onImageClick={() => { }}
                                                onWatchVideo={() => { }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Lightbox Component */}
            {isLightboxOpen && (
                <Lightbox
                    gallery={{ images: Array.isArray(product.image) ? product.image : [product.image], startIndex: lightboxIndex }}
                    onClose={() => setIsLightboxOpen(false)}
                />
            )}

            {/* Watch & Buy Video - For Legacy Editions & AK-47 Honeycomb */}
            {(['legacy-edition', 'legacy-edition-2.0', 'ak-47-honeycomb'].includes(product.id) || !!product.videoUrl) && (
                <WatchBuyVideo
                    product={product}
                    onAddToCart={onAddToCart}
                />
            )}

            {/* Phones: price + Buy now always within thumb's reach once scrolled past the main button */}
            {isMobile && (
                <div className={`pdp-buy-bar ${showBuyBar ? 'is-visible' : ''}`} aria-hidden={!showBuyBar}>
                    <div className="pdp-buy-bar__price">
                        <strong>₹{(product.price * quantity).toLocaleString('en-IN')}</strong>
                        {product.originalPrice > product.price && <s>₹{(product.originalPrice * quantity).toLocaleString('en-IN')}</s>}
                        <span>{hasSizes && selectedSize ? `${selectedSize}, free delivery` : 'Free delivery · COD'}</span>
                    </div>
                    <button className="pdp-buy-bar__btn" tabIndex={showBuyBar ? 0 : -1} onClick={buyFromBar}>
                        {hasSizes && !selectedSize ? 'Choose size' : 'Buy now'}
                    </button>
                </div>
            )}
        </div>
    );
};
