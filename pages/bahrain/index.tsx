import { GulfShop } from '../../src/context/GulfShop';
import { GulfView } from '../../src/views/GulfView';
import { abroadPageProps } from '../../src/lib/abroadPages';

/** The shop for Bahrain */
export default function BahrainPage() {
    return <GulfShop id="bh"><GulfView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
