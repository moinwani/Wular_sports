import { GetStaticPaths, GetStaticProps } from 'next';
import { UsaBatView } from '../../src/views/UsaBatView';
import type { ProductFull } from '../../src/types';
import { catalogForPage, catalogPageProps, PAGE_REVALIDATE_SECONDS, reviewsOf } from '../../src/lib/catalogServer';
import { visibleProducts } from '../../src/lib/catalog';
import { usaCategoryOf } from '../../src/lib/usaCategories';
import { guideLinks, type GuideLink } from '../../src/lib/usaGuides';
import type { PlayerReview } from '../../src/lib/reviews';

/** A bat's page for buyers in the USA */
export default function UsaBatPage({ product, reviews, guides }: { product: ProductFull; reviews: PlayerReview[]; guides: GuideLink[] }) {
    return <UsaBatView product={product} reviews={reviews} guides={guides} />;
}

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: visibleProducts((await catalogForPage()).products).map(p => ({ params: { id: p.id } })),
    fallback: 'blocking',
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
    const props = await catalogPageProps();
    const product = props.catalog.products.find(p => p.id === params?.id);
    if (!product) return { notFound: true, revalidate: 60 };
    const guides = guideLinks(usaCategoryOf(product)?.guides.slice(0, 4) || []);
    // Delivery times that players mention are for India, so they stay off the US pages
    const reviews = (await reviewsOf(product.id)).filter(r => !/\b(delivery|days?)\b/i.test(r.text));
    return { props: { ...props, product, reviews, guides }, revalidate: PAGE_REVALIDATE_SECONDS };
};
