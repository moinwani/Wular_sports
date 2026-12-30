import type { ProductFull } from '../types';
import type { Faq } from './seoContent';
import { sizeText } from './abroad';
import { USA_DELIVERY_USD, deliveredUsd, usWeight, usdRange } from './usa';

/**
 * The three US category pages: one for each ball people play with. Prices and
 * weights come from the live catalog; the rest of the text is here.
 */
export interface UsaCategory {
    /** Id of the category in Admin → Products */
    id: string;
    /** Its name in the catalog, as listed on each bat */
    name: string;
    path: string;
    crumb: string;
    h1: string;
    title: (bats: ProductFull[]) => string;
    description: (bats: ProductFull[]) => string;
    /** The short answer under the heading */
    lead: (bats: ProductFull[]) => string;
    /** Heading and paragraphs (HTML) under the bats */
    sections: { h2: string; html: string }[];
    faq: (bats: ProductFull[]) => Faq[];
    /** Guides linked from the page, and from each of its bats (the first three) */
    guides: string[];
}

const from = (bats: ProductFull[]) => (bats.length ? `$${Math.min(...bats.map(b => deliveredUsd(b.price)))}` : '');
const weight = (bats: ProductFull[]) => usWeight(bats)?.imperial || '';

export const USA_CATEGORIES: UsaCategory[] = [
    {
        id: 'leather-ball',
        name: 'Leather Ball',
        path: '/usa/leather-cricket-bats',
        crumb: 'Leather ball bats',
        h1: 'Leather ball cricket bats in the USA',
        title: bats => `Leather Ball Cricket Bats USA, ${from(bats)} Delivered | Wular Sports`,
        description: bats => `Grade A+ Kashmir willow bat for leather ball cricket: ${weight(bats)}, knocked in and oiled. ${usdRange(bats, deliveredUsd)} delivered to any US state.`,
        lead: bats => `Leather ball cricket needs a full-profile willow bat that has been knocked in. Ours is Grade A+ Kashmir willow with 5 to 12 clear grains and no scoop. It weighs ${weight(bats)} and costs ${usdRange(bats, deliveredUsd)} with delivery to any US state.`,
        sections: [
            {
                h2: 'What to look for in a leather ball bat',
                html: `<ul>
<li><strong>Weight.</strong> Most adult leather ball bats weigh between 2 lb 7 oz and 3 lb. Ours sits in the middle of that range. If you play mostly off the front foot, ask us for one near the top of our range. If you like to cut and pull, ask for one near the bottom.</li>
<li><strong>Grains.</strong> The lines running down the face are the growth rings of the tree. Straight, even grains matter more than a high number of them.</li>
<li><strong>Knocking in.</strong> A new bat has to be hit thousands of times with a mallet before it meets a new ball, or the face can crack. We do this in our workshop, so yours arrives ready.</li>
<li><strong>Size.</strong> A bat may be up to 38 inches long under the <a href="https://www.lords.org/mcc/the-laws/the-bat" target="_blank" rel="noopener">Laws of Cricket</a>. Ours is 34 inch.</li>
</ul>`,
            },
            {
                h2: 'Kashmir willow on US pitches',
                html: `<p>Natural turf pitches are expensive to look after, so <a href="https://www.parksandrecbusiness.com/articles/catching-the-cricket-bug" target="_blank" rel="noopener">most recreational leagues in the USA</a> play on matting or artificial turf. Those surfaces scuff a leather ball quickly, and a scuffed ball is rough on a soft bat. Kashmir willow is denser and harder than English willow, so it copes well with worn balls and long net sessions. English willow is lighter and has more rebound, which is why top-level players choose it, but it costs several times more.</p>
<p>Our advice: use a Kashmir willow bat for your first seasons, for club and college games, and for nets. If you later buy an English willow bat for matches, keep this one for practice.</p>`,
            },
            {
                h2: 'Your first week with the bat',
                html: `<p>Start with an older ball in the nets for two or three sessions, then move on to a newer one. Leave the toe guard on, and wipe the bat dry if it gets wet. Keep it indoors, not in the trunk of your car.</p>`,
            },
        ],
        faq: bats => [
            {
                question: 'How much does a leather ball cricket bat cost in the USA?',
                answer: `Ours is ${usdRange(bats, deliveredUsd)} with delivery to any US state. When we looked at US store listings in December 2026, most Kashmir willow bats were $55 to $90 before shipping, and English willow bats ran from about $110 to more than $1,000.`,
            },
            {
                question: 'Is Kashmir willow good enough for leather ball cricket?',
                answer: 'For club, school and college cricket and for nets, yes. It is harder than English willow and lasts well against worn balls and rough pitches. Players in top leagues usually prefer English willow because it is lighter and has more rebound.',
            },
            {
                question: 'Is the bat ready to play when it arrives?',
                answer: 'Yes. We knock it in and oil it in our workshop, and it comes with a cover, a toe guard and an extra grip. Use an older ball for the first two or three net sessions.',
            },
            {
                question: 'Can I use a leather ball bat with a tennis ball?',
                answer: 'You can, but it is heavier than you need. For tennis ball or tape ball cricket, a scooped bat of about 2 lb to 2 lb 7 oz is quicker to swing and costs less.',
            },
            ...(bats[0] ? [{
                question: 'How long is your leather ball bat?',
                answer: `${sizeText(bats[0])}, measured from the top of the handle to the toe. If you are not sure that it suits your height, ask us on WhatsApp before you order.`,
            }] : []),
        ],
        guides: ['how-to-choose-a-leather-ball-bat', 'kashmir-willow-vs-english-willow', 'cricket-bat-care', 'cricket-bat-prices', 'cricket-bat-size-chart', 'how-to-start-playing-cricket'],
    },
    {
        id: 'hard-tennis',
        name: 'Hard Tennis',
        path: '/usa/hard-tennis-bats',
        crumb: 'Hard tennis bats',
        h1: 'Hard tennis ball cricket bats in the USA',
        title: bats => `Hard Tennis Cricket Bats USA from ${from(bats)} Delivered | Wular Sports`,
        description: bats => `Kashmir willow bats for hard tennis ball cricket: thick edges, scooped backs, ${weight(bats)}. ${usdRange(bats, deliveredUsd)} delivered to any US state.`,
        lead: bats => `A hard tennis ball weighs about twice as much as a regular one, so it needs a hard-pressed bat with thick edges. Ours are Kashmir willow, weigh ${weight(bats)}, and cost ${usdRange(bats, deliveredUsd)} with delivery to any US state.`,
        sections: [
            {
                h2: 'Which one should you buy?',
                html: `<ul>
<li><strong>Your first hard tennis bat:</strong> <a href="/usa/legacy-edition">Legacy Edition 1.0</a>. The drilled shoulders make it quick to pick up, and it costs the least of the four.</li>
<li><strong>You go for the boundary:</strong> <a href="/usa/bahubali-edition">Bahubali Edition</a> or <a href="/usa/legacy-edition-2.0">Legacy Edition 2.0</a>. Both go up to 2 lb 7 oz, which gives you more wood behind the ball.</li>
<li><strong>You want the best willow we have:</strong> <a href="/usa/knight-edition-kashmiri-willow-hard-tennis-bat">Knight Edition</a>. We make it from the top 3% of our willow, press it five times and put three rubber strips in the handle.</li>
</ul>
<p>Between two weights, take the lighter one. You will swing it faster, and you will still be swinging it fast in the last over.</p>`,
            },
            {
                h2: 'Check your league’s bat rule first',
                html: `<p>Leagues set their own rules for tennis ball cricket, and they differ on bats. Our hard tennis bats have edges of 46 to 52 mm and faces of up to 4.5 inches. The official Laws of Cricket stop at 40 mm (1.56 inches) and 4.25 inches.</p>
<ul>
<li>Some leagues only ask for a wooden bat. The <a href="https://arcl.org/Docs/Mens_League_Rules.htm" target="_blank" rel="noopener">men’s rules of ARCL</a>, the Seattle league, say “only wooden bats”.</li>
<li>Others apply the official size limits. The <a href="https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf" target="_blank" rel="noopener">Atlanta Cricket League’s 2025 rules</a> do, so our tennis ball bats would not be allowed there.</li>
</ul>
<p>Ask your captain or read the rules page before you order. If your league uses the official limits, message us and we will tell you honestly whether we have a bat for it.</p>`,
            },
            {
                h2: 'What counts as a hard tennis ball?',
                html: `<p>A regular tennis ball weighs about 2 oz. A hard or “heavy” cricket tennis ball weighs about 4 to 5 oz. It looks similar but has a thicker rubber core. A tennis ball wrapped in two or more layers of tape gets hard enough to need the same bat. For a light ball, see our <a href="/usa/tape-ball-bats">tape ball and soft tennis bats</a>.</p>
<p>Never use these bats with a leather ball. The wood taken out of the back is wood a leather ball needs.</p>`,
            },
        ],
        faq: bats => [
            {
                question: 'What weight is best for a hard tennis ball bat?',
                answer: `Between about 2 lb 2 oz and 2 lb 7 oz suits most players. Ours run from ${weight(bats)}. A lighter bat helps you hit late and play all round the ground. A heavier one carries the ball further when you hit it clean.`,
            },
            {
                question: 'Are scoop bats allowed in US tennis ball leagues?',
                answer: 'It depends on the league. Many only ask for a wooden bat. Some use the official limits of 4.25 inches wide and 1.56 inches (40 mm) at the edge, and most tennis ball bats are over both. Read your league’s rules before you order.',
            },
            {
                question: 'Can I use a hard tennis bat for tape ball cricket?',
                answer: 'Yes, and you should if the ball is wrapped in two or more layers of tape. For a light, single-layer tape ball, a lighter bat is faster to swing.',
            },
            {
                question: 'Can I use a hard tennis bat with a leather ball?',
                answer: 'No. Tennis ball bats are scooped, and a leather ball can break them. Leather ball cricket needs a full-profile bat.',
            },
            {
                question: 'Should I order a 35 inch or a 36 inch bat?',
                answer: 'Most players up to about 5 feet 7 inches choose 35 inch. Taller players, and players who mostly hit straight, often choose 36 inch.',
            },
        ],
        guides: ['best-hard-tennis-bat', 'scoop-cricket-bats', 'tennis-ball-cricket-leagues', 'how-heavy-is-a-cricket-bat', 'cricket-bat-size-chart', 'cricket-pitches'],
    },
    {
        id: 'soft-tennis',
        name: 'Soft Tennis',
        path: '/usa/tape-ball-bats',
        crumb: 'Tape ball bats',
        h1: 'Tape ball and soft tennis cricket bats in the USA',
        title: bats => `Tape Ball Cricket Bats USA from ${from(bats)} Delivered | Wular Sports`,
        description: bats => `Light Kashmir willow bat for tape ball and soft tennis ball cricket, ${weight(bats)}, with a honeycomb scoop. ${usdRange(bats, deliveredUsd)} delivered to any US state.`,
        lead: bats => `For a tennis ball with little or no tape, choose a light bat you can swing fast. Our AK-47 Edition is Kashmir willow with a honeycomb scoop. It weighs ${weight(bats)} and costs ${usdRange(bats, deliveredUsd)} with delivery to any US state.`,
        sections: [
            {
                h2: 'How much tape is on the ball?',
                html: `<p>The tape decides the bat. Each layer makes the ball heavier and harder.</p>
<div class="usa-scroll"><table>
<thead><tr><th scope="col">Ball</th><th scope="col">How it plays</th><th scope="col">Bat to use</th></tr></thead>
<tbody>
<tr><th scope="row">Plain tennis ball, or a few strips of tape</th><td>Light, bouncy, slow off the pitch</td><td>AK-47 Edition</td></tr>
<tr><th scope="row">Fully wrapped, one layer</th><td>Quicker and lower, skids on</td><td>AK-47 Edition</td></tr>
<tr><th scope="row">Fully wrapped, two or more layers</th><td>Heavier and much harder. Treat it like a hard tennis ball</td><td><a href="/usa/hard-tennis-bats">A hard tennis bat</a></td></tr>
</tbody></table></div>
<p>If your group switches between light and heavy tape, buy the hard tennis bat. It plays a light ball well. A light bat can dent or crack against a heavy one.</p>`,
            },
            {
                h2: 'Why a scoop helps here',
                html: `<p>The scoop is wood taken out of the back of the blade. With a light ball you do not need that wood for power, because speed does the work. Our honeycomb scoop leaves small walls of wood across the back, so the blade stays stiff while the weight comes down.</p>`,
            },
            {
                h2: 'Where people play it',
                html: `<p>Tape ball needs no pads and no proper pitch, which makes it the easiest cricket to start in the USA: a parking lot, a tennis court or a park will do. In New York, the volunteer-run <a href="https://www.meetup.com/the-tapeball-project" target="_blank" rel="noopener">Tapeball Project</a> runs open sessions. In Houston, one club runs a <a href="https://www.thestar.com.my/sport/cricket/2026/06/28/cricket-houstons-cricket-boom-aims-to-follow-in-soccers-footsteps" target="_blank" rel="noopener">tape ball league with about 45 youth teams</a>.</p>`,
            },
        ],
        faq: bats => [
            {
                question: 'What bat do you use for tape ball cricket?',
                answer: `For a light or single-layer tape ball, a light scooped bat of about 1 lb 13 oz to 2 lb 2 oz, like our AK-47 Edition (${usdRange(bats, deliveredUsd)} delivered). For a ball with two or more layers of tape, a hard tennis bat.`,
            },
            {
                question: 'What tape do you use for a tape ball?',
                answer: 'Ordinary PVC electrical tape, about 3/4 inch wide. Wind it tightly around a firm tennis ball in overlapping strips until the felt is covered. Any US hardware store sells it.',
            },
            {
                question: 'Can I use this bat with a hard tennis ball?',
                answer: 'No. A hard tennis ball weighs about twice as much as a regular tennis ball and can dent or crack a light bat. Choose one of our hard tennis bats instead.',
            },
            {
                question: 'Are fiberglass or carbon bats allowed in tape ball tournaments?',
                answer: 'Some tournaments ban them and ask for wooden bats, so check the rules first. Ours are made of Kashmir willow.',
            },
            {
                question: 'What size is it?',
                answer: `The AK-47 Edition comes in 35 inch, which suits most teenagers and adults. Delivery is $${USA_DELIVERY_USD} to any US state.`,
            },
        ],
        guides: ['best-tape-ball-bat', 'leather-hard-tennis-or-tape-ball', 'backyard-cricket', 'tennis-ball-cricket-leagues', 'scoop-cricket-bats', 'cricket-gear-checklist'],
    },
];

export const usaCategoryOf = (p: ProductFull) => USA_CATEGORIES.find(c => p.category.includes(c.name));
