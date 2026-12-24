import { GetStaticProps } from 'next';
import { UsaCategoryView } from '../../src/views/UsaCategoryView';
import { usaCategoryProps } from '../../src/lib/usaPages';
import type { GuideLink } from '../../src/lib/usaGuides';

/** Hard tennis ball bats for US players */
export default function UsaHardTennisPage({ guides }: { guides: GuideLink[] }) {
    return <UsaCategoryView id="hard-tennis" guides={guides} />;
}

export const getStaticProps: GetStaticProps = () => usaCategoryProps('hard-tennis');
