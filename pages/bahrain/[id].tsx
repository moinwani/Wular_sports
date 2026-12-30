import type { ComponentProps } from 'react';
import type { GetStaticProps } from 'next';
import { GulfShop } from '../../src/context/GulfShop';
import { UsaBatView } from '../../src/views/UsaBatView';
import { abroadBatPaths, abroadBatProps } from '../../src/lib/abroadPages';

/** A bat's page for buyers in Bahrain */
export default function BahrainBatPage(props: ComponentProps<typeof UsaBatView>) {
    return <GulfShop id="bh"><UsaBatView {...props} /></GulfShop>;
}

export const getStaticPaths = abroadBatPaths;
export const getStaticProps: GetStaticProps = ({ params }) => abroadBatProps(params?.id);
