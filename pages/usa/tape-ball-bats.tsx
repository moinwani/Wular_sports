import { GetStaticProps } from 'next';
import { UsaCategoryView } from '../../src/views/UsaCategoryView';
import { usaCategoryProps } from '../../src/lib/usaPages';
import type { GuideLink } from '../../src/lib/usaGuides';

/** Tape ball and soft tennis ball bats for US players */
export default function UsaTapeBallPage({ guides }: { guides: GuideLink[] }) {
    return <UsaCategoryView id="soft-tennis" guides={guides} />;
}

export const getStaticProps: GetStaticProps = () => usaCategoryProps('soft-tennis');
