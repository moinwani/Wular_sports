import { FC } from 'react';
import Link from 'next/link';
import type { Faq } from '../../lib/seoContent';
import type { GuideLink } from '../../lib/usaGuides';
import type { ProductFull } from '../../types';
import { shortName } from '../../lib/seoContent';
import { USA_PATH, deliveredUsd, usaSpecs } from '../../lib/usa';
import { USA_GUIDES_PATH } from '../../lib/usaRegion';

export const UsaFaq: FC<{ faq: Faq[] }> = ({ faq }) => (
    <div className="usa-faq">
        {faq.map(f => (
            <details key={f.question} className="blog-faq__item">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
            </details>
        ))}
    </div>
);

/** Links to articles for US players */
export const UsaGuideLinks: FC<{ guides: GuideLink[] }> = ({ guides }) => (
    <ul className="usa-guides">
        {guides.map(g => (
            <li key={g.slug}>
                <Link href={`${USA_GUIDES_PATH}/${g.slug}`}>{g.title}</Link>
                {g.description && <p>{g.description}</p>}
            </li>
        ))}
    </ul>
);

/** Bats side by side. On a phone each bat becomes its own block, so nothing scrolls sideways */
export const UsaCompare: FC<{ products: ProductFull[] }> = ({ products }) => (
    <table className="usa-table usa-compare">
        <thead><tr><th scope="col">Bat</th><th scope="col">Weight</th><th scope="col">Edges</th><th scope="col">Back</th><th scope="col">Price with delivery</th></tr></thead>
        <tbody>
            {products.map(p => {
                const spec = Object.fromEntries(usaSpecs(p));
                return (
                    <tr key={p.id}>
                        <th scope="row"><Link href={`${USA_PATH}/${p.id}`}>{shortName(p)}</Link></th>
                        <td data-label="Weight">{spec.Weight}</td>
                        <td data-label="Edges">{spec.Edges}</td>
                        <td data-label="Back">{spec.Back}</td>
                        <td data-label="With delivery">${deliveredUsd(p.price)}</td>
                    </tr>
                );
            })}
        </tbody>
    </table>
);
