/** One review of a bat as the website shows it: a customer's video, or one written on /review */
export interface PlayerReview {
    id: string;
    name: string;
    city: string;
    text: string;
    rating: number;
    repeat: boolean;
    /** YouTube address of a video review */
    video: string;
}

/** Average and number of reviews; null when there are none yet. `written`: more reviews, already added up */
export function starsOf(reviews: { rating: number }[], written = { count: 0, total: 0 }) {
    const reviewCount = reviews.length + written.count;
    if (!reviewCount) return null;
    const total = reviews.reduce((sum, r) => sum + r.rating, written.total);
    return { ratingValue: (total / reviewCount).toFixed(1), reviewCount, bestRating: 5, worstRating: 1 };
}

/** The reviews for Google and AI assistants, as part of a Product. Google only allows ratings that the page itself shows */
export function reviewSchema(reviews: PlayerReview[]) {
    const stars = starsOf(reviews);
    if (!stars) return {};
    return {
        aggregateRating: { '@type': 'AggregateRating', ...stars },
        review: reviews.filter(r => r.name && r.text).map(r => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.name },
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
            reviewBody: r.text,
        })),
    };
}
