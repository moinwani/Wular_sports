import { FC, useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { Customer, exportCustomersCSV, exportMetaAudienceCSV, QUIET_DAYS } from '../../services/customers';
import { timeOf } from '../../services/shopNumbers';
import { templateById, WA_TEMPLATES } from '../../services/whatsappTemplates';
import { I } from './AdminIcon';
import { AddSaleButton } from './SaleForm';
import { ago, count, inr } from './format';
import { Card, Chip, Dialog, Empty, Facts, Field, Menu, PageHead, Search, Tabs, useMore } from './ui';

type Group = 'all' | 'repeat' | 'bulk' | 'quiet';
type Sort = 'recent' | 'spent';

const IN_GROUP: Record<Group, (c: Customer) => boolean> = { all: () => true, repeat: c => c.repeat, bulk: c => c.bulk, quiet: c => c.quiet };
const GROUP_HELP: Partial<Record<Group, string>> = {
    repeat: 'Came back for a second order. They already like your bats.',
    bulk: 'Bought 10 or more bats at once, or spent ₹1,00,000 in all.',
    quiet: `Bought before, but nothing in the last ${Math.round(QUIET_DAYS / 30)} months. A good time to write to them.`,
};

/** The message a whole list starts with. Ones about a single order don't fit a list */
const LIST_MESSAGE: Record<Group, string> = { all: 'new_arrivals', repeat: 'referral', bulk: 'wholesale', quiet: 'win_back' };
const ONE_ORDER = ['checkout_recovery', 'order_update'];

const placeOf = (c: Customer) => [c.city, c.state && c.state !== c.city ? c.state : '', c.country && c.country !== 'India' ? c.country : ''].filter(Boolean).join(', ');

export const CustomerRow: FC<{ c: Customer }> = ({ c }) => {
    const { now } = useAdminData();
    const { go } = usePlace();
    const last = c.lastOrderAt ? ago(c.lastOrderAt, now) : '';
    const facts = [
        c.city,
        c.paidOrders ? `${count(c.paidOrders, 'order')}, ${c.paidOrders > 1 ? 'last ' : ''}${last}`
            : c.boughtBefore ? 'bought before the website'
                : c.lead ? `was on the website ${ago(timeOf(c.lead.updatedAt), now)}`
                    : c.subscribed ? 'on the newsletter list' : '',
    ];
    return (
        <li className="ws-row ws-row--slim">
            <div className="ws-row__text">
                <button type="button" className="ws-row__open" onClick={() => go('customer', c.key)}>{c.name}</button>
                <small><Facts of={facts} /></small>
                <span className="ws-row__chips">{c.bulk && <Chip tone="blue">Bulk buyer</Chip>}{(c.profile.tags || []).map(t => <Chip key={t}>{t}</Chip>)}</span>
            </div>
            <div className="ws-row__side"><strong>{c.totalSpent ? inr(c.totalSpent) : ''}</strong></div>
        </li>
    );
};

export const CustomersPage: FC = () => {
    const { customers } = useAdminData();
    const [term, setTerm] = useState('');
    const [group, setGroup] = useState<Group>('all');
    const [sort, setSort] = useState<Sort>('recent');
    const [messaging, setMessaging] = useState(false);

    const buyers = useMemo(() => customers.filter(c => c.buyer), [customers]);
    const { list, others } = useMemo(() => {
        const words = term.toLowerCase().trim().split(/\s+/).filter(Boolean);
        const digits = term.replace(/\D/g, '');
        const hit = (c: Customer) => {
            const text = [c.name, c.email, placeOf(c), c.profile.notes, ...(c.profile.tags || []), c.lead?.visitorRef].filter(Boolean).join(' ').toLowerCase();
            return words.every(w => text.includes(w)) || (digits.length >= 4 && c.phone.replace(/\D/g, '').includes(digits));
        };
        const at = (c: Customer) => c.lastOrderAt?.getTime() || 0;
        const inOrder = (a: Customer, b: Customer) => (sort === 'spent' ? b.totalSpent - a.totalSpent : at(b) - at(a)) || a.name.localeCompare(b.name);
        // A search looks through everyone, also people who haven't bought yet
        return words.length
            ? { list: buyers.filter(hit).sort(inOrder), others: customers.filter(c => !c.buyer && hit(c)) }
            : { list: buyers.filter(IN_GROUP[group]).sort(inOrder), others: [] };
    }, [buyers, customers, term, group, sort]);

    const { rows, more } = useMore(list, 30, `${term}|${group}|${sort}`);
    const tab = (id: Group, label: string) => ({ id, label, count: buyers.filter(IN_GROUP[id]).length });
    const searching = !!term.trim();

    return (
        <>
            <PageHead title="Customers" action={<AddSaleButton />}>
                <Search value={term} onChange={setTerm} placeholder="Name, phone, city or note" />
                {!searching && (
                    <Tabs label="Which customers" value={group} onChange={setGroup} items={[
                        tab('all', 'All'), tab('repeat', 'Bought again'), tab('bulk', 'Bulk buyers'), tab('quiet', 'Quiet'),
                    ]} />
                )}
            </PageHead>

            <Card title={searching ? count(list.length, 'buyer') : undefined}>
                <div className="ws-listhead">
                    <p>{!searching && (GROUP_HELP[group] || `${count(list.length, 'person has', 'people have')} bought from you.`)}</p>
                    <div className="ws-listhead__acts">
                        <select aria-label="Order of the list" value={sort} onChange={e => setSort(e.target.value as Sort)}>
                            <option value="recent">Latest order first</option>
                            <option value="spent">Most spent first</option>
                        </select>
                        <Menu label="More for this list" items={[
                            { label: `Message these ${list.filter(c => c.phone).length} people`, icon: 'whatsapp', disabled: !list.some(c => c.phone), onPick: () => setMessaging(true) },
                            { label: 'Download this list', icon: 'download', disabled: !list.length, onPick: () => exportCustomersCSV(list) },
                            { label: 'Download for Meta ads', icon: 'download', disabled: !list.length, onPick: () => exportMetaAudienceCSV(list) },
                        ]} />
                    </div>
                </div>
                {rows.length > 0
                    ? <><ul className="ws-list">{rows.map(c => <CustomerRow key={c.key} c={c} />)}</ul>{more}</>
                    : searching
                        ? !others.length && <Empty icon="search" title={`Nobody found for “${term.trim()}”`}>Try part of the name, or the last digits of the phone number.</Empty>
                        : <Empty icon="users" title={group === 'all' ? 'No buyers yet' : 'Nobody here right now'} />}
            </Card>
            {others.length > 0 && <Card title={`Not bought yet (${others.length})`}><ul className="ws-list">{others.slice(0, 50).map(c => <CustomerRow key={c.key} c={c} />)}</ul></Card>}
            {messaging && <MessageMany people={list.filter(c => c.phone)} start={LIST_MESSAGE[searching ? 'all' : group]} onClose={() => setMessaging(false)} />}
        </>
    );
};

const DAY = 86400000;
export const lastMessage = (c: Customer): number => timeOf(c.profile.lastContactedAt);

/** One WhatsApp chat after another, with the same message made personal for each */
const MessageMany: FC<{ people: Customer[]; start: string; onClose: () => void }> = ({ people, start, onClose }) => {
    const { contact, now } = useAdminData();
    const [template, setTemplate] = useState(start);
    const [skip, setSkip] = useState(true);
    const [sent, setSent] = useState<string[]>([]);
    // Fixed when the list opens, so nobody drops out of it halfway
    const [recent] = useState(() => new Set(people.filter(c => now - lastMessage(c) < 14 * DAY).map(c => c.key)));
    const queue = people.filter(c => !skip || !recent.has(c.key) || sent.includes(c.key));
    const text = templateById(template)!;
    return (
        <Dialog wide title="Message this list" onClose={onClose} foot={<><span className="ws-foot__sum">{sent.length} of {queue.length} sent</span><button type="button" className="ws-btn" onClick={onClose}>Done</button></>}>
            <p className="ws-help">Tap Send, send it in WhatsApp, then come back for the next person. For very long lists, download the list and use a broadcast in WhatsApp Business.</p>
            <Field label="Message">
                <select value={template} onChange={e => setTemplate(e.target.value)}>{WA_TEMPLATES.filter(t => !ONE_ORDER.includes(t.id)).map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
            </Field>
            <blockquote className="ws-preview">{text.build(queue[0] || people[0])}</blockquote>
            {recent.size > 0 && <label className="ws-check"><input type="checkbox" checked={skip} onChange={e => setSkip(e.target.checked)} /><span>Skip {count(recent.size, 'person', 'people')} you messaged in the last 14 days</span></label>}
            <ul className="ws-list">
                {queue.map(c => (
                    <li key={c.key} className="ws-row ws-row--slim">
                        <div className="ws-row__text"><strong>{c.name}</strong><small><Facts of={[c.city, c.products[0]]} /></small></div>
                        <div className="ws-row__side">
                            {sent.includes(c.key)
                                ? <span className="ws-good"><I name="check" /> Sent</span>
                                : <button type="button" className="ws-btn ws-btn--wa ws-btn--small" onClick={() => { if (contact(c, template)) setSent(s => [...s, c.key]); }}><I name="whatsapp" />Send</button>}
                        </div>
                    </li>
                ))}
            </ul>
        </Dialog>
    );
};
