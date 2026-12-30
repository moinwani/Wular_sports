import { GulfShop } from '../../src/context/GulfShop';
import { GulfView } from '../../src/views/GulfView';
import { abroadPageProps } from '../../src/lib/abroadPages';

/** The shop for Qatar */
export default function QatarPage() {
    return <GulfShop id="qa"><GulfView /></GulfShop>;
}

export const getStaticProps = abroadPageProps;
