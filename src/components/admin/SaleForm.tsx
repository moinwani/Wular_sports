import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { SaleDraft, useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { useCatalog } from '../../context/CatalogContext';
import { INDIAN_STATES } from '../../data/constants';
import { productSizes } from '../../lib/catalog';
import { couponDiscount, couponLabel, couponLive, isPaidSource, normalizeCode, platformSource, SOURCES, sourceDef } from '../../lib/marketing';
import { marketingAction } from '../../services/admin';
import { isOldRecord, keyFor, shortBat } from '../../services/customers';
import { describeTouch, indexCampaigns, resolveTrail } from '../../services/marketing';
import { lookupPin, warmPin } from '../../utils/pinLookup';
import { I } from './AdminIcon';
import { count, inr } from './format';
import { Choice, Dialog, Field, useLeave, useUi } from './ui';

const PAID_WITH = [
    { id: 'upi', label: 'UPI' }, { id: 'bank', label: 'Bank transfer' }, { id: 'cash', label: 'Cash' },
    { id: 'card', label: 'Card' }, { id: 'cod', label: 'Cash on delivery' }, { id: 'other', label: 'Other' },
];
const STAND = [{ id: 'confirmed', label: 'To pack' }, { id: 'shipped', label: 'On the way' }, { id: 'delivered', label: 'Delivered' }];
const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'New Zealand', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'Nepal', 'Bangladesh', 'Sri Lanka', 'Other country'];

/** Something that isn't in the shop's list of bats */
const OTHER = 'other';
interface Line { productId: string; name: string; size: string; price: string; quantity: string; }
const NEW_LINE: Line = { productId: '', name: '', size: '', price: '', quantity: '1' };

const today = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
const last10 = (p: string) => p.replace(/\D/g, '').slice(-10);

export const AddSaleButton: FC = () => {
    const { openSale } = useAdminData();
    return <button type="button" className="ws-btn ws-btn--main" onClick={() => openSale()}><I name="plus" />WhatsApp sale</button>;
};

