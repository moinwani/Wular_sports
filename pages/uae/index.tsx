import { GulfShop } from '../../src/context/GulfShop';
import { GulfView } from '../../src/views/GulfView';
import { abroadPageProps } from '../../src/lib/abroadPages';

/** The shop for the UAE */
export default function UaePage() {
    return <GulfShop id="ae"><GulfView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
