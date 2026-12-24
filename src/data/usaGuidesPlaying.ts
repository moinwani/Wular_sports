import type { UsaGuide } from '../lib/usaGuides';

/**
 * US guides: playing cricket in the USA. Leagues and parks change, so every
 * fact here has a link to where it came from, and readers are told to check.
 * Marks in {braces} and [[double brackets]] are explained in src/lib/usaGuides.ts:
 * prices, weights and bat names are filled in from the live catalog, so never
 * type them here.
 */
const PHOTOS = 'assets/images/products/';
const LAW_5 = { label: 'Law 5, The Bat (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-bat' };
const LAW_4 = { label: 'Law 4, The Ball (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-ball' };
const ACL_RULES = { label: 'Atlanta Cricket League, 2025 T20 and F15 rules addendum (PDF)', url: 'https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf' };
const ARCL_RULES = { label: 'ARCL (Seattle area), men’s league rules', url: 'https://arcl.org/Docs/Mens_League_Rules.htm' };
const CRICHEROES = { label: 'Top cities with grassroots cricket matches in the USA (CricHeroes)', url: 'https://blog.cricheroes.com/grassroots-cricket-usa-top-cities/' };

export const PLAYING_GUIDES: UsaGuide[] = [
    {
        slug: 'how-to-start-playing-cricket',
        title: 'How to Start Playing Cricket in the USA',
        seoTitle: 'How to Start Playing Cricket in the USA',
        description: 'New to cricket? How to find a game near you in the USA, which format to start with, what to buy first, and the five basics to learn before you play.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826397_w.jpg`,
        photoAlt: 'A player resting a Legacy Edition 1.0 bat on a wooden deck beside a lake, showing the scooped back',
        answer: 'Find a group first, then buy gear. Look for a tennis ball or tape ball game near you on CricClubs, CricHeroes or Meetup, or ask your parks department or college. Borrow a bat for the first game. Tennis ball cricket is the easiest way in, because all you need is a bat, a ball and sneakers.',
        published: '2026-12-24',
        content: `
<h2>Cricket in one minute</h2>
<p>Two teams take turns to bat. A bowler runs in and bowls a ball that usually bounces once before it reaches the batter. Behind the batter are three wooden stumps. The batter protects them, hits the ball anywhere on the field, and scores by running to the other end of the pitch and back. A ball that rolls over the boundary scores four, and one that clears it scores six.</p>
<p>A batter is out if the ball hits the stumps, if a fielder catches a hit before it bounces, or if the fielders break the stumps while the batter is still running. In the popular T20 format each team faces 120 balls and a game takes about three hours.</p>
<p>If you grew up with baseball, <a href="/usa/guides/cricket-for-baseball-players">this comparison</a> will get you there faster.</p>

<h2>Step 1: Choose a format</h2>
<table>
<thead><tr><th scope="col">Format</th><th scope="col">What you need</th><th scope="col">Good for</th></tr></thead>
<tbody>
<tr><th scope="row">Tape ball or regular tennis ball</th><td>Bat, ball, sneakers</td><td>First games, families, small groups</td></tr>
<tr><th scope="row">Hard tennis ball league</th><td>Bat, sneakers or turf shoes, athletic cup</td><td>Playing every weekend on a team</td></tr>
<tr><th scope="row">Leather ball club</th><td>Bat, helmet, pads, gloves, cup</td><td>The full game, once you know the basics</td></tr>
</tbody></table>
<p>We suggest starting with a tennis ball. It doesn’t hurt much, you can play in a park, and there are plenty of teams.</p>

<h2>Step 2: Find people to play with</h2>
<ul>
<li><strong>League websites.</strong> We list several in <a href="/usa/guides/tennis-ball-cricket-leagues">tennis ball cricket leagues in the USA</a>. Email the league and say you are a new player looking for a team.</li>
<li><strong>Scoring apps.</strong> Many US leagues keep their scores on CricClubs or CricHeroes. Search for your city and you will see who plays there.</li>
<li><strong>Open groups.</strong> In New York, the volunteer-run <a href="https://www.meetup.com/the-tapeball-project">Tapeball Project</a> is open to everyone.</li>
<li><strong>Colleges.</strong> Some run cricket as an intramural sport, such as the <a href="https://recreation.uic.edu/programs/intramural-sports/outdoor-cricket/">University of Illinois Chicago</a>.</li>
<li><strong>Parks.</strong> Drive past the local cricket pitch on a Saturday morning and talk to someone between innings.</li>
</ul>

<h2>Step 3: Learn these five things</h2>
<ol>
<li><strong>Grip.</strong> Hands close together, top hand firm, bottom hand loose. We explain it in <a href="/usa/guides/best-cricket-bat-for-beginners">our beginner bat guide</a>.</li>
<li><strong>A straight bat.</strong> Swing it like a pendulum down the line of the ball. This keeps the ball off your stumps.</li>
<li><strong>Calling.</strong> There are two batters. Shout “yes”, “no” or “wait” on every hit, and mean it.</li>
<li><strong>Catching with two bare hands.</strong> Only the wicketkeeper wears gloves. Let your hands move back with the ball.</li>
<li><strong>Bowling with a straight arm.</strong> Start slowly from a few steps. Straight and slow beats fast and wide.</li>
</ol>

<h2>Step 4: Buy in this order</h2>
<ol>
<li>A bat made for the ball your group uses</li>
<li>Two or three balls to practice with</li>
<li>An athletic cup, for anything harder than a regular tennis ball</li>
<li>Everything else, once you know you will stay with it</li>
</ol>
[[bats:legacy1=A good first bat if your group uses a hard tennis ball. It plays light balls well too.;ak47=For tape ball, regular tennis balls and the backyard.]]
<p>The full list for each format is in our <a href="/usa/guides/cricket-gear-checklist">gear checklist</a>.</p>

<h2>Kids and women</h2>
<p>Many leagues have their own programs. The <a href="https://arcl.org/Pages/Content/AboutUs.aspx">ARCL in the Seattle area</a> runs men’s, women’s and kids’ cricket. In Houston, about <a href="https://www.thestar.com.my/sport/cricket/2026/06/28/cricket-houstons-cricket-boom-aims-to-follow-in-soccers-footsteps">45 youth teams</a> play in one tape ball league. Search for “youth cricket academy” and your city.</p>

<h2>Is cricket growing in the USA?</h2>
<p>USA Cricket has estimated that <a href="https://usacricket.org/about-domestic-cricket/">more than 200,000 people play in over 400 local leagues</a>. T20 cricket is also part of the <a href="https://www.icc-cricket.com/news/dates-confirmed-for-cricket-s-return-to-the-olympics">2028 Olympics in Los Angeles</a>, with matches at the Fairgrounds in Pomona starting on July 12, 2028.</p>
`,
        faq: [
            { question: 'Can I start playing cricket as an adult?', answer: 'Yes. Tennis ball and tape ball groups are used to complete beginners. Tell the captain you are new, borrow a bat, and ask to field first so you can watch how it works.' },
            { question: 'How much does it cost to start playing cricket in the USA?', answer: 'For tennis ball or tape ball cricket, mainly the price of a bat. Ours cost {delivered:ak47} to {delivered:knight} with delivery. Leagues also charge a team or player fee, so ask before you join. Leather ball cricket costs more because you need a helmet, pads and gloves.' },
            { question: 'How long does a cricket game take?', answer: 'A T20 game takes about three hours. Many US tennis ball leagues play shorter games. ARCL men’s games, for example, are at most 16 overs a side.' },
            { question: 'Is cricket dangerous?', answer: 'With a regular tennis ball, not very. A leather ball is hard and can injure you, so you need a helmet, pads, gloves and a cup every time you bat, including in practice.' },
        ],
        sources: [
            { label: 'About domestic cricket (USA Cricket)', url: 'https://usacricket.org/about-domestic-cricket/' },
            { label: 'Dates confirmed for cricket’s return to the Olympics (ICC)', url: 'https://www.icc-cricket.com/news/dates-confirmed-for-cricket-s-return-to-the-olympics' },
            { label: 'About ARCL', url: 'https://arcl.org/Pages/Content/AboutUs.aspx' },
        ],
    },
    {
        slug: 'tennis-ball-cricket-leagues',
        title: 'Tennis Ball Cricket Leagues in the USA: Where to Play',
        seoTitle: 'Tennis Ball Cricket Leagues in the USA',
        description: 'Tennis ball and tape ball cricket leagues in Seattle, Atlanta, Virginia, Minnesota, New England, Chicago, Houston and New York, with links and bat rules.',
        photo: `${PHOTOS}bahubali/photo_6078080698049826381_w.jpg`,
        photoAlt: 'Bahubali Edition hard tennis ball bats standing on grass, one facing forward',
        answer: 'Tennis ball cricket leagues run in many US cities. Large ones include ARCL in the Seattle area, the Atlanta Cricket League and the Loudoun County league in Virginia, and there are groups in Minnesota, North Carolina, New England, Chicago, Houston and New York. Check each league’s website for open spots, the ball it uses and its bat rules.',
        published: '2026-12-24',
        content: `
<h2>Leagues and groups by area</h2>
<table>
<thead><tr><th scope="col">Area</th><th scope="col">League or group</th><th scope="col">What to know</th></tr></thead>
<tbody>
<tr><th scope="row">Seattle and Redmond, Washington</th><td><a href="https://arcl.org/Pages/Content/AboutUs.aspx">ARCL</a></td><td>Tennis ball, eight players a side, running since 2001. Men’s, women’s and kids’ cricket</td></tr>
<tr><th scope="row">Atlanta, Georgia</th><td><a href="https://www.atlantacricketleague.org/">Atlanta Cricket League</a></td><td>Hard tennis ball, founded in 2007. The league supplies the balls</td></tr>
<tr><th scope="row">Northern Virginia, near Washington, D.C.</th><td><a href="https://patch.com/virginia/herndon/ev--loudoun-county-cricket-league-finals-3">Loudoun County Cricket League</a></td><td>T20 with a hard tennis ball. First season in 2009</td></tr>
<tr><th scope="row">Raleigh, Durham and Cary, North Carolina</th><td><a href="https://localwiki.org/raleigh/Triangle_Cricket_League">Triangle Cricket League</a></td><td>Local league for the Triangle area</td></tr>
<tr><th scope="row">Minneapolis and St. Paul, Minnesota</th><td><a href="https://ccxmedia.org/sports/cricket-continues-to-grow-in-minnesota">Minnesota’s tennis ball cricket association</a></td><td>Has held tournaments in Eagan</td></tr>
<tr><th scope="row">Boston and New England</th><td><a href="https://www.communityadvocate.com/?p=262222">Local tennis ball and leather ball teams</a></td><td>About 42 tennis ball teams and 45 leather ball teams were reported in the region</td></tr>
<tr><th scope="row">Chicago, Illinois</th><td><a href="https://cricclubs.com/CASOCricketLeague/viewClub.do?clubId=491">CASO</a></td><td>Tape ball, heavy tennis ball and leather ball</td></tr>
<tr><th scope="row">Houston, Texas</th><td><a href="https://www.thestar.com.my/sport/cricket/2026/06/28/cricket-houstons-cricket-boom-aims-to-follow-in-soccers-footsteps">Texas Cricket Club</a></td><td>Tape ball league with about 45 youth teams</td></tr>
<tr><th scope="row">New York City</th><td><a href="https://www.meetup.com/the-tapeball-project">The Tapeball Project</a></td><td>Volunteer-run tape ball sessions, open to everyone for a small fee</td></tr>
</tbody></table>
<p>We put this list together in December 2026 from league pages and local news. Leagues change their dates, fees and rules, so check the website before you plan around it.</p>

<h2>Where the most tennis ball cricket is played</h2>
<p>The scoring app CricHeroes <a href="https://blog.cricheroes.com/grassroots-cricket-usa-top-cities/">counted the matches scored on it</a> from January to August 2025:</p>
<ul>
<li><strong>Redmond, Washington:</strong> 616 tennis ball matches, the most in the country</li>
<li><strong>Dallas, Texas:</strong> 418 tennis ball matches out of 479</li>
<li><strong>Fremont, California:</strong> 389 out of 393</li>
</ul>
<p>San Jose, California had the most matches overall, 819, but most of those were leather ball games. The app only counts games that someone scored on it, so the real numbers are higher.</p>

<h2>How the games are played</h2>
<p>There is no national rulebook for tennis ball cricket. These are the main things that differ:</p>
<ul>
<li><strong>Players:</strong> eight a side in some leagues, eleven in others</li>
<li><strong>Length:</strong> ARCL men play up to 16 overs a side. Atlanta has T20 (20 overs) and a 15-over format</li>
<li><strong>LBW:</strong> some leagues, ARCL among them, don’t give batters out leg before wicket</li>
<li><strong>Ball:</strong> regular, hard or taped. This decides which bat you need</li>
</ul>

<h2>Check the bat rule before you buy</h2>
<table>
<thead><tr><th scope="col">League</th><th scope="col">Bat rule we found</th><th scope="col">Our hard tennis bats</th></tr></thead>
<tbody>
<tr><th scope="row"><a href="https://arcl.org/Docs/Mens_League_Rules.htm">ARCL men’s rules</a></th><td>Wooden bats only</td><td>Wooden, so they meet this rule</td></tr>
<tr><th scope="row"><a href="https://atlantacricketleague.org/files/2025/2/2025%20ACL%20T20%20and%20F15%20Main%20League%20Rules%20Addendum%20v2.pdf">Atlanta, 2025</a></th><td>Wooden, up to 4.25 in wide, 2.64 in deep, 1.56 in at the edge</td><td>Too wide and too thick</td></tr>
</tbody></table>
<p>For any other league, ask the captain: “Is there a limit on the width or the edges of the bat?”</p>

<h2>How to join</h2>
<ol>
<li>Email the league, or message a team through its page. Say what you do (bat, bowl or both) and how long you have played.</li>
<li>Go to a practice before the season. Teams usually fill up before the first game.</li>
<li>Ask about the fee, the ball, the uniform and the bat rule.</li>
<li>Offer to score or umpire if the team is full. You will be playing within a few weeks.</li>
</ol>

<h2>No league near you?</h2>
<p>Twelve people and a park are enough. Start with a weekly tape ball game, get a field permit if your city needs one (see <a href="/usa/guides/cricket-pitches">pitches and permits</a>), and buy two or three shared bats. Our page on <a href="/usa/guides/cricket-bats-for-teams">bats for teams</a> explains how to order them together.</p>

<h2>Bats for tennis ball leagues</h2>
[[bats:legacy1=For hard tennis ball leagues. Our lowest price for that ball.;knight=For hard tennis ball tournaments. Our best willow.;ak47=For tape ball and regular tennis ball groups.]]
<p>Do you run a league that should be on this page? <a href="mailto:wularsports@gmail.com?subject=US%20league%20for%20your%20list">Email us</a> the name, the area, the ball you use and your website.</p>
`,
        faq: [
            { question: 'What is tennis ball cricket?', answer: 'Cricket played with a tennis ball instead of a leather one. Some leagues use a regular tennis ball, some wrap it in tape, and many use a harder, heavier tennis ball made for cricket. You don’t need pads or a helmet, so it is cheaper and easier to start.' },
            { question: 'What bat do I need for a US tennis ball league?', answer: 'Ask which ball the league uses. For a hard tennis ball, a scooped, hard-pressed bat of about 2 lb 2 oz to 2 lb 7 oz. For a light or lightly taped ball, about 1 lb 13 oz to 2 lb 2 oz. Then check the league’s size limits.' },
            { question: 'Where is tennis ball cricket most popular in the USA?', answer: 'Redmond, Washington had the most tennis ball matches on the CricHeroes app from January to August 2025, with 616. Dallas had 418 and Fremont, California had 389.' },
            { question: 'Can beginners join a tennis ball league?', answer: 'Usually, yes. Many leagues have more than one division. Go to a practice, tell the captain you are new, and ask for a place in a lower division.' },
        ],
        sources: [CRICHEROES, ARCL_RULES, ACL_RULES],
    },
    {
        slug: 'cricket-for-baseball-players',
        title: 'Cricket for Baseball Players: What Carries Over and What to Unlearn',
        seoTitle: 'Cricket for Baseball Players: A Quick Guide',
        description: 'Cricket explained for baseball players: the terms side by side, what carries over, five habits to unlearn, a first practice plan and which bat to start with.',
        photo: `${PHOTOS}leather-bat/IMG_3480.JPG`,
        photoAlt: 'Side view of a leather ball cricket bat, showing the flat face and the thick back',
        answer: 'Hand-eye skill, throwing and catching carry over right away. What changes is the ball, which usually bounces before it reaches you, and the field, because you can hit in any direction. You don’t have to run when you hit the ball, you have a wicket to protect, and once you are out your batting is over for that game.',
        published: '2026-12-24',
        content: `
<h2>Baseball terms and their cricket versions</h2>
<table>
<thead><tr><th scope="col">Baseball</th><th scope="col">Cricket</th><th scope="col">What is different</th></tr></thead>
<tbody>
<tr><th scope="row">Pitcher</th><td>Bowler</td><td>Runs in and keeps the arm straight. The ball usually bounces once. Bowls six balls, then someone else takes over from the other end</td></tr>
<tr><th scope="row">Catcher</th><td>Wicketkeeper</td><td>The only fielder who may wear gloves</td></tr>
<tr><th scope="row">Strike zone</th><td>The wicket</td><td>Three real stumps, <a href="https://www.lords.org/mcc/the-laws/the-wickets">28 inches high and 9 inches wide</a>. If the ball hits them, you are out</td></tr>
<tr><th scope="row">Home run</th><td>Six</td><td>Over the boundary without bouncing. If it bounces or rolls over, it is a four</td></tr>
<tr><th scope="row">Bases, 90 feet apart</th><td>Two ends, 66 feet apart</td><td>Two batters run at once and swap ends. Each swap is one run</td></tr>
<tr><th scope="row">Foul ball</th><td>Doesn’t exist</td><td>Hit it anywhere, even behind you</td></tr>
<tr><th scope="row">Three outs</th><td>Ten outs</td><td>Each batter gets one out, then sits down for the rest of the innings</td></tr>
<tr><th scope="row">Nine innings</th><td>One innings each in T20</td><td>20 overs of six balls, about three hours in all</td></tr>
</tbody></table>

<h2>What you already have</h2>
<ul>
<li><strong>Your arm.</strong> Every team wants someone with a strong, flat throw from the outfield. You will be useful on day one.</li>
<li><strong>Your hands.</strong> You have to catch without a glove, but you already read the ball off the bat.</li>
<li><strong>Your swing.</strong> A short ball that bounces up around your chest asks for a swing you know well. Cricketers call that shot a pull.</li>
<li><strong>Your eyes.</strong> Most amateur bowling is slower than the pitching you have faced. The bounce is the new part.</li>
</ul>

<h2>Five habits to unlearn</h2>
<ol>
<li><strong>Swinging at everything good.</strong> There is no strike count. You can block, or let the ball go past, for as long as you like. In a short game your team will want runs, but one careful over at the start is fine.</li>
<li><strong>Swinging level every time.</strong> For a ball that stays low, swing down and through with the face pointing at the bowler. A level swing at a low, straight ball is a quick way to lose your stumps.</li>
<li><strong>Dropping the bat.</strong> Take it with you and slide it over the line at the far end.</li>
<li><strong>Running on every hit.</strong> You choose. If it isn’t safe, stay where you are and tell your partner “no”.</li>
<li><strong>Bending your elbow.</strong> Pitchers have trouble with this one. A bowler’s arm may not straighten as the ball is released, so bowl with it straight from the start.</li>
</ol>

<h2>Your first practice</h2>
<ol>
<li>Set up a trash can as the wicket and have a friend toss tennis balls so they bounce once in front of you.</li>
<li>Block twenty balls back along the ground. Watch the ball onto the bat.</li>
<li>Hit twenty more along the ground, straight past the bowler.</li>
<li>Ask for some that bounce higher, and use your baseball swing on those.</li>
<li>Finish with thirty bare-handed catches.</li>
</ol>

<h2>Gear you can bring from baseball</h2>
<table>
<thead><tr><th scope="col">Baseball gear</th><th scope="col">Use it for cricket?</th></tr></thead>
<tbody>
<tr><th scope="row">Athletic cup</th><td>Yes, for every ball except a regular tennis ball</td></tr>
<tr><th scope="row">Turf shoes</th><td>Yes. They are ideal on artificial turf pitches</td></tr>
<tr><th scope="row">Metal cleats</th><td>No. Leagues often ban them because they tear up the pitch</td></tr>
<tr><th scope="row">Batting gloves</th><td>Fine for tennis ball cricket. Too thin for a leather ball</td></tr>
<tr><th scope="row">Batting helmet</th><td>Not for leather ball cricket. You need a helmet with a face grille</td></tr>
<tr><th scope="row">Glove or mitt</th><td>No. Fielders use bare hands</td></tr>
</tbody></table>

<h2>Which bat to start with</h2>
<p>A leather ball cricket bat will feel heavy, because it weighs up to a pound more than your baseball bat. A tennis ball cricket bat is much closer. We explain the rest in <a href="/usa/guides/cricket-bat-vs-baseball-bat">cricket bat vs baseball bat</a>.</p>
[[bats:ak47=The easiest change from a baseball bat. For regular tennis balls and light tape balls.;legacy1=For hard tennis balls, which many US leagues use.]]
<p>Ready to find a team? See <a href="/usa/guides/tennis-ball-cricket-leagues">where to play in the USA</a>.</p>
`,
        faq: [
            { question: 'Is cricket easy to learn for a baseball player?', answer: 'The catching, throwing and hitting come quickly. The two things that take time are the bounce of the ball and playing with a straight bat. Most people need a few practices to feel comfortable.' },
            { question: 'Is a cricket ball harder than a baseball?', answer: 'They are close. A men’s cricket ball weighs 5.5 to 5.75 oz and a baseball 5 to 5.25 oz. A cricket ball has a raised seam. Many US leagues use a tennis ball instead, which is much softer.' },
            { question: 'Why don’t cricket batters run every time they hit the ball?', answer: 'Because they don’t have to. If they run and the fielders break the stumps before they get there, one of them is out. So they run only when it is safe.' },
            { question: 'What is an over?', answer: 'Six balls bowled by one player. Then a different player bowls six from the other end. A T20 innings has 20 overs, or 120 balls.' },
        ],
        sources: [
            { label: 'Law 8, The Wickets (Marylebone Cricket Club)', url: 'https://www.lords.org/mcc/the-laws/the-wickets' },
            LAW_4,
            { label: 'Rule 3.01, The Ball (Baseball Rules Academy)', url: 'https://baseballrulesacademy.com/official-rule/mlb/3-01-the-ball/' },
        ],
    },
    {
        slug: 'backyard-cricket',
        title: 'Backyard Cricket: Rules, Setup and Gear for a US Yard',
        seoTitle: 'Backyard Cricket: Rules, Setup and Gear',
        description: 'How to play backyard cricket in the USA: what you need, how to set up a pitch in a yard or driveway, house rules everyone uses, and a format for a cookout.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826395_w.jpg`,
        photoAlt: 'Front of a Legacy Edition 1.0 cricket bat leaning against a wooden post by a lake',
        answer: 'You need a bat, a tennis ball and something to use as stumps, such as a trash can or a folding chair. Put the bowler 10 to 15 yards from the batter, agree on a few house rules, such as catches with one hand after one bounce, and take turns batting. Three people are enough for a game.',
        published: '2026-12-24',
        content: `
<h2>What you need</h2>
<ul>
<li><strong>A light bat.</strong> A plastic set is fine for small kids. For anyone older, a light wooden bat is more fun and lasts longer.</li>
<li><strong>A regular tennis ball,</strong> and a spare. It won’t break a window as easily as a hard one, and nobody needs pads.</li>
<li><strong>Stumps.</strong> A trash can, a cooler, a folding chair or a cardboard box about 28 inches high.</li>
<li><strong>Electrical tape,</strong> if you want the ball to go faster or swing.</li>
</ul>

<h2>How to set up</h2>
<ol>
<li>Find the flattest strip you have. A real pitch is 22 yards long, but 10 to 15 yards suits a yard and slower bowling.</li>
<li>Put the stumps at one end, with a wall, a fence or a hedge behind them so you don’t spend the day chasing the ball.</li>
<li>Draw a line in front of the stumps for the batter and one at the other end for the bowler.</li>
<li>Decide what counts as four and what counts as six. The fence, the flower bed and the patio usually do the job.</li>
<li>Move cars, and turn the pitch so nobody hits toward the kitchen window.</li>
</ol>
<p>On a lawn the ball stays low. Bowl it fuller, or lay down an old outdoor rug for it to bounce on. On a driveway it bounces higher and comes on faster.</p>

<h2>House rules</h2>
<p>Pick four or five and say them out loud before the first ball. It saves a lot of arguments.</p>
<table>
<thead><tr><th scope="col">Rule</th><th scope="col">What it means</th></tr></thead>
<tbody>
<tr><th scope="row">One hand, one bounce</th><td>A fielder can catch you out after one bounce, but only with one hand</td></tr>
<tr><th scope="row">Six and out</th><td>Over the fence scores six, and you are out. You also go and get the ball</td></tr>
<tr><th scope="row">No first-ball outs</th><td>You can’t be out on the first ball you face</td></tr>
<tr><th scope="row">Tip and run</th><td>If your bat touches the ball, you have to run</td></tr>
<tr><th scope="row">Automatic wicketkeeper</th><td>If you nick it straight behind, you are out, even with nobody there</td></tr>
<tr><th scope="row">Last one stands</th><td>The last batter keeps batting alone</td></tr>
<tr><th scope="row">Retire at 20</th><td>After 20 balls you hand over the bat, so everyone gets a turn</td></tr>
</tbody></table>

<h2>A format for a cookout</h2>
<p>With six to ten people, play in pairs. Each pair bats for two overs (twelve balls). They don’t leave when they are out. They lose five runs instead. Everyone else fields, and everyone bowls one over. The pair with the most runs at the end wins. Nobody sits around for long, and people who have never played can join in.</p>

<h2>Playing with kids</h2>
<ul>
<li>Bowl underarm, and let the ball bounce once.</li>
<li>Use a soft or foam ball for children under about six.</li>
<li>Give them a bat in their size. The <a href="/usa/guides/cricket-bat-size-chart">size chart</a> starts at age four.</li>
<li>Let them bat until they connect.</li>
</ul>

<h2>Make the ball swing</h2>
<p>Cover half of a tennis ball with electrical tape and leave the other half bare. Hold it with the edge of the tape pointing at the batter and bowl it at a medium pace. It should drift through the air to one side. Turn the ball around and it should go the other way. To cover the whole ball, follow the steps in our <a href="/usa/guides/best-tape-ball-bat">tape ball guide</a>.</p>

<h2>A bat for the backyard</h2>
[[bats:ak47=Our lightest bat, made for regular tennis balls and light tape balls. It fits teenagers and adults.]]
<p>If the game grows, take it to a park. Here is <a href="/usa/guides/cricket-pitches">how to find a pitch</a>, and <a href="/usa/guides/how-to-start-playing-cricket">how to join a team</a>.</p>
`,
        faq: [
            { question: 'How many people do you need for backyard cricket?', answer: 'Three is enough: one bats, one bowls and one fields. Six to ten is better. Two can play if the stumps are in front of a wall.' },
            { question: 'How long should a backyard cricket pitch be?', answer: 'About 10 to 15 yards. A full pitch is 22 yards, which is too long for most yards and for slow bowling.' },
            { question: 'What ball is best for backyard cricket?', answer: 'A regular tennis ball. It is light, it bounces well and it is safe around kids and windows. Add one layer of electrical tape if you want it to go faster.' },
            { question: 'Can you play backyard cricket with a baseball bat?', answer: 'Yes, for a casual game with a tennis ball. It is harder to block and to keep the ball down with a round bat, so a light cricket bat is better if you play often.' },
        ],
    },
    {
        slug: 'cricket-pitches',
        title: 'Cricket Pitches in the USA: Where to Play, Permits and the Right Bat for Each Surface',
        seoTitle: 'Cricket Pitches in the USA: Where to Play',
        description: 'How to find a cricket pitch near you in the USA, when you need a parks permit, how each surface plays, and which bat and shoes to use on it.',
        photo: `${PHOTOS}legacy-1.0/photo_6078080698049826396_w.jpg`,
        photoAlt: 'Scooped back of a Legacy Edition 1.0 cricket bat leaning against a post beside a lake',
        answer: 'Most cricket in US parks is played on a hard strip covered with artificial turf or matting. To book one you usually need a field permit from the city or county parks department. Some cities let you play without one when nobody has reserved the pitch. The rules differ from place to place, so check the parks website first.',
        published: '2026-12-24',
        content: `
<h2>How to find a pitch near you</h2>
<ol>
<li>Search your map app for “cricket pitch” and “cricket field”, and look at the satellite view. A pitch shows up as a pale strip in the middle of a large green area.</li>
<li>Look for cricket in the list of fields on your city’s or county’s parks website.</li>
<li>Ask a local league where it plays. Leagues usually know every pitch within an hour’s drive. Here are <a href="/usa/guides/tennis-ball-cricket-leagues">some to start with</a>.</li>
</ol>

<h2>Do you need a permit?</h2>
<p>For a league match or a regular practice, nearly always. For a casual hit, it depends on the city. Some examples:</p>
<table>
<thead><tr><th scope="col">Place</th><th scope="col">How it works</th></tr></thead>
<tbody>
<tr><th scope="row">Fremont, California</th><td>The city <a href="https://www.fremont.gov/government/departments/parks-recreation/facilities-rentals/field-rentals">rents out a synthetic cricket and soccer field</a> by reservation</td></tr>
<tr><th scope="row">Irvine, California</th><td>The city’s <a href="https://cityofirvine.gov/node/76236">youth cricket pitch</a> is open to use when it isn’t reserved</td></tr>
<tr><th scope="row">Montgomery County, Maryland</th><td>Montgomery Parks has a <a href="https://montgomeryparks.org/services/permits-rentals/rules-policies/athletic-field-use-permit-policy/">permit policy for athletic fields</a></td></tr>
<tr><th scope="row">Howard County, Maryland</th><td>The county has had <a href="https://www.howardcountymd.gov/News082422">an artificial cricket pitch since 2013</a></td></tr>
<tr><th scope="row">New York City</th><td>Organized games on park fields need a permit from NYC Parks</td></tr>
</tbody></table>
<p>These rules can change, so follow the links or call before you go.</p>

<h2>How each surface plays</h2>
<table>
<thead><tr><th scope="col">Surface</th><th scope="col">What the ball does</th><th scope="col">Bat and shoes</th></tr></thead>
<tbody>
<tr><th scope="row">Artificial turf over concrete</th><td>Quick, with an even bounce</td><td>Any bat made for your ball. Turf shoes or rubber studs, no metal spikes</td></tr>
<tr><th scope="row">Matting over concrete or dirt</th><td>Bounces higher and grips, so it turns more</td><td>A light to medium bat helps you play late</td></tr>
<tr><th scope="row">Bare concrete, asphalt or a tennis court</th><td>Fastest and highest bounce. Wears out tape quickly</td><td>Keep the toe guard on. Sneakers</td></tr>
<tr><th scope="row">Grass or dirt in a park</th><td>Low and uneven</td><td>Play forward with a straight bat, or bring a mat</td></tr>
<tr><th scope="row">Natural clay pitch</th><td>Changes during the match</td><td>Mostly leather ball clubs. Metal spikes if the ground allows them</td></tr>
</tbody></table>
<p>Natural pitches are rare here because they need rolling, watering and mowing all season. That is why <a href="https://www.parksandrecbusiness.com/articles/catching-the-cricket-bug">most recreational leagues use artificial turf or matting</a>. Atlanta’s league rules have banned metal spikes to protect the pitch, and other leagues do the same.</p>

<h2>Looking after your bat on hard pitches</h2>
<ul>
<li>Leave the toe guard on. Concrete under turf is still concrete.</li>
<li>Tap the bat gently in your stance, or rest it on your back shoe.</li>
<li>Check the ball. Once a leather ball is badly scuffed, keep it for nets with an older bat.</li>
</ul>
<p>See <a href="/usa/guides/cricket-bat-care">bat care</a> for the rest.</p>

<h2>No pitch in your town? Ask for one</h2>
<p>Parks departments add pitches when people show up and ask. What helps:</p>
<ol>
<li>A count of local players, with names and email addresses</li>
<li>A small request. A pitch is a strip <a href="https://lords.org/mcc/the-laws/the-pitch">22 yards long and 10 feet wide</a>, and it can sit between two soccer fields</li>
<li>An example from another town, such as Fremont or Howard County</li>
<li>An offer to run a free beginners’ session once it is built</li>
</ol>
<p>Take ten people to a parks board meeting. It works better than one long email.</p>

<h2>Bats for US pitches</h2>
[[bats:legacy1=For hard tennis balls on turf, matting or concrete.;leather=For leather ball games on matting and artificial turf. Kashmir willow copes well with scuffed balls.]]
`,
        faq: [
            { question: 'Can I play cricket in a public park in the USA?', answer: 'Usually, for a casual game with a tennis ball, as long as the field isn’t reserved and you stay clear of other people. Matches, regular practices and leather ball games normally need a permit. Check your parks department’s website.' },
            { question: 'Can you play cricket on a baseball or soccer field?', answer: 'You can if the parks department allows it. Many US groups lay a portable mat on a soccer field. Keep off the infield of a baseball field, because the bases and mound are in the way.' },
            { question: 'How big is a cricket field?', answer: 'The pitch in the middle is 22 yards long and 10 feet wide. In international matches the boundary is 65 to 90 yards from the middle of the pitch. Local leagues use whatever the park has room for.' },
            { question: 'Which shoes should I wear on artificial turf?', answer: 'Turf shoes, rubber studs or sneakers with good grip. Many leagues don’t allow metal spikes because they damage the surface.' },
        ],
        sources: [
            { label: 'Catching the cricket bug (Parks & Rec Business)', url: 'https://www.parksandrecbusiness.com/articles/catching-the-cricket-bug' },
            { label: 'Law 6, The Pitch (Marylebone Cricket Club)', url: 'https://lords.org/mcc/the-laws/the-pitch' },
        ],
    },
    {
        slug: 'cricket-gear-checklist',
        title: 'Cricket Gear Checklist: What You Need for Each Kind of Cricket',
        seoTitle: 'Cricket Gear Checklist for US Players',
        description: 'What gear you need for tape ball, hard tennis ball and leather ball cricket in the USA, what to buy first, and what you can reuse from other sports.',
        photo: `${PHOTOS}bahubali/photo_6078080698049826383_w.jpg`,
        photoAlt: 'Scooped backs of two Bahubali Edition cricket bats lying on grass',
        answer: 'For tape ball or regular tennis ball cricket you need a bat, a ball and sneakers. For a hard tennis ball, add an athletic cup and, if you like, gloves. For leather ball cricket you also need a helmet with a face grille, batting pads, batting gloves and a thigh pad, even in practice.',
        published: '2026-12-24',
        content: `
<h2>Personal gear by type of cricket</h2>
<table>
<thead><tr><th scope="col">Gear</th><th scope="col">Tape or regular tennis ball</th><th scope="col">Hard tennis ball</th><th scope="col">Leather ball</th></tr></thead>
<tbody>
<tr><th scope="row">Bat for that ball</th><td>Yes</td><td>Yes</td><td>Yes</td></tr>
<tr><th scope="row">Athletic cup</th><td>Optional</td><td>Yes</td><td>Yes</td></tr>
<tr><th scope="row">Batting gloves</th><td>No</td><td>Optional</td><td>Yes</td></tr>
<tr><th scope="row">Helmet with grille</th><td>No</td><td>Optional</td><td>Yes</td></tr>
<tr><th scope="row">Batting pads</th><td>No</td><td>Optional</td><td>Yes</td></tr>
<tr><th scope="row">Thigh pad</th><td>No</td><td>No</td><td>Yes</td></tr>
<tr><th scope="row">Shoes</th><td>Sneakers</td><td>Turf shoes or sneakers</td><td>Cricket shoes with rubber studs</td></tr>
<tr><th scope="row">Uniform</th><td>No</td><td>If your league has one</td><td>Whites or team colors</td></tr>
</tbody></table>
<p>For leather ball cricket, wear all of it in the nets as well. More balls come at you in one net session than in a match.</p>

<h2>What to buy first</h2>
<ol>
<li><strong>The bat.</strong> It has to suit you and your ball, so it is the worst thing to keep borrowing.</li>
<li><strong>The cup.</strong> Nobody wants to share one.</li>
<li><strong>Gloves and a helmet,</strong> if you play leather ball cricket. Both have to fit.</li>
<li><strong>Pads.</strong> Clubs often have spare ones, so these can wait.</li>
<li><strong>A bag.</strong> Make sure it is at least 38 inches long inside, so a 36 inch bat fits. If you fly with it, read <a href="/usa/guides/cricket-bat-on-a-plane">the rules for planes</a> first.</li>
</ol>
[[bats:ak47=For the first column: tape ball and regular tennis balls.;legacy1=For the second column: hard tennis balls.;leather=For the third column: leather ball cricket.]]

<h2>What you can reuse from other sports</h2>
<ul>
<li><strong>Turf shoes</strong> from baseball or soccer work well on artificial pitches. Leave metal cleats at home. <a href="https://perec.columbia.edu/sites/default/files/content/Cricket%20Tournament%20Rules%20Fall%202018.pdf">Columbia’s intramural rules</a> don’t allow them, and neither do many leagues.</li>
<li><strong>A cup</strong> is a cup.</li>
<li><strong>Baseball batting gloves</strong> are fine against a tennis ball. They have no padding on the fingers, so don’t use them against leather.</li>
<li><strong>A baseball helmet</strong> leaves your face open. For leather ball cricket, buy a cricket helmet.</li>
<li><strong>A hockey or lacrosse bag</strong> is long enough for bats.</li>
</ul>

<h2>Gear for the team</h2>
<ul>
<li>Two sets of stumps. Spring-back or weighted stumps stand up on concrete and turf, where you can’t push wooden ones in.</li>
<li>Bails, a tape measure and chalk or cones for the lines</li>
<li>Match balls and a few old ones for warming up</li>
<li>A phone or tablet with a scoring app, and a charger</li>
<li>A first-aid kit with ice packs</li>
<li>Three or four shared bats. See <a href="/usa/guides/cricket-bats-for-teams">bats for teams</a></li>
</ul>

<h2>For kids</h2>
<p>Buy the bat by height, using the <a href="/usa/guides/cricket-bat-size-chart">size chart</a>. A child who faces a leather ball needs a helmet, gloves, pads and a cup from the first day. A child who plays with a regular tennis ball needs a small bat and nothing else.</p>

<h2>What comes with our bats</h2>
<p>Every bat we send to the USA comes with a cover, a toe guard and an extra grip. We don’t sell helmets, pads or gloves, so buy those from a US cricket store where you can try them on.</p>
`,
        faq: [
            { question: 'What do I need to play tennis ball cricket?', answer: 'A bat, a ball and sneakers. For a hard tennis ball, wear an athletic cup too. You don’t need pads or a helmet.' },
            { question: 'Do I need a helmet for cricket?', answer: 'For leather ball cricket, yes, every time you bat, including in the nets. For a regular tennis ball or tape ball, no. For a hard tennis ball it is your choice, and we would put one on a child.' },
            { question: 'Can I use baseball gear for cricket?', answer: 'Some of it. A cup and turf shoes are fine. Batting gloves are fine for tennis ball cricket only. A baseball helmet, a mitt and metal cleats are not suitable.' },
            { question: 'What size bag do I need for a cricket bat?', answer: 'One that is at least 38 inches long inside. Most adult bats are 33 to 36 inches long.' },
        ],
    },
    {
        slug: 'cricket-bat-on-a-plane',
        title: 'Can You Take a Cricket Bat on a Plane? TSA Rules and How to Pack One',
        seoTitle: 'Can You Take a Cricket Bat on a Plane? TSA Rules',
        description: 'TSA does not allow cricket bats in carry-on bags, but you can check one. Bag sizes, airline limits, how to pack a bat, and what to clean off first.',
        photo: `${PHOTOS}leather-bat/IMG_3481.JPG`,
        photoAlt: 'A leather ball cricket bat with a white grip leaning against a stone wall',
        answer: 'Not in your carry-on. TSA does not allow cricket bats through the checkpoint, but you can pack one in a checked bag. A 36 inch bat needs a bag about 38 inches long. Many airlines charge extra when a bag’s length, width and height add up to more than 62 inches, so check that before you pack.',
        published: '2026-12-24',
        content: `
<h2>What TSA says</h2>
<p>TSA’s own list has a line for <a href="https://www.tsa.gov/travel/security-screening/whatcanibring/items/cricket-bats">cricket bats</a>: no in carry-on bags, yes in checked bags. The officer at the checkpoint has the final say on anything you bring. If a bat turns up in your hand luggage, you will have to go back and check it or leave it behind.</p>
<p>Treat stumps the same way, because they have pointed or metal ends. Pack everything together in the checked bag.</p>

<h2>Will it fit?</h2>
<table>
<thead><tr><th scope="col">Bag</th><th scope="col">Fits a 35 or 36 inch bat?</th></tr></thead>
<tbody>
<tr><th scope="row">Large suitcase, about 28 to 30 inches tall</th><td>Not straight. Sometimes corner to corner, so measure first</td></tr>
<tr><th scope="row">Long duffel, 38 inches or more</th><td>Yes</td></tr>
<tr><th scope="row">Cricket kit bag</th><td>Yes, but many are larger than the airline’s standard size</td></tr>
<tr><th scope="row">Baseball bat bag</th><td>Check the inside length first</td></tr>
</tbody></table>
<p>Many airlines count a checked bag as oversize when length, width and height add up to more than 62 inches. A bag 38 inches long leaves you 24 inches for the other two sides together, for example 14 by 10. Look up your own airline, because limits and fees differ, and some have separate rules for sports gear.</p>

<h2>How to pack a bat</h2>
<ol>
<li>Put it in its cover.</li>
<li>Protect the toe and the shoulders. Two pairs of thick socks work well.</li>
<li>Lay it in the middle of the bag with clothes on every side, so nothing hard touches the face.</li>
<li>Keep the handle from bending. Don’t put heavy shoes on top of it.</li>
<li>Take a photo of the bat and the packed bag, in case you need to make a claim.</li>
</ol>
<p>Two bats weigh less than 6 lb, so weight is rarely the problem. Length is.</p>

<h2>Coming back from another country</h2>
<p>Clean the bat, your shoes and the stumps before you pack. US border agents look for soil and plant material, and dried mud on sports gear can hold you up. Other countries have their own rules at security, but a bat goes in the checked bag almost everywhere.</p>

<h2>When you land</h2>
<p>The hold is cold and the air is dry. Take the bat out of the bag when you arrive, look over the toe and the edges, and leave it in the room overnight before you use it. Don’t leave it in the rental car. Our <a href="/usa/guides/cricket-bat-care">bat care guide</a> explains what heat does to willow.</p>

<h2>Or don’t carry it at all</h2>
<p>An oversize or extra bag can cost as much as having a new bat delivered. We send bats to any US address for {delivery} each, so if you are moving to the USA or staying with family there, you can have one sent to the house.</p>
[[bats:leather=For leather ball cricket.;legacy1=For hard tennis ball cricket.;ak47=For tape ball and regular tennis balls.]]
<p>Not sure what you will play when you get there? Read <a href="/usa/guides/leather-hard-tennis-or-tape-ball">which bat you need for each ball</a>.</p>
`,
        faq: [
            { question: 'Can I take a cricket bat in my carry-on?', answer: 'No. TSA lists cricket bats as not allowed in carry-on bags. Pack it in a checked bag.' },
            { question: 'Can I take a mini or autographed cricket bat in my carry-on?', answer: 'Don’t count on it. The officer at the checkpoint decides, and you could lose the bat. Put it in your checked bag.' },
            { question: 'How long a bag do I need for a cricket bat?', answer: 'About 38 inches inside for a 36 inch bat. Then check your airline’s limit. For many it is 62 inches when you add length, width and height.' },
            { question: 'Can I bring a cricket ball on a plane?', answer: 'The easiest thing is to pack it in the checked bag with the bat. A leather ball is hard and heavy, and an officer may stop it at the checkpoint.' },
        ],
        sources: [
            { label: 'What can I bring? Cricket bats (TSA)', url: 'https://www.tsa.gov/travel/security-screening/whatcanibring/items/cricket-bats' },
        ],
    },
];
