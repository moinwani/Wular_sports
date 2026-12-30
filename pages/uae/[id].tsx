import type { ComponentProps } from 'react';
import type { GetStaticProps } from 'next';
import { GulfShop } from '../../src/context/GulfShop';
import { UsaBatView } from '../../src/views/UsaBatView';
import { abroadBatPaths, abroadBatProps } from '../../src/lib/abroadPages';

/** A bat's page for buyers in the UAE */
export default function UaeBatPage(props: ComponentProps<typeof UsaBatView>) {
    return <GulfShop id="ae"><UsaBatView {...props} /></GulfShop>;
}

export const getStaticPaths = abroadBatPaths;
export const getStaticProps: GetStaticProps = ({ params }) => abroadBatProps(params?.id);
