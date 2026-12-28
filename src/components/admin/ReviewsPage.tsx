import { FC } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { useCatalog } from '../../context/CatalogContext';
import { productAction } from '../../services/admin';
import { shortBat } from '../../services/customers';
import type { Review } from '../../services/reviews';
import { isWaitingReview } from '../../services/shopNumbers';
import { I } from './AdminIcon';
import { shortDate } from './format';
import { Card, Empty, Facts, PageHead, useAct, useMore, useUi } from './ui';
import { useBackToMore } from './useBackToMore';

const Stars: FC<{ n: number }> = ({ n }) => (
    <span className="ws-stars" role="img" aria-label={`${n} of 5 stars`}>{[1, 2, 3, 4, 5].map(s => <I key={s} name="star" className={s <= n ? 'is-on' : ''} />)}</span>
);

const ReviewItem: FC<{ r: Review }> = ({ r }) => {
    const { setReviews } = useAdminData();
    const { products } = useCatalog();
    const { ask } = useUi();
    const { busy, act } = useAct();
    const waiting = isWaitingReview(r);

    const approve = async () => {
        if (await act(() => productAction('approveReview', { id: r.id }), 'The review is on the website now')) setReviews(list => list.map(x => (x.id === r.id ? { ...x, status: 'approved' } : x)));
    };
    const remove = async () => {
        if (!(await ask({ title: 'Delete this review?', text: 'This can’t be undone.', yes: 'Delete', danger: true }))) return;
        if (await act(() => productAction('deleteReview', { id: r.id }), 'Review deleted')) setReviews(list => list.filter(x => x.id !== r.id));
    };
    return (
        <li className="ws-review">
            <div className="ws-review__top">
                <p><Stars n={r.rating} /> <strong>{shortBat(products.find(p => p.id === r.productId)?.name) || r.productId}</strong></p>
                {!waiting && <button type="button" className="ws-iconbtn" aria-label={`Delete the review by ${r.name || 'a buyer'}`} disabled={busy} onClick={remove}><I name="trash" /></button>}
            </div>
            {r.text && <blockquote>{r.text}</blockquote>}
            <small><Facts of={[r.name || 'No name given', r.city, shortDate(r.createdAt)]} /></small>
            {waiting && (
                <div className="ws-acts">
                    <button type="button" className="ws-btn ws-btn--main ws-btn--small" disabled={busy} onClick={approve}>{busy ? 'Saving…' : 'Show on the website'}</button>
                    <button type="button" className="ws-btn ws-btn--small" disabled={busy} onClick={remove}>Delete</button>
                </div>
            )}
        </li>
    );
};

export const ReviewsPage: FC = () => {
    const { reviews } = useAdminData();
    const back = useBackToMore();
    const waiting = reviews.filter(isWaitingReview);
    const live = reviews.filter(r => !isWaitingReview(r));
    const { rows, more } = useMore(live, 20);
    return (
        <>
            <PageHead title="Reviews" back={back} />
            <Card title={<>Waiting for you {waiting.length > 0 && <span className="ws-count">{waiting.length}</span>}</>}>
                {waiting.length
                    ? <><p className="ws-help">Nobody sees these until you say yes. A shown review also counts in the bat’s stars.</p><ul className="ws-list">{waiting.map(r => <ReviewItem key={r.id} r={r} />)}</ul></>
                    : <Empty title="No new reviews">You can ask buyers for one under Orders, Delivered.</Empty>}
            </Card>
            {live.length > 0 && <Card title={`On the website (${live.length})`}><ul className="ws-list">{rows.map(r => <ReviewItem key={r.id} r={r} />)}</ul>{more}</Card>}
        </>
    );
};
