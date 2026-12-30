import { FC, useEffect, useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { marketingAction } from '../../services/admin';
import { describeTouch, indexCampaigns, resolveOrderSource } from '../../services/marketing';
import { isPaidSource, SOURCES, sourceDef } from '../../lib/marketing';
import { shopAt, shopShort } from '../../lib/usaRegion';
import { Field, useUi } from './ui';

/** What brought this buyer: what the website worked out, or what the owner picks. Saves by itself. */
export const OrderSource: FC<{ order: any; label?: string }> = ({ order, label = 'What brought them?' }) => {
    const { sold, marketing } = useAdminData();
    const { toast, fail } = useUi();
    const manual = order.attribution?.manual;
    const [source, setSource] = useState<string>(manual?.source || '');
    const [campaignId, setCampaignId] = useState<string>(manual?.campaignId || '');
    const [busy, setBusy] = useState(false);
    useEffect(() => { setSource(manual?.source || ''); setCampaignId(manual?.campaignId || ''); }, [manual?.source, manual?.campaignId]);

    // What it would count as without the owner's own pick
    const found = useMemo(() => {
        const sale = sold.find(x => x.order.id === order.id);
        const r = resolveOrderSource({ ...order, attribution: { ...order.attribution, manual: undefined } }, indexCampaigns(marketing.campaigns), sale ? !sale.newCustomer : false);
        return sourceDef(r.source).label + (r.campaignName ? `: ${r.campaignName}` : '');
    }, [order, sold, marketing.campaigns]);

    const save = async (nextSource: string, nextCampaign: string) => {
        setSource(nextSource);
        setCampaignId(nextCampaign);
        setBusy(true);
        const res = await marketingAction('setOrderSource', { orderId: order.id, source: nextSource, campaignId: isPaidSource(nextSource) ? nextCampaign : '' })
            .catch(() => ({ error: 'Not saved. Check your connection and try again.' }));
        setBusy(false);
        if (res.error) {
            fail(res.error);
            setSource(manual?.source || '');
            setCampaignId(manual?.campaignId || '');
        } else toast('Saved');
    };

    const touch = order.attribution?.last || order.attribution?.first;
    const visit = describeTouch(touch);
    const landedIn = shopAt(touch?.landing || '');
    return (
        <div className="ws-source">
            <Field label={label} hint={visit && visit !== found ? `Their website visit: ${visit}` : undefined}>
                <select value={source} disabled={busy} onChange={e => save(e.target.value, '')}>
                    <option value="">{found}</option>
                    {SOURCES.filter(s => s.pickable).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
            </Field>
            {isPaidSource(source) && marketing.campaigns.length > 0 && (
                <Field label="Which campaign?">
                    <select value={campaignId} disabled={busy} onChange={e => save(source, e.target.value)}>
                        <option value="">Don’t know</option>
                        {marketing.campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </Field>
            )}
            {touch?.landing && (
                <p className="ws-help">First page they opened: <a href={`https://wularsports.com${touch.landing}`} target="_blank" rel="noreferrer">{touch.landing === '/' ? 'homepage' : touch.landing}</a>{landedIn !== 'in' && ` (${shopShort(landedIn)} shop)`}</p>
            )}
        </div>
    );
};
