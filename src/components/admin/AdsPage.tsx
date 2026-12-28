import { FC, useMemo, useRef, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { marketingAction, MarketingData } from '../../services/admin';
import { ImportLevel, ImportRow, parseMetaExport } from '../../services/adSpendImport';
import { adTotals, byCampaign } from '../../services/marketing';
import { inPeriod, orderedAt } from '../../services/shopNumbers';
import { Campaign, META_URL_PARAMS, normalizeCode, Platform, PLATFORMS, SpendEntry, whatsappAdMessage } from '../../lib/marketing';
import { I } from './AdminIcon';
import { PeriodChoice, usePeriod } from './Figures';
import { count, inr } from './format';
import { Card, Chip, Choice, CopyButton, Dialog, Empty, Facts, Field, Fold, Menu, Notice, PageHead, useAct, useLeave, useMore, useUi } from './ui';
import { useBackToMore } from './useBackToMore';

const STATUS: Record<Campaign['status'], string> = { active: 'Running', paused: 'Paused', ended: 'Ended' };
const NEW_CAMPAIGN: Partial<Campaign> = { name: '', platform: 'meta', code: '', couponCode: '', utmCampaign: '', status: 'active' };
const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const days = (r: { from: string; to: string }) => (r.from === r.to ? day(r.from) : `${day(r.from)} to ${day(r.to)}`);
const isoAgo = (n: number) => new Date(Date.now() + 5.5 * 3600000 - n * 86400000).toISOString().slice(0, 10);
/** "₹4.27", or "₹12" from ten rupees on */
const rupees = (n: number) => `₹${n >= 10 ? Math.round(n) : (Math.round(n * 100) / 100).toLocaleString('en-IN')}`;

/** What the server saved, merged into what is on screen */
const withSpend = (m: MarketingData, res: any): MarketingData => {
    const saved: SpendEntry[] = res.spend, created: Campaign[] = res.created || [], removed: string[] = res.removed || [];
    return {
        ...m, campaigns: [...m.campaigns, ...created],
        spend: [...m.spend.filter(s => !saved.some(x => x.id === s.id) && !removed.includes(s.id)), ...saved],
    };
};

export const AdsPage: FC = () => {
    const { now, orders, sold, marketing, setMarketing } = useAdminData();
    const { ask } = useUi();
    const { busy, act } = useAct();
    const back = useBackToMore();
    const [period, setPeriod] = usePeriod(now);
    const [campaign, setCampaign] = useState<Partial<Campaign> | null>(null);
    const [adding, setAdding] = useState(false);

    const { total, rows, tagged } = useMemo(() => {
        const mine = inPeriod(sold, period, a => a.at);
        const web = inPeriod(orders, period).filter(o => o.recordedBy !== 'admin' && orderedAt(o));
        return {
            total: adTotals(mine, marketing.spend, period.start, period.end),
            rows: byCampaign(mine, marketing.spend, marketing.campaigns, period.start, period.end),
            tagged: web.some(o => [o.attribution?.last, o.attribution?.first].some(t => t?.campaign)),
        };
    }, [sold, orders, marketing.spend, marketing.campaigns, period.start, period.end]);

    const costs = useMemo(() => [...marketing.spend].sort((a, b) => b.from.localeCompare(a.from)), [marketing.spend]);
    const { rows: shownCosts, more } = useMore(costs, 10);
    const upTo = costs.reduce((m, s) => (s.to > m ? s.to : m), '');
    const running = marketing.campaigns.some(c => c.status === 'active');
    const stale = running && (!upTo || Date.parse(upTo) < now - 10 * 86400000);

    const removeCampaign = async (c: Campaign) => {
        if (!(await ask({ title: `Delete “${c.name}”?`, text: 'What it cost is deleted too. The sales stay, but no longer count for this campaign.', yes: 'Delete', danger: true }))) return;
        if (await act(() => marketingAction('deleteCampaign', { id: c.id }), `“${c.name}” deleted`)) setMarketing(m => ({ ...m, campaigns: m.campaigns.filter(x => x.id !== c.id), spend: m.spend.filter(s => s.campaignId !== c.id) }));
    };
    const removeCost = async (s: SpendEntry) => {
        if (!(await ask({ title: `Delete ${inr(s.amount)} of ad cost?`, text: `${marketing.campaigns.find(c => c.id === s.campaignId)?.name || 'Deleted campaign'}, ${days(s)}`, yes: 'Delete', danger: true }))) return;
        if (await act(() => marketingAction('deleteSpend', { id: s.id }), 'Deleted')) setMarketing(m => ({ ...m, spend: m.spend.filter(x => x.id !== s.id) }));
    };
    const code = marketing.campaigns.find(c => c.code && c.status === 'active')?.code || marketing.campaigns.find(c => c.code)?.code;

    return (
        <>
            <PageHead title="Ads" back={back} action={<button type="button" className="ws-btn ws-btn--main" onClick={() => setAdding(true)}><I name="plus" />Add ad cost</button>}>
                <PeriodChoice period={period} onChange={setPeriod} />
            </PageHead>

            {stale && <Notice tone="amber">{upTo ? `Your ad costs are only filled in up to ${day(upTo)}. Add the newer ones, or the numbers below look better than they are.` : 'No ad costs are filled in yet, so you can’t see here whether your ads pay off.'}</Notice>}

            <Card>
                <dl className="ws-figures">
                    <div><dt>Spent on ads</dt><dd>{inr(total.spend)}</dd></div>
                    <div><dt>Sales from ads</dt><dd>{inr(total.revenue)}<small>{count(total.orders, 'order')}</small></dd></div>
                </dl>
                {total.back != null && (
                    <p className={total.back < 1 ? 'ws-bad' : ''}><strong>Every ₹1 brought {rupees(total.back)} of sales.</strong> {total.back < 1 ? 'The ads cost more than they sold.' : 'What the bats cost you to make isn’t taken off.'}</p>
                )}
            </Card>

            <Card title="Campaigns" aside={<button type="button" className="ws-btn ws-btn--small" onClick={() => setCampaign(NEW_CAMPAIGN)}><I name="plus" />New campaign</button>}>
                {rows.length ? (
                    <ul className="ws-list">
                        {rows.map(r => (
                            <li key={r.key} className="ws-row ws-row--slim">
                                <div className="ws-row__text">
                                    {r.campaign ? <button type="button" className="ws-row__open" onClick={() => setCampaign(r.campaign)}>{r.name}</button> : <strong>{r.name}</strong>}
                                    <small><Facts of={[
                                        r.spend > 0 ? `spent ${inr(r.spend)}` : 'no cost filled in',
                                        r.orders ? count(r.orders, 'order') : 'no orders',
                                        r.back != null && r.revenue > 0 && `₹1 brought ${rupees(r.back)}`,
                                        r.campaign?.code && `code ${r.campaign.code}`,
                                        r.campaign?.couponCode && `coupon ${r.campaign.couponCode}`,
                                        !r.campaign && r.key.startsWith('utm:') && 'seen in a link',
                                    ]} /></small>
                                </div>
                                <div className="ws-row__side ws-row__side--line">
                                    <strong>{r.revenue ? inr(r.revenue) : ''}</strong>
                                    {r.campaign && r.campaign.status !== 'active' && <Chip>{STATUS[r.campaign.status]}</Chip>}
                                    {r.campaign && <Menu label={`More for ${r.name}`} items={[
                                        { label: 'Change', icon: 'pen', onPick: () => setCampaign(r.campaign) },
                                        { label: 'Delete', icon: 'trash', danger: true, disabled: busy, onPick: () => removeCampaign(r.campaign!) },
                                    ]} />}
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : <Empty icon="bullhorn" title="No campaigns yet">Add one for each ad you run. A cost file from Meta adds them by itself.</Empty>}
            </Card>

            <Card>
                {costs.length > 0 && (
                    <Fold title={`Ad costs you filled in (${costs.length})`}>
                        <ul className="ws-list">
                            {shownCosts.map(s => (
                                <li key={s.id} className="ws-row ws-row--slim">
                                    <div className="ws-row__text"><strong>{inr(s.amount)}</strong><small>{marketing.campaigns.find(c => c.id === s.campaignId)?.name || 'Deleted campaign'} · {days(s)}</small></div>
                                    <div className="ws-row__side"><button type="button" className="ws-iconbtn" disabled={busy} aria-label={`Delete ${inr(s.amount)}, ${days(s)}`} onClick={() => removeCost(s)}><I name="trash" /></button></div>
                                </li>
                            ))}
                        </ul>
                        {more}
                    </Fold>
                )}
                <Fold title="How to see which ad brought a buyer">
                    <h3>Ads that open your website</h3>
                    <p className="ws-help">In Meta Ads Manager, open the ad, go to Destination, URL parameters, and paste this once per ad.{!tagged && ' No website order in these days came through such a link.'}</p>
                    <p className="ws-copy"><code>{META_URL_PARAMS}</code><CopyButton text={META_URL_PARAMS} /></p>
                    <h3>Ads that open WhatsApp</h3>
                    <p className="ws-help">Give the campaign a short code (above, New campaign) and paste this as the ad’s ready-made message. The buyer then sends you the code, and you type it in when you add the WhatsApp sale.</p>
                    <p className="ws-copy"><code>{whatsappAdMessage(code || 'L2')}</code><CopyButton text={whatsappAdMessage(code || 'L2')} /></p>
                </Fold>
            </Card>

            {campaign && <CampaignForm start={campaign} onClose={() => setCampaign(null)} onSaved={c => setMarketing(m => ({ ...m, campaigns: [...m.campaigns.filter(x => x.id !== c.id), c] }))} />}
            {adding && <CostForm onClose={() => setAdding(false)} onSaved={res => setMarketing(m => withSpend(m, res))} />}
        </>
    );
};

const CampaignForm: FC<{ start: Partial<Campaign>; onSaved: (c: Campaign) => void; onClose: () => void }> = ({ start, onSaved, onClose }) => {
    const { marketing } = useAdminData();
    const [c, setC] = useState(start);
    const set = (patch: Partial<Campaign>) => setC(old => ({ ...old, ...patch }));
    const isNew = !start.id;
    const { busy, error, setError, act } = useAct(true);
    const leave = useLeave(JSON.stringify(c) !== JSON.stringify(start), onClose);
    const save = async () => {
        if (!c.name?.trim()) return setError('Give the campaign a name.');
        const res = await act(() => marketingAction('saveCampaign', { campaign: c }), `“${c.name}” saved`);
        if (!res) return;
        onSaved(res.campaign);
        onClose();
    };
    return (
        <Dialog title={isNew ? 'New campaign' : start.name} onClose={leave} onSubmit={save} foot={
            <>{error && <p className="ws-bad" role="alert">{error}</p>}<button type="submit" className="ws-btn ws-btn--main" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></>
        }>
            <Field label="Name" hint="The same as in Meta Ads Manager, so its costs find it."><input type="text" value={c.name || ''} onChange={e => set({ name: e.target.value })} data-autofocus={isNew || undefined} /></Field>
            <div className="ws-two">
                <Field label="Where it runs"><select value={c.platform} onChange={e => set({ platform: e.target.value as Platform })}>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></Field>
                <Field label="Is it running?"><select value={c.status} onChange={e => set({ status: e.target.value as Campaign['status'] })}>{Object.entries(STATUS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></Field>
            </div>
            <Field label="WhatsApp code" hint="For ads that open WhatsApp: a short code you make up, like D400. Buyers send it in their first message."><input type="text" value={c.code || ''} onChange={e => set({ code: normalizeCode(e.target.value).slice(0, 12) })} autoCapitalize="characters" autoComplete="off" spellCheck={false} /></Field>
            {c.code && <p className="ws-copy"><code>{whatsappAdMessage(normalizeCode(c.code))}</code><CopyButton text={whatsappAdMessage(normalizeCode(c.code))} label="Copy for the ad" /></p>}
            <Field label="Coupon" hint="Every order with this coupon counts for the campaign. Good for influencers."><select value={c.couponCode || ''} onChange={e => set({ couponCode: e.target.value })}><option value="">None</option>{marketing.coupons.map(x => <option key={x.code}>{x.code}</option>)}</select></Field>
            <Fold title="It has another name in the ad’s link"><Field label="Name in the link (utm_campaign)"><input type="text" value={c.utmCampaign || ''} onChange={e => set({ utmCampaign: e.target.value })} /></Field></Fold>
        </Dialog>
    );
};

/** Ad costs: from the file Meta Ads Manager makes, or typed in */
const CostForm: FC<{ onSaved: (res: any) => void; onClose: () => void }> = ({ onSaved, onClose }) => {
    const { marketing } = useAdminData();
    const { toast } = useUi();
    const { busy, error, setError, act } = useAct(true);
    const file = useRef<HTMLInputElement>(null);
    const [way, setWay] = useState<'file' | 'hand'>('file');
    const [found, setFound] = useState<{ rows: ImportRow[]; level: ImportLevel } | null>(null);
    const [f, setF] = useState({ campaignId: '', from: isoAgo(7), to: isoAgo(1), amount: '' });
    const leave = useLeave(!!found || !!f.amount, onClose);
    const running = [...marketing.campaigns].sort((a, b) => Number(b.status === 'active') - Number(a.status === 'active') || a.name.localeCompare(b.name));

    const onFile = async (x?: File) => {
        if (!x) return;
        setError('');
        setFound(null);
        if (/\.xlsx?$/i.test(x.name)) return setError('That’s an Excel file. Choose CSV when you export from Ads Manager.');
        const res = parseMetaExport(await x.text());
        if (res.error) return setError(res.error);
        setFound({ rows: res.rows, level: res.level || 'campaign' });
    };

    const save = async () => {
        if (busy) return;
        if (way === 'hand') {
            if (!f.campaignId) return setError('Choose the campaign.');
            if (!(Number(f.amount) > 0)) return setError('Enter what it cost.');
            if (!f.from || !f.to || f.to < f.from) return setError('The last day must be the same as the first day, or later.');
            const res = await act(() => marketingAction('saveSpend', { via: 'manual', entries: [{ ...f, amount: Number(f.amount) }] }), 'Ad cost saved');
            if (!res) return;
            onSaved(res);
            return onClose();
        }
        if (!found) return setError('Choose the file first.');
        // Long files go up in parts of 200; what is saved stays saved
        let left = found.rows;
        while (left.length) {
            const part = left.slice(0, 200);
            const res = await act(() => marketingAction('saveSpend', { via: 'csv', entries: part }), '');
            if (!res) return;
            onSaved(res);
            left = left.slice(200);
            setFound({ ...found, rows: left });
        }
        toast(`${inr(found.rows.reduce((t, r) => t + r.amount, 0))} of ad cost saved`);
        onClose();
    };

    return (
        <Dialog title="Add ad cost" onClose={leave} onSubmit={save} foot={
            <>{error && <p className="ws-bad" role="alert">{error}</p>}<button type="submit" className="ws-btn ws-btn--main" disabled={busy || (way === 'file' && !found)}>{busy ? 'Saving…' : 'Save'}</button></>
        }>
            <Choice label="How" value={way} onChange={w => { setWay(w); setError(''); }} items={[{ id: 'file', label: 'File from Meta' }, { id: 'hand', label: 'Type it in' }]} />
            {way === 'file' ? (
                <>
                    <ol className="ws-steps">
                        <li>Open Meta Ads Manager, Campaigns, and set the dates.</li>
                        <li>Tap Reports, then “Export table data”, and choose CSV.</li>
                        <li>Choose that file here.</li>
                    </ol>
                    <button type="button" className="ws-btn" onClick={() => file.current?.click()}>{found ? 'Choose another file' : 'Choose the file'}</button>
                    <input ref={file} type="file" accept=".csv,text/csv,.xlsx,.xls" hidden onChange={e => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
                    <p className="ws-help">Adding the same dates again replaces them. Nothing is counted twice.</p>
                    {found && (
                        <>
                            <p><strong>{inr(found.rows.reduce((t, r) => t + r.amount, 0))}</strong> in {count(found.rows.length, 'row')}{found.level !== 'campaign' && `. This file lists your ${found.level}s, so each one is added as its own campaign`}.</p>
                            <ul className="ws-list">
                                {found.rows.slice(0, 50).map((r, i) => (
                                    <li key={i} className="ws-row ws-row--slim"><div className="ws-row__text"><span>{r.campaignName}</span><small>{days(r)}</small></div><div className="ws-row__side"><strong>{inr(r.amount)}</strong></div></li>
                                ))}
                            </ul>
                            {found.rows.length > 50 && <p className="ws-help">and {found.rows.length - 50} more</p>}
                        </>
                    )}
                </>
            ) : (
                <>
                    <Field label="Campaign" hint={running.length ? undefined : 'Add a campaign first.'}>
                        <select value={f.campaignId} onChange={e => setF({ ...f, campaignId: e.target.value })}><option value="">Choose</option>{running.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                    </Field>
                    <div className="ws-two">
                        <Field label="First day"><input type="date" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} /></Field>
                        <Field label="Last day"><input type="date" value={f.to} min={f.from} onChange={e => setF({ ...f, to: e.target.value })} /></Field>
                    </div>
                    <Field label="What it cost, ₹"><input type="text" inputMode="decimal" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value.replace(/[^\d.]/g, '') })} /></Field>
                </>
            )}
        </Dialog>
    );
};
