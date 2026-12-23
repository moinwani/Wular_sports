import { GetStaticProps } from 'next';
import { UsaCheckoutView } from '../../src/views/UsaCheckoutView';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../../src/lib/catalogServer';

export default function UsaCheckoutPage() {
    return <UsaCheckoutView />;
}

export const getStaticProps: GetStaticProps = async () => ({
    props: await catalogPageProps(),
    revalidate: PAGE_REVALIDATE_SECONDS,
});
