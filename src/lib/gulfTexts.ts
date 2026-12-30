import type { ProductFull } from '../types';
import {
    DAMAGE_FAQ, SIZE_FAQ, ballFaq, deliveredRange, inGrams, money, payFaq, type AbroadShop,
} from './abroad';
import type { Faq } from './seoContent';
import type { GulfId } from './usaRegion';

/** What each Gulf shop's first page says about its own country. Prices and weights are filled in, never typed */
interface CountryText {
    /** Ends "Delivery is AED 110 per bat to …" */
    cities: string;
    /** Cricket there, from the news: what was reported and where */
    cricket: string;
    sources: { label: string; url: string }[];
}
export const COUNTRY_TEXT: Record<GulfId, CountryText> = {
    ae: {
        cities: 'Dubai, Abu Dhabi, Sharjah and every other emirate',
        cricket: 'A UAE-wide community tournament, supported by the Emirates Cricket Board, is played with a tennis ball, eight overs a side. Teams from Abu Dhabi, Dubai, Sharjah and the Northern Emirates take part.',
        sources: [{ label: 'Gulf News', url: 'https://gulfnews.com/uae/big-ticket-launches-its-first-ever-uae-cricket-tournament-with-up-to-dh110000-in-prizes-1.500751939' }],
    },
    sa: {
        cities: 'Riyadh, Jeddah, Dammam and anywhere else in Saudi Arabia',
        cricket: 'In 2021 the Sports for All Federation and the Saudi Arabian Cricket Federation launched a ten-over tournament played with a hard tennis ball. It was planned for 11 cities, among them Riyadh, Jeddah and Dammam.',
        sources: [{ label: 'Sports for All Federation', url: 'https://sportsforall.com.sa/sports-for-all-federation-and-saudi-arabian-cricket-federation-launch-new-softball-cricket-tournament-to-widen-appeal-of-the-popular-game/' }],
    },
    qa: {
        cities: 'Doha, Al Rayyan, Al Wakrah and anywhere else in Qatar',
        cricket: 'Street cricket with a tennis ball is a Friday habit in Qatar. The Qatar Cricket Association runs a softball T10 tournament too: its 2025 final was played at the Asian Town Cricket Stadium.',
        sources: [
            { label: 'Gulf Times', url: 'https://www.gulf-times.com/article/717523/community/beyond-boundaries-how-street-cricket-unites-asian-communities-in-qatar' },
            { label: 'The Peninsula', url: 'https://thepeninsulaqatar.com/article/14/04/2025/qb-11-stars-clinch-qca-softball-t10-trophy' },
        ],
    },
    kw: {
        cities: 'Kuwait City, Farwaniya, Salmiya and anywhere else in Kuwait',
        cricket: 'In November 2025, 16 teams played the seventh annual tape ball tournament at the Farwaniya cricket ground, with eight overs a side.',
        sources: [{ label: 'Arab Times', url: 'https://www.arabtimesonline.com/news/silvey-strikers-triumph-in-7th-annual-tape-ball-cricket-event' }],
    },
    om: {
        cities: 'Muscat, Salalah, Sohar and anywhere else in Oman',
        cricket: 'The Muscat Tennis Cricket League had about 300 teams in its three leagues in January 2025, the Oman Observer reported.',
        sources: [{ label: 'Oman Observer', url: 'https://www.omanobserver.om/article/1165522/sports/other-sports/mtcl-joins-hands-with-braveheart-to-host-premier-league-tournament' }],
    },
    bh: {
        cities: 'Manama, Riffa, Muharraq and anywhere else in Bahrain',
        cricket: 'Bahrain’s men won the Super Sixes at the 2026 Asian Tennis Ball Cricket Championship in Chennai, beating Maldives by 21 runs.',
        sources: [{ label: 'News of Bahrain', url: 'https://www.newsofbahrain.com/en/article/bahrain-win-asian-tennis-ball-cricket-championship-in-india' }],
    },
};

/** From our own article on bats in the Gulf */
export const HEAT_TIPS = [
    { title: 'Never leave it in a parked car.', text: 'Heat dries the willow, and dry willow cracks more easily.' },
    { title: 'Keep it in its cover in a cool room.', text: 'Not in the sun, and not right in front of the air conditioning vent.' },
    { title: 'Wipe off the sand after every game.', text: 'Brush it out of the scoop and off the grip too, because grit wears both.' },
];

const priceFaq = (shop: AbroadShop, leather: ProductFull[], hard: ProductFull[], soft: ProductFull[]): Faq => {
    const parts = ([['tape ball', soft], ['hard tennis', hard], ['leather ball', leather]] as [string, ProductFull[]][])
        .filter(([, bats]) => bats.length)
        .map(([ball, bats]) => `our ${ball} ${bats.length === 1 ? 'bat is' : 'bats are'} ${deliveredRange(shop, bats)}`);
    return {
        question: `How much does a Kashmir willow cricket bat cost in ${shop.place}?`,
        answer: `With delivery, ${parts.join(', ').replace(/, ([^,]*)$/, ' and $1')}. You pay ${shop.inMoney}.`,
    };
};

export const gulfFaq = (shop: AbroadShop, leather: ProductFull[], hard: ProductFull[], soft: ProductFull[]): Faq[] => [
    {
        question: `Do you ship cricket bats to ${shop.place}?`,
        answer: `Yes. Wular Sports ships hard tennis ball, tape ball and leather ball bats from Srinagar, Kashmir to ${COUNTRY_TEXT[shop.id as GulfId].cities}. Delivery is ${money(shop, shop.delivery)} per bat.`,
    },
    priceFaq(shop, leather, hard, soft),
    payFaq(shop),
    ...(shop.id === 'sa' ? [{
        question: 'What is the National Address short code you ask for?',
        answer: 'It is 4 letters and 4 numbers, such as RCTB4359, and it stands for your address in the Saudi postal system. Since January 2026, parcel companies in Saudi Arabia refuse parcels without a National Address. You find yours in the Absher or Tawakkalna app, or at splonline.com.sa.',
    }] : []),
    ...ballFaq(shop, hard, soft),
    ...(leather.length ? [{
        question: `Is a Kashmir willow bat good enough for leather ball cricket in ${shop.place}?`,
        answer: `For club, school and academy cricket and for nets, yes. Our leather ball bat is Grade A+ Kashmir willow, ${inGrams(leather)}, with no scoop, and arrives knocked in and oiled. English willow is lighter and has more rebound, so players in top leagues usually prefer it, but it costs several times more.`,
    }] : []),
    SIZE_FAQ,
    {
        question: `How long does delivery to ${shop.place} take?`,
        answer: `It depends on the postal service and on customs in ${shop.place}. We send you a tracking number when your bat ships. If you need it by a certain date, ask us on WhatsApp before you order.`,
    },
    DAMAGE_FAQ,
];
