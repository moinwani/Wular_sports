import { GulfShop } from '../../src/context/GulfShop';
import { GulfView } from '../../src/views/GulfView';
import { abroadPageProps } from '../../src/lib/abroadPages';

/** The shop for Oman */
export default function OmanPage() {
    return <GulfShop id="om"><GulfView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
