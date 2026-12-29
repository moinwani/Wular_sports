import type { UsaGuide } from '../lib/usaGuides';

/**
 * US guides: bats explained. Plain US English, pounds and inches.
 * Marks in {braces} and [[double brackets]] are explained in src/lib/usaGuides.ts:
 * prices, weights and bat names are filled in from the live catalog, so never
 * type them here.
 */
const PHOTOS = 'assets/images/products/';
const LAW_5 = { label: 'Law 5, The Bat (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-bat' };
const LAW_4 = { label: 'Law 4, The Ball (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-ball' };
const ACL_RULES = { label: 'Atlanta Cricket League, 2025 T20 and F15 rules addendum (PDF)', url: 'https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf' };
const ARCL_RULES = { label: 'ARCL (Seattle area), men’s league rules', url: 'https://arcl.org/Docs/Mens_League_Rules.htm' };

export const BAT_GUIDES: UsaGuide[] = [
    {
        slug: 'how-heavy-is-a-cricket-bat',
        title: 'How Heavy Is a Cricket Bat? Weights in Pounds and Ounces',
        seoTitle: 'How Heavy Is a Cricket Bat? Weight in lb and oz',
        description: 'Cricket bat weights in pounds, ounces and grams for leather ball, hard tennis and tape ball bats, with a conversion chart and how to pick the right weight.',
        photo: `${PHOTOS}legacy-2.0/photo_6078080698049826306_w.jpg`,
        photoAlt: 'Side view of two Legacy Edition 2.0 cricket bats, showing how the wood is thickest low in the blade',
        answer: 'A full-size leather ball cricket bat usually weighs 2 lb 7 oz to 3 lb (1.1 to 1.36 kg). Bats for tennis ball and tape ball cricket are lighter, from about 1 lb 13 oz to 2 lb 7 oz. The Laws of Cricket limit how long, wide and thick a bat can be, but not how much it weighs.',
        published: '2026-12-24',
        content: `
<h2>Cricket bat weights by type</h2>
<table>
<thead><tr><th scope="col">Type of bat</th><th scope="col">Pounds and ounces</th><th scope="col">Grams</th></tr></thead>
<tbody>
<tr><th scope="row">Tape ball and soft tennis ball</th><td>1 lb 13 oz to 2 lb 2 oz</td><td>820 to 950 g</td></tr>
<tr><th scope="row">Hard tennis ball</th><td>2 lb 2 oz to 2 lb 7 oz</td><td>950 to 1,100 g</td></tr>
<tr><th scope="row">Leather ball, adult size</th><td>2 lb 7 oz to 3 lb</td><td>1,100 to 1,360 g</td></tr>
<tr><th scope="row">Wooden baseball bat, for comparison</th><td>About 1 lb 15 oz</td><td>About 880 g</td></tr>
</tbody></table>
<p>So an adult leather ball bat is half a pound to a pound heavier than a typical wooden baseball bat. It has a wide, flat blade, and there is a lot of wood in it. We compare the two in <a href="/usa/guides/cricket-bat-vs-baseball-bat">cricket bat vs baseball bat</a>.</p>

<h2>Conversion chart: pounds, ounces and grams</h2>
<p>Indian and British sellers list bats in different units. Use this to compare them.</p>
<table>
<thead><tr><th scope="col">Pounds and ounces</th><th scope="col">Ounces</th><th scope="col">Grams</th></tr></thead>
<tbody>
<tr><th scope="row">1 lb 14 oz</th><td>30</td><td>850</td></tr>
<tr><th scope="row">2 lb</th><td>32</td><td>907</td></tr>
<tr><th scope="row">2 lb 2 oz</th><td>34</td><td>964</td></tr>
<tr><th scope="row">2 lb 4 oz</th><td>36</td><td>1,021</td></tr>
<tr><th scope="row">2 lb 6 oz</th><td>38</td><td>1,077</td></tr>
<tr><th scope="row">2 lb 8 oz</th><td>40</td><td>1,134</td></tr>
<tr><th scope="row">2 lb 9 oz</th><td>41</td><td>1,162</td></tr>
<tr><th scope="row">2 lb 10 oz</th><td>42</td><td>1,191</td></tr>
<tr><th scope="row">2 lb 12 oz</th><td>44</td><td>1,247</td></tr>
<tr><th scope="row">2 lb 14 oz</th><td>46</td><td>1,304</td></tr>
<tr><th scope="row">3 lb</th><td>48</td><td>1,361</td></tr>
</tbody></table>

<h2>Is there a weight limit?</h2>
<p>No. <a href="https://www.lords.org/mcc/the-laws/the-bat">Law 5</a> sets a maximum length of 38 inches, width of 4.25 inches, depth of 2.64 inches and edge of 1.56 inches. Weight is up to you.</p>

<h2>Weight is not the same as pickup</h2>
<p>Pickup is how heavy a bat feels when you swing it. It depends on where the wood sits. A 2 lb 10 oz bat with its thickest part low in the blade can feel heavier than a 2 lb 12 oz bat with the thickest part near the middle.</p>
<p>That is why a number on a sticker only tells you part of the story. Hold the bat if you can. If you are buying online, ask the seller where the thickest part is.</p>

<h2>What weight should you use?</h2>
<p>Start with the ball, then adjust. If you don’t know which ball you will play with, read <a href="/usa/guides/leather-hard-tennis-or-tape-ball">leather, hard tennis or tape ball</a> first.</p>
<ul>
<li><strong>Lighter end of the range:</strong> new players, teenagers, and batters who cut, pull and place the ball.</li>
<li><strong>Middle:</strong> most adults.</li>
<li><strong>Heavier end:</strong> strong players who drive on the front foot or bat mainly to hit sixes.</li>
</ul>
<p>Then do the ten-second test. Hold the bat straight out in front of you with only your top hand. If the toe drops before ten seconds, the bat is too heavy for you.</p>

<h2>Does a heavier bat hit the ball farther?</h2>
<p>Only if you swing it as fast as a lighter one, and most people can’t. Over a long innings the difference grows as your arms get tired. For a light ball, such as a tennis ball, swing speed matters much more than extra wood.</p>

<h2>Why the same bat comes in a range of weights</h2>
<p>No two pieces of willow weigh the same. We could shave every bat down to one number, but that would make the edges thinner on some of them. So we list a range. If you want one from the light or heavy end, message us before you order.</p>
<p>A bat’s weight also changes a little over its life. A second grip, a thick toe guard or a face sheet adds some, and willow takes in and gives up moisture with the weather.</p>

<h2>Our bats, lightest to heaviest</h2>
[[table:ak47,legacy1,knight,bahubali,legacy2,leather]]
`,
        faq: [
            { question: 'How much does a cricket bat weigh in pounds?', answer: 'An adult leather ball bat usually weighs 2 lb 7 oz to 3 lb. A hard tennis ball bat weighs about 2 lb 2 oz to 2 lb 7 oz, and a tape ball bat about 1 lb 13 oz to 2 lb 2 oz.' },
            { question: 'Is a cricket bat heavier than a baseball bat?', answer: 'Yes, usually. A typical wooden baseball bat weighs about 31 oz (1 lb 15 oz). An adult leather ball cricket bat weighs 39 to 48 oz (2 lb 7 oz to 3 lb).' },
            { question: 'Is a 3 lb cricket bat too heavy?', answer: 'For most players, yes. It suits strong batters who hit straight. If you can’t hold it out in your top hand for ten seconds, choose something lighter.' },
            { question: 'What is a lightweight cricket bat?', answer: 'For leather ball cricket, anything under about 2 lb 9 oz counts as light. For tennis ball cricket, under about 2 lb 2 oz. Our lightest bat is the {bat:ak47}, at {weight:ak47}.' },
            { question: 'What is the best bat weight for a teenager?', answer: 'The lightest one that suits the ball. For a leather ball, about 2 lb 7 oz or less in the right size. For a hard tennis ball, about 2 lb 2 oz. Size matters too, so check the height chart first.' },
        ],
        sources: [LAW_5],
    },
    {
        slug: 'cricket-bat-size-chart',
        title: 'Cricket Bat Size Chart in Feet and Inches, for Kids and Adults',
        seoTitle: 'Cricket Bat Size Chart in Feet and Inches',
        description: 'Cricket bat size chart by height in feet and inches, with ages and bat lengths from size 1 to Long Handle, and three ways to check the fit at home.',
        photo: `${PHOTOS}legacy-2.0/photo_6078080698049826303_w.jpg`,
        photoAlt: 'Two Legacy Edition 2.0 cricket bats side by side, one fitted with a yellow toe guard',
        answer: 'Choose a cricket bat by height. Children up to 5 feet 4 inches use sizes 1 to 6, which run from about 25 to 31.5 inches long. Players from 5 feet 4 to 5 feet 6 use Harrow. Most adults use Short Handle, the standard full size, and players over 6 feet 2 use Long Handle.',
        published: '2026-12-24',
        content: `
<h2>Cricket bat size chart</h2>
<table>
<thead><tr><th scope="col">Bat size</th><th scope="col">Player’s height</th><th scope="col">Usual age</th><th scope="col">Bat length</th></tr></thead>
<tbody>
<tr><th scope="row">Size 1</th><td>Up to 4 ft 3 in</td><td>4 to 5</td><td>25 in</td></tr>
<tr><th scope="row">Size 2</th><td>4 ft 3 in to 4 ft 6 in</td><td>6 to 7</td><td>27.5 in</td></tr>
<tr><th scope="row">Size 3</th><td>4 ft 6 in to 4 ft 9 in</td><td>8 to 9</td><td>28.5 in</td></tr>
<tr><th scope="row">Size 4</th><td>4 ft 9 in to 4 ft 11 in</td><td>9 to 11</td><td>29.5 in</td></tr>
<tr><th scope="row">Size 5</th><td>4 ft 11 in to 5 ft 2 in</td><td>10 to 12</td><td>30.5 in</td></tr>
<tr><th scope="row">Size 6</th><td>5 ft 2 in to 5 ft 4 in</td><td>11 to 13</td><td>31.5 in</td></tr>
<tr><th scope="row">Harrow</th><td>5 ft 4 in to 5 ft 6 in</td><td>12 to 14</td><td>32.5 in</td></tr>
<tr><th scope="row">Short Handle (full size)</th><td>5 ft 6 in to 6 ft 2 in</td><td>15 and up</td><td>33.5 in</td></tr>
<tr><th scope="row">Long Handle or Long Blade</th><td>Over 6 ft 2 in</td><td>Adults</td><td>34 to 34.5 in</td></tr>
</tbody></table>
<p>Go by height, not age. Makers cut their sizes slightly differently, so treat the lengths as a guide and check the listing.</p>

<h2>Sizes for tennis ball bats</h2>
<p>Bats for hard tennis and tape ball cricket are usually sold by length in inches instead of by the names above. Ours come in two lengths:</p>
<table>
<thead><tr><th scope="col">Your height</th><th scope="col">Bat length</th></tr></thead>
<tbody>
<tr><th scope="row">Up to about 5 ft 7 in</th><td>35 inch</td></tr>
<tr><th scope="row">Taller than 5 ft 7 in</th><td>36 inch, or 35 inch if you like a quicker bat</td></tr>
</tbody></table>
<p>The {bat:ak47} is made in 35 inch only. {bat:legacy1}, {bat:bahubali}, {bat:legacy2} and {bat:knight} come in both. {bat:leather|Our leather ball bat} is 34 inch.</p>

<h2>Three ways to check the fit at home</h2>
<ol>
<li><strong>Standing.</strong> Put on the shoes you play in and stand the bat on its toe beside your leg. The top of the handle should reach about the top of your thigh.</li>
<li><strong>In your stance.</strong> Take your batting stance with the bat tapping the ground. Your eyes should be level and your back only slightly bent. If you are hunched over, the bat is too short. If the handle pushes into your stomach, it is too long.</li>
<li><strong>One hand.</strong> Hold the bat out in your top hand for ten seconds. If you can’t, it is too long or too heavy.</li>
</ol>

<h2>Buying for a child</h2>
<p>Please don’t buy a bat for them to grow into. A child with a bat that is too long holds it halfway down the handle, swings across the line and gets tired. One size too small does less harm than one size too big.</p>
<p>For children just starting, a junior bat and a regular tennis ball are enough. Our own bats are 34 to 36 inch, so they are too long for most children under 12. Buy a junior size from a US cricket store and use the chart above.</p>
<p>If the bat is a present, our <a href="/usa/guides/cricket-gifts">cricket gift guide</a> lists what else to find out first.</p>

<h2>Size and weight are separate choices</h2>
<p>Two bats of the same length can differ by half a pound. Once you have the size, choose the weight by the ball and the way you bat. Our guide to <a href="/usa/guides/how-heavy-is-a-cricket-bat">cricket bat weights</a> has the numbers in pounds and ounces, and if this is your first bat, start with <a href="/usa/guides/best-cricket-bat-for-beginners">the best bats for beginners</a>.</p>

<h2>How to measure your height for a bat</h2>
<p>Stand against a wall without shoes, put a book flat on your head, mark the wall and measure from the floor. If you land on the line between two sizes, take the smaller one if you are still learning, and the larger one if you are strong for your height.</p>

<h2>Is there a maximum length?</h2>
<p>Yes. The <a href="https://www.lords.org/mcc/the-laws/the-bat">Laws of Cricket</a> allow a bat of up to 38 inches, handle included. Almost every bat on sale is shorter than that.</p>
`,
        faq: [
            { question: 'What size cricket bat do I need if I am 5 feet 10 inches?', answer: 'A full-size Short Handle bat for leather ball cricket. For tennis ball cricket, a 36 inch bat, or 35 inch if you prefer a quicker one.' },
            { question: 'What size cricket bat for a 10-year-old?', answer: 'Usually size 4 or 5, depending on height. A child of 4 ft 9 in to 4 ft 11 in needs size 4, and one of 4 ft 11 in to 5 ft 2 in needs size 5.' },
            { question: 'What does Harrow mean on a cricket bat?', answer: 'It is the size between junior and full size, for players of about 5 ft 4 in to 5 ft 6 in. It is about 32.5 inches long.' },
            { question: 'What is the difference between Short Handle and Long Handle?', answer: 'Short Handle is the standard adult size. A Long Handle bat has a longer handle for players over about 6 ft 2 in. A Long Blade bat gets its extra length in the blade instead.' },
        ],
        sources: [LAW_5],
    },
    {
        slug: 'kashmir-willow-vs-english-willow',
        title: 'Kashmir Willow vs English Willow: Which Should You Buy in the USA?',
        seoTitle: 'Kashmir Willow vs English Willow: US Guide',
        description: 'Kashmir willow or English willow? Weight, rebound, durability and US prices compared, who each one suits, and how to tell them apart before you pay.',
        photo: `${PHOTOS}leather-bat/IMG_3629.JPG`,
        photoAlt: 'Front of two Kashmir willow leather ball bats, showing the grains on the bare face',
        answer: 'English willow is lighter and has more rebound, so strong players choose it for leather ball matches. Kashmir willow is denser, stands up better to worn balls and rough pitches, and costs far less. For a first bat, college cricket, nets and all tennis ball cricket, buy Kashmir willow.',
        published: '2026-12-24',
        content: `
<p>We make Kashmir willow bats, so we have a side in this. We have tried to be fair, and we say below when English willow is the better buy.</p>

<h2>The differences at a glance</h2>
<table>
<thead><tr><th scope="col"></th><th scope="col">Kashmir willow</th><th scope="col">English willow</th></tr></thead>
<tbody>
<tr><th scope="row">Weight</th><td>Denser, so a little heavier for the same size</td><td>Lighter for the same size</td></tr>
<tr><th scope="row">Rebound off the face</th><td>Good</td><td>Better, most of all on well-timed shots</td></tr>
<tr><th scope="row">Wear</th><td>Hard surface that resists dents</td><td>Softer surface that needs more care</td></tr>
<tr><th scope="row">Color</th><td>Light brown, sometimes reddish</td><td>Pale, close to white</td></tr>
<tr><th scope="row">US price, December 2026</th><td>$55 to $90 for most leather ball bats</td><td>From about $110 to more than $1,000</td></tr>
<tr><th scope="row">Best for</th><td>First bats, club and college games, nets, tennis ball cricket</td><td>Regular leather ball matches at a good level</td></tr>
</tbody></table>

<h2>They are the same kind of tree</h2>
<p>Bats from both places are made from <a href="https://india.mongabay.com/2024/06/kashmiri-willow-bats-swing-for-recognition-amid-quality-concerns/">the same white willow, Salix alba var. caerulea</a>. What differs is where and how it grows. In the same report, researchers in Kashmir say their willow measures up to the English kind. Sellers and players usually describe Kashmir willow as heavier and firmer, and that matches what we see in our workshop.</p>

<h2>Which one should you buy?</h2>
<table>
<thead><tr><th scope="col">You are</th><th scope="col">Buy</th></tr></thead>
<tbody>
<tr><th scope="row">New to leather ball cricket</th><td>Kashmir willow</td></tr>
<tr><th scope="row">Playing college or weekend club cricket</th><td>Kashmir willow now, English willow when you outgrow it</td></tr>
<tr><th scope="row">Scoring runs every week in a strong league</th><td>English willow for matches, Kashmir willow for nets</td></tr>
<tr><th scope="row">Playing hard tennis or tape ball cricket</th><td>Kashmir willow. The ball is too light to show what English willow can do</td></tr>
<tr><th scope="row">Buying for a team bag</th><td>Kashmir willow, because shared bats take a beating</td></tr>
</tbody></table>
<p>US pitches are one more reason to think about it. Many are matting or artificial turf over a hard base, which roughens a leather ball quickly. A rough ball marks soft willow.</p>

<h2>When to move up to English willow</h2>
<p>Three signs tell you it is time:</p>
<ul>
<li>You play leather ball cricket most weekends of the season.</li>
<li>You hit the middle of the bat more often than not.</li>
<li>You can spend $200 or more and still keep your old bat for nets.</li>
</ul>
<p>If only one of these is true, stay with Kashmir willow for another season. See what each price buys in <a href="/usa/guides/cricket-bat-prices">cricket bat prices in the USA</a>.</p>

<h2>How to tell them apart before you pay</h2>
<ul>
<li><strong>Look at the bare face.</strong> English willow is paler. Kashmir willow is browner, and the grains are often less regular.</li>
<li><strong>Check the price.</strong> A new adult bat sold as English willow for well under $100 deserves some questions.</li>
<li><strong>Be careful with covered faces.</strong> A printed or colored sheet over the face hides the wood. Ask for a photo without it.</li>
<li><strong>Read the exact words.</strong> “Premium willow” is not a type of willow.</li>
</ul>

<h2>Do you look after them differently?</h2>
<p>Hardly. Both need knocking in before a leather ball, a light coat of raw linseed oil when the face looks dry, and a cool, dry place to live. English willow dents more easily, so it needs a longer knocking in. See <a href="/usa/guides/cricket-bat-care">how to look after a bat in the US climate</a>.</p>

<p>Weight, size and shape matter as much as the type of willow. We cover them in <a href="/usa/guides/how-to-choose-a-leather-ball-bat">how to choose a leather ball bat</a>.</p>

<h2>Our Kashmir willow bats</h2>
[[bats:leather=For leather ball cricket. Grade A+ with 5 to 12 clear grains and no scoop.;knight=For hard tennis balls. Made from the best 3% of our willow and pressed five times.;legacy1=For hard tennis balls, and our lowest price for that ball.]]
`,
        faq: [
            { question: 'Is Kashmir willow good for leather ball cricket?', answer: 'Yes, for club, school and college cricket and for nets. It is dense and lasts well. Players in top leagues usually prefer English willow because it is lighter and has more rebound.' },
            { question: 'Is English willow worth it for a beginner?', answer: 'Usually not. You won’t feel the difference until you time the ball well, and mishits off the edge and toe can damage a softer, more expensive bat.' },
            { question: 'Which lasts longer, Kashmir or English willow?', answer: 'With the same care and use, Kashmir willow usually takes more punishment because the surface is harder. A well-kept English willow bat can also last for years.' },
            { question: 'Is Kashmir willow heavier than English willow?', answer: 'Usually a little, for a bat of the same size and shape, because the wood is denser. Our leather ball bat weighs {weight:leather}.' },
        ],
        sources: [
            { label: 'Kashmiri willow bats swing for recognition amid quality concerns (Mongabay India)', url: 'https://india.mongabay.com/2024/06/kashmiri-willow-bats-swing-for-recognition-amid-quality-concerns/' },
            { label: 'Baz’s bat guide: materials (Kent Cricket), on English willow grades', url: 'https://www.kentcricket.co.uk/news/bazs-bat-guide-materials-its-all-in-the-grades/' },
        ],
    },
    {
        slug: 'scoop-cricket-bats',
        title: 'Scoop Cricket Bats Explained: What the Scoop Does and Who Should Use One',
        seoTitle: 'Scoop Cricket Bats Explained: Are They Better?',
        description: 'What a scoop does to a cricket bat, the main types, whether scoop bats are allowed in US leagues, and why you should not use one with a leather ball.',
        photo: `${PHOTOS}ak47-honeycomb/IMG_7837.JPG`,
        photoAlt: 'Close-up of the honeycomb scoop on the back of the AK-47 Edition, with long grooves and round holes',
        answer: 'A scoop is wood cut out of the back of a cricket bat. It makes the bat lighter to swing while the edges stay thick. Scoop bats suit hard tennis, soft tennis and tape ball cricket. For leather ball cricket, use a bat with a full back, because the heavier ball can break a scooped one.',
        published: '2026-12-24',
        content: `
<h2>What the scoop does</h2>
<p>A tennis ball weighs far less than a leather one, so a bat for it doesn’t need a thick spine down the back. Taking that wood out does two things:</p>
<ul>
<li>The bat comes through faster, because there is less of it to move.</li>
<li>More of the weight that is left sits at the edges, so the bat twists less when you miss the middle.</li>
</ul>
<p>What it does not do is add power by itself. A scoop helps you hit farther only because you can swing the bat faster.</p>

<h2>Types of scoop</h2>
<table>
<thead><tr><th scope="col">Scoop</th><th scope="col">What it looks like</th><th scope="col">Our bat</th></tr></thead>
<tbody>
<tr><th scope="row">Ramp</th><td>One long, shallow hollow. The lightest touch of all, so more wood stays in the blade</td><td>{bat:legacy2}</td></tr>
<tr><th scope="row">Scoop with drilled shoulders</th><td>A long hollow, plus round holes up by the shoulders</td><td>{bat:legacy1}</td></tr>
<tr><th scope="row">Full scooped back</th><td>Deep hollows running most of the way down the blade</td><td>{bat:bahubali}</td></tr>
<tr><th scope="row">Arch, with drilled back</th><td>An arch shape at the top and round holes above and below</td><td>{bat:knight}</td></tr>
<tr><th scope="row">Honeycomb</th><td>Narrow grooves and round holes with thin walls of wood between them</td><td>{bat:ak47}</td></tr>
</tbody></table>

<h2>Scoop or no scoop?</h2>
<table>
<thead><tr><th scope="col"></th><th scope="col">Scoop bat</th><th scope="col">Full-back bat</th></tr></thead>
<tbody>
<tr><th scope="row">Typical weight</th><td>1 lb 13 oz to 2 lb 7 oz</td><td>2 lb 7 oz to 3 lb</td></tr>
<tr><th scope="row">Swing</th><td>Fast</td><td>Slower, steadier</td></tr>
<tr><th scope="row">Tennis and tape balls</th><td>Yes</td><td>Works, but heavier than you need</td></tr>
<tr><th scope="row">Leather ball</th><td>No</td><td>Yes</td></tr>
</tbody></table>

<h2>Are scoop bats allowed in US leagues?</h2>
<p>We don’t know of a US league that bans the scoop itself. What some leagues limit is size, and that is where many scoop bats fail.</p>
<p>The <a href="https://www.lords.org/mcc/the-laws/the-bat">official limits</a> are 4.25 inches wide, 2.64 inches deep and 1.56 inches at the edges. The <a href="https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf">Atlanta Cricket League</a> wrote them into its 2025 rules. The <a href="https://arcl.org/Docs/Mens_League_Rules.htm">ARCL</a>, in the Seattle area, asks only for wooden bats. Our tennis ball bats have edges of 40 to 52 mm (1.57 to 2.05 inches), so they are at or over the official edge limit, and most are over the width limit too.</p>
<p>Read your league’s rules, or ask your captain, before you buy a scoop bat from anyone. We list <a href="/usa/guides/tennis-ball-cricket-leagues">US leagues by area</a> with links to their websites.</p>

<h2>Our scoop bats compared</h2>
[[table:legacy2,legacy1,bahubali,knight,ak47]]
<h2>Which scoop for which ball?</h2>
<p>The lighter the ball, the more wood you can take out. For regular tennis balls and light tape, go for a deep scoop such as the honeycomb. We explain that choice in <a href="/usa/guides/best-tape-ball-bat">the best bat for tape ball</a>. For a hard tennis ball, you want enough wood left behind the sweet spot to take the hit, so a ramp or a scoop with drilled shoulders is safer. See <a href="/usa/guides/best-hard-tennis-bat">hard tennis bats</a>.</p>
<h2>Our suggestions</h2>
[[bats:legacy1=A good first scoop bat for hard tennis balls. The drilled shoulders make it quick to pick up.;legacy2=For players who are not sure about scoops. The ramp is shallow, so it feels closest to a full bat.;ak47=The most scoop we make, for light balls only.]]
`,
        faq: [
            { question: 'Do scoop bats hit the ball farther?', answer: 'They can, because a lighter bat is easier to swing fast. The scoop does not add power by itself. If you swing a full bat just as fast, you will hit it just as far.' },
            { question: 'Can I use a scoop bat with a leather ball?', answer: 'No. A leather ball weighs 5.5 to 5.75 oz and is very hard. It can crack a tennis ball bat where the wood has been cut out of the back.' },
            { question: 'Which scoop is best?', answer: 'For a light tape ball, a honeycomb scoop, because it saves the most weight. For a hard tennis ball, a ramp or a scoop with drilled shoulders, which leave more wood in the blade.' },
            { question: 'Are scoop bats weaker?', answer: 'Against the ball they are made for, no. They crack when they are used with a heavier ball or left somewhere hot and dry.' },
        ],
        sources: [LAW_5, ACL_RULES, ARCL_RULES],
    },
    {
        slug: 'cricket-bat-vs-baseball-bat',
        title: 'Cricket Bat vs Baseball Bat: 7 Differences That Matter',
        seoTitle: 'Cricket Bat vs Baseball Bat: 7 Differences',
        description: 'Cricket bat vs baseball bat: shape, size limits, weight, wood, handle, swing and care compared, and whether you can play cricket with a baseball bat.',
        photo: `${PHOTOS}leather-bat/IMG_3479.JPG`,
        photoAlt: 'Front of a Wular Sports leather ball cricket bat leaning against a stone wall, showing the flat face',
        answer: 'A cricket bat has a flat face up to 4.25 inches wide, is made of willow with a cane handle, and weighs about 2 lb 7 oz to 3 lb for adult leather ball cricket. A baseball bat is round, no more than 2.61 inches across in the majors, is cut from one piece of hard wood, and weighs about 2 lb.',
        published: '2026-12-24',
        content: `
<h2>The two bats side by side</h2>
<table>
<thead><tr><th scope="col"></th><th scope="col">Cricket bat</th><th scope="col">Baseball bat (MLB rules)</th></tr></thead>
<tbody>
<tr><th scope="row">Shape</th><td>Flat face, ridge on the back</td><td>Round</td></tr>
<tr><th scope="row">Widest part allowed</th><td>4.25 in</td><td>2.61 in</td></tr>
<tr><th scope="row">Longest allowed</th><td>38 in</td><td>42 in</td></tr>
<tr><th scope="row">Usual length</th><td>33 to 36 in</td><td>33 to 36 in</td></tr>
<tr><th scope="row">Usual weight</th><td>39 to 48 oz</td><td>About 31 oz</td></tr>
<tr><th scope="row">Material</th><td>Willow blade, cane handle</td><td>One piece of solid wood</td></tr>
<tr><th scope="row">Ball it hits</th><td>5.5 to 5.75 oz</td><td>5 to 5.25 oz</td></tr>
</tbody></table>
<p>The limits come from <a href="https://www.lords.org/mcc/the-laws/the-bat">Law 5 of cricket</a> and <a href="https://baseballrulesacademy.com/official-rule/mlb/3-02-1-10-bat/">baseball’s Rule 3.02</a>.</p>

<h2>1. A flat face against a round barrel</h2>
<p>A cricket batter has to keep the ball out of the stumps as well as hit it, and can hit it in any direction. A flat, wide face makes it possible to block, to guide the ball behind you, or to roll it along the ground. A round bat is made for one job, which is hitting the ball hard.</p>
<h2>2. Weight</h2>
<p>An adult cricket bat is half a pound to a pound heavier. It feels less heavy than you would expect, because you hold it upright and let it swing down like a pendulum for many shots. Tennis ball cricket bats are lighter, at about 1 lb 13 oz to 2 lb 7 oz. Here are <a href="/usa/guides/how-heavy-is-a-cricket-bat">all the weights</a>.</p>
<h2>3. Wood</h2>
<p>Cricket bats are made of willow, which is light and dents instead of splitting. Baseball bats use harder woods such as maple, ash and birch. Metal bats are common in youth and college baseball. In cricket the blade has to be wood.</p>
<h2>4. The handle</h2>
<p>A cricket bat has a separate cane handle, glued into the blade in a V-shaped joint and covered with a rubber grip. The cane bends slightly and takes some of the shock. A wooden baseball bat is one piece with a knob at the end.</p>
<h2>5. The swing</h2>
<p>In baseball you swing across at a ball in the air. In cricket the ball usually bounces first. You swing down and through the line for a low ball, and across for a high one.</p>
<h2>6. Running</h2>
<p>You drop a baseball bat and run. In cricket you take the bat with you, and stretching it over the line at the end of the run counts as being safe.</p>
<h2>7. Getting it ready</h2>
<p>A baseball bat is ready out of the wrapper. A new leather ball cricket bat has to be oiled and knocked in with a mallet for hours first, unless the maker has done it. Ours are.</p>

<h2>Can you play cricket with a baseball bat?</h2>
<p>In the backyard with a tennis ball, sure. You will miss more often, and you won’t be able to block. In a match, no. A cricket bat needs a separate handle and a wooden blade that fits the size limits.</p>
<p>If you come from baseball and want to try cricket, a light tennis ball bat is the easiest place to start. Read <a href="/usa/guides/cricket-for-baseball-players">cricket for baseball players</a> first.</p>
[[bats:ak47=The closest in weight to a baseball bat. For tennis balls and light tape balls.;legacy1=For hard tennis balls, which most tennis ball leagues use.]]
`,
        faq: [
            { question: 'Which is heavier, a cricket bat or a baseball bat?', answer: 'A cricket bat. An adult leather ball bat weighs 39 to 48 oz (2 lb 7 oz to 3 lb), and a typical wooden baseball bat about 31 oz.' },
            { question: 'Why is a cricket bat flat?', answer: 'Because a cricket batter needs to block and steer the ball as well as hit it hard. A flat face gives control in every direction and makes it easier to stop a ball that is heading for the stumps.' },
            { question: 'Which ball is harder, a cricket ball or a baseball?', answer: 'Both are hard enough to hurt you. A men’s cricket ball weighs 5.5 to 5.75 oz, and a baseball 5 to 5.25 oz. A cricket ball has a raised seam and usually bounces before it reaches the batter.' },
            { question: 'Are metal cricket bats legal?', answer: 'No. The Laws of Cricket say the blade must be made of wood.' },
        ],
        sources: [
            LAW_5, LAW_4,
            { label: 'Rule 3.02, The Bat (Baseball Rules Academy)', url: 'https://baseballrulesacademy.com/official-rule/mlb/3-02-1-10-bat/' },
            { label: 'Rule 3.01, The Ball (Baseball Rules Academy)', url: 'https://baseballrulesacademy.com/official-rule/mlb/3-01-the-ball/' },
        ],
    },
    {
        slug: 'leather-hard-tennis-or-tape-ball',
        title: 'Leather, Hard Tennis or Tape Ball: Which Cricket Bat Do You Need?',
        seoTitle: 'Leather, Hard Tennis or Tape Ball Cricket Bat?',
        description: 'Every kind of cricket ball played in the USA, how to tell them apart, what each one weighs, and which bat to use so you don’t break it on day one.',
        photo: `${PHOTOS}ak47-honeycomb/IMG_7836.JPG`,
        photoAlt: 'Five AK-47 Edition bats lying side by side, showing the back and the edges',
        answer: 'The ball decides the bat. A leather ball needs a full-back willow bat of about 2 lb 7 oz to 3 lb. A hard tennis ball needs a pressed, scooped bat with thick edges. A regular tennis ball, with or without a layer of tape, needs a light bat of about 2 lb. Ask your group which ball they use before you buy.',
        published: '2026-12-24',
        content: `
<h2>The balls people play with in the USA</h2>
<table>
<thead><tr><th scope="col">Ball</th><th scope="col">Weight</th><th scope="col">How to recognize it</th><th scope="col">Bat</th></tr></thead>
<tbody>
<tr><th scope="row">Leather, also called hard ball or season ball</th><td>5.5 to 5.75 oz</td><td>Red, white or pink, shiny, with a raised seam</td><td>{bat:leather|Full-back leather ball bat}</td></tr>
<tr><th scope="row">Hard tennis, also called heavy tennis</th><td>About 4 to 5 oz</td><td>Fuzzy like a tennis ball, but heavy, and hardly gives when squeezed</td><td>{bat:legacy1} or another <a href="/usa/hard-tennis-bats">hard tennis bat</a></td></tr>
<tr><th scope="row">Tape ball, two or more layers</th><td>Heavier with each layer</td><td>Smooth electrical tape all over, hard to squeeze</td><td>A <a href="/usa/hard-tennis-bats">hard tennis bat</a></td></tr>
<tr><th scope="row">Tape ball, one layer</th><td>A little over 2 oz</td><td>Smooth electrical tape, still springy</td><td>{bat:ak47}</td></tr>
<tr><th scope="row">Regular tennis ball</th><td>About 2 oz</td><td>The kind you play tennis with</td><td>{bat:ak47}</td></tr>
</tbody></table>
<p>That leather ball weight is for <a href="https://www.lords.org/mcc/the-laws/the-ball">men’s cricket</a>. Women and juniors play with slightly smaller, lighter balls. Since October 2026 the Laws of Cricket call them <a href="https://www.lords.org/getmedia/72990a68-98cd-4c6e-89ac-a2dce54533ad/Ten-major-changes-to-Laws-for-2026-edition_5.pdf">Size 2 and Size 3</a>.</p>

<h2>What goes wrong with the wrong bat</h2>
<ul>
<li><strong>Tennis bat, leather ball.</strong> The blade can crack in the first session. That is damage from the wrong ball, not a defect, so we can’t take the bat back.</li>
<li><strong>Light bat, hard tennis ball.</strong> The face dents and the toe splits after a few games.</li>
<li><strong>Leather ball bat, tennis ball.</strong> Nothing breaks. You are just late on everything.</li>
</ul>

<h2>What US leagues use</h2>
<ul>
<li><strong>Atlanta:</strong> the <a href="https://www.atlantacricketleague.org/">Atlanta Cricket League</a> plays with hard tennis balls.</li>
<li><strong>Seattle area:</strong> the <a href="https://arcl.org/Pages/Content/AboutUs.aspx">ARCL</a> plays tennis ball cricket, eight players a side.</li>
<li><strong>Boston area and New England:</strong> there are about as many <a href="https://www.communityadvocate.com/?p=262222">tennis ball teams as leather ball teams</a>.</li>
<li><strong>Chicago area:</strong> <a href="https://cricclubs.com/CASOCricketLeague/viewClub.do?clubId=491">CASO</a> has leather ball, tape ball and heavy tennis ball cricket.</li>
<li><strong>Houston:</strong> tape ball is a big part of <a href="https://www.thestar.com.my/sport/cricket/2026/06/28/cricket-houstons-cricket-boom-aims-to-follow-in-soccers-footsteps">youth cricket there</a>.</li>
</ul>
<p>We list more in <a href="/usa/guides/tennis-ball-cricket-leagues">tennis ball cricket leagues in the USA</a>.</p>

<h2>If you play more than one kind</h2>
<p>Between a light tennis ball and a hard one, buy for the hard one. A hard tennis bat also plays light balls well, so one bat covers all tennis and tape ball cricket. A leather ball bat is a separate purchase. No bat is good at both.</p>

<h2>Safety gear changes with the ball too</h2>
<p>You need nothing special for a light tennis ball. For a hard tennis ball, most players wear an athletic cup, and some wear gloves. For a leather ball you need a helmet, pads, gloves and a cup every time, including in the nets. The <a href="/usa/guides/cricket-gear-checklist">gear checklist</a> has the details.</p>

<h2>One bat for each ball</h2>
[[bats:leather=For a leather ball. Full back, knocked in and oiled.;legacy1=For a hard tennis ball or a heavily taped ball.;ak47=For a regular tennis ball or a single layer of tape.]]
`,
        faq: [
            { question: 'What is the difference between a tennis ball bat and a leather ball bat?', answer: 'A tennis ball bat is lighter, scooped at the back and wider at the edges. A leather ball bat has a full back and weighs about 2 lb 7 oz to 3 lb. The first is built for speed, the second to survive a much heavier ball.' },
            { question: 'Can one bat be used for hard tennis and tape ball?', answer: 'Yes. A hard tennis bat works for both. If you only ever play with a light tape ball, a lighter bat is quicker and costs less.' },
            { question: 'What ball do most US leagues use?', answer: 'It varies by city. In matches scored on the CricHeroes app from January to August 2025, almost all games in Fremont and most in Dallas used a tennis ball, and most games in San Jose used a leather ball.' },
            { question: 'Is a heavy tennis ball the same as a hard tennis ball?', answer: 'Yes. Sellers and leagues use both names for a tennis-style cricket ball of about 4 to 5 oz with a thick rubber core.' },
        ],
        sources: [
            LAW_4,
            { label: 'Top cities with grassroots cricket matches in the USA (CricHeroes)', url: 'https://blog.cricheroes.com/grassroots-cricket-usa-top-cities/' },
            { label: 'Atlanta Cricket League', url: 'https://www.atlantacricketleague.org/' },
            { label: 'About ARCL', url: 'https://arcl.org/Pages/Content/AboutUs.aspx' },
        ],
    },
    {
        slug: 'cricket-bat-care',
        title: 'How to Take Care of a Cricket Bat in the US Climate',
        seoTitle: 'Cricket Bat Care in the US: Oil, Heat and Storage',
        description: 'How to look after a cricket bat in the USA: oiling, drying, hot cars, humid summers, dry winters, off-season storage, and what to do about cracks.',
        photo: `${PHOTOS}legacy-2.0/photo_6078080698049826305_w.jpg`,
        photoAlt: 'The toe of a Legacy Edition 2.0 cricket bat fitted with a yellow toe guard',
        answer: 'Keep the bat indoors at room temperature and out of the car. Wipe it dry after every game and leave the toe guard on. Rub a teaspoon of raw linseed oil into the bare face, edges and toe two or three times a season, or when the wood looks pale and dry. Stop playing with it if a crack starts to open.',
        published: '2026-12-24',
        content: `
<h2>After every game</h2>
<ol>
<li>Wipe off mud and grass with a dry cloth. If it needs water, use a barely damp cloth and dry the wood right away.</li>
<li>Look at the toe. Damp gets in there first and makes the wood swell.</li>
<li>Take the bat into the house. Don’t leave it in the bag in the garage.</li>
</ol>

<h2>The car is the worst place for it</h2>
<p>On a day when the high was 80°F, the National Weather Service measured <a href="https://nws.weather.gov/blog/nwsdesmoines/2014/06/06/iowa-heat-awareness-day-june-5-2014-2/">117°F inside a parked car</a>. Heat like that dries willow quickly, and dry willow cracks. It can also soften the glue in the handle joint. If you go to work before a game, take the bat in with you.</p>
<p>Flying with it instead? It has to go in a checked bag. Here is <a href="/usa/guides/cricket-bat-on-a-plane">how to pack a cricket bat for a flight</a>.</p>

<h2>How to oil a bat</h2>
<ol>
<li>Buy <strong>raw</strong> linseed oil. Many US hardware stores sell “boiled” linseed oil as well, which has drying agents added. Read the can and leave that one on the shelf.</li>
<li>Put about a teaspoon on a soft cloth and rub it into the bare face, the edges and the toe.</li>
<li>Keep it off the handle, the V-shaped joint at the top of the blade, and the stickers.</li>
<li>Lay the bat flat, face up, overnight. Wipe off anything still wet in the morning.</li>
</ol>
<p>If your bat has a clear sheet on the face, oil only the wood that is showing. More oil is not better. It makes the bat heavy and dull.</p>
<p><strong>Be careful with the cloth.</strong> A rag with linseed oil on it can heat up and catch fire if it is left crumpled in a pile. Spread it out flat outdoors until it is dry, then throw it away.</p>

<h2>What to watch for where you live</h2>
<table>
<thead><tr><th scope="col">Climate</th><th scope="col">Main risk</th><th scope="col">What to do</th></tr></thead>
<tbody>
<tr><th scope="row">Hot and dry: Arizona, Nevada, inland California</th><td>The face dries out and cracks</td><td>Check the color of the face every month. Oil it when it looks pale</td></tr>
<tr><th scope="row">Hot and humid: Florida, the Gulf Coast, the Southeast</th><td>The toe takes in water and swells</td><td>Dry the bat after every game. Don’t seal it in plastic</td></tr>
<tr><th scope="row">Cold winters: the Midwest and Northeast</th><td>Heated indoor air is dry, and garages are cold and damp</td><td>Oil it lightly in the fall and keep it in a bedroom closet, away from vents and radiators</td></tr>
<tr><th scope="row">Wet: the Pacific Northwest</th><td>Damp grass and wet matting</td><td>Keep the toe guard on and carry a dry towel</td></tr>
</tbody></table>

<h2>Putting it away for the winter</h2>
<ol>
<li>Clean it and let it dry for a day.</li>
<li>Rub in a light coat of oil.</li>
<li>Put it in its cover and lay it flat, or stand it on its handle, in a closet you use.</li>
<li>In spring, look it over, oil it lightly if the face is dry, and hit an old ball for twenty minutes before you face a new one.</li>
</ol>

<h2>Which cracks matter?</h2>
<ul>
<li><strong>Fine lines on the face:</strong> normal. Keep playing.</li>
<li><strong>Small cracks on the edge:</strong> put bat tape around the blade over the crack and carry on.</li>
<li><strong>A crack at the toe, or one that opens when you press it:</strong> stop. It needs glue and a clamp, or a repair by someone who works on bats.</li>
<li><strong>A loose or clicking handle:</strong> stop, and message whoever made the bat.</li>
</ul>

<h2>Three things that ruin good bats</h2>
<ul>
<li>Using a tennis ball bat with a leather ball. If you are not sure what yours is, see <a href="/usa/guides/leather-hard-tennis-or-tape-ball">which bat goes with which ball</a>.</li>
<li>Banging the toe on concrete while you wait for the bowler. Tap it gently or rest it on your shoe.</li>
<li>Facing a brand new ball with a bat that hasn’t been knocked in. Our bats arrive knocked in and oiled.</li>
</ul>
`,
        faq: [
            { question: 'How often should I oil a cricket bat?', answer: 'Two or three light coats a season is enough for most bats. Oil it when the bare face looks pale and dry, and once before you store it for the winter. About a teaspoon of raw linseed oil is plenty.' },
            { question: 'Can I use olive oil or vegetable oil on a cricket bat?', answer: 'No. Cooking oils don’t dry properly and can go bad in the wood. Use raw linseed oil or an oil sold for cricket bats.' },
            { question: 'Can I leave my cricket bat in the car?', answer: 'No. A parked car gets far hotter than the air outside. The heat dries out the willow and can loosen the glue in the handle.' },
            { question: 'Do tennis ball bats need oil?', answer: 'A little, if the face is bare wood. One or two light coats a season is enough. If the face is polished or covered, don’t oil it.' },
        ],
        sources: [
            { label: 'Heat inside a parked car (National Weather Service, Des Moines)', url: 'https://nws.weather.gov/blog/nwsdesmoines/2014/06/06/iowa-heat-awareness-day-june-5-2014-2/' },
        ],
    },
];
