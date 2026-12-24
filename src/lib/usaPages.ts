import { catalogPageProps, PAGE_REVALIDATE_SECONDS } from './catalogServer';
import { USA_CATEGORIES } from './usaCategories';
import { guideLinks } from './usaGuides';

/** getStaticProps for a US category page: the live catalog and the guides that go with it */
export const usaCategoryProps = async (id: string) => ({
    props: { ...(await catalogPageProps()), guides: guideLinks(USA_CATEGORIES.find(c => c.id === id)!.guides) },
    revalidate: PAGE_REVALIDATE_SECONDS,
});
