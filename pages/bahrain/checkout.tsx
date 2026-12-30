import { GulfShop } from '../../src/context/GulfShop';
import { UsaCheckoutView } from '../../src/views/UsaCheckoutView';
import { abroadPageProps } from '../../src/lib/abroadPages';

export default function BahrainCheckoutPage() {
    return <GulfShop id="bh"><UsaCheckoutView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
