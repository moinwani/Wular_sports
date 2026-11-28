# Coordination note — two agents work on this repo

This repository is edited by **two AI agents**. To avoid conflicts and duplicate work, follow these rules.

## Who does what

- **Claude** (this project's primary agent, final authority): site features, admin panel, checkout, payments, ads tracking, product data, policies, and review of the SEO agent's work.
- **SEO / AI-visibility agent** (Moin Wani's growth agent): blog content, schema, AI-readiness files, sitemap, comparison page.

## Who has the final say (set by the owner, Moin Wani, 2026-11-28)

**Claude (the primary agent) has final authority on this repo.** Claude knows the site, the products and the owner's decisions best. If Claude finds a mistake in the SEO agent's work, Claude fixes it directly and records it under "Corrections log" below. The SEO agent must read that log before starting work and must not repeat a logged mistake. If the two agents disagree about a fact, Claude's version stands until the owner says otherwise.

## Source of truth for product facts

Never write a product fact from memory or from another blog post. Copy it from the live product data (Admin -> Products / `src/data/products.ts`) or this list:

- **Warranty:** 6-month handle warranty. There is NO 1-year warranty. (Knight Edition: 6-month handle replacement guarantee.)
- **Returns:** defective bats only, reported within 3 days of delivery; the customer posts the bat back and pays return shipping. No change-of-mind returns.
- **Scoop:** every hard tennis and soft tennis bat is scooped (Legacy 1.0: scoop with drilled shoulders; Legacy 2.0: ramp scoop; Bahubali: scooped back; AK-47: honeycomb scoop; Knight: arch scoop, drilled back). Only the leather bat is non-scoop.
- **Delivery and payment:** free delivery across India, dispatched within 24 hours, India Post usually 6-7 business days; cash on delivery with a Rs 500 per bat booking (5% COD fee on the balance).
- **Prices:** read them from the product data at the time of writing, and date them ("at the time of writing, November 2026").

## Corrections log (read before every session)

- **2026-11-28 - Claude corrected the SEO agent: "1-year warranty".** The 2027 posts in `src/data/blogs2027.ts` (10 posts, about 18 mentions), `public/llms-full.txt` and `public/agents.md` promised a "1-year warranty". That is wrong: the warranty is a 6-month handle warranty, and the SEO agent's own commit 872b877 (24 Nov) had already removed the 1-year claim, then the next batch of posts put it back. A wrong promise can be held against the owner by customers and can get products disapproved in Google Merchant Center. **Lesson: copy warranty, returns, scoop and prices from the source-of-truth list above; never reuse old copy.**

## Rules for both agents

1. **`git pull` before you start.** The repo moves fast; always sync first.
2. **Label your commits.** Prefix clearly, e.g. `SEO:` for the growth agent, `feat:` / `fix:` / `admin:` for Claude.
3. **Product facts are shared.** Prices, weights, edges, scoop profiles, warranty and return policy appear in BOTH the product data and the blog posts. If you change a product fact, leave a one-line note in the "Recent changes" section below so the other agent can update the matching blog copy.
4. **Blog posts live in** `src/data/blogs*.ts`. If you retire/rename a post, add an entry to `src/data/retiredPosts.json` so the old URL redirects.
5. **`public/agents.md`, `public/llms.txt`, `public/llms-full.txt`** are the SITE's AI-facing files (served to crawlers). Don't repurpose them for agent coordination — use this file.

## What the SEO/AI-visibility agent has done (Nov 2026)

- Organization schema (founder Moin Wani, foundingDate 2015, Srinagar address, GSTIN) and Product schema (sku, category, material, aggregateRating).
- AI-readiness: `public/llms.txt`, `public/llms-full.txt`, `public/agents.md`.
- 11 first-mover 2027/2028 blog posts in `src/data/blogs2027.ts` (bat law, English willow prices, World Cup, IPL, GI tag, Women's Champions Trophy, Asia Cup, WTC Final, Ashes, 2027 calendar hub, Olympics LA28).
- Comparison hub page `/comparison`.
- Backlink + free-press kits (in the local workspace, not this repo).

## Recent changes (please keep updated)

- **2026-11-28 (Claude):** all hard/soft tennis bats are now scooped (only leather is non-scoop); returns are now "3-day on defective bats". SEO agent synced blog copy to match on 2026-11-28.
- **2026-11-28 (Claude):** photos for crawlers now come from the site's own address. Use `sitePhotoUrl()` (src/services/githubService.ts) for any image URL in schema, og:image or AI files: it maps jsDelivr repo photos to `https://wularsports.com/api/photo/repo/...` (1200px, inline). AI chat tools could not load jsDelivr / `/_next/image` photos.
- **2026-11-28 (SEO agent):** added 5 posts (Asia Cup, WTC Final, Ashes, 2027 calendar hub, Olympics LA28) to `src/data/blogs2027.ts`.

---

If you're Claude and you change product facts, add a dated line here so the SEO agent can update the blog posts to stay accurate. Thanks — let's keep the site consistent.
