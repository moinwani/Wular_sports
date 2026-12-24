import { GetStaticProps } from 'next';
import { UsaCategoryView } from '../../src/views/UsaCategoryView';
import { usaCategoryProps } from '../../src/lib/usaPages';
import type { GuideLink } from '../../src/lib/usaGuides';

/** Leather ball bats for US players */
export default function UsaLeatherPage({ guides }: { guides: GuideLink[] }) {
    return <UsaCategoryView id="leather-ball" guides={guides} />;
}

export const getStaticProps: GetStaticProps = () => usaCategoryProps('leather-ball');
