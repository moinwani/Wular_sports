import { FC, ReactNode } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { firstName } from '../../services/customers';
import { isWaitingReview, moneyOf, orderedAt, Unfinished } from '../../services/shopNumbers';
import { I } from './AdminIcon';
import { Figures, PeriodChoice, usePeriod } from './Figures';
import { ago, count, inr } from './format';
import { nameOf, whenText } from './orderText';
import { AddSaleButton } from './SaleForm';
import { Card, Empty, PageHead } from './ui';

/** "Zubair, Emily and 4 more" */
const names = (list: string[]) => {
    const first = list.slice(0, 2).map(firstName);
    const rest = list.length - first.length;
    return rest > 0 ? `${first.join(', ')} and ${rest} more` : first.join(' and ');
};

interface Todo { icon: string; tone: 'amber' | 'red' | 'blue' | 'green' | 'grey'; title: string; detail: ReactNode; page: string; arg?: string; }

export const HomePage: FC = () => {
    const { now, orders, reviews, work } = useAdminData();
    const { go } = usePlace();
    const [period, setPeriod] = usePeriod(now);

    const people = (g: Unfinished['group']) => work.unfinished.filter(u => u.group === g).map(u => u.customer.name);
    const check = people('check'), message = people('message');
    const waiting = reviews.filter(isWaitingReview);
    const cash = work.cash.reduce((t, o) => t + moneyOf(o).due, 0);

    const todo: (Todo | false)[] = [
        check.length > 0 && { icon: 'warning', tone: 'red', title: count(check.length, 'payment to check', 'payments to check'), detail: `${names(check)}: money came in, but something doesn’t match`, page: 'orders', arg: 'unpaid' },
        work.pack.length > 0 && { icon: 'box-open', tone: 'amber', title: count(work.pack.length, 'order to pack', 'orders to pack'), detail: `${work.pack.length > 1 ? 'Oldest: ' : ''}${nameOf(work.pack[0])}, ${ago(orderedAt(work.pack[0]), now)}`, page: 'orders', arg: 'pack' },
        message.length > 0 && { icon: 'whatsapp', tone: 'green', title: `${count(message.length, 'person', 'people')} didn’t finish paying`, detail: `Message ${names(message)}`, page: 'orders', arg: 'unpaid' },
        work.late.length > 0 && { icon: 'truck-fast', tone: 'red', title: count(work.late.length, 'parcel is taking long', 'parcels are taking long'), detail: `${nameOf(work.late[0])}, ${whenText(work.late[0], now)}`, page: 'orders', arg: 'sent' },
        work.cash.length > 0 && { icon: 'money-bill-wave', tone: 'blue', title: `${inr(cash)} cash to confirm`, detail: `Delivered to ${names(work.cash.map(nameOf))}. Has the post paid you?`, page: 'orders', arg: 'done' },
        waiting.length > 0 && { icon: 'star', tone: 'grey', title: count(waiting.length, 'review to approve', 'reviews to approve'), detail: 'It shows on the website once you say yes', page: 'reviews' },
        work.review.length > 0 && { icon: 'whatsapp', tone: 'green', title: `Ask ${count(work.review.length, 'buyer', 'buyers')} for a review`, detail: names(work.review.map(nameOf)), page: 'orders', arg: 'done' },
    ];
    const rows = todo.filter(Boolean) as Todo[];

    return (
        <>
            <PageHead title="Home" action={<AddSaleButton />} />
            <Card title="To do">
                {rows.length ? (
                    <ul className="ws-todo">
                        {rows.map(t => (
                            <li key={t.title}>
                                <button type="button" onClick={() => go(t.page, t.arg)}>
                                    <span className={`ws-todo__icon ws-todo__icon--${t.tone}`}><I name={t.icon} /></span>
                                    <span className="ws-todo__text"><strong>{t.title}</strong><small>{t.detail}</small></span>
                                    <I name="chevron-right" />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : <Empty title="All done">New orders show up here by themselves.</Empty>}
            </Card>
            <Card title="Sales" aside={<button type="button" className="ws-link" onClick={() => go('reports')}>Full report<I name="chevron-right" /></button>}>
                <PeriodChoice period={period} onChange={setPeriod} />
                <Figures orders={orders} period={period} />
            </Card>
        </>
    );
};
