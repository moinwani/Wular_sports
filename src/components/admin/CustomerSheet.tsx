import { FC, useEffect, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { Customer, firstName, isOldRecord, whatsappLink } from '../../services/customers';
import { allOrders, orderedAt, timeOf } from '../../services/shopNumbers';
import { defaultTemplateFor, messageLabel, templateById, WA_TEMPLATES } from '../../services/whatsappTemplates';
import { sourceDef } from '../../lib/marketing';
import { I } from './AdminIcon';
import { lastMessage } from './CustomersPage';
import { ago, count, dayAndTime, inr, phoneText, shortDate } from './format';
import { amountText, batsText, StageChip } from './orderText';
import { finishByEmail, unfinishedAmount, unfinishedWhat } from './unfinished';
import { Card, Empty, Facts, Field, Fold, Notice, Sheet, useUi } from './ui';

export const CustomerSheet: FC<{ id: string }> = ({ id }) => {
    const { customers } = useAdminData();
    const { closeSheet } = usePlace();
    const c = customers.find(x => x.key === id);
    return c
        ? <Known key={c.key} c={c} />
        : <Sheet title="Customer" onClose={closeSheet}><Empty icon="search" title="This customer isn’t here">They may have been removed, or the link is old.</Empty></Sheet>;
};

const Known: FC<{ c: Customer }> = ({ c }) => {
    const { now, work, sold, openSale, removeUnfinished } = useAdminData();
    const { closeSheet, go } = usePlace();
    const { ask } = useUi();
    const orders = allOrders(c.orders, work.unfinished);
    const first = sold.find(a => a.customerKey === c.key);
    const stopped = work.unfinished.find(u => u.customer.key === c.key);
    const chat = whatsappLink(c.phone, '');
    const place = [c.city, c.state && c.state !== c.city ? c.state : '', c.country && c.country !== 'India' ? c.country : ''].filter(Boolean).join(', ');
    const sale = () => openSale({ name: c.name === 'No name' ? '' : c.name, phone: c.phone, email: c.email, city: c.city, state: c.state, ref: c.lead?.visitorRef });

    return (
        <Sheet
            title={c.name}
            sub={<Facts of={[place, first ? `customer since ${shortDate(first.at)}` : c.boughtBefore ? 'bought before the website' : 'not bought yet']} />}
            onClose={closeSheet}
        >
            <div className="ws-contact">
                {c.phone && <a className="ws-btn ws-btn--small" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}><I name="phone" />{phoneText(c.phone)}</a>}
                {chat && <a className="ws-btn ws-btn--small" href={chat.split('?')[0]} target="_blank" rel="noopener noreferrer"><I name="whatsapp" />Chat</a>}
                {c.email && <a className="ws-btn ws-btn--small" href={`mailto:${c.email}`}><I name="envelope" />{c.email}</a>}
            </div>

            {c.paidOrders > 0 && (
                <dl className="ws-figures ws-figures--three">
                    <div><dt>Spent</dt><dd>{inr(c.totalSpent)}</dd></div>
                    <div><dt>Orders</dt><dd>{c.paidOrders}</dd></div>
                    <div><dt>Bats</dt><dd>{c.batsBought}</dd></div>
                </dl>
            )}

            {stopped && stopped.group !== 'check' && (
                <Notice tone="amber">
                    <p><strong>Didn’t finish paying</strong> ({dayAndTime(stopped.at, now)})</p>
                    <p>{unfinishedWhat(stopped)}{unfinishedAmount(stopped) && `, ${unfinishedAmount(stopped)}`}{stopped.tries > 1 && `. Tapped Pay ${stopped.tries} times`}</p>
                    <div className="ws-acts">
                        {stopped.order && <button type="button" className="ws-btn ws-btn--small" onClick={() => go('order', stopped.order.id)}>See what happened</button>}
                        <button type="button" className="ws-btn ws-btn--small" onClick={async () => {
                            if (await ask({ title: `Take ${c.name} off the “Not paid” list?`, text: 'If they come back and pay, the order still comes through.', yes: 'Take off the list', danger: true })) {
                                closeSheet();
                                removeUnfinished(stopped);
                            }
                        }}>Take off the list</button>
                    </div>
                </Notice>
            )}

            <Message c={c} />

            <Card title="Orders" aside={<button type="button" className="ws-btn ws-btn--small" onClick={sale}><I name="plus" />WhatsApp sale</button>}>
                {orders.length ? (
                    <ul className="ws-list">
                        {orders.map(o => (
                            <li key={o.id} className="ws-row ws-row--slim">
                                <div className="ws-row__text">
                                    <button type="button" className="ws-row__open" onClick={() => go('order', o.id)}>{batsText(o)}</button>
                                    <small>{shortDate(orderedAt(o))}</small>
                                    <span className="ws-row__chips"><StageChip order={o} /></span>
                                </div>
                                <div className="ws-row__side"><strong>{amountText(o)}</strong></div>
                            </li>
                        ))}
                    </ul>
                ) : <p className="ws-help">{c.boughtBefore ? 'No order since you have the website.' : 'No orders yet.'}</p>}
                {c.boughtBefore && <p className="ws-help">On your old WhatsApp customer list. What they bought then, and when, was never written down.</p>}
            </Card>

            <Notes c={c} />

            <Fold className="ws-card" title="More details">
                <dl className="ws-facts">
                    <div><dt>First came from</dt><dd>{first ? sourceDef(first.source).label + (first.campaignName ? `, ${first.campaignName}` : '') : 'not known yet'}</dd></div>
                    <div><dt>Newsletter</dt><dd>{c.subscribed ? 'on the list' : 'not on the list'}</dd></div>
                    {c.lead && c.lead.status !== 'converted' && <div><dt>Last on the website</dt><dd>{dayAndTime(timeOf(c.lead.updatedAt), now)}</dd></div>}
                    {c.lead?.whatsappClicks > 0 && <div><dt>Tapped WhatsApp</dt><dd>{count(c.lead.whatsappClicks, 'time')}{c.lead.whatsappProduct ? `, on ${c.lead.whatsappProduct}` : ''}</dd></div>}
                    {c.lead?.visitorRef && <div><dt>Ref code</dt><dd>{c.lead.visitorRef}</dd></div>}
                </dl>
                {(c.profile.contacts || []).length > 0 && (
                    <>
                        <h3>Messages you sent</h3>
                        <ul className="ws-plain">{c.profile.contacts!.map((x, i) => <li key={i}>{messageLabel(x.template)} <span>{dayAndTime(x.at, now)}</span></li>)}</ul>
                    </>
                )}
                {c.orders.some(isOldRecord) && (
                    <>
                        <h3>Records from the old list</h3>
                        <p className="ws-help">The import made these up. They count nowhere.</p>
                        <ul className="ws-plain">{c.orders.filter(isOldRecord).map(o => <li key={o.id}><button type="button" className="ws-link" onClick={() => go('order', o.id)}>{o.orderNumber || o.id}</button></li>)}</ul>
                    </>
                )}
            </Fold>
        </Sheet>
    );
};

