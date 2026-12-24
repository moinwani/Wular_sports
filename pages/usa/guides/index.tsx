import { GetStaticProps } from 'next';
import { UsaGuidesView } from '../../../src/views/UsaGuidesView';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../../../src/lib/catalogServer';
import { guideGroups, type GuideLink } from '../../../src/lib/usaGuides';

/** All articles for US players */
export default function UsaGuidesPage({ groups }: { groups: { name: string; guides: GuideLink[] }[] }) {
    return <UsaGuidesView groups={groups} />;
}

export const getStaticProps: GetStaticProps = async () => {
    const props = await catalogPageProps();
    return { props: { ...props, groups: guideGroups(props.catalog.products) }, revalidate: PAGE_REVALIDATE_SECONDS };
};
