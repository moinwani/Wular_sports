import { UsaCheckoutView } from '../../src/views/UsaCheckoutView';
import { abroadPageProps } from '../../src/lib/abroadPages';

export default function UsaCheckoutPage() {
    return <UsaCheckoutView />;
}

export const getStaticProps = abroadPageProps;
