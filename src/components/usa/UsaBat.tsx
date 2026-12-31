import { FC, ReactNode, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Icon } from '../common/Icon';
import { Lightbox } from '../common/Lightbox';
import { Photo } from '../common/Photo';
import { useVisitorRef } from '../../hooks/useVisitorRef';
import { usaBag } from '../../hooks/useUsaBag';
import { whatsAppLinkWithRef } from '../../utils/helpers';
import { productSizes, sizeHelp } from '../../lib/catalog';
import { shortName } from '../../lib/seoContent';
import { photoAlt } from '../../lib/photos';
import { oaiItemsAdded } from '../../services/openaiPixel';
import type { ProductFull } from '../../types';
import { batPhotos, batSpecs, buyMessage, deliveredIn, money, priceIn, unbroken } from '../../lib/abroad';
import { useShop } from '../../context/ShopContext';

/*
 * Used by every shop abroad, the Gulf ones too: prices, money and links come
 * from the shop the page belongs to (useShop).
 */

/** Opens WhatsApp with the message already started; counted like every other WhatsApp button, as "usa_buy" or "uae_buy" */
export const UsaWhatsApp: FC<{ message: string; source: string; product?: ProductFull; className?: string; children: ReactNode }> = ({ message, source, product, className = 'usa-more', children }) => {
    const visitorRef = useVisitorRef();
    const shop = useShop();
    return (
        <a
            href={whatsAppLinkWithRef(message, visitorRef)}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
            onClick={() => {
                import('../../services/leads').then(({ trackWhatsAppClick }) =>
                    trackWhatsAppClick(`${shop.tag}_${source}`, product?.name, { type: shop.id === 'us' ? 'usa_order' : 'gulf_order' })
                ).catch(() => { /* best-effort */ });
            }}
        >
            <Icon name="fa-whatsapp" /> {children}
        </a>
    );
};

export const UsaPrice: FC<{ product: ProductFull }> = ({ product }) => {
    const shop = useShop();
    return (
        <p className="usa-price">
            <strong>{unbroken(money(shop, deliveredIn(shop, product)))}</strong> with delivery
            <span>{unbroken(`${money(shop, priceIn(shop, product))} bat + ${money(shop, shop.delivery)} delivery`)}</span>
        </p>
    );
};

