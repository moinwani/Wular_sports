import { FC, useCallback, useState } from 'react';
import { inPeriod, Period, PeriodId, periodOf, PERIODS, periodText, totalsOf } from '../../services/shopNumbers';
import { count, inr } from './format';
import { Choice } from './ui';

/** Home and Reports show the same period, and remember it */
const KEY = 'ws-admin-period';
const remembered = (): PeriodId => {
    try {
        const id = localStorage.getItem(KEY);
        return PERIODS.find(p => p.id === id)?.id || '30d';
    } catch { return '30d'; }
};

export const usePeriod = (now: number): [Period, (id: PeriodId) => void] => {
    const [id, setId] = useState<PeriodId>(remembered);
    const pick = useCallback((next: PeriodId) => {
        setId(next);
        try { localStorage.setItem(KEY, next); } catch { /* only for this visit then */ }
    }, []);
    return [periodOf(id, now), pick];
};

export const PeriodChoice: FC<{ period: Period; onChange: (id: PeriodId) => void }> = ({ period, onChange }) =>
    <Choice bar label="Which days" items={PERIODS} value={period.id} onChange={onChange} />;

/** The money, in the same words and with the same sums wherever it is shown */
export const Figures: FC<{ orders: any[]; period: Period; all?: boolean }> = ({ orders, period, all }) => {
    const t = totalsOf(inPeriod(orders, period));
    const b = period.before ? totalsOf(inPeriod(orders, period.before)) : null;
    /** "up from ₹15,595" */
    const was = (n: number, before: number | undefined, text = (v: number) => v.toLocaleString('en-IN')) =>
        (before === undefined ? '' : n === before ? 'same as before' : `${n > before ? 'up' : 'down'} from ${text(before)}`);
    return (
        <>
            <p className="ws-help">{periodText(period, orders)}{b && `, compared with the ${period.days === 365 ? 'year' : `${period.days} days`} before`}</p>
            <dl className={`ws-figures ${all ? 'ws-figures--five' : ''}`}>
                <div className="ws-figures__main"><dt>Sales</dt><dd>{inr(t.sales)}<small>{was(t.sales, b?.sales, inr)}</small></dd></div>
                <div><dt>Orders</dt><dd>{t.orders.toLocaleString('en-IN')}<small>{all ? was(t.orders, b?.orders) : count(t.bats, 'bat')}</small></dd></div>
                {all && <div><dt>Bats</dt><dd>{t.bats.toLocaleString('en-IN')}<small>{was(t.bats, b?.bats)}</small></dd></div>}
                <div><dt>Received</dt><dd>{inr(t.received)}<small>already with you</small></dd></div>
                <div><dt>Still to come</dt><dd>{inr(t.due)}<small>cash at the door</small></dd></div>
            </dl>
        </>
    );
};
