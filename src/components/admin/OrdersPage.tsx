import { FC, ReactNode, useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { searchOrders } from '../../services/admin';
import { isOldRecord } from '../../services/customers';
import { allOrders, stageOf, Unfinished } from '../../services/shopNumbers';
import { summaryInWords } from '../../services/whatsappTemplates';
import { finishByEmail, unfinishedAmount, unfinishedWhat } from './unfinished';
import { I } from './AdminIcon';
import { AddSaleButton } from './SaleForm';
import { count, dayAndTime } from './format';
import { OrderRow } from './OrderRow';
import { BatPhoto, Card, Empty, Facts, Fold, Menu, PageHead, Search, TabItem, Tabs, useMore, useUi } from './ui';

type Tab = 'pack' | 'sent' | 'unpaid' | 'done' | 'all';

const OrderList: FC<{ orders: any[]; chip?: boolean; resetOn?: unknown }> = ({ orders, chip, resetOn }) => {
    const { rows, more } = useMore(orders, 20, resetOn);
    return <><ul className="ws-list">{rows.map(o => <OrderRow key={o.id} order={o} chip={chip} />)}</ul>{more}</>;
};

/** Someone who started a checkout and didn't pay */
const UnfinishedRow: FC<{ u: Unfinished }> = ({ u }) => {
    const { now, contact, logContact, removeUnfinished } = useAdminData();
    const { ask } = useUi();
    const { go } = usePlace();
    const c = u.customer;
    const open = () => (u.order ? go('order', u.order.id) : go('customer', c.key));
    const amount = unfinishedAmount(u);
    const check = u.group === 'check';
    const stopped = check ? '' : !u.order ? 'left before paying' : u.tries > 1 ? `tapped Pay ${u.tries} times` : 'tapped Pay';
    const remove = async () => {
        if (await ask({
            title: `Take ${c.name} off this list?`,
            text: 'Do this for tests, wrong numbers, or people who said no. If they come back and pay, the order still comes through.',
            yes: 'Take off the list', danger: true,
        })) removeUnfinished(u);
    };
    const email = finishByEmail(c);
    return (
        <li className="ws-row">
            <BatPhoto productId={u.order?.items?.[0]?.productId} />
            <div className="ws-row__text">
                <button type="button" className="ws-row__open" onClick={open}>{c.name}</button>
                <span>{unfinishedWhat(u)}</span>
                <small><Facts of={[c.city, stopped, dayAndTime(u.at, now)]} /></small>
                {u.messagedAt && <small className="ws-good"><I name="check" /> Messaged {dayAndTime(u.messagedAt, now)}</small>}
            </div>
            <div className="ws-row__side">
                <strong>{amount}</strong>
                <div className="ws-row__acts">
                    {check
                        ? <button type="button" className="ws-btn ws-btn--small" onClick={open}>Check it</button>
                        : c.phone
                            ? <button type="button" className="ws-btn ws-btn--wa ws-btn--small" onClick={() => contact(c, 'checkout_recovery')}><I name="whatsapp" />{u.messagedAt ? 'Again' : 'Message'}</button>
                            : <a className="ws-btn ws-btn--small" href={email} onClick={() => logContact(c, 'checkout_email')}><I name="envelope" />Email</a>}
                    {!check && (
                        <Menu label={`More for ${c.name}`} items={[
                            { label: 'Take off this list', icon: 'times', danger: true, onPick: remove },
                        ]} />
                    )}
                </div>
            </div>
        </li>
    );
};

const Group: FC<{ title: string; n: number; help?: string; children: ReactNode }> = ({ title, n, help, children }) =>
    (n ? <Card title={<>{title} <span className="ws-count">{n}</span></>}>{help && <p className="ws-help">{help}</p>}{children}</Card> : null);

const UnpaidTab: FC = () => {
    const { work } = useAdminData();
    const of = (g: Unfinished['group']) => work.unfinished.filter(u => u.group === g);
    const check = of('check'), message = of('message'), messaged = of('messaged'), old = of('old');
    const list = (us: Unfinished[]) => <ul className="ws-list">{us.map(u => <UnfinishedRow key={u.customer.key} u={u} />)}</ul>;
    return (
        <>
            {!check.length && !message.length && (
                <Card><Empty title="Nobody is waiting for a message">People who start a checkout and don’t pay show up here.</Empty></Card>
            )}
            <Group title="Payment to check" n={check.length} help="Razorpay took money, but the order isn’t confirmed. Look before you pack.">{list(check)}</Group>
            <Group title="To message" n={message.length} help="They filled in the checkout but didn’t pay. A friendly message often brings them back.">{list(message)}</Group>
            <Group title="Messaged" n={messaged.length} help="You wrote to them after they stopped.">{list(messaged)}</Group>
            {old.length > 0 && <Fold className="ws-card" title={`Older than 30 days (${old.length})`}>{list(old)}</Fold>}
        </>
    );
};

const DoneTab: FC = () => {
    const { orders, work } = useAdminData();
    const waiting = new Set([...work.cash, ...work.review].map(o => o.id));
    const rest = orders.filter(o => stageOf(o) === 'done' && !isOldRecord(o) && !waiting.has(o.id));
    if (!rest.length && !waiting.size) return <Card><Empty icon="box-open" title="No delivered orders yet" /></Card>;
    return (
        <>
            <Group title="Cash to come" n={work.cash.length} help="Delivered, but the cash isn’t marked as received. Tap the button once the post has paid you."><OrderList orders={work.cash} /></Group>
            <Group title="Ask for a review" n={work.review.length} help="Delivered in the last 60 days and not asked yet."><OrderList orders={work.review} /></Group>
            <Group title="Finished" n={rest.length}><OrderList orders={rest} /></Group>
        </>
    );
};

export const OrdersPage: FC<{ tab: string }> = ({ tab: wanted }) => {
    const { orders, work } = useAdminData();
    const { swap } = usePlace();
    const [term, setTerm] = useState('');
    const tab = (['pack', 'sent', 'unpaid', 'done', 'all'].includes(wanted) ? wanted : 'pack') as Tab;
    const everything = useMemo(() => allOrders(orders, work.unfinished), [orders, work.unfinished]);
    const toMessage = work.unfinished.filter(u => u.group === 'check' || u.group === 'message').length;

    const tabs: TabItem<Tab>[] = [
        { id: 'pack', label: 'To pack', count: work.pack.length },
        { id: 'sent', label: 'On the way', count: work.sent.length },
        { id: 'unpaid', label: 'Not paid', count: toMessage },
        { id: 'done', label: 'Delivered' },
        { id: 'all', label: 'All' },
    ];

    const found = useMemo(() => {
        if (!term.trim()) return null;
        const hits = searchOrders(orders, term);
        // People who left before tapping Pay have no order, only the details they typed
        const words = term.toLowerCase().trim().split(/\s+/);
        const digits = term.replace(/\D/g, '');
        const people = work.unfinished.filter(u => !u.order && (
            words.every(w => `${u.customer.name} ${u.customer.email} ${u.customer.city} ${summaryInWords(u.lead?.cartSummary)}`.toLowerCase().includes(w))
            || (digits.length >= 4 && u.customer.phone.replace(/\D/g, '').includes(digits))));
        return { hits, people };
    }, [term, orders, work.unfinished]);

    return (
        <>
            <PageHead title="Orders" action={<AddSaleButton />}>
                <Search value={term} onChange={setTerm} placeholder="Name, phone, city or order number" />
                {!found && <Tabs label="Orders" items={tabs} value={tab} onChange={id => swap('orders', id)} />}
            </PageHead>

            {found ? (
                <Card title={found.hits.length + found.people.length ? `${count(found.hits.length + found.people.length, 'result')}` : undefined}>
                    {!found.hits.length && !found.people.length && <Empty icon="search" title={`Nothing found for “${term.trim()}”`}>Try part of the name, or the last digits of the phone number.</Empty>}
                    {found.people.length > 0 && <ul className="ws-list">{found.people.map(u => <UnfinishedRow key={u.customer.key} u={u} />)}</ul>}
                    {found.hits.length > 0 && <OrderList orders={found.hits} chip resetOn={term} />}
                </Card>
            ) : tab === 'pack' ? (
                <Card>{work.pack.length
                    ? <OrderList orders={work.pack} />
                    : <Empty title="Nothing to pack">New paid orders show up here by themselves.</Empty>}</Card>
            ) : tab === 'sent' ? (
                <Card>{work.sent.length
                    ? <OrderList orders={work.sent} />
                    : <Empty icon="truck-fast" title="No parcels on the way">Orders come here when you mark them as sent.</Empty>}</Card>
            ) : tab === 'unpaid' ? <UnpaidTab />
                : tab === 'done' ? <DoneTab />
                    : <Card>{everything.length ? <OrderList orders={everything} chip /> : <Empty icon="box-open" title="No orders yet" />}</Card>}
        </>
    );
};
