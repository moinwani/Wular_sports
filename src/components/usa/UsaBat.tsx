import { FC, ReactNode, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Icon } from '../common/Icon';
import { Lightbox } from '../common/Lightbox';
import { useVisitorRef } from '../../hooks/useVisitorRef';
import { usaBag } from '../../hooks/useUsaBag';
import { whatsAppLinkWithRef } from '../../utils/helpers';
import { productSizes, sizeHelp } from '../../lib/catalog';
import { shortName } from '../../lib/seoContent';
import { photoAlt } from '../../data/photoAlts';
import { oaiItemsAdded } from '../../services/openaiPixel';
import type { ProductFull } from '../../types';
import { USA_DELIVERY_USD, USA_PATH, deliveredUsd, toUsd, usaBuyMessage, usaInr, usaPhotos, usaSpecs } from '../../lib/usa';

/** Opens WhatsApp with the message already started; counted like every other WhatsApp button */
export const UsaWhatsApp: FC<{ message: string; source: string; product?: ProductFull; className?: string; children: ReactNode }> = ({ message, source, product, className = 'usa-more', children }) => {
    const visitorRef = useVisitorRef();
    return (
        <a
            href={whatsAppLinkWithRef(message, visitorRef)}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
            onClick={() => {
                import('../../services/leads').then(({ trackWhatsAppClick }) =>
                    trackWhatsAppClick(source, product?.name, { type: 'usa_order' })
                ).catch(() => { /* best-effort */ });
            }}
        >
            <Icon name="fa-whatsapp" /> {children}
        </a>
    );
};

export const UsaPrice: FC<{ product: ProductFull }> = ({ product }) => (
    <p className="usa-price">
        <strong>${deliveredUsd(product.price)}</strong> with delivery
        <span>${toUsd(product.price)} bat + ${USA_DELIVERY_USD} delivery</span>
    </p>
);

export const UsaSpecs: FC<{ product: ProductFull }> = ({ product }) => (
    <dl className="usa-specs">
        {usaSpecs(product).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
);

/**
 * Every photo of a bat: swipe the large one, or tap a small one. A photo is
 * only downloaded once the buyer is one step away from it, so a page with six
 * bats stays quick on a phone.
 */
export const UsaPhotos: FC<{ product: ProductFull; sizes: string; priority?: boolean }> = ({ product, sizes, priority }) => {
    const photos = usaPhotos(product);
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
                                <Image src={src} alt={photoAlt(src, `${name} by Wular Sports, photo ${i + 1}`)} width={828} height={1104} sizes={sizes} priority={priority && i === 0} loading={i > 0 ? 'eager' : priority ? undefined : 'lazy'} />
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
                            <Image src={src} alt={photoAlt(src, `${name}, photo ${i + 1}`)} width={128} height={128} sizes="64px" loading="lazy" />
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
    const sizes = productSizes(product);
    const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : '');
    const [missing, setMissing] = useState(false);

    const buy = () => {
        if (sizes.length > 1 && !size) { setMissing(true); return; }
        usaBag.add(product.id, size);
        const item = { id: product.id, name: product.name, price: usaInr(product.price), quantity: 1 };
        window.dataLayer?.push({
            event: 'add_to_cart',
            ecommerce: { currency: 'INR', value: item.price, items: [{ item_id: item.id, item_name: item.name, price: item.price, quantity: 1, item_variant: size }] },
        });
        oaiItemsAdded([item]);
        router.push('/usa/checkout');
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
                <UsaWhatsApp message={usaBuyMessage(product, size)} source="usa_buy" product={product} className="usa-btn usa-btn-wa">Buy on WhatsApp</UsaWhatsApp>
            </div>
        </div>
    );
};

const Details: FC<{ product: ProductFull }> = ({ product }) => (
    <>
        <h3><Link href={`${USA_PATH}/${product.id}`}>{shortName(product)}</Link></h3>
        <UsaPrice product={product} />
        <UsaSpecs product={product} />
        <UsaBuy product={product} />
        <Link href={`${USA_PATH}/${product.id}`} className="usa-more">More about this bat</Link>
    </>
);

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
    const href = `${USA_PATH}/${product.id}`;
    return (
        <li className="usa-pick">
            <Link href={href} tabIndex={-1} aria-hidden="true"><Image src={usaPhotos(product)[0]} alt={photoAlt(usaPhotos(product)[0], shortName(product))} width={256} height={320} sizes="112px" /></Link>
            <div>
                <h3><Link href={href}>{shortName(product)}</Link></h3>
                {note && <p>{note}</p>}
                <p className="usa-pick-price"><strong>${deliveredUsd(product.price)}</strong> with delivery</p>
                <div className="usa-pick-buy">
                    <Link href={href}>See this bat</Link>
                    <UsaWhatsApp message={usaBuyMessage(product)} source="usa_guide" product={product}>Buy on WhatsApp</UsaWhatsApp>
                </div>
            </div>
        </li>
    );
};
