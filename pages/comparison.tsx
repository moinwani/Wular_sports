import { GetStaticProps } from 'next';
import { ComparisonView } from '../src/views/ComparisonView';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../src/lib/catalogServer';

export default function ComparisonPage() {
    return <ComparisonView />;
}

export const getStaticProps: GetStaticProps = async () => ({
    props: await catalogPageProps(),
    revalidate: PAGE_REVALIDATE_SECONDS,
});
