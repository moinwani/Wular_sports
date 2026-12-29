import type { UsaGuide } from '../lib/usaGuides';

/**
 * US guides: buying a bat. Plain US English, dollars, pounds and inches.
 * Marks in {braces} and [[double brackets]] are explained in src/lib/usaGuides.ts:
 * prices, weights and bat names are filled in from the live catalog, so never
 * type them here.
 */
const PHOTOS = 'assets/images/products/';
const LAW_5 = { label: 'Law 5, The Bat (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-bat' };
const ACL_RULES = { label: 'Atlanta Cricket League, 2025 T20 and F15 rules addendum (PDF)', url: 'https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf' };
const ARCL_RULES = { label: 'ARCL (Seattle area), men’s league rules', url: 'https://arcl.org/Docs/Mens_League_Rules.htm' };

export const BUYING_GUIDES: UsaGuide[] = [
    {
        slug: 'best-cricket-bats',
        title: 'Best Cricket Bats in the USA for 2027: Leather, Hard Tennis and Tape Ball',
        seoTitle: 'Best Cricket Bats in the USA (2027)',
        description: 'Which cricket bat to buy in the USA in 2027 for leather ball, hard tennis and tape ball cricket, with weights in pounds and delivered prices in dollars.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826392_w.jpg`,
        photoAlt: 'Legacy Edition 1.0 cricket bats on grass, two showing the front and two showing the scooped back',
        answer: 'The best cricket bat is one made for the ball you play with. Leather ball cricket needs a full-profile bat of about 2 lb 7 oz to 3 lb. A hard tennis ball needs a scooped bat of about 2 lb 2 oz to 2 lb 7 oz. A light tape ball needs a bat closer to 2 lb.',
        published: '2026-12-24',
        content: `
<p>We make bats, and the ones on this page are ours. The advice on weight, shape and size applies to any bat you look at, so use it to compare.</p>
<h2>Our bats side by side</h2>
[[table:leather,legacy1,bahubali,legacy2,knight,ak47]]
<p>Prices are in US dollars and include {delivery} delivery to any US state.</p>

<h2>Best for leather ball cricket</h2>
<p>Look for a full back with no wood cut out, a weight you can control for a whole innings, and a bat that has already been knocked in. If it has not, you have several hours of mallet work to do before you can face a new ball.</p>
[[bats:leather=Grade A+ Kashmir willow with 5 to 12 clear grains, a full back, knocked in and oiled.]]
<p>If you play for a strong club and can spend several hundred dollars, look at English willow before you decide. We compare the two in <a href="/usa/guides/kashmir-willow-vs-english-willow">Kashmir willow vs English willow</a>, and go through weight, grains and shape in <a href="/usa/guides/how-to-choose-a-leather-ball-bat">how to choose a leather ball bat</a>.</p>

<h2>Best for a hard tennis ball</h2>
<p>A hard tennis ball weighs about twice as much as a regular one. It needs a pressed blade with thick edges, and a scooped back so the bat still comes through quickly.</p>
[[bats:legacy1=Our pick for most players. Quick to pick up, and the lowest price of the four.;knight=Our best willow, pressed five times, with three rubber strips in the handle to absorb shock.;legacy2=For power. The willow is seasoned for three years, the face is 4.5 inches wide and the scoop is shallow.;bahubali=For players who go for the boundary. It goes up to 2 lb 7 oz.]]
<p>There is more detail in our guide to <a href="/usa/guides/best-hard-tennis-bat">hard tennis ball bats</a>.</p>

<h2>Best for tape ball and soft tennis balls</h2>
<p>A light ball does not need much wood behind it. What sends it a long way is a fast swing.</p>
[[bats:ak47=Our lightest bat. The honeycomb scoop takes weight out of the back of the blade.]]
<p>If your group wraps the ball in two or more layers of tape, buy a hard tennis bat instead. Our <a href="/usa/guides/best-tape-ball-bat">tape ball guide</a> explains why.</p>

<h2>Our pick for each kind of player</h2>
<table>
<thead><tr><th scope="col">You are</th><th scope="col">Our pick</th><th scope="col">Why</th></tr></thead>
<tbody>
<tr><th scope="row">Playing your first season</th><td>{bat:legacy1}</td><td>Light enough to learn with, and it handles hard and light tennis balls</td></tr>
<tr><th scope="row">Batting to hit sixes</th><td>{bat:legacy2} or {bat:bahubali}</td><td>Both go up to 2 lb 7 oz</td></tr>
<tr><th scope="row">Playing tennis ball tournaments</th><td>{bat:knight}</td><td>Best willow and the most pressing</td></tr>
<tr><th scope="row">In a leather ball club or college team</th><td>{bat:leather}</td><td>Full back, ready for a hard ball</td></tr>
<tr><th scope="row">Playing in a backyard or parking lot</th><td>{bat:ak47}</td><td>Lightest and lowest price</td></tr>
<tr><th scope="row">Taller than about 5 feet 7 inches</th><td>Any of our hard tennis bats in 36 inch</td><td>The {bat:ak47} is made in 35 inch only, and {bat:leather|our leather ball bat} in 34 inch</td></tr>
<tr><th scope="row">Filling a team bag</th><td>{bat:legacy1}</td><td>Suits the most people. See <a href="/usa/guides/cricket-bats-for-teams">bats for teams</a></td></tr>
</tbody></table>

<h2>What is new for 2027</h2>
<p>Since October 1, 2026, the Laws of Cricket <a href="https://www.thestar.com.my/sport/cricket/2026/02/03/cricket-mcc-changes-law-on-laminated-bats-as-cost-of-willow-rises">allow laminated bats</a> in adult recreational cricket, if the country’s governing body agrees. A laminated bat, also called Type D, is made from up to three pieces of wood, usually a good front glued to a cheaper back. Before this, only juniors could use one. The change was made because English willow has become so expensive. If a seller offers you one, ask your league whether it accepts them.</p>

<h2>How to choose in five steps</h2>
<ol>
<li><strong>Find out which ball your group uses.</strong> Ask the captain or read the league’s rules page. Nothing else matters as much.</li>
<li><strong>Read the bat rule.</strong> Some US leagues apply the official size limits. Others only ask for a wooden bat. Tennis ball bats like ours are wider and thicker than the official limits.</li>
<li><strong>Pick a weight you can control.</strong> Hold the bat straight out in your top hand for ten seconds. If it drops, go lighter.</li>
<li><strong>Pick a size.</strong> Most players up to about 5 feet 7 inches use a 35 inch bat. Taller players often use 36 inch. Kids need a smaller bat, so use our <a href="/usa/guides/cricket-bat-size-chart">size chart</a>.</li>
<li><strong>Compare the full price.</strong> A bat that looks cheaper can cost more once shipping is added.</li>
</ol>

<h2>Questions to ask any seller</h2>
<ul>
<li>What does this bat weigh on a scale?</li>
<li>Which ball is it made for?</li>
<li>Is it knocked in and oiled, or do I have to do that?</li>
<li>What is the total price with delivery to my ZIP code?</li>
<li>What happens if it arrives damaged?</li>
</ul>
<p>A seller who knows bats can answer all five in a couple of minutes.</p>
`,
        faq: [
            { question: 'What is the best cricket bat for someone new to the game?', answer: 'A light bat made for the ball your group uses. For a hard tennis ball, {bat:legacy1} is a good first bat at {delivered:legacy1} with delivery in the USA. If you can, borrow a bat for your first game or two before you buy.' },
            { question: 'Can one bat work for leather, tennis and tape ball cricket?', answer: 'Not well. A leather ball can break a scooped tennis bat, and a leather ball bat feels slow against a light tennis ball. If you play two kinds of cricket, buy the bat for the heavier ball first.' },
            { question: 'Is English willow worth the money?', answer: 'For strong players in leather ball matches, often yes, because it is lighter and has more rebound. For tennis ball cricket it is wasted. For club games and nets, Kashmir willow does the job for a fraction of the price.' },
            { question: 'How much does a good cricket bat cost in the USA?', answer: 'Our bats cost {delivered:all} with delivery to any US state. In US stores in December 2026, most Kashmir willow bats were $55 to $90 before shipping, and English willow started at about $110.' },
        ],
        sources: [
            LAW_5, ARCL_RULES, ACL_RULES,
            { label: 'MCC changes law on laminated bats (Reuters, in The Star)', url: 'https://www.thestar.com.my/sport/cricket/2026/02/03/cricket-mcc-changes-law-on-laminated-bats-as-cost-of-willow-rises' },
        ],
    },
    {
        slug: 'best-hard-tennis-bat',
        title: 'Best Hard Tennis Ball Cricket Bats for US Players',
        seoTitle: 'Best Hard Tennis Ball Cricket Bats in the USA',
        description: 'How to pick a hard tennis ball cricket bat in the USA: weight, edges, scoop and league rules, with four Kashmir willow bats compared in dollars.',
        photo: `${PHOTOS}knight/knight-edition-front-back.jpg`,
        photoAlt: 'Front and scooped back of the Knight Edition hard tennis cricket bat',
        answer: 'For most US players, the best hard tennis bat weighs 2 lb 2 oz to 2 lb 5 oz and has a hard-pressed willow blade, edges of about 50 mm and a scooped back. From our range we suggest Legacy Edition 1.0 for value, Knight Edition for the best willow and Legacy Edition 2.0 for power.',
        published: '2026-12-24',
        content: `
<p>Many US tennis ball leagues, including ones in <a href="https://www.atlantacricketleague.org/">Atlanta</a> and <a href="https://patch.com/virginia/herndon/ev--loudoun-county-cricket-league-finals-3">Loudoun County, Virginia</a>, use a hard tennis ball. It looks like a regular tennis ball but has a thick rubber core and weighs 4 to 5 oz. A light bat can crack against it, and a leather ball bat is too heavy to swing at it all day. That is why hard tennis bats exist.</p>

<h2>Four hard tennis bats compared</h2>
<p>We make these four in Srinagar, Kashmir. The prices include delivery to any US state.</p>
[[table:legacy1,bahubali,legacy2,knight]]

<h2>Which one is for you</h2>
[[bats:legacy1=Best value, and our pick for a first hard tennis bat. The drilled shoulders make it quick to pick up.;knight=Best willow. We use the top 3% of the wood we buy, press it five times and put three rubber strips in the handle.;legacy2=Best for power in tournaments. It has our widest face, 4.5 inches, and a shallow scoop that keeps more wood in the blade.;bahubali=Best for clearing the boundary on a budget. Thick edges, a scooped back and up to 2 lb 7 oz.]]

<h2>What weight should you buy?</h2>
<table>
<thead><tr><th scope="col">How you bat</th><th scope="col">Look for</th><th scope="col">From our range</th></tr></thead>
<tbody>
<tr><th scope="row">New to cricket, or you like to place the ball</th><td>2 lb 2 oz to 2 lb 3 oz</td><td>{bat:legacy1}, {bat:knight}</td></tr>
<tr><th scope="row">You do a bit of everything</th><td>2 lb 3 oz to 2 lb 5 oz</td><td>{bat:legacy1}, {bat:knight}, {bat:legacy2}</td></tr>
<tr><th scope="row">You bat to hit sixes</th><td>2 lb 5 oz to 2 lb 7 oz</td><td>{bat:legacy2}, {bat:bahubali}</td></tr>
</tbody></table>
<p>Every bat is cut from a different piece of willow, so each model covers a range of weights. If you want one from the light or the heavy end, message us before you order and we will check what we have.</p>

<h2>35 or 36 inch?</h2>
<p>Up to about 5 feet 7 inches, take 35 inch. If you are taller, a 36 inch bat gives you a little more reach and saves you from bending over in your stance. If you are right on the line, the shorter bat is quicker to swing.</p>

<h2>Is a hard tennis bat the right kind for you?</h2>
<table>
<thead><tr><th scope="col"></th><th scope="col">Hard tennis bat</th><th scope="col">Tape ball bat</th><th scope="col">Leather ball bat</th></tr></thead>
<tbody>
<tr><th scope="row">Weight</th><td>2 lb 2 oz to 2 lb 7 oz</td><td>1 lb 13 oz to 2 lb 2 oz</td><td>2 lb 7 oz to 3 lb</td></tr>
<tr><th scope="row">Back</th><td>Scooped</td><td>Deeply scooped</td><td>Full</td></tr>
<tr><th scope="row">Ball it is made for</th><td>4 to 5 oz</td><td>About 2 oz</td><td>5.5 to 5.75 oz</td></tr>
<tr><th scope="row">With a light ball</th><td>Works well</td><td>Best</td><td>Slow</td></tr>
<tr><th scope="row">With a leather ball</th><td>Never</td><td>Never</td><td>Yes</td></tr>
</tbody></table>
<p>If your group plays only with a light ball, read our <a href="/usa/guides/best-tape-ball-bat">tape ball bat guide</a> instead.</p>

<h2>What makes a good hard tennis bat</h2>
<ul>
<li><strong>Pressing.</strong> A hard tennis ball dents soft wood. Pressing packs the fibers on the face so it stays hard.</li>
<li><strong>Edges.</strong> Thick edges help when you miss the middle. Ours are 46 to 52 mm.</li>
<li><strong>Scoop.</strong> Wood comes out of the back, so the bat swings faster without losing its thick edges. See <a href="/usa/guides/scoop-cricket-bats">how scoops work</a>.</li>
<li><strong>Handle.</strong> Cane with rubber strips takes some of the sting out of a mishit.</li>
<li><strong>Toe guard.</strong> Yorkers and rough concrete do the most damage at the toe, so keep the guard on.</li>
</ul>

<h2>Check your league’s bat rule first</h2>
<p>There is no single rule for tennis ball bats in the USA.</p>
<ul>
<li>The <a href="https://arcl.org/Docs/Mens_League_Rules.htm">ARCL men’s rules</a> for the Seattle area ask for wooden bats.</li>
<li>The <a href="https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf">Atlanta Cricket League’s 2025 rules</a> use the official limits: a face up to 4.25 inches wide and edges up to 1.56 inches (40 mm) thick.</li>
</ul>
<p>Our hard tennis bats are wider and thicker than those limits, so they suit leagues of the first kind and would not pass in the second. Please check before you spend money, with us or with anyone else. We list leagues by area in <a href="/usa/guides/tennis-ball-cricket-leagues">tennis ball cricket leagues in the USA</a>.</p>

<h2>Your first week with it</h2>
<ol>
<li>Check that the toe guard is stuck down all the way round.</li>
<li>Hold the handle in both hands. If it feels thin, put the extra grip on over the first one.</li>
<li>Hit older balls for a session or two before you face a new one.</li>
<li>Look at the face afterward. Small marks and light dents are normal.</li>
</ol>

<h2>One thing to avoid</h2>
<p>Do not take a hard tennis bat to a leather ball net, not even once. The ball is heavier and harder, and it hits exactly where the wood has been taken out.</p>
`,
        faq: [
            { question: 'What is the difference between a hard tennis ball and a regular tennis ball?', answer: 'Weight and feel. A regular tennis ball weighs about 2 oz. A hard or heavy cricket tennis ball weighs about 4 to 5 oz and has a thicker rubber core, so it comes off the pitch faster and needs a stronger bat.' },
            { question: 'What is the best lightweight bat for a hard tennis ball?', answer: '{bat:legacy1} and {bat:knight} both start at 2 lb 2 oz, which is light for a hard tennis bat. We would not go lighter for a hard ball, because a thinner blade can crack.' },
            { question: 'Are hard tennis bats legal in US leagues?', answer: 'It depends on the league. Some only ask for a wooden bat. Leagues that use the official size limits do not allow bats with faces over 4.25 inches or edges over 1.56 inches, and tennis ball bats like ours are over both.' },
            { question: 'How much do hard tennis bats cost in the USA?', answer: 'Ours cost {delivered:hard} with delivery to any US state. In December 2026, scooped tennis ball bats in US stores were listed at about $38 to $85 before shipping.' },
            { question: 'Do hard tennis bats need knocking in?', answer: 'They need less than a leather ball bat. Ours arrive knocked in and oiled, so you can play the day they arrive.' },
        ],
        sources: [LAW_5, ACL_RULES, ARCL_RULES],
    },
    {
        slug: 'best-tape-ball-bat',
        title: 'Best Bat for Tape Ball and Soft Tennis Ball Cricket in the USA',
        seoTitle: 'Best Tape Ball Cricket Bat in the USA',
        description: 'The best tape ball cricket bat depends on how much tape is on the ball. What weight to buy, how to tape a ball, and where tape ball is played in the USA.',
        photo: `${PHOTOS}ak47-honeycomb/IMG_7831.JPG`,
        photoAlt: 'Five AK-47 Edition tape ball bats lying on grass, seen from the front',
        answer: 'For a plain tennis ball or a single layer of tape, the best bat is a light, scooped one of about 1 lb 13 oz to 2 lb 2 oz, because a fast swing matters more than extra wood. If your group uses two or more layers of tape, buy a hard tennis bat of 2 lb 2 oz or more.',
        published: '2026-12-24',
        content: `
<p>Tape ball cricket began on <a href="https://www.thecricketmonthly.com/story/929545/tape-ball-tales">the streets of Karachi, Pakistan</a>. Players wrapped electrical tape around a tennis ball to make it faster and lower. It needs no pads and no real pitch, which is why it works so well in US parking lots and parks.</p>

<h2>Match the bat to the tape</h2>
<table>
<thead><tr><th scope="col">Ball</th><th scope="col">How it plays</th><th scope="col">Bat</th></tr></thead>
<tbody>
<tr><th scope="row">Plain tennis ball</th><td>Light, bouncy and slow off the pitch</td><td>{bat:ak47}</td></tr>
<tr><th scope="row">Tape on one half</th><td>Swings in the air</td><td>{bat:ak47}</td></tr>
<tr><th scope="row">One full layer</th><td>Faster and lower, skids on</td><td>{bat:ak47}</td></tr>
<tr><th scope="row">Two or more layers</th><td>Heavier and much harder. Treat it like a hard tennis ball</td><td>{bat:legacy1} or another <a href="/usa/hard-tennis-bats">hard tennis bat</a></td></tr>
</tbody></table>

<h2>The two bats we suggest</h2>
[[bats:ak47=For plain tennis balls and light tape. It weighs {weight:ak47}, less than any other bat we make.;legacy1=For heavy tape, or a group that changes balls from week to week. It plays a light ball well too.]]

<h2>Why a light bat works</h2>
<p>A tennis ball weighs about 2 oz. Your bat already weighs many times more than that, so another half pound of wood adds little. Swinging faster adds a lot, and a light bat also lets you wait longer before you commit to a shot.</p>
<p>The scoop is how the weight comes out. On the {bat:ak47} the wood is taken from the back in a honeycomb pattern, and the edges stay 40 to 45 mm thick.</p>

<h2>What size?</h2>
<p>The {bat:ak47} is 35 inches long, which suits most teenagers and adults. If you are well over 6 feet tall and don’t want to bend, a 36 inch {bat:legacy1} is the better fit, and it is still light at 2 lb 2 oz to 2 lb 5 oz. Children need a shorter bat, so check the <a href="/usa/guides/cricket-bat-size-chart">size chart</a>.</p>

<h2>How to tape a ball</h2>
<ol>
<li>Start with a firm tennis ball. An old, soft one stays soft under the tape.</li>
<li>Use PVC electrical tape about 3/4 inch wide. Any US hardware store has it.</li>
<li>Stretch the tape slightly and wrap it around the middle of the ball.</li>
<li>Turn the ball a little after each wrap, so each strip covers about half of the one before.</li>
<li>Stop when no felt shows. Cut the tape and press the end down hard.</li>
</ol>
<p>That is one layer. Tape splits during play, so keep the roll in your bag.</p>

<h2>Fiberglass, plastic and wooden bats</h2>
<p>You will see fiberglass and plastic bats sold for tape ball. They are fine for a casual game, but some tournaments ban them, so read the rules before you enter one. Wood is the safe choice, and it gives you a better feel for where on the bat you hit the ball.</p>

<h2>Where tape ball is played in the USA</h2>
<ul>
<li><strong>New York.</strong> The volunteer-run <a href="https://www.meetup.com/the-tapeball-project">Tapeball Project</a> holds open sessions that anyone can join.</li>
<li><strong>Houston.</strong> The Texas Cricket Club runs a <a href="https://www.thestar.com.my/sport/cricket/2026/06/28/cricket-houstons-cricket-boom-aims-to-follow-in-soccers-footsteps">tape ball league with about 45 youth teams</a>.</li>
<li><strong>Chicago.</strong> <a href="https://cricclubs.com/CASOCricketLeague/viewClub.do?clubId=491">CASO</a> organizes tape ball, heavy tennis ball and leather ball cricket.</li>
</ul>
<p>Playing at home instead? See our <a href="/usa/guides/backyard-cricket">backyard cricket guide</a>.</p>
`,
        faq: [
            { question: 'What weight should a tape ball bat be?', answer: 'About 1 lb 13 oz to 2 lb 2 oz for a light or single-layer tape ball. For two or more layers, use a hard tennis bat of 2 lb 2 oz or more, because a heavily taped ball can crack a light bat.' },
            { question: 'Can I use a leather ball bat for tape ball cricket?', answer: 'Yes, but it is much heavier than you need. A leather ball bat weighs about 2 lb 7 oz to 3 lb. You will swing a light, scooped bat faster.' },
            { question: 'Can I use a tape ball bat with a hard tennis ball?', answer: 'No. A hard tennis ball weighs about twice as much as a regular one and can dent or crack a light bat.' },
            { question: 'How much does a tape ball bat cost in the USA?', answer: '{bat:ak47} costs {delivered:ak47} with delivery to any US state: {price:ak47} for the bat and {delivery} for delivery.' },
        ],
        sources: [
            { label: 'Tape-ball tales (The Cricket Monthly)', url: 'https://www.thecricketmonthly.com/story/929545/tape-ball-tales' },
            { label: 'Houston’s cricket boom (Reuters, in The Star)', url: 'https://www.thestar.com.my/sport/cricket/2026/06/28/cricket-houstons-cricket-boom-aims-to-follow-in-soccers-footsteps' },
        ],
    },
    {
        slug: 'how-to-choose-a-leather-ball-bat',
        title: 'How to Choose a Bat for Leather Ball Cricket',
        seoTitle: 'How to Choose a Leather Ball Cricket Bat',
        description: 'Weight, size, grains, edges and knocking in: how to choose a leather ball cricket bat in the USA, what the rules allow, and what to check when it arrives.',
        photo: `${PHOTOS}leather-bat/IMG_3628.JPG`,
        photoAlt: 'Side and back of two Wular Sports leather ball bats leaning against a tree',
        answer: 'Choose a willow bat with a full back, a weight of about 2 lb 7 oz to 3 lb that you can control, and the right length for your height. Make sure it has been knocked in. Kashmir willow suits club games, college cricket and nets. English willow suits high-level matches and costs several times more.',
        published: '2026-12-24',
        content: `
<p>A leather cricket ball weighs <a href="https://www.lords.org/mcc/the-laws/the-ball">5.5 to 5.75 oz</a> and is hard enough to split a bat that was not made for it. Get these six things right and you will have a bat that lasts.</p>

<h2>1. Weight</h2>
<table>
<thead><tr><th scope="col">How you bat</th><th scope="col">Weight to look for</th></tr></thead>
<tbody>
<tr><th scope="row">You cut and pull, or you are lightly built</th><td>2 lb 7 oz to 2 lb 9 oz</td></tr>
<tr><th scope="row">You play all round the wicket</th><td>2 lb 9 oz to 2 lb 11 oz</td></tr>
<tr><th scope="row">You drive on the front foot and hit straight</th><td>2 lb 11 oz to 3 lb</td></tr>
</tbody></table>
<p>These are starting points. Two bats of the same weight can feel different, because the weight sits higher or lower in the blade. If you can’t test the bat, take the lighter of the two you are considering.</p>

<h2>2. Size</h2>
<p>With the bat standing on its toe next to you, the top of the handle should reach about the top of your thigh. Our leather ball bat is 34 inch, for adults. Kids need a smaller size. Our <a href="/usa/guides/cricket-bat-size-chart">size chart</a> covers both.</p>

<h2>3. Willow and grains</h2>
<p>Grains are the lines that run down the face. Each one is a year of the tree’s growth. Look for grains that run straight from the shoulder to the toe. The number matters less than most people think.</p>
<p>Kashmir willow is denser and harder. English willow is lighter and has more rebound. For your first leather ball bat we suggest Kashmir willow, and we explain when to move up in <a href="/usa/guides/kashmir-willow-vs-english-willow">our comparison</a>.</p>

<h2>4. Shape and the rules</h2>
<p>The back should be full, with no scoop. The <a href="https://www.lords.org/mcc/the-laws/the-bat">Laws of Cricket</a> limit an adult bat to:</p>
<ul>
<li>38 inches long</li>
<li>4.25 inches wide</li>
<li>2.64 inches deep</li>
<li>1.56 inches at the edges</li>
</ul>
<p>Some US leagues check bats with a gauge. Ask for the exact measurements of the bat you are buying if yours does.</p>

<p>Then look at the back from the side. The thickest part is called the swell, and it sits behind the sweet spot. A swell in the middle or a little higher suits pitches where the ball bounces up, which includes most matting and artificial turf. A low swell suits slow, low pitches and players who drive. If the listing doesn’t say, ask for a side photo.</p>

<h2>5. Knocked in or not</h2>
<p>New willow is soft on the surface. Knocking in means hitting the face and edges with a mallet until the fibers pack down. Most makers suggest about four to six hours of it for a new leather ball bat. Many bats are sold without it, so check the listing. Ours are knocked in and oiled before we ship them.</p>

<h2>6. The pitch you play on</h2>
<p>Most US leather ball games are played on matting or artificial turf over a hard base. Both wear a ball down quickly. A rough ball bruises soft willow, so a denser bat is a sensible choice for weekly games and nets.</p>

<h2>Our leather ball bat</h2>
[[bats:leather=Grade A+ Kashmir willow with 5 to 12 clear grains. Full back, knocked in and oiled, with a cover, toe guard and extra grip.]]

<h2>What to check when the bat arrives</h2>
<ul>
<li>Weigh it on a kitchen scale.</li>
<li>Look along the edge. It should be straight, with no cracks running across the grain.</li>
<li>Hold the handle and twist gently. Nothing should click or move.</li>
<li>Bounce an old ball on the face and listen for a clean sound with no rattle.</li>
</ul>
<p>If something is wrong with a bat from us, send photos or a video on WhatsApp within 3 days of delivery.</p>
`,
        faq: [
            { question: 'How heavy should a leather ball cricket bat be?', answer: 'Most adult players use a bat of 2 lb 7 oz to 3 lb. Lighter bats suit players who cut and pull. Heavier ones suit players who drive off the front foot. If you are unsure, go lighter.' },
            { question: 'How many grains should a cricket bat have?', answer: 'There is no right number. Straight, even grains matter more. Our leather ball bat has 5 to 12 clear grains.' },
            { question: 'Can I use a scoop bat for leather ball cricket?', answer: 'We advise against it. A scooped tennis bat has wood missing from the back, and a leather ball can break it. Use a full-profile bat.' },
            { question: 'Do I need to knock in a new bat?', answer: 'Yes, unless the seller has done it. Playing with a bat that has not been knocked in is the quickest way to crack it. Our bats arrive knocked in and oiled. Use an older ball for your first two or three net sessions.' },
        ],
        sources: [
            LAW_5,
            { label: 'Law 4, The Ball (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-ball' },
            { label: 'Catching the cricket bug (Parks & Rec Business), on pitches in US parks', url: 'https://www.parksandrecbusiness.com/articles/catching-the-cricket-bug' },
        ],
    },
    {
        slug: 'best-cricket-bat-for-beginners',
        title: 'Best Cricket Bat for Beginners in the USA',
        seoTitle: 'Best Cricket Bat for Beginners in the USA',
        description: 'New to cricket in the USA? Which bat to buy first, what size and weight, what to skip, and how to hold it, with prices in dollars.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826398_w.jpg`,
        photoAlt: 'A player holding a Legacy Edition 1.0 bat beside a lake in Kashmir',
        answer: 'Buy a light bat in your size, made for the ball your group plays with. If that is a hard tennis ball, a bat of about 2 lb 2 oz to 2 lb 5 oz is a good first choice. Ours cost {delivered:all} with delivery, depending on the ball. You do not need English willow to learn.',
        published: '2026-12-24',
        updated: '2026-12-29',
        content: `
<h2>Ask one question before you buy</h2>
<p>Ask the person who invited you to play: “What ball do you use?” Cricket is played with several balls, and each one needs a different bat. If you buy the wrong kind, you will find out at your first game.</p>
<table>
<thead><tr><th scope="col">They said</th><th scope="col">Buy</th><th scope="col">Price with delivery</th></tr></thead>
<tbody>
<tr><th scope="row">“Tennis ball” or “tape ball”</th><td>{bat:ak47}</td><td>{delivered:ak47}</td></tr>
<tr><th scope="row">“Hard tennis” or “heavy tennis ball”</th><td>{bat:legacy1}</td><td>{delivered:legacy1}</td></tr>
<tr><th scope="row">“Leather ball”, “hard ball” or “season ball”</th><td>{bat:leather|Our leather ball bat}</td><td>{delivered:leather}</td></tr>
</tbody></table>
<p>If they said only “tennis ball”, ask whether it is a regular one or a hard one. Many US tennis ball leagues use the hard kind.</p>

<h2>Three good first bats</h2>
[[bats:legacy1=Our usual suggestion for a first bat. It handles hard tennis balls and light ones.;ak47=For tape ball, soft tennis balls and the backyard.;leather=For players going straight into a leather ball club.]]

<h2>Size and weight</h2>
<p>Adults up to about 5 feet 7 inches usually play with a 35 inch bat, and taller adults with a 36 inch one. For kids, use the <a href="/usa/guides/cricket-bat-size-chart">size chart</a>.</p>
<p>Go light. A heavy bat feels powerful in the store and slow after twenty minutes of play. A light bat lets you get into position late and still hit the ball.</p>

<h2>What to skip</h2>
<ul>
<li><strong>English willow.</strong> It is excellent wood, but you will not notice the difference while you are learning. Beginners also hit the edge and the toe a lot, and that is hard on an expensive bat.</li>
<li><strong>A bat with no weight listed.</strong> Ask, or buy another one.</li>
<li><strong>A bat a child will “grow into”.</strong> A bat that is too long teaches bad habits.</li>
<li><strong>Souvenir and autograph bats.</strong> They are made for a shelf.</li>
</ul>

<h2>How to hold it</h2>
<ol>
<li>Lay the bat face down on the ground with the handle pointing at you.</li>
<li>Pick it up with both hands together, as you would pick up an axe. A right-handed batter has the left hand on top.</li>
<li>Look at the V between your thumb and finger on each hand. Both should point down the back of the bat, slightly toward the outside edge.</li>
<li>Keep the top hand firm and the bottom hand loose.</li>
</ol>
<p>Then stand side-on, feet about shoulder width apart, and tap the bat gently behind your back foot. Ask a friend to toss you tennis balls underarm until you can hit them along the ground every time.</p>

<h2>Your next step</h2>
<p>Want to compare more bats first? See <a href="/usa/guides/best-cricket-bats">our picks for every kind of player</a>, or <a href="/usa/guides/best-cricket-bat-under-100">the best bats under $100</a>.</p>
<p>If you don’t have a group yet, read <a href="/usa/guides/how-to-start-playing-cricket">how to start playing cricket in the USA</a>. If you already have one, the <a href="/usa/guides/cricket-gear-checklist">gear checklist</a> tells you what else to bring.</p>
`,
        faq: [
            { question: 'How much should a beginner spend on a cricket bat?', answer: 'Enough for a good Kashmir willow bat made for the ball your group uses. With delivery to any US state, ours cost {delivered:soft} for tape ball, {delivered:hard} for hard tennis balls and {delivered:leather} for leather ball cricket.' },
            { question: 'Should a beginner buy a light or a heavy bat?', answer: 'Light. For a hard tennis ball, about 2 lb 2 oz to 2 lb 5 oz. For a leather ball, about 2 lb 7 oz to 2 lb 10 oz. A bat you can control helps you more than extra power.' },
            { question: 'Can I learn with a plastic bat?', answer: 'For young kids and garden games, yes. An adult who wants to join a team should learn with a wooden bat, because the weight and balance are different.' },
            { question: 'Do I need to do anything before I use a new bat?', answer: 'Check whether it has been knocked in and oiled. If it has not, a leather ball can crack it. Our bats are knocked in and oiled before we ship them.' },
        ],
    },
    {
        slug: 'best-cricket-bat-under-100',
        title: 'Best Cricket Bats Under $100 in the USA',
        seoTitle: 'Best Cricket Bats Under $100 in the USA',
        description: 'Kashmir willow bats under $100 for tape ball, hard tennis ball and leather ball cricket in the USA, with each price before and after delivery.',
        photo: `${PHOTOS}bahubali/photo_6078080698049826380_w.jpg`,
        photoAlt: 'Bahubali Edition hard tennis bats with red handles lying on grass',
        answer: 'For under $100, before delivery, you can buy a good Kashmir willow bat for any kind of cricket. New English willow bats for adults usually cost more. Our bats are {price:soft} for tape ball, {price:hard} for hard tennis balls and {price:leather} for leather ball cricket, plus {delivery} delivery to any US state.',
        published: '2026-12-24',
        updated: '2026-12-29',
        content: `
<h2>What you get for under $100</h2>
<table>
<thead><tr><th scope="col">What to expect</th><th scope="col">Our bat</th><th scope="col">Price</th><th scope="col">With delivery</th></tr></thead>
<tbody>
<tr><th scope="row">A light bat for tape ball and soft tennis balls</th><td>{bat:ak47}</td><td>{price:ak47}</td><td>{delivered:ak47}</td></tr>
<tr><th scope="row" rowspan="4">A scooped, hard-pressed bat for hard tennis balls</th><td>{bat:legacy1}</td><td>{price:legacy1}</td><td>{delivered:legacy1}</td></tr>
<tr><td>{bat:bahubali}</td><td>{price:bahubali}</td><td>{delivered:bahubali}</td></tr>
<tr><td>{bat:legacy2}</td><td>{price:legacy2}</td><td>{delivered:legacy2}</td></tr>
<tr><td>{bat:knight}</td><td>{price:knight}</td><td>{delivered:knight}</td></tr>
<tr><th scope="row">A full-profile Kashmir willow bat for leather ball cricket</th><td>{bat:leather}</td><td>{price:leather}</td><td>{delivered:leather}</td></tr>
</tbody></table>
<p>Entry-level English willow starts above $100, and we don’t make one.</p>

<h2>Our pick at each price</h2>
[[bats:ak47=Our lightest bat, for tape ball and soft tennis balls only.;legacy1=For hard tennis balls. Grade A Kashmir willow with 48 to 52 mm edges.;knight=Also for hard tennis balls. Made from the best 3% of our willow and pressed five times.;leather=For leather ball cricket. Grade A+ Kashmir willow with a full back.]]

<h2>Look at the total, not the tag</h2>
<p>A bat listed at $60 can cost $90 by the time it reaches your door. Bats are long, so shipping costs more than for most things that weigh the same. Before you compare two bats, put both in the cart and look at the last page. We show the delivered price first for this reason: {delivery} per bat, the same for every state.</p>

<p>There is more on this in <a href="/usa/guides/where-to-buy-a-cricket-bat">where to buy a cricket bat in the USA</a>.</p>

<h2>Is there English willow under $100?</h2>
<p>For adults, rarely. When we looked at US stores in December 2026, English willow bats started at about $110 before shipping. If you see one for much less, ask the seller for a clear photo of the bare face and the grains before you pay. If the face is hidden under a colored cover, you can’t tell what you are getting.</p>

<h2>What you give up under $100</h2>
<p>Against leather, a $300 English willow bat is lighter for its size and sends the ball off the face faster. You will notice that if you already time the ball well. Against a tennis ball you won’t notice it at all, because the ball is so light.</p>
<p>We explain where the money goes in <a href="/usa/guides/cricket-bat-prices">cricket bat prices in the USA</a>.</p>
<p>What you should not give up at this price is a stated weight, thick enough edges for the ball you use, and a bat that is ready to play. If a listing is missing one of those, move on.</p>

<h2>Make a cheaper bat last</h2>
<p>Keep the toe guard on, keep it away from wet grass, and never leave it in a hot car. Our <a href="/usa/guides/cricket-bat-care">bat care guide</a> takes five minutes to read and can add seasons to a bat.</p>
`,
        faq: [
            { question: 'What is the best cricket bat under $100?', answer: 'For leather ball cricket, a full-profile Kashmir willow bat such as {bat:leather|our leather ball bat}, {price:leather} before delivery and {delivered:leather} with it. For a hard tennis ball, {bat:legacy1} at {delivered:legacy1} or {bat:knight} at {delivered:knight}, delivery included.' },
            { question: 'What is the best cricket bat under $50?', answer: 'For tape ball and soft tennis ball cricket, {bat:ak47} is {price:ak47} before delivery and {delivered:ak47} with delivery to any US state. We would not use a bat at this price with a leather ball.' },
            { question: 'How do you keep the price under $100?', answer: 'We make the bats ourselves in Srinagar, Kashmir and sell them directly to you, so there is no importer or store in between.' },
            { question: 'Is a $60 bat good enough for a league?', answer: 'In a tennis ball league, yes. Check the league’s bat rule first, because some leagues limit how wide and thick a bat can be.' },
        ],
    },
    {
        slug: 'cricket-bat-prices',
        title: 'How Much Does a Cricket Bat Cost in the USA, and Why Are Some So Expensive?',
        seoTitle: 'How Much Does a Cricket Bat Cost in the USA?',
        description: 'Cricket bat prices in the USA in December 2026, by type: Kashmir willow, tennis ball and English willow bats, and the reasons English willow costs so much.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826394_w.jpg`,
        photoAlt: 'Four Legacy Edition 1.0 cricket bats standing in a row on grass',
        answer: 'In December 2026, most Kashmir willow bats in US stores cost $55 to $90, tennis ball bats $38 to $85, and English willow bats from about $110 to more than $1,000, all before shipping. English willow costs more because the trees can take up to 15 years to grow and there are not enough of them.',
        published: '2026-12-24',
        updated: '2026-12-29',
        content: `
<h2>Cricket bat prices in the USA</h2>
<p>We looked at adult bats listed by US cricket stores in December 2026. These are list prices before shipping.</p>
<table>
<thead><tr><th scope="col">Type of bat</th><th scope="col">Usual price</th><th scope="col">Who buys it</th></tr></thead>
<tbody>
<tr><th scope="row">Tennis ball and tape ball bats</th><td>$38 to $85</td><td>Tennis ball leagues, tape ball, backyard games</td></tr>
<tr><th scope="row">Kashmir willow, leather ball</th><td>$55 to $90 for most</td><td>New players, college clubs, nets</td></tr>
<tr><th scope="row">English willow, entry level</th><td>$110 to $200</td><td>Club players moving up</td></tr>
<tr><th scope="row">English willow, middle range</th><td>$200 to $400</td><td>Regular adult club players</td></tr>
<tr><th scope="row">English willow, top grade</th><td>Up to $1,000 and more</td><td>High-level players and collectors</td></tr>
</tbody></table>
<p>Ours, with {delivery} delivery to any US state already added:</p>
[[table:ak47,legacy1,bahubali,legacy2,knight,leather]]

<h2>Why English willow is so expensive</h2>
<ul>
<li><strong>The trees are slow.</strong> It can take <a href="https://www.ibtimes.co.uk/how-english-willow-uk-forests-drive-indias-12-million-cricket-bat-industry-1725032">up to 15 years</a> to grow a willow that is good enough for a top bat.</li>
<li><strong>There are not enough of them.</strong> City AM reported in 2026 that <a href="https://www.cityam.com/cricket-lawmakers-mcc-relax-bat-rules-amid-worldwide-run-on-willow/">demand from Asia and North America and too little planting in the past</a> have caused a shortage, and that the best bats have more than doubled in price in ten years, to around £1,000.</li>
<li><strong>Few pieces make the top grade.</strong> <a href="https://www.kentcricket.co.uk/news/bazs-bat-guide-materials-its-all-in-the-grades/">Grade 1 willow</a> has straight grains and no blemishes, and most trees have some.</li>
</ul>
<p>Prices have climbed so far that the rules changed. Since October 1, 2026, the Laws of Cricket <a href="https://www.thestar.com.my/sport/cricket/2026/02/03/cricket-mcc-changes-law-on-laminated-bats-as-cost-of-willow-rises">allow cheaper laminated bats</a>, made from up to three pieces of wood, in adult recreational cricket where the national governing body agrees.</p>

<h2>Why Kashmir willow costs less</h2>
<p>It is the <a href="https://india.mongabay.com/2024/06/kashmiri-willow-bats-swing-for-recognition-amid-quality-concerns/">same kind of willow</a>, grown in Kashmir instead of England. The workshops are close to the trees, and there are many of them. The wood is usually denser and a little heavier, so top-level players still prefer English willow. For everyone else the lower price is the main difference they notice. We compare them in detail in <a href="/usa/guides/kashmir-willow-vs-english-willow">Kashmir willow vs English willow</a>.</p>

<h2>What you are paying for</h2>
<ul>
<li><strong>Worth paying for:</strong> better willow, longer seasoning, more pressing, a good cane handle, and a bat that arrives knocked in.</li>
<li><strong>Not worth paying for:</strong> bright stickers, a player’s name, or a grade you can’t see because the face is covered.</li>
</ul>

<h2>Four ways to pay less</h2>
<ol>
<li><strong>Buy for your ball.</strong> The most expensive mistake is a good bat of the wrong kind.</li>
<li><strong>Buy straight from a maker.</strong> There is no importer or store to pay. See <a href="/usa/guides/where-to-buy-a-cricket-bat">where to buy a bat</a>.</li>
<li><strong>Order with friends.</strong> Several bats in one box usually cost less per bat to send.</li>
<li><strong>Look after the one you have.</strong> Two or three light coats of oil a season cost almost nothing.</li>
</ol>

<h2>How much should you spend?</h2>
<p>For tape ball or tennis ball cricket, stay under $90 with delivery. More money will not send a light ball further. For your first leather ball season, spend under $100 on the bat, before delivery, and put the rest toward a good helmet and pads. Once you play leather ball cricket every weekend and time the ball well, a $200 to $400 English willow bat starts to make sense.</p>
<p>If your limit is lower than that, here are <a href="/usa/guides/best-cricket-bat-under-100">the best bats under $100</a>.</p>
`,
        faq: [
            { question: 'Why are cricket bats so expensive?', answer: 'Mostly because of the wood. English willow can take up to 15 years to grow, there is not enough of it, and only the cleanest pieces are used for top bats. Kashmir willow bats cost much less: ours are {delivered:all} with delivery in the USA.' },
            { question: 'Is a more expensive cricket bat better?', answer: 'Up to a point. Better English willow is lighter and has more rebound, which helps good players against a leather ball. It makes no real difference with a tennis ball, and it does not fix timing.' },
            { question: 'What is a fair price for a first bat?', answer: 'About $40 to $90 before shipping for a Kashmir willow bat made for the ball you use. Ours are {price:all}, or {delivered:all} with delivery to any US state.' },
            { question: 'How much does it cost to ship a cricket bat in the USA?', answer: 'It varies by store and by distance, because bats are long. We charge a flat {delivery} per bat to every US state.' },
        ],
        sources: [
            { label: 'MCC relax bat rules amid worldwide run on willow (City AM, 2026)', url: 'https://www.cityam.com/cricket-lawmakers-mcc-relax-bat-rules-amid-worldwide-run-on-willow/' },
            { label: 'How English willow drives India’s bat industry (International Business Times)', url: 'https://www.ibtimes.co.uk/how-english-willow-uk-forests-drive-indias-12-million-cricket-bat-industry-1725032' },
            { label: 'MCC changes law on laminated bats (Reuters, in The Star)', url: 'https://www.thestar.com.my/sport/cricket/2026/02/03/cricket-mcc-changes-law-on-laminated-bats-as-cost-of-willow-rises' },
            { label: 'Kashmiri willow bats swing for recognition (Mongabay India)', url: 'https://india.mongabay.com/2024/06/kashmiri-willow-bats-swing-for-recognition-amid-quality-concerns/' },
        ],
    },
    {
        slug: 'where-to-buy-a-cricket-bat',
        title: 'Where to Buy a Cricket Bat in the USA',
        seoTitle: 'Where to Buy a Cricket Bat in the USA',
        description: 'Local cricket stores, online shops, marketplaces or straight from the maker: how each way of buying a cricket bat in the USA works, and what to check first.',
        photo: `${PHOTOS}leather-bat/IMG_3630.JPG`,
        photoAlt: 'Two Wular Sports leather ball bats standing against a tree',
        answer: 'You can buy a cricket bat in the USA from a local cricket store, a US online store, a large marketplace, or directly from a bat maker. A local store lets you hold the bat first. A maker often costs less and can tell you about the wood. Whichever you pick, check the weight, the ball it is made for and the total price.',
        published: '2026-12-24',
        content: `
<h2>The four ways to buy, compared</h2>
<table>
<thead><tr><th scope="col">Where</th><th scope="col">Good for</th><th scope="col">Watch out for</th></tr></thead>
<tbody>
<tr><th scope="row">Local cricket store</th><td>Holding several bats before you choose, and taking one home the same day</td><td>Only some areas have one, and prices are usually higher</td></tr>
<tr><th scope="row">US online cricket store</th><td>Wide choice, faster shipping, English willow</td><td>You can’t feel the pickup, and shipping is often extra</td></tr>
<tr><th scope="row">Large marketplace</th><td>Easy returns and quick delivery</td><td>Listings often leave out the weight or mix up tennis and leather bats</td></tr>
<tr><th scope="row">Directly from the maker</th><td>Often a lower price, and answers from the people who made the bat</td><td>It ships from abroad, so it takes longer, and returns are harder</td></tr>
</tbody></table>
<p>We are in the last row. If you need a bat for this Saturday, a store in the USA is the better choice, and we would tell you the same on WhatsApp.</p>

<h2>Finding a store near you</h2>
<p>Search your map app for “cricket store” and call before you drive. There are walk-in stores in areas with many players, for example in New Jersey and Illinois. Some keep only a few bats on the shelf and order the rest. Your league’s captains will know which local sellers are any good.</p>

<h2>What an online listing should tell you</h2>
<ol>
<li><strong>The ball it is for.</strong> Leather, hard tennis, or soft tennis and tape ball.</li>
<li><strong>The weight,</strong> as a range in pounds and ounces or in grams. Convert it with our <a href="/usa/guides/how-heavy-is-a-cricket-bat">weight chart</a>.</li>
<li><strong>The size.</strong> See the <a href="/usa/guides/cricket-bat-size-chart">size chart</a>.</li>
<li><strong>The willow.</strong> Kashmir or English. If it only says “premium wood”, ask.</li>
<li><strong>Whether it is knocked in.</strong></li>
<li><strong>Real photos</strong> of the face, the back and the edge.</li>
<li><strong>The total price</strong> to your address.</li>
<li><strong>What happens if it arrives broken.</strong></li>
</ol>

<h2>How buying from us works</h2>
<ol>
<li>Pick a bat in the <a href="/usa">US shop</a>. Every price is in dollars, and delivery is {delivery} per bat to any state.</li>
<li>Pay by credit or debit card, or tap “Buy on WhatsApp” and order in a chat with us.</li>
<li>We ship it from Srinagar, Kashmir, knocked in and oiled, with a cover, a toe guard and an extra grip. You get a tracking number.</li>
</ol>
<p>What we can’t offer: you can’t hold the bat first, and we take back only defective bats, reported within 3 days of delivery. So ask us anything you want to know before you order. We can send you photos and tell you the weight.</p>
[[bats:leather=For leather ball cricket.;legacy1=For hard tennis balls. Our lowest price for that ball.;ak47=For tape ball and soft tennis balls.]]

<p>Not sure which one? Our guide to the <a href="/usa/guides/best-cricket-bats">best cricket bats in the USA</a> has a pick for each kind of player.</p>

<h2>Buying with friends</h2>
<p>If a few people in your group need bats, order together. Several bats in one box usually cost less per bat to send. We explain it in <a href="/usa/guides/cricket-bats-for-teams">bats for teams</a>.</p>
`,
        faq: [
            { question: 'Can I buy a cricket bat in a regular sports store?', answer: 'A few carry them, mostly online. You will find more choice and better advice in a cricket store or from a bat maker, because you need to match the bat to the ball you play with.' },
            { question: 'Is it safe to buy a bat from India?', answer: 'It can be, if you know who you are buying from. Look for a real address, photos of the workshop, a way to talk to a person, and card payment. You can see our workshop on the About page and message us on WhatsApp before you order.' },
            { question: 'How long does a bat take to arrive from Kashmir?', answer: 'It depends on the postal service and US customs. We send a tracking number when your bat ships. If you need it by a date, ask us before you order.' },
            { question: 'What is the cheapest way to get a good cricket bat?', answer: 'Buy Kashmir willow, buy from the maker, and order with friends so you share one box. Our bats cost {delivered:all} with delivery in the USA.' },
        ],
    },
    {
        slug: 'cricket-bats-for-teams',
        title: 'Cricket Bats for Teams, Leagues and Colleges in the USA',
        seoTitle: 'Cricket Bats for Teams and Colleges in the USA',
        description: 'How many bats a team needs, which sizes to order, and how to get one delivery price for a whole box of cricket bats to a US club, college or company team.',
        photo: `${PHOTOS}bahubali/photo_6078080698049826382_w.jpg`,
        photoAlt: 'A row of Bahubali Edition cricket bats with red handles, ready for a team',
        answer: 'For a squad of 12 to 15 players we suggest four shared bats: two in 35 inch, one in 36 inch and one spare. Check your league’s bat rule, make one list of bats and sizes, use one shipping address, and ask for one delivery price. A full box usually costs less per bat to send.',
        published: '2026-12-24',
        content: `
<h2>How many bats does a team need?</h2>
<p>Only two people bat at a time, and regular players tend to bring their own. The team bag is for everyone else.</p>
<table>
<thead><tr><th scope="col">Team</th><th scope="col">Shared bats</th><th scope="col">Sizes we suggest</th></tr></thead>
<tbody>
<tr><th scope="row">8-a-side or a company team</th><td>3</td><td>Two 35 inch, one 36 inch</td></tr>
<tr><th scope="row">11-a-side squad of 12 to 15</th><td>4</td><td>Two 35 inch, one 36 inch, one spare</td></tr>
<tr><th scope="row">College club or intramural program</th><td>4 to 6</td><td>Mostly 35 inch, plus one or two 36 inch</td></tr>
<tr><th scope="row">League supplying two teams per match</th><td>6 to 8</td><td>Split evenly, with one spare per side</td></tr>
</tbody></table>
<p>Some US colleges lend out all the gear. <a href="https://perec.columbia.edu/sites/default/files/content/Cricket%20Tournament%20Rules%20Fall%202018.pdf">Columbia’s intramural tournament</a>, for example, has supplied the hard tennis balls and the bats.</p>

<h2>Which bats to order</h2>
<table>
<thead><tr><th scope="col">Your ball</th><th scope="col">Good team bat</th><th scope="col">Price per bat, before delivery</th></tr></thead>
<tbody>
<tr><th scope="row">Hard tennis ball</th><td>{bat:legacy1}</td><td>{price:legacy1}</td></tr>
<tr><th scope="row">Hard tennis ball, tournament side</th><td>{bat:knight} or {bat:legacy2}</td><td>{price:legacy2} to {price:knight}</td></tr>
<tr><th scope="row">Tape ball or soft tennis ball</th><td>{bat:ak47}</td><td>{price:ak47}</td></tr>
<tr><th scope="row">Leather ball</th><td>{bat:leather|Our leather ball bat}</td><td>{price:leather}</td></tr>
</tbody></table>
<p>Before you order for a league, read its bat rule. Some leagues use the official limits of 4.25 inches wide and 1.56 inches at the edge, and our tennis ball bats are over both. Others only ask for wooden bats. We list what we found for <a href="/usa/guides/tennis-ball-cricket-leagues">leagues around the USA</a>.</p>

<h2>How to get one delivery price</h2>
<p>One bat costs {delivery} to deliver. Several bats in one box usually cost less per bat, so we work out a price for the whole box. Send us this on WhatsApp:</p>
<ol>
<li>The ball you play with, and your league’s bat rule if it has one</li>
<li>How many bats in 35 inch and how many in 36 inch</li>
<li>The city, state and ZIP code of the one address we ship to</li>
<li>The date of your first match</li>
</ol>
<p>We reply with one total in dollars. If your school or company needs a written quote or an invoice, tell us before you pay.</p>

<h2>Start early</h2>
<p>We ship from Srinagar, Kashmir, and the time in the mail and customs varies. Order well before the season, not the week before the first match. If your date is close, ask us first and we will tell you honestly whether it can work.</p>

<h2>Looking after shared bats</h2>
<ul>
<li>Write the size on the top of each handle with a marker.</li>
<li>Give one person the job of bringing the bag home. A bat left in a car trunk all summer can dry out and crack.</li>
<li>Replace a worn toe guard before the season starts.</li>
<li>Keep tennis ball bats away from leather ball nets. One session is enough to break one.</li>
</ul>
<p>There is more in our <a href="/usa/guides/cricket-bat-care">bat care guide</a>.</p>
`,
        faq: [
            { question: 'Do you give a discount on team orders?', answer: 'The saving is mostly in delivery. One bat costs {delivery} to deliver, and several bats in one box usually cost less per bat. Send us your list on WhatsApp and we will reply with one total.' },
            { question: 'Can we mix different bats and sizes in one order?', answer: 'Yes. Put every bat and size on one list, and we pack them in one box to one US address.' },
            { question: 'Can a college or company pay by invoice?', answer: 'Ask us before you order and tell us what your purchasing office needs. We will tell you what we can provide.' },
            { question: 'Do you have bats for a youth team?', answer: 'Our bats are 34 to 36 inch, which fits teenagers and adults. For children under about 12, buy junior sizes from a US store and use our size chart to pick them.' },
        ],
        sources: [
            { label: 'Columbia University intramural cricket rules, fall 2018 (PDF)', url: 'https://perec.columbia.edu/sites/default/files/content/Cricket%20Tournament%20Rules%20Fall%202018.pdf' },
            LAW_5,
        ],
    },
    {
        slug: 'cricket-gifts',
        title: 'Cricket Gifts: How to Buy a Bat for Someone in the USA',
        seoTitle: 'Cricket Gifts: Buying a Bat for Someone in the USA',
        description: 'Buying a cricket bat as a gift in the USA? The three things to find out first, which bat to choose, safer small gifts, and when to order.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826391_w.jpg`,
        photoAlt: 'A hand in a red glove holding up a Legacy Edition 1.0 cricket bat beside a lake',
        answer: 'Before you buy a cricket bat as a gift, find out the ball they play with, their height, and whether they are happy with the bat they have. The ball matters most, because a tennis ball bat breaks against a leather ball. If you can’t find out, give a smaller gift or let them pick the bat.',
        published: '2026-12-24',
        content: `
<h2>Three things to find out</h2>
<ol>
<li><strong>The ball.</strong> Look in their kit bag. A red, white or pink ball with a raised seam is leather. A yellow or green fuzzy ball is a tennis ball, and if it feels heavy and hardly gives when you squeeze it, it is a hard tennis ball. A smooth ball covered in electrical tape is a tape ball.</li>
<li><strong>Their height.</strong> Up to about 5 feet 7 inches, choose 35 inch. Taller, choose 36 inch. For a child, use the <a href="/usa/guides/cricket-bat-size-chart">size chart</a>.</li>
<li><strong>The weight they like.</strong> There is often a sticker on the bat they use now, or you can put it on a kitchen scale and use our <a href="/usa/guides/how-heavy-is-a-cricket-bat">weight chart</a>. Stay within an ounce or two of it.</li>
</ol>
<p>If you can’t look without giving the surprise away, ask a teammate.</p>

<h2>Which bat to give</h2>
<table>
<thead><tr><th scope="col">They play with</th><th scope="col">Give</th><th scope="col">Price with delivery</th></tr></thead>
<tbody>
<tr><th scope="row">A tape ball, or in the backyard</th><td>{bat:ak47}</td><td>{delivered:ak47}</td></tr>
<tr><th scope="row">A hard tennis ball</th><td>{bat:knight}</td><td>{delivered:knight}</td></tr>
<tr><th scope="row">A leather ball</th><td>{bat:leather|Our leather ball bat}</td><td>{delivered:leather}</td></tr>
</tbody></table>
[[bats:knight=The one we would wrap. Our best willow, and the most striking artwork we make.;ak47=A good choice for someone who has just started, or for family games.]]
<p>If they play leather ball cricket at a high level, they are probably particular about their bat. Give them the money toward it, or something from the list below.</p>

<h2>Small gifts that are hard to get wrong</h2>
<ul>
<li>A set of bat grips. Every player goes through them.</li>
<li>A dozen hard tennis balls or a box of leather balls, once you know which they use.</li>
<li>A bat cover, or a proper kit bag.</li>
<li>Batting gloves in their size, if they play leather ball cricket.</li>
<li>Tickets to a professional match. Major League Cricket played its 2026 season in June and July.</li>
</ul>

<h2>When to order</h2>
<p>We ship from Srinagar, Kashmir, and mail and customs times vary. For a birthday, Father’s Day, Eid, Diwali or Christmas, message us with the date before you order. If we don’t think it will arrive in time, we will say so.</p>
<p>You can have the bat sent to their address. If you would like a name on it, ask us on WhatsApp first and we will tell you whether we can do it on that bat.</p>

<h2>If it turns out to be the wrong one</h2>
<p>We take back only defective bats, reported within 3 days of delivery. We can’t exchange one because the size or weight was a guess. So please ask us before you buy. Tell us the person’s height and the ball they use, and we will suggest a bat, or tell you if we think another gift would be better.</p>
`,
        faq: [
            { question: 'What is a good gift for someone who plays cricket?', answer: 'If you know which ball they play with and their height, a bat is a great gift. If you don’t, give grips, balls, a kit bag or match tickets, which are much harder to get wrong.' },
            { question: 'What size cricket bat should I buy as a gift for an adult?', answer: 'A 35 inch bat for someone up to about 5 feet 7 inches, and a 36 inch bat for someone taller.' },
            { question: 'What do I buy for a child who wants to start cricket?', answer: 'A bat in the right junior size and a pack of regular tennis balls. A light tennis ball is safe for kids and is how most of them learn. Our own bats are 34 to 36 inch, which is too long for most children under 12.' },
            { question: 'Can you send the bat directly to the person?', answer: 'Yes. Enter their US address at checkout, or give it to us on WhatsApp.' },
        ],
    },
];
