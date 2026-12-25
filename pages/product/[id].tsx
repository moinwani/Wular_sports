import { GetStaticPaths, GetStaticProps } from 'next';
import { ProductDetailsView } from '../../src/views/ProductDetailsView';
import { ProductFull } from '../../src/types';
import { useCart } from '../../src/context/CartContext';
import { useToast } from '../../src/context/ToastContext';
import { catalogForPage, catalogPageProps, PAGE_REVALIDATE_SECONDS, reviewsOf } from '../../src/lib/catalogServer';
import { visibleProducts } from '../../src/lib/catalog';
import { guidesByIds } from '../../src/lib/guides';
import type { PlayerReview } from '../../src/lib/reviews';
import { Guide, productGuideIds } from '../../src/lib/seoContent';

interface Props { product: ProductFull; reviews: PlayerReview[]; guides: Guide[]; }

export default function ProductPage({ product, reviews, guides }: Props) {
    const { addToCart } = useCart();
    const { showToast } = useToast();

    return (
        <ProductDetailsView
            // A fresh page per bat: without this, moving to another bat from
            // "More to Explore" kept the last bat's quantity, size and photo
            key={product.id}
            product={product}
            reviews={reviews}
            guides={guides}
            onAddToCart={(p, s, q) => {
                addToCart(p, s, q);
                showToast(`${p.name} added to cart!`);
            }}
        />
    );
}

export const getStaticPaths: GetStaticPaths = async () => {
    const { products } = await catalogForPage();
    return {
        paths: visibleProducts(products).map(p => ({ params: { id: p.id } })),
        // Products added in the admin panel are built on their first visit
        fallback: 'blocking',
    };
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
    const props = await catalogPageProps();
    const product = props.catalog.products.find(p => p.id === params?.id);
    if (!product) return { notFound: true, revalidate: 60 };
    const [reviews, guides] = await Promise.all([reviewsOf(product.id), guidesByIds(productGuideIds(product.id))]);
    return { props: { ...props, product, reviews, guides }, revalidate: PAGE_REVALIDATE_SECONDS };
};
