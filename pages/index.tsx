import { useRouter } from 'next/router';
import { useCart } from '../src/context/CartContext';
import { useToast } from '../src/context/ToastContext';
import { HomeView } from '../src/views/HomeView';
import { GetStaticProps } from 'next';
import { ProductFull } from '../src/types';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../src/lib/catalogServer';
import { guidesByIds } from '../src/lib/guides';
import { Guide, HOME_GUIDES } from '../src/lib/seoContent';
import { visitorPath } from '../src/lib/usaRegion';

export default function HomePage({ guides }: { guides: Guide[] }) {
    const router = useRouter();
    const { addToCart } = useCart();
    const { showToast } = useToast();

    const handleAddToCart = (product: ProductFull, size: string | null, quantity?: number) => {
        addToCart(product, size, quantity);
        showToast(`${product.name} added to cart!`);
    };

    return (
        <HomeView
            onShopCollectionClick={() => router.push(visitorPath('/collection'))}
            onAddToCart={handleAddToCart}
            onImageClick={() => {}}
            onWatchVideo={() => {}}
            guides={guides}
        />
    );
}

export const getStaticProps: GetStaticProps = async () => ({
    props: { ...(await catalogPageProps()), guides: await guidesByIds(HOME_GUIDES) },
    revalidate: PAGE_REVALIDATE_SECONDS,
});
