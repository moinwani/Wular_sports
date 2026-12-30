import type { ProductFull } from '../types';
import { catalogForPage, catalogPageProps, PAGE_REVALIDATE_SECONDS, reviewsOf } from './catalogServer';
import { visibleProducts } from './catalog';

/** getStaticProps and getStaticPaths for the pages of the shops abroad (server only) */

/** For the first page, the checkout and the thank-you page: the live catalog */
export const abroadPageProps = async () => ({ props: await catalogPageProps(), revalidate: PAGE_REVALIDATE_SECONDS });

/** For a bat's page: the bat, its reviews, and what `more` adds */
export const abroadBatProps = async (id: unknown, more?: (product: ProductFull) => Record<string, unknown>) => {
    const props = await catalogPageProps();
    const product = props.catalog.products.find(p => p.id === id);
    if (!product) return { notFound: true as const, revalidate: 60 };
    // Delivery times that players mention are for India, so they stay off the pages abroad
    const reviews = (await reviewsOf(product.id)).filter(r => !/\b(delivery|days?)\b/i.test(r.text));
    return { props: { ...props, product, reviews, ...more?.(product) }, revalidate: PAGE_REVALIDATE_SECONDS };
};

export const abroadBatPaths = async () => ({
    paths: visibleProducts((await catalogForPage()).products).map(p => ({ params: { id: p.id } })),
    fallback: 'blocking' as const,
});
