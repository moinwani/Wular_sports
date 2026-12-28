import { FC, useState } from 'react';
import type { Row, SeriesPoint } from '../../services/shopNumbers';
import { count, inr, inrShort } from './format';

/**
 * The two chart shapes of the report, without any library. One colour, because each
 * chart shows one thing. Every bar can be read by mouse, finger, keyboard and as a table.
 */

/** A round number at or above the highest bar, so the lines land on readable amounts */
const topOf = (max: number) => {
    if (max <= 0) return 1000;
    const pow = 10 ** Math.floor(Math.log10(max));
    const n = max / pow;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 6 ? 6 : n <= 8 ? 8 : 10) * pow;
};

const detail = (p: SeriesPoint) => (p.orders ? count(p.orders, 'order') : 'no orders');

export const SalesChart: FC<{ data: SeriesPoint[]; each: 'day' | 'week' | 'month' }> = ({ data, each }) => {
    const [at, setAt] = useState<number | null>(null);
    const [table, setTable] = useState(false);
    const top = topOf(Math.max(0, ...data.map(d => d.sales)));
    // About six dates fit under a phone-wide chart
    const every = Math.max(1, Math.ceil(data.length / 6));
    const p = at != null ? data[at] : null;

    return (
        <figure className="ws-chart">
            <figcaption>
                <span className="ws-help">{p ? <><strong>{inr(p.sales)}</strong> {p.long}, {detail(p)}</> : table ? `Only ${each}s with sales are listed.` : 'Tap a bar to see its amount.'}</span>
                <button type="button" className="ws-link" aria-pressed={table} onClick={() => { setTable(v => !v); setAt(null); }}>{table ? 'Show the chart' : 'Show as a table'}</button>
            </figcaption>
            {table ? (
                <div className="ws-tablebox" tabIndex={0}>
                    <table>
                        <thead><tr><th scope="col">When</th><th scope="col">Sales</th><th scope="col">Orders</th></tr></thead>
                        <tbody>{data.filter(d => d.orders > 0).map(d => <tr key={d.start}><th scope="row">{d.long}</th><td>{inr(d.sales)}</td><td>{d.orders}</td></tr>)}</tbody>
                    </table>
                </div>
            ) : (
                <div className="ws-chart__area" role="group" aria-label={`Sales by ${each}`} onMouseLeave={() => setAt(null)}>
                    <div className="ws-chart__lines" aria-hidden="true">{[top, top / 2, 0].map(v => <span key={v}><i>{inrShort(v)}</i></span>)}</div>
                    <div className="ws-chart__bars">
                        {data.map((d, i) => (
                            <button
                                key={d.start} type="button" className={at === i ? 'is-on' : ''}
                                onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} onClick={() => setAt(i)}
                                aria-label={`${d.long}: ${inr(d.sales)}, ${detail(d)}`}
                            >
                                <span style={{ height: d.sales ? `max(3px, ${(d.sales / top) * 100}%)` : 0 }} />
                            </button>
                        ))}
                    </div>
                    <div className="ws-chart__dates" aria-hidden="true">
                        {data.map((d, i) => i % every === 0 && <span key={d.start} style={{ left: `${((i + 0.5) / data.length) * 100}%` }}>{d.label}</span>)}
                    </div>
                </div>
            )}
        </figure>
    );
};

/** A list with a bar behind each amount; the amounts add up to the sales figure */
export const Bars: FC<{ rows: Row[]; unit: [string, string?] }> = ({ rows, unit }) => {
    const top = Math.max(1, ...rows.map(r => r.value));
    return (
        <ul className="ws-bars">
            {rows.map(r => (
                <li key={r.label}>
                    <span className="ws-bars__name">{r.label}</span>
                    <span className="ws-bars__value"><strong>{inr(r.value)}</strong> <small>{count(r.count, unit[0], unit[1])}</small></span>
                    <span className={`ws-bars__track ${r.rest ? 'ws-bars__track--rest' : ''}`} aria-hidden="true"><i style={{ width: `${r.value > 0 ? Math.max((r.value / top) * 100, 1) : 0}%` }} /></span>
                </li>
            ))}
        </ul>
    );
};
