/**
 * The date a bat ordered now usually reaches an address in India.
 *
 * We post within 24 hours and India Post usually takes 6–7 business days (see
 * the shared facts in CLAUDE.md). The date is counted the careful way, so a
 * buyer is more often early than late: posted on the next working day, then the
 * full 7 business days. India Post works Monday to Saturday.
 *
 * Only ever worked out in the visitor's browser (see useDeliveryBy): our pages
 * are stored and served for hours, and a date written into one would go stale.
 */
const BUSINESS_DAYS = 7;
/** Post offices everywhere in India are closed: 26 January, 15 August, 2 October */
const NATIONAL_HOLIDAYS = ['1-26', '8-15', '10-2'];
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const isWorkingDay = (d: Date) =>
    d.getUTCDay() !== 0 && !NATIONAL_HOLIDAYS.includes(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`);

/** e.g. "Mon 4 Jan" for an order placed on Fri 25 Dec */
export const deliveryBy = (now: Date = new Date()): string => {
    // Today's date in India, whatever the visitor's own clock is set to
    const d = new Date(now.getTime() + INDIA_OFFSET_MS);
    for (let i = 0; i <= BUSINESS_DAYS; i++) {
        do d.setUTCDate(d.getUTCDate() + 1); while (!isWorkingDay(d));
    }
    return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
