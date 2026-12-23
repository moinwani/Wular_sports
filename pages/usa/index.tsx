import { GetStaticProps } from 'next';
import { UsaView } from '../../src/views/UsaView';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../../src/lib/catalogServer';

/** For buyers in the USA: dollar prices, delivery charge and how to order */
export default function UsaPage() {
    return <UsaView />;
}

export const getStaticProps: GetStaticProps = async () => ({
    props: await catalogPageProps(),
    revalidate: PAGE_REVALIDATE_SECONDS,
});
