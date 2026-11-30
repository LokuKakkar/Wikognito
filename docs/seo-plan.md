# Wikognito: SEO and Promotion Plan

Site: https://wikognito.duckdns.org
Stack: Next.js (App Router) frontend, Express/Postgres backend, Caddy, one Oracle Always Free VM. Budget: $0. Staying on the duckdns domain for now; a custom domain is deferred (see section 3).
Plan written: 2026-11-30, based on a live audit of the site and the frontend code.

---

## 0. Audit: where we are today

Checked on 2026-11-30 with a Googlebot user agent and by reading `apps/frontend/app/layout.tsx`.

| Area | Finding | Severity |
|---|---|---|
| `robots.txt` | Returns 404 (Next's HTML 404 page). | High |
| `sitemap.xml` | Returns 404. | High |
| `<title>` | Every page is just "Wikognito". Only the root layout defines metadata. No per-page titles. | High |
| Meta description | One site-wide line: "Guess words to reveal a redacted Wikipedia article". | High |
| Canonical tags | None. | High |
| Open Graph / Twitter cards | None. Links shared on LinkedIn, WhatsApp, X and Discord show a bare preview. | High |
| `<h1>` | None on the home page HTML. | High |
| Structured data (JSON-LD) | None. | Medium |
| Indexable content | Home page has about 4.5 KB of text. `/archive` is also thin. | High |
| Private pages | `/admin`, `/login`, `/profile`, `/settings`, `/history`, `/reset-password`, `/verify-email` have no `noindex` and are not blocked. | Medium |
| Domain | `duckdns.org` is a free shared subdomain provider. It has no brand authority, is a weak trust signal and cannot be verified as a Search Console Domain property. DNS control is limited (no DKIM/SPF records, no `www`). | High (strategic) |
| Rendering | Next.js pre-renders pages (`x-nextjs-prerender: 1`), which is good. | OK |
| Security headers, HTTPS, HTTP/2 and HTTP/3 | Present. | OK |
| `lang`, viewport, favicon, apple-touch-icon | Present. | OK |

Bottom line: the technical base (HTTPS, fast, server-rendered) is solid, but there is no SEO layer on top. Nothing tells Google what each page is, nothing invites it to crawl, and there is little unique text to rank.

---

## 1. Strategy in one paragraph

Wikognito is a daily game, and daily games rank on three things: (a) a clear brand, (b) many indexable pages that match what people search, and (c) mentions from places people actually talk about word games. For a new site with no authority, the quickest wins are non-competitive long-tail queries ("redactle alternative", "wikipedia guessing game", "daily detective word game"), a growing archive of unique pages, and community distribution. Head terms such as "word games" are a long-term goal and should not be the target in the first 6 months.

**Important constraint:** the current daily puzzle title must never appear in indexable HTML, in the sitemap, in structured data, or in a share image. Past cases may be revealed once they are in the archive, but only after the day ends (UTC) and only if the case is not offered to players as a fresh puzzle (see section 5).

---

## 2. Keyword and intent map

Volumes are not stated because none were measured. Validate every row in Google Keyword Planner, Search Console and Ahrefs or Semrush before you commit content to it.

### Tier 1: brand (own it quickly)
- wikognito
- wikognito game, wikognito daily, wikognito puzzle
- play wikognito, wikognito answers (see risk note in section 5)

### Tier 2: closest competitors and alternatives (highest-intent, lowest difficulty)
- redactle alternative, redactle like games, games like redactle
- redactle unlimited alternative
- wikipedia redacted game, redacted wikipedia game, wikipedia censored article game
- guess the wikipedia article, wikipedia guessing game
- play redactle online free

### Tier 3: genre terms
- daily word game, daily word puzzle, daily guessing game
- word guessing game, free word game online, browser word game
- word games like wordle, games like wordle, games like semantle
- detective word game, detective puzzle game, mystery word game, noir word game
- redacted document game, case file puzzle
- wikipedia trivia game, wikipedia quiz game, general knowledge game
- encyclopedia game, article guessing game

### Tier 4: topical (per dossier and archive page)
- "[topic] word game" for each dossier (space, history, India, science, etc.)
- "guess the [topic] wikipedia article"
- learning-angle queries: "games to learn from wikipedia", "fun way to learn history"

### Tier 5: informational (blog and guides, builds links and trust)
- how to play redactle, redactle tips, redactle strategy
- how to get better at word guessing games
- best daily puzzle games, best wikipedia games
- how redactle-style games work (the redaction engine write-up)

### Intent grouping
- **Navigational:** Tier 1. Rank #1 for the brand name, and show the right sitelinks.
- **Commercial/compare:** Tier 2. Comparison and "alternative" pages.
- **Informational:** Tiers 4 and 5. Guides, archive, dossiers.
- **Transactional (play):** Tier 3. Home page and the "Play today's case" entry.

---

## 3. Phase 0: domain decision (decided 2026-11-30: stay on duckdns for now)

Decision: SEO work proceeds on https://wikognito.duckdns.org. A custom domain is deferred. Everything in this plan still applies, with these adjustments:

1. **Search Console:** use a **URL-prefix property** (verify with the HTML tag or file), not a Domain property, because DNS TXT verification is not available on duckdns.
2. **Keep the site URL in one place.** Read it from a single env var (for example `NEXT_PUBLIC_SITE_URL`) and use it for `metadataBase`, canonicals, sitemap, OG URLs and JSON-LD. A later domain move then becomes a config change plus redirects, not a code hunt. Do not hard-code the hostname anywhere.
3. **Keep URL paths stable and clean** (`/archive/case-142`, `/dossiers/<slug>`), so a future move can keep the same paths with a 301 host redirect.
4. **Expect slower trust building.** A shared free subdomain gives no brand authority. Weight effort toward long-tail queries, community distribution and earned links, and set expectations for brand-query ranking accordingly.
5. **Email:** SPF/DKIM cannot be set on duckdns, so reminder emails will have weak deliverability until a domain exists (see the earlier Oracle Email Delivery note).
6. **Pick one canonical host** and keep it: `wikognito.duckdns.org` (duckdns has no `www`).
7. **Future migration checklist (when a domain is bought):** 301 every URL to the same path on the new host, update canonicals, sitemap, OG URLs and Google OAuth redirect URIs, use Search Console Change of Address, keep the old redirect for at least 12 months, and update backlinks you control (LinkedIn, GitHub, directory listings).

---

## 4. Phase 1: technical SEO foundation (week 1)

All of this is Next.js App Router work in `apps/frontend/app`. No new infrastructure.

### 4.1 Crawl control
- Add `app/robots.ts` returning: allow `/`, disallow `/admin`, `/api`, `/login`, `/profile`, `/settings`, `/history`, `/reset-password`, `/verify-email`, `/forgot-password`, plus the sitemap URL.
- Add `app/sitemap.ts` (dynamic) listing: home, `/archive`, `/dossiers`, each dossier page, each archived (past) case page, `/leaderboard`, and static pages from section 5. Include `lastModified`. Split into several sitemaps with a sitemap index once you pass about 5,000 URLs.
- Private pages: set `robots: { index: false, follow: false }` in their metadata. Do not rely on robots.txt alone, because a blocked page can still be indexed from links. For pages you want fully out of the index, allow crawling and use `noindex`.
- Remember to keep `/api` and authenticated responses out of the index with `X-Robots-Tag: noindex` from Caddy or the backend.

### 4.2 Metadata, per page
- Use `metadataBase` in the root layout and a title template: `%s | Wikognito`.
- Every indexable route exports `generateMetadata` with a unique title (50 to 60 characters), a unique description (140 to 160 characters), a canonical URL, `openGraph` and `twitter` blocks.
- Suggested titles:
  - Home: "Wikognito: The Daily Redacted Wikipedia Word Game"
  - Archive: "Case Archive: Past Redacted Wikipedia Puzzles | Wikognito"
  - Dossiers: "Themed Dossiers: Detective Word Puzzles by Topic | Wikognito"
  - Leaderboard: "Today's Leaderboard | Wikognito"
- Single canonical form per URL: no trailing-slash duplicates, no query-string variants (for example `?difficulty=`) in canonicals.
- Add `alternates.languages` only when other languages are actually published.

### 4.3 Content structure on existing pages
- Exactly one `<h1>` per page. Home: the brand plus the value line.
- Semantic HTML: `main`, `nav`, `section`, `h2` and `h3` in order.
- Home page needs at least 400 to 800 words of crawlable text below the fold (how to play, FAQ, what makes it different), not hidden in modals or images. See section 5.
- Descriptive `alt` text on all non-decorative images, and `loading="lazy"` plus width/height on all of them.
- Internal links in HTML `<a href>` (not click handlers) for archive, dossiers, FAQ, how-to-play, and each case.

### 4.4 Structured data (JSON-LD, inline script is allowed by your CSP)
- `WebSite` with `potentialAction`/`SearchAction` only if an on-site search exists. Otherwise just `WebSite` with name and alternateName ("Wikognito", "Wikognito Daily Puzzle").
- `Organization` or `Person` for the author, with `sameAs` (LinkedIn, GitHub, X).
- `VideoGame` or `Game` schema for the home page (name, description, genre "Word game / Puzzle", gamePlatform "Web browser", operatingSystem "Any", applicationCategory "Game", offers price 0).
- `BreadcrumbList` on archive, dossier and case pages.
- `FAQPage` for the home and how-to-play FAQ. Note that Google now shows FAQ rich results only for a limited set of sites, so treat this as semantic help, not a SERP feature to count on.
- `Article`/`CollectionPage` + `ItemList` for dossiers and the archive.
- Validate with the Rich Results Test and the Schema.org validator. Never mark up content that is not visible on the page.

### 4.5 Social previews
- `opengraph-image` per route (Next generates these), 1200x630: a stamped case-file look with the brand. For archive cases, a redacted-bars card that does not leak the answer.
- `og:type=website` for most pages, `og:site_name`, `og:locale`, `twitter:card=summary_large_image`.
- Test with LinkedIn Post Inspector (it caches aggressively, so re-scrape after every change), the Facebook Sharing Debugger and WhatsApp.
- Reuse the same image for the share card so link previews and shared results look consistent.

### 4.6 Performance and Core Web Vitals (a ranking signal, and good for a game)
- Targets (75th percentile, field data): LCP under 2.5 s, INP under 200 ms, CLS under 0.1.
- Check with PageSpeed Insights, Lighthouse CI in GitHub Actions, and the Search Console Core Web Vitals report once there is field data.
- Likely items: font loading (you preload 5 font files, so check you need all of them), image sizes in `wikognito-images`, JS bundle size on the home page, hydration cost on the game page, and Caddy compression (brotli/zstd).
- Cache headers: static assets `immutable`, long max-age. HTML is already served with `s-maxage`.
- Because everything sits on one ARM VM in Mumbai, expect higher TTFB for users in the US and Europe. A free Cloudflare proxy would reduce that.

### 4.7 Other technical hygiene
- A proper 404 page that returns HTTP 404 and links to home and archive. Today unknown URLs return the shell with a 404 status, which is fine for status but is a dead end for users.
- 301, not 302, for any redirect. No redirect chains.
- `hreflang` only when there is more than one language.
- Add `manifest.webmanifest` (PWA). It improves install rate and engagement, and it supports the app-like signals.
- Make sure the pages Googlebot sees render the same text as users. Check with the URL Inspection "View crawled page" screenshot.
- Keep IndexNow or a sitemap ping out of scope at first. Bing supports IndexNow and it is cheap to add later.

---

## 5. Phase 2: content that can actually rank (weeks 2 to 6)

A game page alone has almost no text, so the content has to come from these pages.

### 5.1 Static pages (write once)
- `/how-to-play`: rules, tips, word forms, easy vs hard. Unique, helpful text, about 600 to 1,000 words, with FAQ.
- `/about`: who built it, why, the Wikipedia link, contact. This helps E-E-A-T and sitelinks.
- `/faq`: spoilers, accounts, streaks, scoring, privacy, how articles are chosen.
- `/privacy` and `/terms`: needed anyway for sign-in and for ad or analytics networks.
- `/wikipedia-attribution` (or a footer note on every case page): Wikipedia text is CC BY-SA. Redacted derivatives still need attribution and a link to the source license. Do this properly, it also earns trust.
- `/redactle-alternative` (see 5.3).

### 5.2 Programmatic pages
1. **Archive case pages** (`/archive/[date]` or `/case/[number]`): one page per past case, with the case number, date, difficulty, a plain-language category ("Physics", "A city in Spain"), the percentage of players who solved it, and a "play this case" call to action.
   - Decision to make: do you show the answer? Two safe options:
     - **Spoiler-safe (recommended to start):** no answer, only the category, stats and hints. Those pages rank for "wikognito case 142" and for topical queries without destroying replay value.
     - **Reveal after a delay:** show the solved article title only after N days and mark replay as "archive mode".
   - Avoid thin pages: do not index a case page with only a number and a button. Add real text (hint-style description, a 3 to 5 sentence "what this article is about" written or generated by you with review, solve stats, the related dossier).
   - Add `rel=canonical`, breadcrumbs and prev/next links.
2. **Dossier hub pages** (`/dossiers/[slug]`): a descriptive intro (150 to 300 words) of the topic, the list of cases, difficulty, the leaderboard for that dossier.
3. **Topic landing pages** for Tier 4 queries ("guess the space wikipedia article") that link into dossiers. Only create them when you have real cases behind them.
4. **Leaderboard and stats pages:** keep `/leaderboard` indexable only if it has meaningful public content. Per-user pages should be `noindex` unless the user opts in to a public profile.

### 5.3 Comparison and "alternative" pages (high intent, low competition)
- `/redactle-alternative`, `/games-like-redactle`: an honest comparison table (what each game does, daily vs unlimited, accounts, themes, mobile). Never make unverifiable claims about competitors.
- Use the competitor's name only in a factual, descriptive way. Check trademarks before paid ads use competitor names.

### 5.4 Blog / devlog (earns links from developers)
Candidate posts, each with a different audience:
1. "How Wikognito redacts a Wikipedia article" (engine and word-form matching). Targets Hacker News, dev.to and r/programming.
2. "Running a daily puzzle game on Oracle's free tier for $0".
3. "Hardening a small game against DDoS: what I changed".
4. "Designing a game that never spoils the answer" (share card, archive).
5. "Tips for playing redactle-style games" (player-facing, targets Tier 5).
6. "The best Wikipedia games" (lists with honest competitor mentions; attracts links from list curators).
7. Monthly posts: "Most-guessed words", "Hardest cases of the month" (unique data nobody else has, and shareable).

### 5.5 Content quality rules
- Unique title, description and body on every page. No boilerplate-only pages.
- Never copy Wikipedia text onto indexable pages beyond what the game needs, and never leave the redacted article's source text in HTML that crawlers can read for the current puzzle.
- Add a real publication or update date and an author byline to guides.
- Refresh top pages quarterly.
- If AI helps draft text, a human reviews and edits it. Google's guidance is about usefulness and originality, not about who wrote it, but unreviewed bulk pages are a risk.

---

## 6. Phase 3: off-page SEO and promotion (ongoing)

### 6.1 Directories and listings (free, quick links and discovery)
- Game and web-app directories: Itch.io (web games), Product Hunt, AlternativeTo (list Wikognito as an alternative to Redactle), BetaList, Indie Hackers products, SaaSHub, Uneed, Peerlist, Hacker News (Show HN), DevHunt, Turbo0 and similar launch lists.
- Word-game aggregators and "games like Wordle" lists: contact the maintainers, offer a one-line summary and a screenshot.
- Wikipedia-related: the Wikimedia community lists and "Wikipedia-based projects" pages, if you meet their notability and content rules. Do not add links to Wikipedia articles yourself unless you follow their rules on self-promotion.
- GitHub: make the repo discoverable. Topics (`word-game`, `wikipedia`, `nextjs`, `puzzle`), a good README with screenshots, a live-demo link, and a "Website" field.

### 6.2 Communities (respect each one's self-promotion rules)
- Reddit: r/WebGames, r/WordGames (check rules), r/wordle, r/redactle-like communities, r/SideProject, r/IndieGaming, r/Games rules permitting, r/InternetIsBeautiful (needs a strong, original entry). Do not drop a link and leave: contribute first, post once, answer comments.
- Hacker News: Show HN, ideally with the engineering write-up.
- Discord and Slack communities for word games and indie dev.
- Product Hunt: plan a launch day with a short demo video and a maker comment.
- Dev.to, Hashnode, Medium: cross-post the engineering posts with a canonical link back to your site.
- Quora and Stack Exchange: only where you can genuinely answer a question.

### 6.3 Social and LinkedIn (you already started)
- Daily post format: a screenshot of today's redaction with the hit count, never the answer. Hashtags: #wordgame #wikipedia #puzzle #buildinpublic.
- A short screen recording (15 to 30 s) for X, LinkedIn, Instagram Reels, YouTube Shorts and TikTok. Video can rank in Google's video results and brings traffic from shorts.
- Share card made for WhatsApp and Telegram groups: this is where daily games spread (the Wordle effect).
- Pin a post on each profile with the link, and put the link in every bio.
- Build in public: a weekly update of the numbers, which gives you recurring link-worthy content.

### 6.4 Digital PR and link building (white-hat only)
- Pitch small gaming, indie dev and education blogs and newsletters. Examples of the angle: "A Wikipedia-powered detective word game built solo and hosted for $0".
- Newsletters: Hacker Newsletter, TLDR, Indie Hackers, Console.dev, Product Hunt digest, JavaScript Weekly, React/Next newsletters, "games like Wordle" newsletters.
- HARO-style outlets (Connectively, Qwoted, Featured) for "indie developer" stories.
- Resource-page link building: find "best Wikipedia games", "games like Wordle", and "free educational games" pages and ask to be added with a clear one-line pitch.
- Broken-link building: find dead links to defunct word games and offer Wikognito as a replacement.
- Education: teachers use word games in class. Make a short teacher page and reach out to teacher forums and edtech blogs. Wikipedia-based reading practice is a genuine use.
- Avoid: paid links, link farms, PBNs, mass directory submissions, exact-match anchor stuffing, fake reviews. All are penalty risks.
- Track referring domains, not link count. A target of 20 to 40 quality referring domains in six months is realistic for an indie game with active outreach (this is a rough planning figure, not a benchmark).

### 6.5 Paid and semi-paid (optional, only with a budget)
- Google Ads on brand and "redactle alternative" terms is cheap but only worth it once the landing page converts. For a free game with no revenue it may not pay back.
- Reddit and X ads for a launch spike.
- Sponsored newsletter slots in word-game or indie newsletters.
- Ad revenue on a game site changes UX and CWV, so decide this separately.

### 6.6 Brand SERP and entity signals
- Consistent name, logo and description everywhere ("Wikognito").
- Create profiles on GitHub, LinkedIn (company page), X, Product Hunt, Itch.io, YouTube, Instagram, Pinterest and link them with `sameAs` in the schema.
- A Google Business Profile does not apply (no physical location).
- A Wikipedia or Wikidata entry is not realistic early; notability rules apply. Do not attempt it.

---

## 7. Phase 4: measurement setup (do in week 1, before changes ship)

1. **Google Search Console:** verify (Domain property via DNS if on a custom domain, otherwise URL-prefix with the HTML tag or file). Submit the sitemap. Use URL Inspection on the home page, `/archive` and one dossier, and click "Request indexing".
2. **Bing Webmaster Tools:** import from GSC. Bing also feeds DuckDuckGo, Yahoo and Ecosia, and ChatGPT search uses Bing-derived results, so this is worth ten minutes. Add IndexNow later.
3. **Analytics:** self-hosted Umami or Plausible (privacy-friendly, no cookie banner needed in most cases), or GA4 if you want the Google integration. If you use GA4, you need a cookie consent banner for EU users and the CSP must allow the script.
4. **Event tracking:** `case_started`, `case_solved`, `share_clicked`, `signup`, `archive_case_played`, `dossier_opened`. These show whether SEO traffic plays, not just visits.
5. **Rank tracking:** a free tool (GSC itself), or a lightweight tracker (SERPWatcher, Ahrefs Webmaster Tools which is free for your own verified site, Semrush free tier).
6. **Core Web Vitals:** Search Console report plus Lighthouse CI.
7. **UTM discipline:** tag every external post (`utm_source`, `utm_medium`, `utm_campaign`) so analytics can separate LinkedIn, Reddit, HN and newsletters.
8. **Log reviews:** Caddy access logs show Googlebot, Bingbot and AI crawlers, and let you spot crawl errors GSC does not.

---

## 8. Checklist of SEO best practices to audit (use this for your own team review)

### Crawlability and indexation
- [ ] robots.txt exists, valid, references sitemap
- [ ] XML sitemap, only canonical 200 URLs, no noindex URLs, `lastmod` accurate
- [ ] Index coverage report clean; no soft 404s, no "Crawled, currently not indexed" on important pages
- [ ] One canonical per page; self-referencing canonicals
- [ ] `noindex` on private and utility pages; no accidental `noindex` on public ones
- [ ] No orphan pages; every indexable page reachable in 3 clicks from home
- [ ] Parameter URLs and faceted variants handled
- [ ] HTTP to HTTPS 301; www/non-www consistent; trailing-slash consistent
- [ ] No redirect chains or loops; correct 404/410 behaviour
- [ ] Crawl budget is not a concern at this size; watch it once the archive grows

### On-page
- [ ] Unique title and meta description per page, correct length, includes target term naturally
- [ ] Single H1; logical heading hierarchy
- [ ] Target keyword in H1, first 100 words, URL slug
- [ ] Descriptive URLs: `/archive/case-142`, not IDs
- [ ] Image alt text, compressed formats (AVIF/WebP), explicit dimensions
- [ ] Internal linking with descriptive anchors
- [ ] Content depth and uniqueness; search-intent match; freshness for dated pages

### Structured data
- [ ] Valid JSON-LD, matches visible content
- [ ] Game/WebSite/Organization/Breadcrumb/FAQ where appropriate
- [ ] No warnings in Rich Results Test

### Performance and UX
- [ ] LCP, INP, CLS in the "good" range in field data
- [ ] Mobile-first rendering, tap targets, viewport
- [ ] No intrusive interstitials
- [ ] Accessibility: contrast, labels, keyboard use (also supports SEO and gives a quality signal)
- [ ] HTTPS everywhere, mixed content free, HSTS (present)

### International and entity
- [ ] `lang` attribute correct; hreflang only if multilingual
- [ ] Consistent NAP-style brand data across profiles; `sameAs` in schema
- [ ] About page, contact, privacy, terms (trust signals)

### Off-page
- [ ] Referring domains and anchor profile reviewed monthly
- [ ] Toxic or spammy links disavowed only if there is a manual action or clear pattern
- [ ] Brand mentions monitored (Google Alerts for "wikognito")
- [ ] Competitor backlink gap checked (redactle and similar)

### Generative search / AI crawlers (2026 considerations)
- [ ] Decide on `GPTBot`, `Google-Extended`, `ClaudeBot`, `PerplexityBot`, `CCBot` access in robots.txt. Allowing them can bring citations; blocking them is also a valid choice. Make it a deliberate decision.
- [ ] Clear, quotable answer blocks on how-to-play and FAQ pages, since AI answers pull from concise, well-structured text.
- [ ] Optional `llms.txt`: a proposed convention. Support is unconfirmed, so treat it as low priority.
- [ ] Brand consistency, because AI summaries rely on entity signals.

---

## 9. 90-day roadmap

| Week | Work | Outcome |
|---|---|---|
| 1 | Add robots, sitemap, per-page metadata, canonicals, OG images, `noindex` on private pages. Set up GSC and Bing. | Site is crawlable and previews well. |
| 2 | Build `/how-to-play`, `/about`, `/faq`, `/privacy`, `/terms`, attribution. Add JSON-LD. Fix home page H1 and body copy. | Real text for Google to index. |
| 3 | Archive case pages and dossier hub pages with real text. Breadcrumbs, internal links. Submit updated sitemap. | Page count grows with unique content. |
| 4 | Lighthouse and Core Web Vitals pass. PWA manifest. 404 page. Re-inspect key URLs in GSC. | Fast, installable, clean index. |
| 5 | Launch lists: Product Hunt, AlternativeTo, Itch.io, directories. GitHub topics and README polish. | First referring domains. |
| 6 | Publish the engineering post and Show HN. Cross-post to dev.to. | Developer links and traffic. |
| 7 | `/redactle-alternative` and comparison page. Reddit posts (value first). | Capture high-intent queries. |
| 8 | Newsletter and blog outreach (10 to 20 pitches). Teacher page. | More referring domains. |
| 9 | Review GSC queries and CTR, rewrite titles and descriptions of pages with impressions but low CTR. | Quick CTR gains. |
| 10 | Monthly data post ("most-guessed words"). Short-video series. | Linkable, shareable content. |
| 11 | Internal link audit, fix thin or duplicate pages, prune noindex. | Cleaner index. |
| 12 | 90-day review against KPIs below. Decide on paid tests and a second language. | Next-quarter plan. |

---

## 10. KPIs

Set the baseline in week 1, then review monthly.

- Indexed pages (GSC): all intended pages indexed, 0 important pages in "Discovered, not indexed".
- Impressions, clicks, average position and CTR for brand and non-brand queries.
- Brand query: rank #1 for "wikognito" within 4 to 8 weeks.
- Non-brand queries ranking in the top 20, then the top 10 (track "redactle alternative", "wikipedia guessing game", "detective word game").
- Referring domains (quality, not count) and branded searches over time.
- Core Web Vitals: URLs in "Good".
- Organic sessions, and the **organic-to-first-guess rate** and organic-to-solve rate (the SEO metric that matters for a game).
- Returning visitors and streak starts from organic traffic.
- Social referrals and shares per daily case.

---

## 11. Risks and decisions to make

1. **Spoilers vs. indexability.** Decide whether archive pages reveal answers. Recommended: start spoiler-safe. Daily puzzle answers must never be in crawlable HTML.
2. **Wikipedia licensing.** Attribute properly (CC BY-SA) on case pages. Keep a clear link to the source article after the case is solved.
3. **duckdns domain.** Staying for now (decided). Trade-off: slower authority and no domain-level Search Console property. Mitigation: single `SITE_URL` env var and stable paths so a later move is a 301 plus config change.
4. **Thin content.** A page per case is only worth indexing with real text. Index fewer, better pages first.
5. **AI-generated bulk pages.** Avoid scaled low-value content.
6. **Single small server.** SEO growth means more crawl and user traffic on one free VM. Keep an eye on CPU, rate limits (your DDoS hardening) and make sure Googlebot is not rate-limited. Verify Googlebot by reverse DNS, not by user agent alone, and allowlist it in rate limits.
7. **Email and cookies.** If you add GA4 or ads, add a consent banner. A privacy-first analytics tool avoids this.
8. **Competitor naming.** Descriptive comparisons are fine. Do not bid on or imply affiliation with competitor trademarks.

---

## 12. Tooling (mostly free)

- Google Search Console, Bing Webmaster Tools, Google Analytics 4 or Umami/Plausible
- PageSpeed Insights, Lighthouse CI, WebPageTest
- Rich Results Test, Schema.org validator
- Ahrefs Webmaster Tools (free for your own site), Semrush free tier, Ubersuggest, AnswerThePublic, Google Trends
- Screaming Frog (free up to 500 URLs) for crawl audits
- LinkedIn Post Inspector, Facebook Sharing Debugger, Twitter/X card preview
- Google Alerts for brand mentions
- Uptime Kuma or UptimeRobot for availability (downtime hurts crawling)

---

## 13. Immediate implementation list for the codebase

Files to add or change in `apps/frontend/app`:

1. `layout.tsx`: `metadataBase`, title template, default OG and Twitter, `viewport`, site-wide Organization/WebSite JSON-LD.
2. `robots.ts` and `sitemap.ts`.
3. `page.tsx` (home): H1, descriptive body copy, FAQ block, `Game` JSON-LD, `generateMetadata`.
4. `archive/page.tsx`, `dossiers/page.tsx`, `dossiers/[slug]/page.tsx`, `leaderboard/page.tsx`: `generateMetadata`, canonicals, breadcrumbs.
5. Private routes (`admin`, `login`, `profile`, `settings`, `history`, `forgot-password`, `reset-password`, `verify-email`): `robots: { index: false }`.
6. New routes: `how-to-play`, `about`, `faq`, `privacy`, `terms`, `redactle-alternative`, a blog section, and archive case pages.
7. `opengraph-image.tsx` for home and per-case images.
8. `not-found.tsx` with helpful links.
9. Caddy: single canonical host redirect, `X-Robots-Tag: noindex` for `/api`, brotli/zstd compression, long cache for static assets.
10. A Lighthouse CI step in GitHub Actions.

Note: do not commit personal load-test or tracking scripts. SEO work is in the app code only.

---

## 14. Implementation status (branch `seo/foundation`)

| Item | Status |
|---|---|
| `NEXT_PUBLIC_SITE_URL` single source (`lib/site.ts`), Docker build arg, env docs | Done |
| `robots.ts`, `sitemap.ts` (static URLs only), `manifest.ts` | Done |
| Title template, `metadataBase`, OG/Twitter defaults, OG image | Done |
| Per-route metadata and canonicals (archive, dossiers, leaderboard, stats, static pages) | Done |
| `noindex` on login, account, history, admin and auth utility pages | Done |
| Home: server-rendered h1 fallback, intro, FAQ, VideoGame + FAQPage JSON-LD | Done |
| Static pages: how-to-play, about, faq, privacy, terms, attribution, redactle-alternative, footer | Draft copy (owner review: see `TODO(owner)`) |
| 404 with helpful links | Done |
| Caddy: `X-Robots-Tag` on `/api/*`, immutable cache on `/_next/static/*` | Done |
| Archive case pages, dossier server-side content | Pending: needs a public backend endpoint and a spoiler policy decision |
| Blog, off-page, analytics, Search Console and Bing, Lighthouse CI | Pending |
