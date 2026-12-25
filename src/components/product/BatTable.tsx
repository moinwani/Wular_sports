import { FC } from 'react';
import Link from 'next/link';
import type { ProductFull } from '../../types';
import { productSizes } from '../../lib/catalog';
import { edges, shortName, specOf, weights } from '../../lib/seoContent';

/** "about 50 mm" → "About 50 mm", for the start of a table cell */
export const cell = (s = '') => s.charAt(0).toUpperCase() + s.slice(1) || '—';

const COLUMNS: [string, (p: ProductFull) => string][] = [
    ['Price', p => `₹${p.price.toLocaleString('en-IN')}`],
    ['Weight', p => weights([p])],
    ['Edges', p => edges([p])],
    ['Grains', p => specOf(p, 'grains')],
    ['Scoop', p => specOf(p, 'scoop profile')],
    ['Size', p => { const s = productSizes(p).map(x => x.replace(/\s*inch$/i, '')); return s.length ? `${s.join(' / ')} inch` : ''; }],
];

/** Bats side by side with their live specs: easy for shoppers to scan, and for Google and AI tools to quote */
export const BatTable: FC<{ products: ProductFull[]; showCategory?: boolean }> = ({ products, showCategory }) => {
    // A detail most of these bats don't list (grains on tennis bats) gets no column
    const columns = COLUMNS.filter(([, get]) => products.filter(get).length * 2 >= products.length);
    return (
        <div className="category-compare__scroll">
            <table>
                <thead>
                    <tr>
                        <th scope="col">Bat</th>
                        {showCategory && <th scope="col">For</th>}
                        {columns.map(([label]) => <th key={label} scope="col">{label}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {products.map(p => (
                        <tr key={p.id}>
                            <th scope="row"><Link href={`/product/${p.id}`}>{shortName(p)}</Link></th>
                            {showCategory && <td>{p.category.join(', ')}</td>}
                            {columns.map(([label, get]) => <td key={label} className={label === 'Price' ? 'is-price' : label === 'Scoop' ? undefined : 'is-short'}>{cell(get(p))}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
