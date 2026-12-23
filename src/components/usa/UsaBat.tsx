import { FC, ReactNode, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Icon } from '../common/Icon';
import { Lightbox } from '../common/Lightbox';
import { useVisitorRef } from '../../hooks/useVisitorRef';
import { usaBag } from '../../hooks/useUsaBag';
import { whatsAppLinkWithRef } from '../../utils/helpers';
import { productSizes } from '../../lib/catalog';
import { shortName } from '../../lib/seoContent';
import { oaiItemsAdded } from '../../services/openaiPixel';
import type { ProductFull } from '../../types';
import { USA_DELIVERY_USD, deliveredUsd, toUsd, usaPhotos, usaSpecs } from '../../lib/usa';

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
        <span>${toUsd(product.price)} bat + ${USA_DELIVERY_USD} delivery. US duty extra.</span>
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
                                <Image src={src} alt={`${name} by Wular Sports, photo ${i + 1}`} width={828} height={1104} sizes={sizes} priority={priority && i === 0} loading={i > 0 ? 'eager' : priority ? undefined : 'lazy'} />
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
                            <Image src={src} alt="" width={128} height={128} sizes="64px" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
            {zoom && <Lightbox gallery={zoom} onClose={() => setZoom(null)} />}
        </div>
    );
};

/** Pick a size, then straight to the dollar checkout */
export const UsaBuy: FC<{ product: ProductFull }> = ({ product }) => {
    const router = useRouter();
    const sizes = productSizes(product);
    const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : '');
    const [missing, setMissing] = useState(false);

    const buy = () => {
        if (sizes.length > 1 && !size) { setMissing(true); return; }
        usaBag.add(product.id, size);
        const item = { id: product.id, name: product.name, price: product.price, quantity: 1 };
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
            {missing && <p className="usa-error" role="alert">Choose a size first</p>}
            <button type="button" className="btn usa-btn" onClick={buy}>Buy now</button>
        </div>
    );
};
