import { FC } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { exportSubscribersCSV } from '../../services/admin';
import { timeOf } from '../../services/shopNumbers';
import { I } from './AdminIcon';
import { count, shortDate } from './format';
import { Card, Chip, Empty, PageHead, useMore } from './ui';
import { useBackToMore } from './useBackToMore';

export const NewsletterPage: FC = () => {
    const { subscribers } = useAdminData();
    const back = useBackToMore();
    const on = subscribers.filter(s => s.status !== 'unsubscribed');
    const { rows, more } = useMore(subscribers, 30);
    return (
        <>
            <PageHead title="Newsletter" back={back} action={<button type="button" className="ws-btn ws-btn--main" disabled={!on.length} onClick={() => exportSubscribersCSV(on)}><I name="download" />Download</button>} />
            <Card title={`${count(on.length, 'person', 'people')} on the list`}>
                {rows.length ? (
                    <>
                        <ul className="ws-list">
                            {rows.map(s => (
                                <li key={s.id} className="ws-row ws-row--slim">
                                    <div className="ws-row__text"><strong className="ws-break">{s.email}</strong><small>{timeOf(s.subscribedAt) ? `since ${shortDate(timeOf(s.subscribedAt))}` : ''}</small></div>
                                    <div className="ws-row__side">{s.status === 'unsubscribed' && <Chip>Left the list</Chip>}</div>
                                </li>
                            ))}
                        </ul>
                        {more}
                    </>
                ) : <Empty icon="envelope" title="Nobody yet">People who type their email address on the website show up here.</Empty>}
            </Card>
        </>
    );
};
