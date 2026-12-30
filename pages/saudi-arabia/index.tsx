import { GulfShop } from '../../src/context/GulfShop';
import { GulfView } from '../../src/views/GulfView';
import { abroadPageProps } from '../../src/lib/abroadPages';

/** The shop for Saudi Arabia */
export default function SaudiArabiaPage() {
    return <GulfShop id="sa"><GulfView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