/** A ready-made message that can be changed before it opens in WhatsApp */
const Message: FC<{ c: Customer }> = ({ c }) => {
    const { contact, now, logContact, work } = useAdminData();
    const unpaid = work.unfinished.some(u => u.customer.key === c.key);
    const [template, setTemplate] = useState(() => defaultTemplateFor(c).id);
    const [text, setText] = useState(() => defaultTemplateFor(c).build(c));
    const pick = (id: string) => { setTemplate(id); setText(templateById(id)?.build(c) || ''); };
    const last = lastMessage(c);

    if (!c.phone) {
        return c.email && unpaid
            ? <Card title="Send a message"><p className="ws-help">There’s no phone number, only an email address.</p><a className="ws-btn" href={finishByEmail(c)} onClick={() => logContact(c, 'checkout_email')}><I name="envelope" />Write “Finish your order” by email</a></Card>
            : null;
    }
    return (
        <Card title="Send a message">
            <Field label="Message">
                <select value={template} onChange={e => pick(e.target.value)}>{WA_TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
            </Field>
            <textarea rows={6} value={text} onChange={e => setText(e.target.value)} aria-label="Text of the message" />
            {last > 0 && now - last < 14 * 86400000 && <p className="ws-help">You last messaged {firstName(c.name)} {ago(last, now)}. Don’t write too often.</p>}
            <button type="button" className="ws-btn ws-btn--wa" disabled={!text.trim()} onClick={() => contact(c, template, text)}><I name="whatsapp" />Open in WhatsApp</button>
        </Card>
    );
};

const Notes: FC<{ c: Customer }> = ({ c }) => {
    const { saveProfile } = useAdminData();
    const { toast } = useUi();
    const saved = c.profile.notes || '';
    const [notes, setNotes] = useState(saved);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => { setNotes(saved); }, [saved]);
    const save = async (patch: { notes?: string; tags?: string[] }) => {
        setBusy(true);
        const problem = await saveProfile(c.key, patch);
        setBusy(false);
        setError(problem || '');
        if (!problem) toast('Saved');
    };
    return (
        <Card title="Your notes">
            <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} maxLength={2000} placeholder="Bat weight they like, team name, when to write again" aria-label="Your notes" />
            {(c.profile.tags || []).length > 0 && (
                <p className="ws-tags">{c.profile.tags!.map(t => (
                    <button key={t} type="button" className="ws-chip ws-chip--grey" disabled={busy} aria-label={`Remove “${t}”`} onClick={() => save({ tags: c.profile.tags!.filter(x => x !== t) })}>{t}<I name="times" /></button>
                ))}</p>
            )}
            {error && <p className="ws-bad" role="alert">{error}</p>}
            {notes !== saved && <button type="button" className="ws-btn ws-btn--main ws-btn--small" disabled={busy} onClick={() => save({ notes })}>{busy ? 'Saving…' : 'Save notes'}</button>}
        </Card>
    );
};