export const UsaSpecs: FC<{ product: ProductFull }> = ({ product }) => (
    <dl className="usa-specs">
        {batSpecs(useShop(), product).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
);

/**
 * Every photo of a bat: swipe the large one, or tap a small one. A photo is
 * only downloaded once the buyer is one step away from it, so a page with six
 * bats stays quick on a phone.
 */
export const UsaPhotos: FC<{ product: ProductFull; sizes: string; priority?: boolean }> = ({ product, sizes, priority }) => {
    const photos = batPhotos(product);
    const name = shortName(product);
    const strip = useRef<HTMLDivElement>(null);
    const [at, setAt] = useState(0);
    const [loadTo, setLoadTo] = useState(0);
    const [zoom, setZoom] = useState<{ images: string[]; startIndex: number } | null>(null);
    const ready = (i: number) => setLoadTo(n => Math.max(n, i));

    const go = (i: number) => {
        const next = (i + photos.length) % photos.length;
        ready(next + 1);
        strip.current?.scrollTo({ left: next * strip.current.clientWidth, behavior: 'smooth' });
    };

    return (
        <div className="usa-photos" onPointerEnter={() => ready(at + 1)} onTouchStart={() => ready(at + 1)}>
            <div className="usa-photos-main">
                <div
                    className="usa-photos-strip"
                    ref={strip}
                    onScroll={e => {
                        const i = Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth || 1));
                        if (i !== at) { setAt(i); ready(i + 1); }
                    }}
                >
                    {photos.map((src, i) => (
                        <button type="button" key={src} className="usa-photo" onClick={() => setZoom({ images: photos, startIndex: i })} aria-label={`${name}, photo ${i + 1}: view full screen`} tabIndex={i === at ? 0 : -1}>
                            {i <= loadTo && (
                                <Photo src={src} alt={photoAlt(src, `Wular Sports ${name}, photo ${i + 1}`)} width={828} height={1104} sizes={sizes} priority={priority && i === 0} loading={i > 0 ? 'eager' : priority ? undefined : 'lazy'} />
                            )}
                        </button>
                    ))}
                </div>
                {photos.length > 1 && (
                    <>
                        <button type="button" className="usa-photos-arrow" onClick={() => go(at - 1)} aria-label="Previous photo"><Icon name="fa-chevron-left" /></button>
                        <button type="button" className="usa-photos-arrow usa-photos-next" onClick={() => go(at + 1)} aria-label="Next photo"><Icon name="fa-chevron-right" /></button>
                        <span className="usa-photos-count">{at + 1} of {photos.length}</span>
                    </>
                )}
            </div>
            {photos.length > 1 && (
                <div className="usa-thumbs">
                    {photos.map((src, i) => (
                        <button type="button" key={src} onClick={() => go(i)} aria-label={`Photo ${i + 1}`} aria-current={i === at}>
                            <Photo src={src} alt={photoAlt(src, `Wular Sports ${name}, photo ${i + 1}`)} width={128} height={128} sizes="64px" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
            {zoom && <Lightbox gallery={zoom} onClose={() => setZoom(null)} />}
        </div>
    );
};

/** Two ways to buy: pick a size and pay by card, or send the bat on WhatsApp (no size needed) */
export const UsaBuy: FC<{ product: ProductFull }> = ({ product }) => {
    const router = useRouter();
    const shop = useShop();
    const sizes = productSizes(product);
    const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : '');
    const [missing, setMissing] = useState(false);

    const buy = () => {
        if (sizes.length > 1 && !size) { setMissing(true); return; }
        usaBag.add(product.id, size);
        const item = { id: product.id, name: product.name, price: shop.books.price(product.price), quantity: 1 };
        window.dataLayer?.push({
            event: 'add_to_cart',
            ecommerce: { currency: 'INR', value: item.price, items: [{ item_id: item.id, item_name: item.name, price: item.price, quantity: 1, item_variant: size }] },
        });
        oaiItemsAdded([item]);
        router.push(`${shop.path}/checkout`);
    };

    return (
        <div className="usa-buy">
            {sizes.length > 1 && (
                <fieldset>
                    <legend>Size</legend>
                    {sizes.map(s => (
                        <label key={s}>
                            <input type="radio" name={`size-${product.id}`} value={s} checked={size === s} onChange={() => { setSize(s); setMissing(false); }} />
                            <span>{s}</span>
                        </label>
                    ))}
                </fieldset>
            )}
            {sizeHelp(product) && <p className="size-help">{sizeHelp(product)}</p>}
            {missing && <p className="usa-error" role="alert">Choose a size first</p>}
            <div className="usa-buy-ways">
                <button type="button" className="btn usa-btn" onClick={buy}>Buy now</button>
                <UsaWhatsApp message={buyMessage(shop, product, size)} source="buy" product={product} className="usa-btn usa-btn-wa">Buy on WhatsApp</UsaWhatsApp>
            </div>
        </div>
    );
};

const Details: FC<{ product: ProductFull }> = ({ product }) => {
    const href = `${useShop().path}/${product.id}`;
    return (
        <>
            <h3><Link href={href}>{shortName(product)}</Link></h3>
            <UsaPrice product={product} />
            <UsaSpecs product={product} />
            <UsaBuy product={product} />
            <Link href={href} className="usa-more">More about this bat</Link>
        </>
    );
};

/** One bat: large photos beside its details. Several bats: a grid. */
export const UsaBats: FC<{ products: ProductFull[]; flip?: boolean; priority?: boolean }> = ({ products, flip, priority }) => (
    products.length === 1 ? (
        <div className={`usa-feature${flip ? ' usa-feature-flip' : ''}`}>
            <UsaPhotos product={products[0]} sizes="(max-width: 860px) 100vw, 520px" priority={priority} />
            <div><Details product={products[0]} /></div>
        </div>
    ) : (
        <div className="usa-grid">
            {products.map((p, i) => (
                <article key={p.id} className="usa-card">
                    <UsaPhotos product={p} sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 280px" priority={priority && i === 0} />
                    <Details product={p} />
                </article>
            ))}
        </div>
    )
);

/** A bat inside an article: photo, name, price and both ways to buy */
export const UsaPick: FC<{ product: ProductFull; note?: string }> = ({ product, note }) => {
    const shop = useShop();
    const href = `${shop.path}/${product.id}`;
    return (
        <li className="usa-pick">
            <Link href={href} tabIndex={-1} aria-hidden="true"><Photo src={batPhotos(product)[0]} alt={photoAlt(batPhotos(product)[0], `Wular Sports ${shortName(product)}`)} width={256} height={320} sizes="112px" /></Link>
            <div>
                <h3><Link href={href}>{shortName(product)}</Link></h3>
                {note && <p>{note}</p>}
                <p className="usa-pick-price"><strong>{money(shop, deliveredIn(shop, product))}</strong> with delivery</p>
                <div className="usa-pick-buy">
                    <Link href={href}>See this bat</Link>
                    <UsaWhatsApp message={buyMessage(shop, product)} source="guide" product={product}>Buy on WhatsApp</UsaWhatsApp>
                </div>
            </div>
        </li>
    );
};
