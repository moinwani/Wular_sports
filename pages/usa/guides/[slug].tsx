import { GetStaticPaths, GetStaticProps } from 'next';
import { UsaGuideView } from '../../../src/views/UsaGuideView';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../../../src/lib/catalogServer';
import { guidePage, USA_GUIDES, type GuidePage } from '../../../src/lib/usaGuides';

/** One article for US players */
export default function UsaGuidePage({ guide }: { guide: GuidePage }) {
    return <UsaGuideView guide={guide} />;
}

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: USA_GUIDES.map(g => ({ params: { slug: g.slug } })),
    fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
    const props = await catalogPageProps();
    const guide = guidePage(String(params?.slug), props.catalog.products);
    return guide ? { props: { ...props, guide }, revalidate: PAGE_REVALIDATE_SECONDS } : { notFound: true };
};
