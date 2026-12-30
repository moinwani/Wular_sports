import type { ComponentProps } from 'react';
import { GetStaticPaths, GetStaticProps } from 'next';
import { UsaBatView } from '../../src/views/UsaBatView';
import { abroadBatPaths, abroadBatProps } from '../../src/lib/abroadPages';
import { usaCategoryOf } from '../../src/lib/usaCategories';
import { guideLinks } from '../../src/lib/usaGuides';

/** A bat's page for buyers in the USA */
export default function UsaBatPage(props: ComponentProps<typeof UsaBatView>) {
    return <UsaBatView {...props} />;
}

export const getStaticPaths: GetStaticPaths = abroadBatPaths;

export const getStaticProps: GetStaticProps = async ({ params }) => abroadBatProps(params?.id, product => {
    const category = usaCategoryOf(product);
    return {
        category: category ? { name: category.crumb, url: category.path } : null,
        guides: guideLinks(category?.guides.slice(0, 4) || []),
    };
});
