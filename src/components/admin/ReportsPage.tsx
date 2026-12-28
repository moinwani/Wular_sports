import { FC, useMemo } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { useCatalog } from '../../context/CatalogContext';
import { isOldRecord } from '../../services/customers';
import {
    checkoutOf, inPeriod, isUnknownSource, lostOf, orderedAt, salesByBat, salesByPlace, salesBySource, salesSeries, splitsOf, totalsOf,
} from '../../services/shopNumbers';
import { Bars, SalesChart } from './charts';
import { Figures, PeriodChoice, usePeriod } from './Figures';
import { count, inr, shortDate } from './format';
import { batsText, nameOf } from './orderText';
import { OrderSource } from './OrderSource';
import { Card, Empty, Fold, PageHead, useMore } from './ui';

export const ReportsPage: FC = () => {
    const { now, orders, sold, ownerOf } = useAdminData();
    const { products } = useCatalog();
    const [period, setPeriod] = usePeriod(now);

    const r = useMemo(() => {
        const mine = inPeriod(orders, period);
        const mySold = inPeriod(sold, period, a => a.at);
        const series = salesSeries(orders, period);
        const span = series.length ? series[0].end - series[0].start : 0;
        return {
            series, each: span > 8 * 86400000 ? 'month' as const : span > 2 * 86400000 ? 'week' as const : 'day' as const,
            bats: salesByBat(mine, products), places: salesByPlace(mine), sources: salesBySource(mySold),
            unknown: mySold.filter(isUnknownSource).map(a => a.order).reverse(),
            splits: splitsOf(mySold), lost: lostOf(mine), any: totalsOf(mine).orders > 0,
            checkout: checkoutOf(mine, o => ownerOf(o)?.key || o.id),
        };
    }, [orders, sold, products, ownerOf, period.start, period.end]);
    const { rows: unknown, more } = useMore(r.unknown, 10, period.id);
    const old = orders.filter(isOldRecord).length;
    const stopped = r.checkout.started - r.checkout.paid;

    return (
        <>
            <PageHead title="Reports"><PeriodChoice period={period} onChange={setPeriod} /></PageHead>
            <Card><Figures orders={orders} period={period} all /></Card>

            {!r.any && <Card><Empty icon="chart" title="No sales in these days">Pick a longer time above.</Empty></Card>}
            {r.any && (
                <>
                    <Card title={`Sales by ${r.each}`}><SalesChart key={period.id} data={r.series} each={r.each} /></Card>
                    <div className="ws-cols">
                        <Card title="Bats sold"><Bars rows={r.bats} unit={['bat']} /></Card>
                        <Card title="What brought buyers">
                            <Bars rows={r.sources} unit={['order']} />
                            {r.unknown.length > 0 && (
                                <Fold title={`${count(r.unknown.length, 'sale')} without a clear source`}>
                                    <p className="ws-help">If you know what brought them, choose it here. It saves by itself.</p>
                                    <ul className="ws-plain ws-plain--gap">{unknown.map(o => <li key={o.id}><OrderSource order={o} label={`${nameOf(o)}, ${batsText(o)} (${shortDate(orderedAt(o))})`} /></li>)}</ul>
                                    {more}
                                </Fold>
                            )}
                        </Card>
                        <Card title="Where buyers live"><Bars rows={r.places} unit={['order']} /></Card>
                        <Card title="How they buy">
                            {r.splits.map(s => (
                                <dl key={s.title} className="ws-lines" aria-label={s.title}>
                                    {s.rows.map(x => <div key={x.label} className="ws-line"><dt>{x.label}</dt><dd>{count(x.count, 'order')}</dd></div>)}
                                </dl>
                            ))}
                        </Card>
                    </div>
                </>
            )}

            {r.checkout.started > 0 && (
                <Card title="Website checkout">
                    <p><strong>{count(r.checkout.started, 'person', 'people')}</strong> tapped Pay. <strong>{r.checkout.paid}</strong> paid{stopped > 0 ? <>, <strong>{stopped}</strong> stopped.</> : '.'}</p>
                    {r.checkout.browsers.length > 0 && (
                        <Fold title="By browser">
                            <div className="ws-tablebox"><table>
                                <thead><tr><th scope="col">Browser</th><th scope="col">Tapped Pay</th><th scope="col">Paid</th></tr></thead>
                                <tbody>{r.checkout.browsers.map(b => <tr key={b.name}><th scope="row">{b.name}</th><td>{b.started}</td><td>{b.paid}</td></tr>)}</tbody>
                            </table></div>
                        </Fold>
                    )}
                </Card>
            )}

            <Card>
                {(r.lost.refused > 0 || r.lost.cancelled > 0) && (
                    <p className="ws-help">Not counted: {[r.lost.refused && `${r.lost.refused} refused at the door`, r.lost.cancelled && `${r.lost.cancelled} cancelled`].filter(Boolean).join(' and ')}, worth {inr(r.lost.amount)}.</p>
                )}
                <Fold title="How are these counted?">
                    <ul className="ws-plain ws-plain--dots">
                        <li><strong>Sales</strong> are paid website orders and the WhatsApp sales you add. A cash on delivery order counts once its booking is paid. Orders that weren’t paid, were cancelled or were refused at the door don’t count.</li>
                        <li><strong>Received</strong> is what buyers have paid you so far. <strong>Still to come</strong> is the cash the post collects at the door. The post’s own 5% fee is in neither.</li>
                        <li>An order counts on the day it was placed. Today is included.</li>
                        <li><strong>What brought buyers</strong> is the ad, link or coupon the website saw, or what you picked yourself.</li>
                        {old > 0 && <li>{count(old, 'order')} from your old WhatsApp customer list {old === 1 ? 'is' : 'are'} left out. That list had only names and numbers: the dates, bats and amounts were filled in by the import, so they aren’t real sales. The people are still in Customers.</li>}
                    </ul>
                </Fold>
            </Card>
        </>
    );
};
