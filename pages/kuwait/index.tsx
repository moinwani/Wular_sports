import { GulfShop } from '../../src/context/GulfShop';
import { GulfView } from '../../src/views/GulfView';
import { abroadPageProps } from '../../src/lib/abroadPages';

/** The shop for Kuwait */
export default function KuwaitPage() {
    return <GulfShop id="kw"><GulfView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
