import { FC } from 'react';
import { Icon } from '../common/Icon';
import { starsOf, type PlayerReview } from '../../lib/reviews';

export const Stars: FC<{ value: number }> = ({ value }) => (
    <span className="review-stars" role="img" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map(n => <span key={n} className={n <= Math.round(value) ? 'star-on' : 'star-off'}>★</span>)}
    </span>
);

/** What players say about one bat: the average, then every review it is based on */
export const PlayerReviews: FC<{ reviews: PlayerReview[] }> = ({ reviews }) => {
    const stars = starsOf(reviews);
    if (!stars) return null;
    return (
        <>
            <div className="reviews-summary">
                <span className="reviews-avg">{stars.ratingValue}</span>
                <div>
                    <Stars value={Number(stars.ratingValue)} />
                    <p className="reviews-count">{reviews.length}{reviews.every(r => r.video) && ' video'} review{reviews.length > 1 && 's'} from players</p>
                </div>
            </div>
            <div className="reviews-list">
                {reviews.map(r => (
                    <div key={r.id} className="review-item">
                        <div className="review-item__head">
                            <Stars value={r.rating} />
                            <span className="review-item__meta">{[r.name || 'Wular Sports customer', r.city, r.repeat && 'Repeat customer'].filter(Boolean).join(' · ')}</span>
                        </div>
                        {r.text && <p className="review-item__text">{r.text}</p>}
                        {r.video && (
                            <a href={r.video} target="_blank" rel="noopener noreferrer" className="pdp-video-review-link">
                                <Icon name="fa-play" /> Watch {r.name.split(' ')[0]}&apos;s video
                            </a>
                        )}
                    </div>
                ))}
            </div>
        </>
    );
};