/** A sale made in a WhatsApp chat, so it counts next to the website's orders */
export const SaleForm: FC<{ draft: SaleDraft; onClose: () => void }> = ({ draft, onClose }) => {
    const { customers, leads, marketing } = useAdminData();
    const { products } = useCatalog();
    const { toast } = useUi();
    const { go } = usePlace();
    const [f, setF] = useState({
        phone: draft.phone || '', name: draft.name || '', email: draft.email || '',
        address: '', pincode: '', city: draft.city || '', state: draft.state || '', country: 'India',
        coupon: '', discount: '', paidWith: 'upi', stand: 'confirmed', date: today(),
        code: draft.ref || '', source: '', campaignId: '', notes: '', tellMeta: true,
    });
    /** Something was typed or chosen, not only filled in for a buyer we know */
    const [typed, setTyped] = useState(false);
    const set = (patch: Partial<typeof f>) => { setTyped(true); setF(old => ({ ...old, ...patch })); };
    const [lines, putLines] = useState<Line[]>([NEW_LINE]);
    const setLines = (change: (ls: Line[]) => Line[]) => { setTyped(true); putLines(change); };
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const india = f.country === 'India';

    /* Someone who bought before: fill in what we already know */
    const known = useMemo(() => {
        const key = last10(f.phone).length === 10 ? keyFor(f.phone, '') : '';
        return key ? customers.find(c => c.key === key) || null : null;
    }, [f.phone, customers]);
    useEffect(() => {
        if (!known) return;
        const a = known.orders.find(o => !isOldRecord(o) && o.customerAddress?.street)?.customerAddress;
        setF(old => ({
            ...old, name: old.name || (known.name === 'No name' ? '' : known.name), email: old.email || known.email,
            address: old.address || a?.street || '', pincode: old.pincode || a?.pincode || '',
            city: old.city || known.city, state: old.state || known.state,
            country: old.country !== 'India' || !COUNTRIES.includes(known.country) ? old.country : known.country,
        }));
    }, [known]);

    /* The PIN code fills in city and state */
    const pin = useRef('');
    useEffect(() => {
        const typed = f.pincode.replace(/\D/g, '');
        if (!india) return;
        warmPin(typed);
        if (typed.length !== 6 || typed === pin.current) return;
        pin.current = typed;
        lookupPin(typed).then(place => {
            if (place && place !== 'unknown' && pin.current === typed) setF(old => ({ ...old, city: old.city || place.city, state: old.state || place.state }));
        });
    }, [f.pincode, india]);

    /* What brought them: the code in their message, or the website visit behind their phone number */
    const campaigns = useMemo(() => indexCampaigns(marketing.campaigns), [marketing.campaigns]);
    const code = normalizeCode(f.code);
    const isRef = /^WS-[A-Z0-9]{6}$/.test(code);
    const campaign = code && !isRef ? campaigns.byCode.get(code) : undefined;
    const visit = useMemo(() => {
        const ref = isRef ? code : last10(f.phone).length === 10 ? leads.find(l => last10(String(l.phone || '')) === last10(f.phone))?.visitorRef : '';
        const v = ref ? marketing.visitors.find(x => x.ref === ref) : null;
        return ref ? { ref, from: v ? resolveTrail(v.attribution, campaigns) : null, touch: v?.attribution?.last || v?.attribution?.first || null, known: !!v } : null;
    }, [code, isRef, f.phone, leads, marketing.visitors, campaigns]);
    useEffect(() => {
        if (campaign) set({ source: platformSource(campaign.platform), campaignId: campaign.id });
    }, [campaign]);
    const found = visit?.from ? `${sourceDef(visit.from.source).label} (from their website visit)`
        : known && (known.paidOrders > 0 || known.boughtBefore) ? sourceDef('repeat').label : 'Not sure';

    /* Money */
    const bats = lines.reduce((n, l) => n + (Number(l.quantity) || 0), 0);
    const subtotal = lines.reduce((n, l) => n + (Number(l.price) || 0) * (Number(l.quantity) || 0), 0);
    const coupon = marketing.coupons.find(c => c.code === f.coupon && couponLive(c));
    const discount = Math.min(subtotal, (coupon ? couponDiscount(coupon, subtotal, bats) : 0) + (Number(f.discount) || 0));
    const total = subtotal - discount;
    const metaTakesIt = marketing.metaConfigured && Date.parse(`${f.date}T12:00:00+05:30`) >= Date.now() - 7 * 86400000;

    const setLine = (i: number, patch: Partial<Line>) => setLines(ls => ls.map((l, n) => (n === i ? { ...l, ...patch } : l)));
    const pickBat = (i: number, id: string) => {
        const p = products.find(x => x.id === id);
        setLine(i, p ? { productId: p.id, name: shortBat(p.name), price: String(p.price), size: productSizes(p)[0] || '' } : { productId: id, name: '', price: '', size: '' });
    };

    const leave = useLeave(typed, onClose);

    const save = async () => {
        if (saving) return;
        const digits = f.phone.replace(/\D/g, '');
        const problem = digits.length < 10 ? 'Enter their WhatsApp number (10 digits).'
            : !f.name.trim() ? 'Enter their name.'
                : lines.some(l => !l.productId || !l.name.trim()) ? 'Choose the bat they bought.'
                    : lines.some(l => !(Number(l.quantity) >= 1)) ? 'The number of bats must be at least 1.'
                        : lines.some(l => l.price === '' || !(Number(l.price) >= 0)) ? 'Enter the price of each bat.' : '';
        setError(problem);
        if (problem) return;
        setSaving(true);
        const res = await marketingAction('recordSale', {
            customer: { name: f.name, phone: f.phone, email: f.email, address: f.address, city: f.city, state: f.state, pincode: f.pincode, country: f.country },
            items: lines.map(l => ({ productId: l.productId === OTHER ? '' : l.productId, productName: l.name, price: Number(l.price), quantity: Number(l.quantity), size: l.size })),
            discount, couponCode: coupon?.code || '',
            paymentMode: f.paidWith, status: f.stand, date: f.date,
            ref: visit?.ref || '',
            // A code no campaign has would only turn the source into "Something else"
            adCode: campaign ? code : '',
            source: f.source, campaignId: isPaidSource(f.source) ? f.campaignId : '',
            notes: f.notes,
            sendToMeta: f.tellMeta && metaTakesIt,
        }).catch(() => ({ error: 'Not saved. Check your connection and try again.' }));
        setSaving(false);
        if (res.error) { setError(res.error); return; }
        onClose();
        const metaSaid = res.meta && res.meta.status !== 'sent' ? ` Meta didn’t take it: ${res.meta.reason || res.meta.status}.` : '';
        toast(`Sale saved: ${inr(total)}.${metaSaid}`, res.orderId ? () => go('order', res.orderId) : undefined, 'Open');
    };

    return (
        <Dialog wide title="Add a WhatsApp sale" onClose={leave} onSubmit={save} foot={
            <>
                {error && <p className="ws-bad" role="alert">{error}</p>}
                <span className="ws-foot__sum"><strong>{inr(total)}</strong>{discount > 0 && <small>{inr(subtotal)} less {inr(discount)}</small>}</span>
                <button type="submit" className="ws-btn ws-btn--main" disabled={saving}>{saving ? 'Saving…' : 'Save sale'}</button>
            </>
        }>
            <h3>Who bought?</h3>
            <div className="ws-two">
                <Field label="WhatsApp number"><input type="tel" inputMode="tel" value={f.phone} onChange={e => set({ phone: e.target.value })} placeholder="98765 43210" autoComplete="off" data-autofocus={!draft.phone || undefined} /></Field>
                <Field label="Name"><input type="text" value={f.name} onChange={e => set({ name: e.target.value })} autoComplete="off" /></Field>
            </div>
            {known && known.buyer && (
                <p className="ws-good"><I name="check" /> {known.paidOrders ? `Bought before: ${count(known.paidOrders, 'order')}, ${inr(known.totalSpent)}` : 'Bought before the website'}</p>
            )}
            <Field label="Address"><input type="text" value={f.address} onChange={e => set({ address: e.target.value })} placeholder="House, street, area" autoComplete="off" /></Field>
            <div className="ws-two ws-two--tight">
                <Field label={india ? 'PIN code' : 'Postcode'}><input type="text" inputMode={india ? 'numeric' : 'text'} value={f.pincode} onChange={e => set({ pincode: e.target.value })} maxLength={10} autoComplete="off" /></Field>
                <Field label="City"><input type="text" value={f.city} onChange={e => set({ city: e.target.value })} autoComplete="off" /></Field>
                <Field label="State">
                    {india
                        ? <select value={f.state} onChange={e => set({ state: e.target.value })}><option value="">Choose</option>{INDIAN_STATES.map(s => <option key={s}>{s}</option>)}</select>
                        : <input type="text" value={f.state} onChange={e => set({ state: e.target.value })} autoComplete="off" />}
                </Field>
                <Field label="Country"><select value={f.country} onChange={e => set({ country: e.target.value, state: '' })}>{COUNTRIES.map(c => <option key={c}>{c}</option>)}</select></Field>
            </div>

            <h3>What did they buy?</h3>
            {lines.map((l, i) => {
                const p = products.find(x => x.id === l.productId);
                const sizes = p ? productSizes(p) : [];
                return (
                    <div className="ws-batline" key={i}>
                        <Field label="Bat" className="ws-batline__bat">
                            <select value={l.productId} onChange={e => pickBat(i, e.target.value)}>
                                <option value="">Choose the bat</option>
                                {products.map(x => <option key={x.id} value={x.id}>{shortBat(x.name)}</option>)}
                                <option value={OTHER}>Something else</option>
                            </select>
                        </Field>
                        {l.productId === OTHER && <Field label="What was it?" className="ws-batline__bat"><input type="text" value={l.name} onChange={e => setLine(i, { name: e.target.value })} maxLength={100} /></Field>}
                        {sizes.length > 1 && <Field label="Size"><select value={l.size} onChange={e => setLine(i, { size: e.target.value })}>{sizes.map(s => <option key={s}>{s}</option>)}</select></Field>}
                        <Field label="How many"><input type="text" inputMode="numeric" value={l.quantity} onChange={e => setLine(i, { quantity: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></Field>
                        <Field label="₹ each"><input type="text" inputMode="numeric" value={l.price} onChange={e => setLine(i, { price: e.target.value.replace(/[^\d.]/g, '') })} /></Field>
                        {lines.length > 1 && <button type="button" className="ws-iconbtn" aria-label={`Remove bat ${i + 1}`} onClick={() => setLines(ls => ls.filter((_, n) => n !== i))}><I name="trash" /></button>}
                    </div>
                );
            })}
            <button type="button" className="ws-link" onClick={() => setLines(ls => [...ls, NEW_LINE])}><I name="plus" />Add another bat</button>
            <div className="ws-two">
                <Field label="Coupon">
                    <select value={f.coupon} onChange={e => set({ coupon: e.target.value })}>
                        <option value="">None</option>
                        {marketing.coupons.filter(c => couponLive(c)).map(c => <option key={c.code} value={c.code}>{c.code}: {couponLabel(c)}</option>)}
                    </select>
                </Field>
                <Field label="Other discount, ₹"><input type="text" inputMode="numeric" value={f.discount} onChange={e => set({ discount: e.target.value.replace(/\D/g, '') })} placeholder="0" /></Field>
            </div>

            <h3>How did they pay?</h3>
            <Choice label="How did they pay?" items={PAID_WITH} value={f.paidWith} onChange={paidWith => set({ paidWith })} />
            <div className="ws-two">
                <Field label="Where is the order now?"><select value={f.stand} onChange={e => set({ stand: e.target.value })}>{STAND.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
                <Field label="Date of the sale"><input type="date" max={today()} value={f.date} onChange={e => set({ date: e.target.value || today() })} /></Field>
            </div>

            <h3>What brought them?</h3>
            <div className="ws-two">
                <Field label="Code in their first message" hint={
                    campaign ? `This is your campaign “${campaign.name}”.`
                        : isRef ? (visit?.known ? `Website visit found${visit.touch ? `: ${describeTouch(visit.touch) || 'came straight to the site'}` : ''}.` : 'No website visit has this code.')
                            : code ? 'No campaign uses this code. Add it under More, Ads.' : 'Like WS-4X7KQ2, or your ad’s own code. Leave empty if there was none.'
                }>
                    <input type="text" value={f.code} onChange={e => set({ code: e.target.value.toUpperCase() })} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={24} />
                </Field>
                <Field label="They came from">
                    <select value={f.source} onChange={e => set({ source: e.target.value, campaignId: '' })}>
                        <option value="">{found}</option>
                        {SOURCES.filter(s => s.pickable).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                </Field>
            </div>
            {isPaidSource(f.source) && marketing.campaigns.length > 0 && (
                <Field label="Which campaign?">
                    <select value={f.campaignId} onChange={e => set({ campaignId: e.target.value })}>
                        <option value="">Don’t know</option>
                        {marketing.campaigns.filter(c => c.status !== 'ended' || c.id === f.campaignId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </Field>
            )}

            <Field label="Notes"><textarea rows={2} value={f.notes} onChange={e => set({ notes: e.target.value })} maxLength={1000} placeholder="Bat weight, grip colour, anything you promised" /></Field>
            {metaTakesIt && (
                <label className="ws-check"><input type="checkbox" checked={f.tellMeta} onChange={e => set({ tellMeta: e.target.checked })} /><span>Tell Meta about this sale, so your ads find more buyers like this one</span></label>
            )}
        </Dialog>
    );
};
