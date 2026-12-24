import { GetStaticProps } from 'next';
import { UsaView } from '../../src/views/UsaView';
import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from '../../src/lib/catalogServer';
import { guideLinks, type GuideLink } from '../../src/lib/usaGuides';

/** For buyers in the USA: dollar prices, delivery charge and how to order */
export default function UsaPage({ guides }: { guides: GuideLink[] }) {
    return <UsaView guides={guides} />;
}

const GUIDES = [
    'best-cricket-bats', 'best-hard-tennis-bat', 'best-tape-ball-bat', 'how-to-choose-a-leather-ball-bat',
    'cricket-bat-prices', 'where-to-buy-a-cricket-bat', 'cricket-bat-size-chart', 'how-heavy-is-a-cricket-bat',
    'tennis-ball-cricket-leagues', 'how-to-start-playing-cricket',
];

export const getStaticProps: GetStaticProps = async () => ({
    props: { ...(await catalogPageProps()), guides: guideLinks(GUIDES) },
    revalidate: PAGE_REVALIDATE_SECONDS,
});
