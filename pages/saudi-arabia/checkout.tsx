import { GulfShop } from '../../src/context/GulfShop';
import { UsaCheckoutView } from '../../src/views/UsaCheckoutView';
import { abroadPageProps } from '../../src/lib/abroadPages';

export default function SaudiArabiaCheckoutPage() {
    return <GulfShop id="sa"><UsaCheckoutView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
