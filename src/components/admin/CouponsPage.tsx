import { FC, useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { marketingAction } from '../../services/admin';
import { isSale } from '../../services/customers';
import { CouponDef, couponLabel, couponLive, CouponType, normalizeCode } from '../../lib/marketing';
import { I } from './AdminIcon';
import { count, inr, shortDate } from './format';
import { Card, Chip, Dialog, Empty, Facts, Field, Menu, PageHead, useAct, useLeave, useUi } from './ui';
import { useBackToMore } from './useBackToMore';

const NEW_COUPON: CouponDef = { code: '', type: 'per_bat', value: 100, active: true, expiresAt: '', note: '' };

export const CouponsPage: FC = () => {
    const { marketing, setMarketing, orders } = useAdminData();
    const { ask } = useUi();
    const { busy, act } = useAct();
    const back = useBackToMore();
    const [editing, setEditing] = useState<CouponDef | null>(null);

    const used = useMemo(() => {
        const m = new Map<string, { orders: number; sales: number; given: number }>();
        for (const o of orders.filter(isSale)) {
            const code = String(o.couponCode || '').toUpperCase();
            if (!code) continue;
            const u = m.get(code) || { orders: 0, sales: 0, given: 0 };
            m.set(code, { orders: u.orders + 1, sales: u.sales + (o.total || 0), given: u.given + (o.discount || 0) });
        }
        return m;
    }, [orders]);
    const coupons = [...marketing.coupons].sort((a, b) => Number(couponLive(b)) - Number(couponLive(a)) || a.code.localeCompare(b.code));

    const store = (c: CouponDef) => setMarketing(m => ({ ...m, coupons: [...m.coupons.filter(x => x.code !== c.code), c] }));
    const flip = async (c: CouponDef) => {
        const res = await act(() => marketingAction('saveCoupon', { coupon: { ...c, active: !c.active } }), c.active ? `${c.code} is switched off` : `${c.code} works again`);
        if (res) store({ ...res.coupon, builtIn: c.builtIn });
    };
    const remove = async (c: CouponDef) => {
        if (!(await ask({ title: `Delete ${c.code}?`, text: 'Buyers can’t use it any more. Orders that used it stay as they are.', yes: 'Delete', danger: true }))) return;
        if (await act(() => marketingAction('deleteCoupon', { code: c.code }), `${c.code} deleted`)) setMarketing(m => ({ ...m, coupons: m.coupons.filter(x => x.code !== c.code) }));
    };

    return (
        <>
            <PageHead title="Coupons" back={back} action={<button type="button" className="ws-btn ws-btn--main" onClick={() => setEditing(NEW_COUPON)}><I name="plus" />New coupon</button>} />
            <Card>
                {coupons.length ? (
                    <ul className="ws-list">
                        {coupons.map(c => {
                            const u = used.get(c.code);
                            const campaign = marketing.campaigns.find(x => x.couponCode === c.code)?.name;
                            return (
                                <li key={c.code} className="ws-row ws-row--slim">
                                    <div className="ws-row__text">
                                        <button type="button" className="ws-row__open" onClick={() => setEditing({ ...c, expiresAt: c.expiresAt || '', note: c.note || '' })}>{c.code}</button>
                                        <span>{couponLabel(c)}{c.expiresAt && `, until ${shortDate(`${c.expiresAt}T00:00:00`)}`}</span>
                                        <small>{u ? `used in ${count(u.orders, 'order')}: ${inr(u.sales)} of sales, ${inr(u.given)} taken off` : 'not used yet'}</small>
                                        {(campaign || c.note) && <small><Facts of={[campaign && `for ${campaign}`, c.note]} /></small>}
                                    </div>
                                    <div className="ws-row__side ws-row__side--line">
                                        {couponLive(c) ? <Chip tone="green">On</Chip> : <Chip>{c.active ? 'Expired' : 'Off'}</Chip>}
                                        <Menu label={`More for ${c.code}`} items={[
                                            { label: c.active ? 'Switch off' : 'Switch on', disabled: busy, onPick: () => flip(c) },
                                            { label: 'Change', icon: 'pen', onPick: () => setEditing({ ...c, expiresAt: c.expiresAt || '', note: c.note || '' }) },
                                            !c.builtIn && { label: 'Delete', icon: 'trash', danger: true, disabled: busy, onPick: () => remove(c) },
                                        ]} />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                ) : <Empty icon="tag" title="No coupons yet" />}
            </Card>
            {editing && <CouponForm start={editing} onSaved={store} onClose={() => setEditing(null)} />}
        </>
    );
};

const CouponForm: FC<{ start: CouponDef; onSaved: (c: CouponDef) => void; onClose: () => void }> = ({ start, onSaved, onClose }) => {
    const [c, setC] = useState(start);
    const isNew = !start.code;
    const { busy, error, setError, act } = useAct(true);
    const leave = useLeave(JSON.stringify(c) !== JSON.stringify(start), onClose);
    const save = async () => {
        if (c.code.length < 3) return setError('The code needs at least 3 letters or numbers.');
        if (!(c.value > 0)) return setError('Enter how much is taken off.');
        const res = await act(() => marketingAction('saveCoupon', { coupon: c }), `${c.code} saved`);
        if (!res) return;
        onSaved({ ...res.coupon, builtIn: c.builtIn });
        onClose();
    };
    return (
        <Dialog title={isNew ? 'New coupon' : c.code} onClose={leave} onSubmit={save} foot={
            <>{error && <p className="ws-bad" role="alert">{error}</p>}<button type="submit" className="ws-btn ws-btn--main" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></>
        }>
            {isNew && <Field label="Code"><input type="text" value={c.code} onChange={e => setC({ ...c, code: normalizeCode(e.target.value) })} placeholder="DIWALI200" autoCapitalize="characters" autoComplete="off" spellCheck={false} data-autofocus /></Field>}
            <div className="ws-two">
                <Field label="What it takes off">
                    <select value={c.type} onChange={e => setC({ ...c, type: e.target.value as CouponType })}>
                        <option value="per_bat">₹ off each bat</option>
                        <option value="percent">% off the order</option>
                    </select>
                </Field>
                <Field label={c.type === 'percent' ? 'Percent' : 'Rupees'}><input type="text" inputMode="numeric" value={String(c.value || '')} onChange={e => setC({ ...c, value: Number(e.target.value.replace(/\D/g, '')) || 0 })} /></Field>
            </div>
            <Field label="Last day it works" hint="Leave empty if it has no end."><input type="date" value={c.expiresAt || ''} onChange={e => setC({ ...c, expiresAt: e.target.value })} /></Field>
            <Field label="Note for yourself"><input type="text" value={c.note || ''} onChange={e => setC({ ...c, note: e.target.value })} placeholder="Who it’s for" maxLength={200} /></Field>
            <label className="ws-check"><input type="checkbox" checked={c.active} onChange={e => setC({ ...c, active: e.target.checked })} /><span>Buyers can use it now</span></label>
        </Dialog>
    );
};
