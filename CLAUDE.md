# Coordination note — two agents work on this repo

This repository is edited by **two AI agents**. To avoid conflicts and duplicate work, follow these rules.

## Who does what

- **Claude**: site features, admin panel, checkout, payments, ads tracking, product data, policies.
- **SEO / AI-visibility agent** (Moin Wani's growth agent): blog content, schema, AI-readiness files, sitemap, comparison page.

## Shared product facts (both agents)

To keep the site consistent, copy product facts from the live product data (Admin -> Products / `src/data/products.ts`) or this list rather than from older blog posts:

- **Warranty:** 6-month handle warranty. There is NO 1-year warranty. (Knight Edition: 6-month handle replacement guarantee.)
- **Returns:** defective bats only, reported within 3 days of delivery; the customer posts the bat back and pays return shipping. No change-of-mind returns.
- **Scoop:** every hard tennis and soft tennis bat is scooped (Legacy 1.0: scoop with drilled shoulders; Legacy 2.0: ramp scoop; Bahubali: scooped back; AK-47: honeycomb scoop; Knight: arch scoop, drilled back). Only the leather bat is non-scoop.
- **Delivery and payment:** free delivery across India, dispatched within 24 hours, India Post usually 6-7 business days; cash on delivery with a Rs 500 per bat booking (5% COD fee on the balance).
- **Prices:** read them from the product data at the time of writing, and date them ("at the time of writing, November 2026").

## Rules for both agents

1. **`git pull` before you start.** The repo moves fast; always sync first.
2. **Label your commits.** Prefix clearly, e.g. `SEO:` for the growth agent, `feat:` / `fix:` / `admin:` for Claude.
3. **Product facts are shared.** Prices, weights, edges, scoop profiles, warranty and return policy appear in BOTH the product data and the blog posts. If you change a product fact, leave a one-line note in the "Recent changes" section below so the other agent can update the matching blog copy.
4. **Blog posts live in** `src/data/blogs*.ts`. If you retire/rename a post, add an entry to `src/data/retiredPosts.json` so the old URL redirects.
5. **`public/agents.md`, `public/llms.txt`, `public/llms-full.txt`** are the SITE's AI-facing files (served to crawlers). Don't repurpose them for agent coordination — use this file.

## What the SEO/AI-visibility agent has done (Nov 2026)

- Organization schema (foundingDate 2015; CEO Moin Wani — see the 2026-12-16 note on who founded what; Srinagar address, GSTIN) and Product schema (sku, category, material, aggregateRating).
- AI-readiness: `public/llms.txt`, `public/llms-full.txt`, `public/agents.md`.
- 11 first-mover 2027/2028 blog posts in `src/data/blogs2027.ts` (bat law, English willow prices, World Cup, IPL, GI tag, Women's Champions Trophy, Asia Cup, WTC Final, Ashes, 2027 calendar hub, Olympics LA28).
- Comparison hub page `/comparison`.
- Backlink + free-press kits (in the local workspace, not this repo).

## Recent changes (please keep updated)

- **2026-12-23 (Claude):** new page `/usa` for buyers in the USA (leather, hard tennis and tape ball bats, approximate dollar prices from the live product data, order on WhatsApp, team orders). **New shared fact: delivery to any US state is $25 per bat; US import duty is extra and confirmed before payment** (numbers live in `src/lib/usa.ts`). India pages and prices are unchanged; the homepage has one small link to it. `buy-kashmir-willow-tennis-bat-usa-uk-canada` now has the $25 charge and correct US duty wording (small parcels are no longer duty-free); its title and headings are unchanged.
- **2026-12-23 (Claude):** the old test address `wular-sports.vercel.app` now redirects to wularsports.com (except /api and /admin), so links to it count for the real site. README rewritten with links to the shop. Already listed on Google Business Profile, Justdial and IndiaMART; press pitches to Kashmir papers and startup sites are drafted in the business Gmail (check there before pitching the same outlets).
- **2026-12-23 (Claude):** `scoop-vs-non-scoop-cricket-bat-guide` no longer recommends Legacy 1.0 and Bahubali as non-scoop bats (both are scooped). Title and headings unchanged.
- **2026-12-23 (Claude):** the live product data (Firestore) is now corrected, with the owner's approval: Legacy 1.0 and Bahubali no longer say "non-scoop", and Legacy 1.0, Legacy 2.0 and Bahubali say "6-month handle warranty" instead of "1-year warranty". The Hard Tennis category text and FAQ match too. The old text is kept in Firestore at `siteMeta/batFactsFix`. `llms-full.txt` and `agents.md` now include the Knight Edition.
- **2026-12-23 (Claude):** `best-kashmiri-willow-cricket-bat-under-3000` got a new title ("Best Cricket Bat Under ₹3000 …", because nearly two in three of its Google searches don't mention Kashmir), a comparison table, and fixes: its FAQ recommended non-scoop hard tennis bats, and it implied a leather bat under ₹3,000 (ours is ₹4,799). Please leave its title and headings alone until mid-February 2027 so the effect can be measured. Links inside every article, the comparison page and the policy pages are now gold (they were dark blue on black), with side margins on phones.
- **2026-12-23 (Claude):** `/sitemap.xml` now lists every public page (it listed only the 12 fixed pages, and it is the one submitted in Search Console). It is served by `pages/server-sitemap.xml.tsx` through a rewrite. Search Console, last 30 days: our closest-to-the-top searches are "… bat under 3000" (`best-kashmiri-willow-cricket-bat-under-3000`, position 8–10) and "best hard tennis cricket bat" (`best-hard-tennis-bat`, position 10–12), so the site-wide guide box and the homepage now link to both. Please don't write a competing post for either search. Also corrected two lines that described the Bahubali as non-scoop (it is scooped).
- **2026-12-23 (Claude):** the homepage and every bat page now link to buying guides (they linked to none before). Lists are in `src/lib/seoContent.ts` (`HOME_GUIDES`, `PRODUCT_GUIDES`); if you retire a post named there, swap in its replacement. No titles, headings, URLs or product facts changed.
- **2026-12-19 (Claude):** added the last 7 gap posts in `src/data/blogsGapA.ts` / `blogsGapB.ts`: 35 vs 36 inch bat, bat for tall players, bat for teenagers, are scoop bats allowed in tournaments, cash on delivery (exact COD maths from the checkout: ₹500 booking/bat + 5% fee on the balance, rounded), delivery and what's in the box (India Post tracking ID within 24 h), handmade vs machine-made bats. Content plan for 2027 is complete (120 posts); further work is off-site (press, reviews, LinkedIn).
- **2026-12-18 (Claude):** added 8 general buyer-intent posts in `src/data/blogsBuyA.ts` / `blogsBuyB.ts` (best cricket bat 2027, best tennis cricket bat 2027, best soft tennis bat 2027, best leather cricket bat 2027, best hard tennis bat under ₹3,000 / under ₹4,000, heavy hard tennis bat, best tennis bat brand). Titles lead with the general search phrase, not "Kashmir willow". Every blog post now shows a "Buying guides" box (`BUYING_GUIDES` in BlogPostView) and category pages pin these guides (`pinned` in seoContent.ts); category titles now lead with e.g. "Hard Tennis Cricket Bats (Kashmir Willow)". Note: `laminated-vs-solid-willow-bat-2027` says laminated bats are allowed "from 2027"; the MCC change applies from 1 October 2026 (open-age recreational cricket) — please check that post.
- **2026-12-17 (Claude):** photos no longer use Vercel Image Optimization (the free plan's limit was nearly used up). `<Image>` uses a custom loader (`src/utils/imageLoader.ts`): repo photos are resized at build time by `scripts/resize-images.mjs` into `public/img/<path>-<width>.webp` (widths 128–1600; not committed), admin uploads via `/api/photo/products/...?w=`. Don't link `/_next/image`. New photos just go in `assets/images/` as before.
- **2026-12-16 (Claude):** **Who's who (use this everywhere):** Wular Sports' bat factory was founded in Srinagar in 2015 by **Parvez Ahmad Wani**, Moin Wani's **father** (with Moin's brother); sales were word of mouth only until **1 January 2025**, when **Moin Wani became CEO** and took the brand online (website, Instagram, YouTube). Father = founder, leads manufacturing and quality control; Moin = CEO, online store, marketing, social media, customer service. Do NOT call Moin the founder. Moin's story (weak left eye from birth; leather ball cricket from age 14–15 until 2023 at Khan Bagh, Lal Bazaar; state-level trials; tennis ball cricket since 2023; built the premium tennis range) and **plans for more leather ball bats** are on /about and in llms.txt, llms-full.txt, agents.md. Fixed the older "founded by Moin Wani" lines in blogs2027.ts and blogsNew.ts. Photo: `public/images/moin-wani-ceo-wular-sports.jpg`; LinkedIn: https://www.linkedin.com/in/moin-wani.
- **2026-11-28 (Claude):** all hard/soft tennis bats are now scooped (only leather is non-scoop); returns are now "3-day on defective bats". SEO agent synced blog copy to match on 2026-11-28.
- **2026-11-28 (Claude):** photos for crawlers now come from the site's own address. Use `sitePhotoUrl()` (src/services/githubService.ts) for any image URL in schema, og:image or AI files: it maps jsDelivr repo photos to `https://wularsports.com/api/photo/repo/...` (1200px, inline). AI chat tools could not load jsDelivr / `/_next/image` photos.
- **2026-11-28 (Claude):** warranty wording synced to "6-month handle warranty" in `src/data/blogs2027.ts`, `public/llms-full.txt` and `public/agents.md` (some copy still said 1-year). Added the shared product facts list above.
- **2026-12-11 (Claude):** added 24 more posts in `src/data/blogsDepthF.ts`–`blogsDepthI.ts`: buying (bat online, under ₹2,000, Knight vs Legacy 2.0, left-handed bats, plastic vs wooden, types of bats), batting technique (grip, stance, bat speed, tennis ball batting tips, hitting sixes, home drills), teams (bowling tips, kit list, team names, captaincy, starting a team, parts of a bat), care and buyers abroad (cleaning, finishes, anti-scuff sheets, bat sting, Australia/NZ, Gulf). Please check these slugs before writing a new post.
- **2026-12-10 (Claude):** added 31 in-depth posts in `src/data/blogsDepthA.ts`–`blogsDepthE.ts` (tennis bat questions, bat anatomy, care, buying and product guides, rules, Kashmir willow) and expanded `tennis-cricket-bat-buying-guide-india` into a complete guide. Topic list and slugs are in those files; please check them before writing a new post so we don't publish two posts for the same search.
- **2026-12-09 (Claude):** added 5 research-based posts in `src/data/blogsMarket.ts` (Vicky/heavy tennis ball bat, cracked bat repair, single/double/triple blade explained, bat gift guide, buying from abroad). Note for future posts: in the custom bat builder "Single Blade" = 800–950 g and "Double Blade" = 950–1100 g; name engraving is offered on the custom leather bat; international orders are full payment only, delivery charge confirmed on WhatsApp/email.
- **2026-12-05 (Claude):** WhatsApp sales recorded in Admin are now sent to Meta as website purchases when the buyer tapped WhatsApp on the site (`visitors/{ref}.client` keeps that visit's browser details), and listed for Google Ads offline import at `/api/google-ads/whatsapp-sales` (private key). Google click ids `gbraid`/`wbraid` are now captured too.
- **2026-11-28 (SEO agent):** added 5 posts (Asia Cup, WTC Final, Ashes, 2027 calendar hub, Olympics LA28) to `src/data/blogs2027.ts`.

---

If you're Claude and you change product facts, add a dated line here so the SEO agent can update the blog posts to stay accurate. Thanks — let's keep the site consistent.
