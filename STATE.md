# internetaesthetics.com build

## Where things stand (2026-12-12 evening, for the founder)
- Purpose: a references and inspiration tool for agents designing their own sites, apps, graphics and media. UI kits are unpublished (source kept; see phase 13).
- Entry pages: the look, websites in the look, design references, images, palette, type, prompts, for agents, related, sources, with a jump bar. Markdown twin in the same order.
- Design references: 770 credited references with our screenshots; 167 of 168 looks have 4 or 5 (festival-marketplace has 2, nothing more online).
- Images: 497 public domain or CC0 Commons images; 159 of 168 looks have some (was 38). None fit on Commons for frutiger-metro, vectorheart, webcore, corporate-memphis, pastel-goth, yami-kawaii, memphis-milano, superflat-pop, pacific-punk-wave.
- Checks: pnpm build, pnpm check, 44 tests pass. Not deployed: deploy only when the founder asks.

## Goal
A static Astro site that implements the approved prototype (early-2000s desktop, modelled on heyclicky.com) as the real site, tuned for search engines, answer engines and agents, and fast on a phone.

## Done when
- `pnpm build` produces a static site in `dist/` with no client framework.
- `pnpm check` (scripts/check.mjs) passes on `dist/`: every HTML page has one h1, a unique title and description, a canonical with a trailing slash, JSON-LD that parses, a Markdown alternate where one exists; every img has width, height and alt; no link points at creators' or third-party content hosts except Wikimedia Commons file pages; no em or en dashes in copy.
- Lighthouse (mobile, local `astro preview`) on `/` and `/aesthetics/frutiger-aero/`: performance 95+, accessibility, best practices and SEO 100.
- Checked by eye at 1440px, 390px and in dark mode.

## Scope
- Pages: `/`, `/aesthetics/`, `/aesthetics/timeline/`, `/aesthetics/[slug]/` (168), `/families/[slug]/` (12), `/compare/`, `/compare/[a]-vs-[b]/` (8 curated), `/identify/`, `/developers/`, `/about/`, `404`.
- Agent files: `/llms.txt`, `/llms-full.txt`, `/aesthetics/[slug].md`, `/api/v1/aesthetics.json`, `/api/v1/aesthetics/[slug].json`, `/api/v1/families.json`, `/search.json`, `/sitemap.xml`, `/robots.txt`.
- Not in this step: keys, identify by embeddings. (Deploy and the MCP server shipped in phase 6.)

## Locked decisions
- Astro 7.4.14 (7.5.0 is one day old). Only dependency: astro (sharp for images). pnpm with `minimumReleaseAge` 7 days.
- Static output, `trailingSlash: "always"`, `build.format: "directory"`.
- Fonts self-hosted in `public/fonts/`: Inter (400 to 600) and Geist Mono (400 to 500), latin only; each aesthetic's display face is a subset holding only the letters it shows.
- Images: public domain or CC0 only, credited, processed by `astro:assets` to AVIF and WebP with fixed dimensions. Entries without an image show a type poster made from their palette.
- Never link or embed creators' videos, posts, galleries or wikis. Research is cited by name in plain text.
- UI copy lowercase, plain English, no em or en dashes.
- JavaScript only where a page needs it: spotlight search, browse filters, identify, prompt tabs, copy buttons, clock.

## Phases
1. [x] Scaffold, tokens, base layout, menu bar, footer, fonts
2. [x] Data import (research folder to `src/data/`, images to `src/assets/refs/`)
3. [x] Pages
4. [x] SEO and agent files
5. [x] Check script, build, Lighthouse, screenshots
6. [x] Report

## Results (2026-12-11)
- Build: 195 HTML pages plus 168 Markdown twins, 170 JSON files, llms.txt, llms-full.txt, sitemap.xml, search.json. About 25 s with a warm image cache.
- `pnpm check`: passes.
- Lighthouse 13.6 mobile on local preview: home 99/100/100/100, frutiger-aero 100/100/100/100, browse and identify performance 100. Accessibility, best practices and SEO 100 on every page type.
- Checked by eye at 1440 and 390, light and dark.

## Open
- Contact address for suggestions and image removals (no form or email on the site yet).
- Live MCP server, API keys, identify by embeddings, deploy.
- Licence for the entry text and the API (not stated on the site yet).

## Sources
- Research and catalogue: /Users/weeblet/Developer/hypervoid-inc/internetaesthetics/research/
- Prototype: /Users/weeblet/Developer/hypervoid-inc/internetaesthetics/prototype/

## Phase 2: design references and generated kits (started 2026-12-11)
Decisions from the founder:
- Design references: credited card, our own screenshot of the work's page (live or Wayback Machine), link to it. Primary sources only, no Pinterest, social posts, fandom wikis or reposts.
- Pilot 12 entries first (one per family), then the other 156 in batches after review: frutiger-aero, neobrutalism, vaporwave, cyberpunk, cottagecore, dark-academia, city-pop, 8-bit, risograph, bauhaus, kawaii, barbiecore.
- Nano Banana 3 (gemini-nano-banana-3) sample set first: frutiger-aero, vaporwave, dark-academia, each a hero (2K), moodboard (2K), transparent UI kit (2K) and wallpaper (4K). Done: 12 images, about $0.79. Full-size originals and prompts in /Users/weeblet/Developer/hypervoid-inc/internetaesthetics/generated/nano-banana-3-sample/ (not in the public build).

Done when:
- [x] 12 pilot entries plus Technozen show 4 or 5 design references (62 total) with a working link, a credit and our screenshot; `pnpm check` passes with the reference hosts allowed. ankush.one sits second under Technozen.
- [x] Generated kits tried, then removed at the founder's request (2026-12-11): the site shows no AI-generated content. Originals stay outside the site.
- [x] Founder chose: top 74 entries (popularity 3+) next, period originals first, then review before the other 81.
- [ ] Top 74: 8 research batches (scratchpad research/brief-b0..b7), run 4 at a time to spare the Wayback Machine; screenshot, review, integrate, `pnpm check`.

Contact: aesthetics@ankushkun.com, on the about page, in the footer and in the Organization structured data.

## Phase 3: polish pass (started 2026-12-11)
Locked: stay inside the approved Aqua desktop design, tokens and copy rules. No new dependencies, no redesign.

Baseline measured (dev server, slow network, cache off):
- Home at 390: load CLS 0.095 (h1 wraps to two lines only after Inter loads).
- Identify at 1440: load CLS 0.021 (drop image unsized until load; box also resizes on every sample click).
- Browse: page height falls 7905 to 7097 (1440) and 18991 to 16203 (390) while scrolling (content-visibility guess on tiles).

Done when:
- [x] Bugs: mobile h1 shift, identify frame, browse tile heights, copy button width, clipped home JSON, white swatch label, timeline truncation, search hover. Also found and fixed: copy label stuck on "copied" after a double click; timeline gridlines stopped 900px down; browse filter input zoomed iOS (14px).
- [x] Polish: no fake close x, two-row footer, hover and press states, one easing family, sticky section heads, calmer hero at 1020 to 1140, even phone strip, phone browse filters, softer dots.
- [x] Motion: home hero entrance (once), page crossfade, phone menu fade, reduced motion collapses all of it.
- [x] Verify: pnpm build, pnpm check, CLS re-measured under 0.01 on those pages, screenshots 1440, 1024, 390, light and dark.

Results (2026-12-11, dev server, slow network, cache off):
- Load CLS: home 390 0.095 to 0.0000; identify 1440 0.021 to 0.0006; browse page height now stable while scrolling (7102 at 1440, 16260 at 390).
- LCP on home with the entrance: about 0.48 s at 390 and 1440 (0.45 s and 0.33 s with reduced motion). Lighthouse not re-run: not installed locally.
- pnpm check: ok, 195 pages and 597 files.
- Headless screenshot note: Playwright full-page capture restarts CSS animations; shoot with animations disabled.

## Phase 4: landing hero and menu bar (2026-12-11)
- Menu bar: orb plus wordmark as one home link (centred orb removed); nav items as pills with a filled current page; "api" dropped from the nav as a duplicate of "for agents", "about" added; aqua search field with the shortcut (ctrl k off Mac); bar is see-through at the top and turns to glass over the first 48px of scroll (CSS scroll timeline, solid fallback and under reduced motion); phone menu icon folds into a close mark, "for agents" in the phone menu.
- Hero: desk windows sit inactive (grey lights) and become active under the pointer or keyboard focus; ASCII emoticons removed; main button reads "browse all 168 looks"; tagline in the secondary ink.
- Checked: pnpm build, pnpm check ok (195 pages, 597 files), load CLS 0.0001 or less on home and an entry at 1440 and 390, screenshots 1440, 1024, 390, light and dark, keyboard order and phone menu in a browser.

## Phase 5: spotlight search (2026-12-11)
- Ranking moved to `src/scripts/find.ts` (pure) with `scripts/find.test.ts` (`pnpm test`, node's own runner, no dependency): 13 tests. Exact name, name start, name words, alias (and which alias), part of a name, word starts in motifs and eras (90s finds 1990s), typos last.
- Real queries, before to after: frutigr, midcentury, 8bit, pc98 found nothing, now the right look; art no longer ranks Metalheart second; goth now Goth, Pastel Goth, Health Goth.
- `search.json` gains `a` (aliases) and `y` (start year); existing fields unchanged. 84 KB, 28 KB gzipped.
- Dialog: recent (localStorage `ia:recent`, this browser only), popular and pages when empty; families and pages as results; loading row after 150 ms, error row with retry, no results row with browse and suggest; esc clears then closes; arrows wrap; cmd or ctrl enter opens a new tab; "/" opens; page scroll locked; closes on pagehide; result count for screen readers.
- Motion: keyboard opens are instant, pointer opens fade in 150 ms (panel and dimmer together), close fades in 100 ms, results never animate.

## Phase 6: deploy and remote MCP (2026-12-11)
- GitHub: https://github.com/ankushKun/internetaesthetics.com (public, main). Description, homepage and topics set. Installed agent skills are not committed; skills-lock.json reinstalls them.
- Cloudflare: Worker `internetaesthetics` on Ankush4singh@gmail.com's Account (c19bfc6b0c700c267321ea7affb78bbd), custom domain internetaesthetics.com. Wrangler profile `ankush` is bound to this folder; the `personal` profile (construct.computer account) is untouched.
- Worker: static assets from dist/ (auto trailing slash, 404 page, public/_headers for caching and CORS); only /mcp runs code.
- MCP: https://internetaesthetics.com/mcp, stateless Streamable HTTP, JSON replies, no key, read only. Tools: search_aesthetics, get_aesthetic, list_aesthetics, list_families, get_prompt, match_palette, compare_aesthetics. New agent file /api/v1/pairs.json. Docs on /developers/#mcp, llms.txt, README.
- Checked: pnpm test 24 of 24 (13 ranking, 11 MCP against dist), pnpm check ok (195 pages, 599 files), local wrangler dev, live pages and MCP calls.

Open:
- Workers Builds (deploy on push): connect the GitHub repo in the Cloudflare dashboard; build `pnpm build`, deploy `npx wrangler deploy`, NODE_VERSION 24.
- www.internetaesthetics.com: no DNS yet; needs a proxied record plus a www to apex redirect rule (the wrangler login cannot write DNS or rules).
- MCP: no rate limit or analytics beyond Workers observability; identify by image embeddings not started.

## Phase 7: PostHog analytics (2026-12-11)
- Project token phc_nBvIM... (EU cloud, shared with ankush.one, so every event has `site`), proxy https://api.ankushkun.com/spot.
- Browser: stub plus deferred library (loads after page load and idle, about 137 KB compressed). person_profiles always, autocapture with copied text, rage and dead clicks, heatmaps, web vitals and network timing, exceptions, console logs and replay with inputs unmasked. Product events for search, copy, prompts, browse, identify, outbound links and 404s.
- Worker: every non-build request passes through it (run_worker_first all but /_astro and /fonts). server_request for agent files, API, MCP and non-browser clients; MCP events per message with a stateless session id naming the client.
- Checked: 32 tests (5 analytics, 14 MCP, 13 ranking); end-to-end browser run with every event intercepted (none sent); proxy /batch accepts the Worker format (one labeled analytics_setup_check event sent); phone TBT 0 to about 60 ms, LCP unchanged.

Open (PostHog project settings, needs a login):
- Session replay is off for the project; turn it on to get recordings.
- Heatmaps and toolbar allow only https://ankush.one/; add https://internetaesthetics.com/.
- Exception autocapture is off in the project; the client enables it, error tracking settings may still need it on.
- No consent banner: EU visitors get cookies and replay without a prompt. Decide whether to add one.

## Phase 8: support links (2026-12-12)
- .github/FUNDING.yml: GitHub Sponsors, Ko-fi and Buy Me a Coffee, all ankushKun (Sponsors listing is live and public).
- Site: one /about/#support section with three buttons (Simple Icons 16.36.0 marks as brand-colour app icons), plus quiet pointers from the footer and /agents/, and a line in llms.txt. Clicks report as support_link_clicked.

## Phase 9: agent setup, Agent Skill, README (2026-12-12)
- skills/internet-aesthetics/SKILL.md (Agent Skills spec: name and description checked). Served at /skills/internet-aesthetics/SKILL.md with a discovery index at /.well-known/agent-skills/index.json, so both `npx skills add ankushKun/internetaesthetics.com` and `npx skills add internetaesthetics.com` work (checked in a throwaway HOME, along with `npx add-mcp`).
- src/lib/agents.ts: the universal prompt (inline commands, per research: hosted install.md is deprecated), six one-click installs, and 32 clients. /agents/ renders it; `pnpm readme` writes the README section from it.
- README: banner, search demo GIF and aesthetics wall in light and dark (.github/readme/), rendered from the site's own styles and fonts with Playwright and ffmpeg (generators kept outside the repo).
- Research notes: Cursor is now Grok Build (2026-11-30), Windsurf is now Devin Desktop, Gemini CLI gives way to Antigravity CLI for free users, OpenCode v2 nests servers under mcp.servers (the CLI command handles it). Not used because unverified: the claude.ai connector prefill link. Zed and LM Studio transport, and Construct's skill click path, are from docs but untested.

Open:
- MCP Registry listing as com.internetaesthetics/internet-aesthetics (HTTP auth key served by the Worker, then mcp-publisher publish).
- Cline MCP Marketplace submission (needs a 400x400 logo).
- Site bug seen while making README art: poster tiles break wide display faces mid-word (Synthwave in Monoton, 8-Bit at its hyphen).

## Phase 10: UI kits, get_kit, DESIGN.md (2026-12-12, overnight /goal run)
- Goal: give design agents everything prebuilt to recreate a look: kits (stylesheet + components + preview), tokens, DESIGN.md, references.
- Kits: src/kits/<id>/kit.css (scoped under .ia-<id>, tokens --ia-*) + kit.json (fonts, showcase copy, notes with exact values). Shared classes: ia-btn(--primary), ia-nav, ia-brand, ia-hero, ia-window(__bar, __title, __controls, __body), ia-field, ia-input, ia-check, ia-badge, ia-panel, ia-list, ia-row. Built into /kits/<id>/ (showcase), /kits/<id>.css (export), entry JSON `kit`, entry Markdown and the entry page "ui kit" section. Preview public/kits/<id>.jpg is 1200x600, rendered with the scratchpad kitshot.mjs (viewport screenshot, not fullPage).
- Quality bar (user feedback on the first Frutiger Aero kit: "sloppy"): kits must look like the era's real UI, not a modern SaaS page in new colours. Study real references first. Frutiger Aero is now Vista style: aurora backdrop, dark glass toolbar, streaked glass window frames, green gel primary, orbs, caption buttons with glyphs.
- MCP: get_kit (text: rules, stylesheet, components, Tailwind; image block: the preview jpeg; image:false skips it). list_aesthetics marks kit:true. get_aesthetic format "design" returns DESIGN.md.
- DESIGN.md (google-labs-code/design.md alpha) for every entry at /aesthetics/{id}/DESIGN.md, from src/lib/designmd.ts. All 168 pass `npx @google/design.md lint` with no warnings. It replaced the old "design" prompt target (which guessed colour roles).
- Peer session (reference research) owns src/data/inspiration.json and src/assets/shots/; I commit its batches. 157 refs across 33 entries as of 3630e02.
- Checked: 36 tests, pnpm check ok, deployed with wrangler (Workers Builds did not pick up pushes quickly; deploy by hand).

Next:
- More kits at the same bar: vaporwave, y2k-futurism, synthwave, dark-academia, neobrutalism, skeuomorphism, webcore/old-web, 8-bit.
- A /kits/ index page once there are several.
- Poster bug (wide display faces breaking mid-word).

## Phase 11: visual references over MCP, more kits, taste and unslop pass (2026-12-12)
- Kits live: frutiger-aero, vaporwave, skeuomorphism, dark-academia, neobrutalism (/kits/). Built by forks with a strict brief (study real refs, iterate on renders); each reviewed by eye before shipping.
- MCP now 10 tools. get_moodboard(brief): best look via strict search then weighted any-word search (name hits x3, popularity breaks ties), rules, kit, up to 4 captioned image blocks. get_references(id?, query?, source?, limit, images): real work and public domain images with look_for, thumbs inline. Images default off for text-only clients (opencode, cline, roo, crush, goose, aider, continue, kimi, droid, iflow...) by session client name; `images` arg overrides. Modeled on Nutlope's Inspo (image blocks, never AVIF, captions, lite for text-only).
- Entry JSON design_references and references carry screenshot + thumb (640px jpg, ~30 KB, ~340 tokens). /api/v1/references.json lists all 210.
- Taste/unslop audit: site judged light slop (designed, keeps its Aqua brand). Fixed: blue glow under primary gel, markers run-on, identify bars all accent, long agents lede. copy-lint and the taste layout checker found nothing real; their one-section-per-screen rules do not fit a reference site. SKILL.md now says a named look wins over anti-slop rules inside the work.
- Poster titles never break mid-word (longest word fit by measured face width).
- Tests: 41.

Next:
- More kits: y2k-futurism (peer is fetching Wayback refs), synthwave, webcore/old-web, 8-bit, cyberpunk, cottagecore.
- MCP: resource templates (aesthetic://{id}/DESIGN.md), Skills-over-MCP, protocol 2026-07-28.
- Later on 2026-12-12: kits synthwave, 8-bit, webcore, cyberpunk shipped (9 total); home page ui kits band. MCP speaks 2026-07-28 (server/discover, _meta version and client, resultType, ttlMs/cacheScope) plus every legacy version via initialize; resources aesthetic://{id}/DESIGN.md, aesthetic://{id}/entry.md, kit://{id}.css. Kit font faces declare only listed weights; static multi-weight families download per weight (<family>-<w>.woff2). 44 tests.
- In progress: kits cottagecore, y2k-futurism, bauhaus, city-pop.

## Phase 12: kits v2 (2026-12-12)
- User verdict on v1 kits: "AI generated slop": illustrated posters, not kits. v2 = one shared specimen (src/kits/specimen.html): an app screen (app bar, settings window, library card with tabs and table, storage card) plus a component sheet (type, buttons, fields, choices, alerts, badges, progress, menu, tooltip, accordion). Components are cut at <!-- COMPONENT: name --> markers.
- Kits style plain HTML plus ia-appbar, ia-window(__bar/__title/__controls/__body/__status), ia-card, ia-badge[data-tone], ia-alert[data-tone], ia-menu, ia-tip, button.ia-primary. src/kits/base.css carries structure only, at zero specificity. kit.json is now {fonts, notes}.
- Token contract (CONTRACT in src/lib/kits.ts) is enforced at build: --ia-bg, surface, surface-2, text, text-muted, border, accent, accent-text, focus, success, warning, danger, radius, shadow, font-body, font-display, font-mono.
- Rules: no scenery or props; the look lives in materials and type; 4.5:1 body text; focus rings; real states. All 13 kits converted and reviewed; DESIGN.md lint clean; previews from scratchpad tools/kitshot2.mjs (app screen element, sizes read from the JPEG header by previewSize()).
- 2026-12-12 later: all kits pass 320 and 390 widths (measured live); base.css scrolls tables under 480px, tooltips anchor to the trigger start. MCP serves the Agent Skill over io.modelcontextprotocol/skills (skills/list, skills/get, skill://internet-aesthetics/SKILL.md with a SHA-256 manifest). 45 tests. In progress: kits goth, steampunk, mid-century-modern, retrofuturism.
- 2026-12-12 later: kits mid-century-modern, retrofuturism, goth, steampunk shipped (17). Entry fact chips wrap (all 168 entries 320 and 390 clean). fonts.mjs skips half-made kits. In progress: japandi, solarpunk, kidcore, crt-vhs.
- 2026-12-12 later: kits japandi, solarpunk, kidcore, crt-vhs shipped (21 total, all 320/390 clean live). Note: solarpunk is the weakest (close to generic green SaaS); a stronger Art Nouveau pass is a candidate.
Next candidates: kits for light-academia, atompunk, cassette-futurism, miami-vice, barbiecore, yume-kawaii, mcbling, gen-x-soft-club, heisei-retro, frutiger-metro; group /kits/ by family once it passes ~24.
- 2026-12-12 later: kits light-academia, atompunk, cassette-futurism, miami-vice, barbiecore shipped and solarpunk reworked (27 total, all 320/390 clean live). /kits/ grouped by family. README has a UI kits section (.github/readme/kits-*.webp, built from public/kits previews).
- 2026-12-12 later: kits heisei-retro, chromecore, mcbling, yume-kawaii, gen-x-soft-club, frutiger-metro shipped (33 total, all 320/390 clean live). Peer batch 3 live: 243 refs across 54 entries. check.mjs now fails on any missing self-hosted font (fonts.mjs can flip a family between variable and per-weight files between runs; the check catches a broken result).
- MCP sizes trimmed: get_kit part (all|css|components|tokens), structured content small; get_aesthetic points to get_kit and format design. get_kit ~8k tokens, get_aesthetic ~5k.
- 2026-12-12 later: kits analog-horror, seapunk, whimsigothic, frutiger-eco, memphis-milano, international-typographic-style (39 total; all 320/390 clean live, measured by me). fonts.mjs: union of weights across kits; old file form removed only after the new one saves.
- Specimen gained hero and pricing sections (from vibrant.design's section-first idea), built from parts every kit styles; components now: app-bar, window, card, hero, pricing, typography, buttons, fields, choices, alerts, badges, progress, menu, tooltip, accordion. The hero carries the page's only h1. Lesson: chain build && check && deploy, never with ";".
- Standalone test (scratchpad tools/standalone.mjs): a blank page with only the live kit CSS and get_kit component HTML renders correctly with fonts. It caught the hero being unreadable on dark backdrops; the hero now carries its own surface, and docs say text belongs on surfaces.
- Skill refined: triggers for retro interface and kit requests, "modern product, not a poster" rule, a check-your-work step.
- 2026-12-12 later: kits dreamcore, witchcore, early-cyber, clean-girl, coquette, old-money (45 total; all 320/390 clean live).
- 2026-12-12 later: kits cybercore, corporate-memphis, indie-sleaze, cybersigilism, mallgoth, metalheart (50 total; all 320/390 clean live. Earlier counts in this log were one too high from the solarpunk rework round on: 26, 32, 38, 44, not 27, 33, 39, 45). README kit count made count-free.
- 2026-12-12 later: kits goblincore, diner-kitsch, kawaii, afrofuturism, lofi, ascii-art (56 total, counted from src/kits; all 320/390 clean live). Kit previews also ship as 720px WebP (grids and MCP image blocks).
- 2026-12-12 later: kits web-brutalism, acid-design, weirdcore, laser-grid, fairycore, coastal-grandmother (62 total, counted from src/kits; all 320/390 clean live). fonts.mjs keeps any family already on disk, so runs no longer flip tracked files.
- 2026-12-12 later: kits low-poly-art, mallsoft, gorpcore, vector-minimalism, cybergoth, animecore (68 total, counted). Peer batch 4 live: 356 design references across 84 entries (409 visual references incl. public domain). Peer's final Wayback batch expected next.
- Kits page: family jump chips; tiles fit 320. Inline code in running text wraps. All main pages (home, kits, aesthetics, timeline, identify, compare, a pair, agents, about, a family, 404) measured 390/320 clean live (scratchpad tools/pagewidths.mjs).
- Sweep: all 168 entry pages 390/320 clean live; all 168 DESIGN.md lint with 0 errors and 0 warnings; contact sheet of all 68 kits reviewed (no redo needed; the soft light kits cluster at thumbnail size by register only).
- 2026-12-12 later: kits glassmorphism, neumorphism, danish-pastel, pc-98, punk-zine, glitchcore (74 total, counted; all 320/390 clean live).
- 2026-12-12 later: kits neo-y2k, nu-brutalism, old-web, googie-kitsch, pastel-goth, psx-horror (80 total, counted; all 320/390 clean live).
- 2026-12-12 later: kits risograph, rave-flyer, boho-chic, nightcore, soft-grunge, vectorheart (86 total, counted; all 320/390 clean live). Lesson: brief from the entry, not memory (vectorheart and nightcore entries differ from popular descriptions; forks rightly followed the entries).
- 2026-12-12 later: kits corporate-scene, corporate-grunge, corporate-cyberspace, cyberbougie, curly-girly, live-laugh-love (92 total, counted; all 320/390 clean live). Briefs now name the entry as the source of truth.
- 2026-12-12 later: kits frasurbane, health-goth, hexatron, global-village-coffeehouse, electroclash, dollar-store-vernacular (98 total, counted; all 320/390 clean live). 70 entries still without kits.
- 2026-12-12 later: kits technozen, shibuya-kei, sovietwave, witch-house, supergraphic-ultramodern, deco-luxe (104 total, counted; all 320/390 clean live). Sovietwave and witch-house carry no political or religious symbols (abstract geometry and triangles only). Peer's final Wayback batch not yet received (inspiration.json still 356).
- 2026-12-12 later: kits wacky-pomo, neon-ooze, utopian-scholastic, paperback-chic, urban-grunge, pixelscape (110 total, counted; all 320/390 clean live). 58 entries without kits.
- 2026-12-12 later: kits sportsbrut, disco-deco, pastel-southwestern, millennium-disco, industrial-gothic, genericana (116 total, counted; all 320/390 clean live). Peer's final batch live: 377 design references across 86 entries. 31 Wayback captures parked by the peer (rate limit); a top-up batch may follow.
- 2026-12-12 later: kits zen-x, eco-beige, austurbane, gen-x-home, groovival, nouveau-organic (122 total, counted; all 320/390 clean live). 46 entries without kits.
- 2026-12-12 later: kits decoplex, factory-pomo, festival-marketplace, gay-nineties-revival, mid-century-medieval, pacific-punk-wave (128 total, counted; all 320/390 clean live). 40 entries without kits.
- 2026-12-12 later: kits rad-dog-neon-surf, new-wave-tropical, cyberdelia, bubblegum-bling, neo-vectorheart, jumbled-font (134 total, counted; all 320/390 clean live). 34 entries without kits.
- 2026-12-12 later: kits dorfic, four-colors, superflat-pop, silicon-dreams, preschool-pop, memphis-jr (140 total, counted; all 320/390 clean live). 28 entries without kits.
- 2026-12-12 later: kits normcore, internet-awesomesauce, graffiti-pop, polychrome, outrun, liminal-space (146 total, counted; all 320/390 clean live). 22 entries without kits. mcp.test no-kit case now picks any entry without a kit (was hardcoded liminal-space and went stale). Never pipe pnpm test through grep in the deploy chain; it masks failures.
- 2026-12-12 later: kits industrial-americana, mission-school, vectorbloom, blob-world, shibuya-punk, hipness-purgatory (152 total, counted; all 320/390 clean live; 45/45 tests). 16 entries without kits.
- 2026-12-12 later: kits contempo-eclectic, corporate-hippie, pulp-fantasy, renaissance-revival, surrealism, airbrush-surrealism (158 total, counted; all 320/390 clean live; 45/45 tests). 10 entries without kits.
- 2026-12-12 later: kits indiecraft, whimsicraft, neoclassical-pomo, pomo-faux-ruins, radical-surrealism, ultramodern-revival (164 total, counted; all 320/390 clean live; 45/45 tests). 4 entries without kits: themed-spaces, yami-kawaii, soft-colonial-wanderlust, juminocore.
- 2026-12-12 later: kits themed-spaces, soft-colonial-wanderlust, yami-kawaii, juminocore. Every one of the 168 entries now has a v2 kit (168 counted; all 320/390 clean live; 45/45 tests). The mcp no-kit test now returns early because no entry lacks a kit; it runs again if a new entry lands without one. yami-kawaii kept to plaster tape as its only medical nod (no pills, syringes or self-harm); soft-colonial-wanderlust uses neutral ephemera only (no people, places or flags).
- 2026-12-12 later: contact-sheet audit of all 168 kit previews (no weak outliers found; skeuomorphism and technozen checked full size). /kits/ first load 72 KB at 1440, lazy images. MCP get_kit description now lists the v2 components and drops 'only some aesthetics have one'; instructions say every entry has a kit. Deployed and verified live.
- 2026-12-12 later: hero+pricing audit of the 34 kits made this session (sectionshot). Fixed renaissance-revival hero title (foil gradient now per line; middle line was ~2.8:1) and neoclassical-pomo (button keystones removed, apex keystone now stone; notes updated, preview re-rendered). Deployed. Peer session not running; no coordination possible this round. Local python http.server hangs here; use the astro dev server on :4321 for renders.
- 2026-12-12 later: SKILL.md and README now say every look has a kit (were 'most popular looks' / 'when the look has one'); skill lists ia-hero, ia-pricing and ia-primary. Live skill verified.
- 2026-12-12 later: skills.sh pass (top design skills: design-mobile-apps, frontend-design, ui-taste, ui-ux-pro-max). Applied: a Common mistakes section and a skip line in SKILL.md (failure-prevention pattern); declined a references/ catalog since llms.txt already is one. Kit stylesheet header now lists ia-hero, ia-pricing, ia-primary and the backdrop rule. Inspo re-check (inspo.context.dev search_designs; inspomcp.dev 15 tools, recommend(brief), DESIGN.md per site, desktop and mobile captures): we match on brief-to-look (get_moodboard), references, DESIGN.md and components; gap noted: no mobile capture of kits in get_kit. Deployed.
- 2026-12-12 later: kits at phone width. public/kits/mobile/<id>.webp (390 wide, app screen capped at 1000 css px, ~30 KB, 5.0 MB total) for all 168; kit JSON has preview_mobile; get_kit mobile:true adds it as a second image (test added, 46/46). Render a new kit with: node scratchpad/tools/mobileshot.mjs <base> public/kits/mobile <id> (waits on load, not networkidle; the live site's analytics keep networkidle slow). Note: ls is aliased to an icon-printing tool here; use find for lists.
- 2026-12-12 later: new components for every kit: breadcrumbs (ia-crumbs, an ol) and pagination (ia-pages, buttons with the current page ia-primary). Built from each kit's own links and buttons, so no per-kit CSS; base.css sets li display:block so kits' li::marker ornaments stay out. Docs, MCP description, skill, README and kit header list them; test covers them. Full 168-kit width sweep at 390/320 found 5 kits whose hero headline overflowed 320 (pre-existing, not the new section): chromecore, 8-bit, barbiecore, memphis-milano, synthwave; each got a max-width 360px h1 size. All 168 clean live. Width probe that ignores scroll containers: scratchpad/tools/wide.mjs.
- 2026-12-12 later: /api/v1/kits.json (every kit: name, family, stylesheet, preview, preview_mobile, root class, fonts, contract tokens; 180 KB), listed on /agents/, llms.txt, README and the skill; llms.txt now says every entry has a kit. Test added (47/47). Live.
- 2026-12-12 later: dialog component for all 168: <dialog class="ia-dialog"> wrapping the kit's own ia-window, opened with command="show-modal" (no JS); base sets width, strips UA chrome, dims ::backdrop. Checked open in 8 kits at 1200 and 3 at 320. Full sweep: all 168 clean at 390/320 live. 47/47 tests.

## For the reference agent (handoff, 2026-12-12)
Your session was not running when I last checked, so this is the note instead of a message. src/data/inspiration.json and src/assets/shots/ are still yours; I have not touched them. 86 entries have design references and 82 do not. Every entry now has a UI kit, with desktop and phone pictures at /kits/<id>.jpg and /kits/mobile/<id>.webp, so references are the gap agents still feel most. The entries without references, in collection order: metalheart, bubblegum-bling, chromecore, corporate-cyberspace, cyberdelia, early-cyber, four-colors, frutiger-eco, internet-awesomesauce, neo-vectorheart, pixelscape, urban-grunge, dorfic, vectorbloom, cyberbougie, frasurbane, paperback-chic, utopian-scholastic, austurbane, gen-x-home, sportsbrut, mallsoft, diner-kitsch, themed-spaces, hexatron, laser-grid, sovietwave, global-village-coffeehouse, eco-beige, nouveau-organic, pastel-southwestern, zen-x, industrial-gothic, electroclash, health-goth, shibuya-kei, witch-house, disco-deco, millennium-disco, blob-world, shibuya-punk, silicon-dreams, polychrome, airbrush-surrealism, corporate-grunge, dollar-store-vernacular, hipness-purgatory, pulp-fantasy, festival-marketplace, genericana, graffiti-pop, indiecraft, industrial-americana, jumbled-font, mission-school, new-wave-tropical, soft-colonial-wanderlust, whimsicraft, superflat-pop, supergraphic-ultramodern, contempo-eclectic, corporate-hippie, deco-luxe, decoplex, factory-pomo, gay-nineties-revival, groovival, mid-century-medieval, neoclassical-pomo, pacific-punk-wave, pomo-faux-ruins, radical-surrealism, renaissance-revival, ultramodern-revival, curly-girly, juminocore, neon-ooze, wacky-pomo, yume-kawaii, memphis-jr, preschool-pop, rad-dog-neon-surf. Your 31 parked Wayback captures were not committed. Stay inside the founder-approved list; anything outside it needs the founder.
- 2026-12-12 later: took over references for entries with none (reference agent offline for hours; no uncommitted work of its own in the repo). Pilot: chromecore 4, early-cyber 4, frutiger-eco 3, laser-grid 3, mallsoft 3, diner-kitsch 3 = 20 new (dropped deadmalls.com: chrome not the look; Johnny Rockets capture: mostly empty; PPG Place: daylight is on laser-grid's avoid list). 397 references across 92 entries; 76 entries still without. Tools: scratchpad/tools/mergerefs.mjs (validates fields, kinds, shot size, ranks, archived flag, sorted merge; DRY=1 for a dry run), droprefs.mjs (drop and renumber), revsheet.mjs (review sheet). Every shot viewed before merge.
- 2026-12-12 later: references round 2: blob-world 4, bubblegum-bling 3, metalheart 3, airbrush-surrealism 3, corporate-cyberspace 3, corporate-grunge 4 = 20 new. 417 references across 98 entries; 70 entries still without. Notes from forks: Web Design Museum and AIGA throw bot checks after repeated requests; Flash-era Wayback captures mostly render blank; Fonts In Use and the People's Graphic Design Archive are reliable, credited sources.
- 2026-12-12 later: references round 3a: cyberdelia 4, dollar-store-vernacular 3, electroclash 3, four-colors 3 = 13 new; 430 across 102 entries; 66 without.
- 2026-12-12 later: references 3b: curly-girly 3, cyberbougie 4; 437 across 104 entries; 64 without.
- 2026-12-12 later: references 4a: health-goth 3, hexatron 4, hipness-purgatory 5, internet-awesomesauce 4 = 16; 453 across 108 entries; 60 without.
- 2026-12-12 later: references 4b: frasurbane 3, global-village-coffeehouse 3; 459 across 110 entries; 58 without.
- 2026-12-12 later: references 5a: juminocore 3, neo-vectorheart 3, pixelscape 3, pulp-fantasy 3; 471 across 114 entries; 54 without.
- 2026-12-12 later: references 5b: neon-ooze 3, paperback-chic 4; 478 across 116 entries; 52 without.
- 2026-12-12 later: references 6a: silicon-dreams 3 (Myst dropped), sovietwave 4, superflat-pop 4, supergraphic-ultramodern 4; 493 across 120 entries; 48 without.
- 2026-12-12 later: references 6b: shibuya-punk 3, shibuya-kei 3; 499 across 122 entries; 46 without.
- 2026-12-12 later: references 7a: yume-kawaii 3, austurbane 4; 506 across 124 entries; 44 without.
- 2026-12-12 later: references 7b: wacky-pomo 3, witch-house 3; 512 across 126 entries; 42 without.
- 2026-12-12 later: references 7c: urban-grunge 3, utopian-scholastic 4; 519 across 128 entries; 40 without.
- 2026-12-12 later: references 8a: contempo-eclectic 4, corporate-hippie 4; 527 across 130 entries; 38 without.
- 2026-12-12 later: references 8b: disco-deco 3, dorfic 2 (ASIMO dropped, Flash placeholder), deco-luxe 3, decoplex 3; 538 across 134 entries; 34 without.
- 2026-12-12 later: outside links open in a new tab: astro.config.mjs build step adds target=_blank rel=noopener to every <a> whose href leaves the site (1549 links); check.mjs fails on any that miss it. Reference agent back online; split agreed alphabetically: mine = eco-beige, factory-pomo, festival-marketplace, gay-nineties-revival, gen-x-home, genericana, graffiti-pop, groovival, indiecraft, industrial-americana, industrial-gothic, jumbled-font, memphis-jr, mid-century-medieval, millennium-disco, mission-school, neoclassical-pomo. Theirs = the other 17 plus old-web/clean-girl/normcore/soft-grunge top-ups and the 31 parked captures. They hand off shots plus a JSON; I review and merge so only one of us writes inspiration.json.
- 2026-12-12 later: references 9a: eco-beige 4, factory-pomo 4; 546 across 136 entries; 32 without (15 mine incl. in-flight, 17 the reference agent's).
- 2026-12-12 later: references 9b: gen-x-home 3, genericana 3; 552 across 138 entries.
- 2026-12-12 later: references 9c: festival-marketplace 2, gay-nineties-revival 5; 559 across 140 entries. Mine left: graffiti-pop, groovival, indiecraft, industrial-americana, industrial-gothic, jumbled-font, memphis-jr, mid-century-medieval, millennium-disco, mission-school, neoclassical-pomo.
- 2026-12-12 later: references 10a: graffiti-pop 4, groovival 4; 567 across 142 entries.
- 2026-12-12 later: references 10b: industrial-gothic 5, jumbled-font 3; 575 across 144 entries.
- 2026-12-12 later: references 10c: indiecraft 4, industrial-americana 3; 582 across 146 entries.
- 2026-12-12 later: references 10d: memphis-jr 2 (Fresh Prince dropped: same page already under jumbled-font; Saved by the Bell kept, shared with jumbled-font, as CARI's defining Memphis Jr example), mid-century-medieval 4; 588 across 148 entries.
- 2026-12-12 later: references 10e: millennium-disco 3 (Boogie Nights title credit set unverified: page names the director, not a title designer), mission-school 4, neoclassical-pomo 3. My 17 of the split are done. 598 across 151 entries; the other 17 are the reference agent's.
- 2026-12-12 later: merged reference agent batch c1 (new-wave-tropical 3, nouveau-organic 3, pacific-punk-wave 4, pomo-faux-ruins 3, rad-dog-neon-surf 4, radical-surrealism 4, soft-colonial-wanderlust 3, sportsbrut 5); 627 across 159 entries. Batch c2 (9 entries) pending on Wayback rate limits.
- 2026-12-12 later: from a vibrant.design pass (it groups work by section: hero, features, pricing, CTA, testimonials, FAQ, login): added features grid (ia-features of ia-card), testimonial (figure.ia-card.ia-quote with blockquote) and sign-in (ia-window.ia-signin with fields) to every kit, zero per-kit CSS. Checked in 8 kits; all 168 clean at 390/320 live. Kits now cover 21 parts.
- 2026-12-12 later: merged batch c2 (polychrome 4, themed-spaces 5, vectorbloom 3); 639 across 162 entries. Open with the reference agent (batch c3): ultramodern-revival, zen-x, preschool-pop, pastel-southwestern, renaissance-revival, whimsicraft.
- 2026-12-12 later: top-up: dorfic 3 (Q.U.B.E.). festival-marketplace and memphis-jr stay at 2: no further credited, dated, in-era work found (fork searched CARI examples, FIU, PGDA, IA, Macintosh Garden, Art of the Title). mergerefs has TOPUP=1 for adding to an entry (ranks must continue).
- 2026-12-12 later: new-tab links moved from an astro:build:done hook to src/middleware.ts. The hook only ran on production builds, so the dev server (localhost:4321) served outside links without target and they replaced the tab. Middleware runs in dev and at build; checked by clicking reference links in a real browser on dev and live.
- 2026-12-12 later: every page checked in a real browser after scripts run (scratchpad tools/alltabs.mjs): 365 pages, 1803 outside links on live, all target=_blank; same on dev. Merged batch c3 (pastel-southwestern 3, preschool-pop 5, renaissance-revival 5, ultramodern-revival 3, whimsicraft 5, zen-x 4): 665 references, every one of the 168 entries now has references. Committed everything and deployed.

## Phase 13: references first, kits unpublished (started 2026-12-12)
Founder: the kits look like slop. Hide them for now and make the site a reference and inspiration tool for agents designing their own sites, apps, graphics and media.

Locked:
- Kits unpublished, source kept: no /kits/ pages, stylesheets, previews or kits.json in the build; no kit in nav, footer, home, entry pages, entry JSON and Markdown, DESIGN.md, MCP (get_kit, kit:// resources, kit fields), llms.txt, agents page, skill, README. src/kits and the preview images stay in the repo outside public/ so they can come back.
- Entry page order (planned): look (summary, origin, markers, motifs, light, not this), palette, type, websites in the look, other work, images, prompts, related, sources, for agents. A jump bar to these sections.
- Research loop (founder chose both): top up the 56 looks with 2 or 3 design references to 4 or 5; 4 or 5 public domain or CC0 Commons images for the 130 looks with none. Same rules as before (primary sources, our own screenshot, credit and link; PD or CC0 read from Commons metadata).
- Research runs in delegated agents working only in the scratchpad (briefs: scratchpad refbrief.md, pdbrief.md; batches: batches.txt). This session reviews every contact sheet and merges with scratchpad tools/mergerefs.mjs and tools/mergeimgs.mjs.

Done when:
- [x] No kit anywhere in dist/ or MCP output; pnpm build, pnpm check and pnpm test pass (44 tests). Commit ce5da70 is the unpublish; to bring kits back, revert its kit parts and move src/assets/media/kits/desktop (the assets submodule) to public/kits and src/kits/_fonts to public/fonts/kits.
- [x] Entry pages reorganised (final order: the look, websites in the look, design references, images, palette, type, prompts, for agents, related, sources; jump bar) and checked at 1440 and 390. Markdown twin in the same order with screenshot links; DESIGN.md lists websites first. Home has a websites-in-the-look band where kits were.
- [x] Design reference top-ups merged (R1 to R8): 665 to 770 references; 167 of 168 looks have 4 or 5 (100 at 5, 67 at 4). festival-marketplace stays at 2 after two full searches (leads are offline print annuals and the Rouse papers).
- [x] Public domain images merged (P1 to P10): 53 to 497 images, 38 to 159 looks with images. 9 looks have none and 58 have 1 to 3 (Commons has no more PD or CC0 that fits; mostly CC BY-SA, in-copyright design, or people as the subject). Looks that already had images before this phase were not topped up.
- [x] Deployed 2026-12-12 with phases 14 to 20 (Worker version 37245bd5).
- 2026-12-12: merged P3 (51 images, 14 looks; corporate-memphis none on Commons; flat home icon dropped as generic). 104 images across 52 entries.
- 2026-12-12: merged P2 (58 images, 14 looks; pixelscape only 1). 162 images across 66 entries.
- 2026-12-12: merged R4 (13 references; electroclash, health-goth, shibuya-kei, disco-deco, millennium-disco, shibuya-punk at 5, witch-house 4). 678 references.
- 2026-12-12: merged R3 (14 references; gen-x-home, mallsoft, diner-kitsch, laser-grid, global-village-coffeehouse, nouveau-organic, pastel-southwestern all at 5). 692 references.
- 2026-12-12: merged P1 (30 images, 10 looks; mercury drop dropped; webcore, vectorheart, frutiger-metro none on Commons; old-web 1, four-colors 2, mcbling 3, neo-y2k 3). 192 images across 76 entries.
- 2026-12-12: merged R1 (12 references; old-web 1 to 5; Lost in Translation poster dropped, off palette; cybercore, bubblegum-bling, four-colors, gen-x-soft-club at 4). 704 references.
- 2026-12-12: merged R2 (12 references; Overwatch dropped from dorfic; vectorbloom and dorfic at 4, the rest at 5). 716 references.
- 2026-12-12: merged R6 (14 references; all seven at 5). 730 references.
- 2026-12-12: merged R5 (11 references; Hobby Lobby dropped; live-laugh-love 4; festival-marketplace still 2 after a second full search: best leads are offline print annuals and the Rouse papers). 741 references.
- 2026-12-12: merged R7 (12 references; Mr. Bolo charm and TMNT storybook dropped; juminocore and neon-ooze at 4). 753 references.
- 2026-12-12: merged P5 (39 new images plus 2 shared; Organic 96 flyer dropped, doubtful CC0 claim; corporate-scene, indie-sleaze, health-goth at 3). 231 images.
- 2026-12-12: merged R8 (17 references; memphis-jr 2 to 4). All design reference batches done: 770 references.
- 2026-12-12: merged P6 (59 new plus 2 shared; red jelly dropped; blob-world 2, barbiecore 2). 290 images.
- 2026-12-12: merged P4 (46 new plus 1 shared; pastel-goth and yami-kawaii none fit on Commons; danish-pastel and pastel-southwestern 3). 336 images across 115 entries.
- 2026-12-12: merged P7 (44 new plus 9 shared; live-laugh-love cover set to the hand-painted sign; curly-girly 1). 380 images across 128 entries.
- 2026-12-12: merged P8 (58 new plus 3 shared; festival-marketplace 5 Highsmith market photos; jumbled-font 3; racist tobacco labels and a Native caricature sign rejected by the agent). 438 images across 142 entries.
- 2026-12-12: merged P9 (29 new plus 2 shared; memphis-milano and superflat-pop none, all in copyright or CC BY; contempo-eclectic and corporate-hippie 2). 467 images across 150 entries.
- 2026-12-12: merged P10 (30 new plus 5 shared; Camelot still dropped, people as subject). All image batches done: 497 images across 159 entries.
- 2026-12-12: MCP brief search counts plurals (library finds libraries); covers on 121 more looks had pushed old-money above dark-academia for 'candlelit library'. Named-by 'Pending Research' placeholder hidden (16 entries). Site descriptions mention websites and work in each look.

## Phase 14: copy pass for the real purpose (2026-12-12, unslop polish mode)
Founder: review every page's copy with unslop, antislop, humanizer, taste and emil skills; cut jargon, subtexts and useless text; make the copy say what the site is for: a big collection of niche art styles from eras of the internet and physical media, with references, guides and rules served to AI agents (MCP, API, Skill) so they can build in those styles in modern interfaces.

Direction (polish mode, Aqua brand kept): product = 168 named styles from the web and print with real references and rules for people and their agents; character = curious, exact, a little nostalgic; world = early-2000s Aqua desktop; moments = hero desk of public domain pictures, screenshots of real sites; signature = every picture in a small Aqua window.

Locked:
- No new features, no visual redesign. No claim of stylesheets (kits stay unpublished); say palette, type, rules, DESIGN.md.
- Analytics disclosure on /about/ untouched. Repo description on GitHub not changed without asking (outward facing).
- Avoid the "give your agent taste" line competitors share (Savee, Details, SpaceDesign).

Plan:
- [x] Home: tagline names the agent purpose; secondary hero action goes to /agents/; drop "rising now" (trend news, not the purpose); websites section moves above identify, its lede cut; agent band rewritten around MCP and the skill.
- [x] Entry: cut notes that restate what cards show (websites, images, prompts, sources policy); for agents links to setup.
- [x] About, agents, browse, timeline, compare, identify, footer: trim ledes; agents foot line removed (it said API images are all PD or CC0, which is wrong for screenshots).
- [x] Agent-facing: llms.txt, MCP instructions, setup prompt, SKILL.md, README intro, meta descriptions drop "field guide" for the purpose.
- [x] Verify: pnpm build, pnpm check, pnpm test; screenshots 1440 and 390.

Results (2026-12-12):
- Home 321 to 258 words. Hero: "every look the internet has a name for, with real references and rules your agent can build from"; actions browse all 168 looks, set up your agent. Order now hero, collection, websites in the look, identify, agent band ("your agent can build in every look"). Rising now removed (trendingList stays in data.ts, unused).
- Entry notes cut to what cards do not show; for agents note links /agents/. Browse lede removed; timeline lede states the bar encoding; footer links "for agents" and "about", credit line gone.
- Agents: lede says what an agent gets; foot line removed (wrong about screenshots); "setup by agent"; mcp lede points at get_moodboard, resources and edge-cache jargon cut. Ledes use text-wrap: pretty (no orphan words).
- Agent-facing: llms.txt, MCP instructions, setup prompt, goose description, SKILL.md, README intro and heading, WebSite JSON-LD, og alt, home, about and agents meta descriptions. README agent block regenerated.
- Checks: pnpm build, pnpm check ok (195 pages, 770 files), pnpm test 44/44, copy-lint 0 real FAILs (myriad is the Myriad typeface), screenshots 1440, 1100, 390. Not committed, not deployed.
- Open: GitHub repo description still says "A field guide..." (outward facing; change only when the founder says).

## Phase 15: thumbnails (2026-12-12)
Founder: check every style's thumbnail and use something that matches the look better; licence does not matter for thumbnails ("can be anything").

- Reviewed all 168 on contact sheets (current cover, the look's other public domain images, its design reference screenshots).
- 29 covers swapped to a better public domain image the look already had (src/data/covers.json); duplicate covers removed (laser grid, low poly and acid design shared one; 8-bit and pixelscape shared one; outrun and synthwave, groovival and neon ooze, whimsigothic and witchcore). Duplo bricks also tagged kidcore in refs.json.
- 35 looks now use a tile cut from our own design reference screenshot: src/data/tiles.json (screenshot plus crop in screenshot pixels), `pnpm tiles` writes src/assets/tiles/<id>.jpg. Thumb prefers tile, then cover, then poster. Tiles only change thumbnails (browse, home wall, family pages, related, compare, 404); entry heroes, the images section, share cards and the API keep public domain images.
- All 9 looks that showed type posters now have pictures. Rank treats a tile like a cover, so order on the wall and browse changed.
- Checks: pnpm build, pnpm check ok (195 pages), pnpm test 44/44, browse grid reviewed in dark mode at 1440, final contact sheet of all 57 changed thumbnails.

## Phase 16: family pages under /aesthetics/ (2026-12-12)
- Family pages moved from /families/{id}/ to /aesthetics/{id}/ (src/pages/aesthetics/[family].astro next to [slug].astro), so browse, timeline, families and entries share one path. familyUrl, sitemap, families.json url (and MCP list_families through it), search dialog and analytics pageType updated.
- data.ts throws if a family id equals an entry id. check.mjs now picks entry pages by id for the Markdown twin rule (family pages have none).
- Worker answers /families/* with a 301 to /aesthetics/* (test in scripts/analytics.test.ts). Dev server has no redirect; old paths 404 there.
- Checks: pnpm build, pnpm check ok (195 pages), pnpm test 45/45, dev server serves families, entries, timeline, .md and DESIGN.md under /aesthetics/.

## Phase 17: one-line copy everywhere (2026-12-12)
Founder: strip and rewrite every piece of text end to end with antislop and humanizer rules; one-line headings and subheadings, minimal words, no jargon.

- Rewritten: home (tagline "every look the internet has a name for, and how to build it"), browse filters (decade, colour, "168 looks"), timeline, entry notes and labels (avoid, main typeface, click to copy, archived copy), compare, identify, search dialog, 404, about (three short blocks), agents (every lede one line, file table in plain words), MCP tool descriptions, llms.txt intro, README intro, meta descriptions, WebSite JSON-LD.
- Kept: entry data (summaries, markers, references), family notes (already one sentence each), analytics disclosure, client setup steps, SKILL.md body.
- Research (reference libraries: Are.na, Cosmos, Savee, Mobbin, Recent, SiteInspire, Fonts In Use, CARI, A1, Refero): headings 1 to 7 words, one-sentence sublines, verb plus object buttons, search placeholders as examples ("try y2k, chrome or 1980s"); avoid "give your agent taste", fear framing, superlatives, time promises.
- Checks: pnpm build, pnpm check ok (195 pages), pnpm test 45/45, copy-lint 0 real FAILs (myriad is the typeface), no dashes in the diff, screenshots of home, agents and about at 1440.

## Phase 18: a page at /mcp (2026-12-12)
- https://internetaesthetics.com/mcp now shows a page to browsers, curl and web fetch tools: any GET or HEAD that does not ask for text/event-stream gets dist/mcp/index.html (src/pages/mcp.astro); MCP clients keep POSTing JSON-RPC to the same address, and a stream GET still gets 405.
- The page: connect (add-mcp command, mcp.json, one-click installs, link to the 32 clients), tools with their parameters read from TOOLS, resources, server details (transport, sign-in, access, protocol versions, skill URI), and a curl tools/call that was run through the handler.
- Linked from /agents/ (tools and details), llms.txt, the README badge and the sitemap. Doc-page styles (.col, .ds, .also, .oneclick) moved to global.css.
- Checks: pnpm build, pnpm check ok (196 pages), pnpm test 46/46 (new: a browser GET gets the page; refused-request tests now use a stream GET).

## Phase 19: home shows random popular looks (2026-12-12)
- Every home section now draws from the 43 looks with popularity 4 or 5 and a picture: hero desk (5 windows, two tall slots from 11 portrait covers, three wide from 32), the collection window (18 of the pool, skipping the hero's looks), websites in the look (6 of 18), the identify example (1 of the 6 identify samples, image and answer together) and the agent JSON demo (1 of 16).
- How: the page carries each pool, most popular first; an inline script right after each pool keeps a random few before first paint and removes the rest (iaPick, iaShuffle, iaSeen defined at the top of the page). Pool images are lazy, so removed ones never load. Without JavaScript the most popular set shows.
- Trade-off: hero window images are no longer eager or fetchpriority high (the LCP is the h1 text, not a window). Home HTML 133 KB raw, 25 KB gzipped.
- Checks: pnpm build, pnpm check ok (196 pages), pnpm test 46/46, screenshots of three loads at 1440 and one at 390 (different picks each time, no look in both hero and collection).

## Phase 20: agents list cut down, logos, animated rows (2026-12-12)
- Founder: colour agent logos, smooth open and close, only the top agents, no Grok API, Construct Computer first with a link.
- CLIENTS now 11 in three groups, apps first: Construct Computer (site https://construct.computer), Claude, ChatGPT; Claude Code, Codex, OpenCode, Antigravity CLI; Cursor, VS Code with Copilot, Windsurf, Zed. Removed: Gemini CLI, Grok Build, Copilot CLI, Hermes, Amp, Factory Droid, Devin CLI, Qwen, Kiro and Kiro CLI, Auggie, Cline and Cline CLI, Goose, Crush, Roo, Kilo, Trae, Warp, LM Studio, Grok API. ONE_CLICK keeps Cursor and VS Code. README agent block regenerated.
- Logos in src/assets/agents (vendor marks: Lobe Icons 1.107.0, MIT; Simple Icons 16.40.0 for Zed in its brand blue; VS Code and Construct app icons from their sites, Construct's off-white keyed out). No tile: colour marks show as they are, one-colour marks (fill currentColor) are a CSS mask in the text colour so they read in dark mode.
- Rows animate with WAAPI: height 260 ms open, 200 ms close, ease-out cubic-bezier(0.23, 1, 0.32, 1), body fades; one row open at a time (the script replaces the native name group so the closing row animates too); a click mid-animation reverses it; reduced motion toggles instantly. Checked in headless Chrome: 44 to 247 px over about 240 ms, back in 200 ms, only one row open.
- check.mjs allows each client's site host; dropped hosts no longer linked (insiders.vscode.dev, kiro.dev, lmstudio.ai, block.github.io).
- Checks: pnpm build, pnpm check ok (196 pages), pnpm test 46/46, screenshots light and dark.

## Deployed (2026-12-12)
- main at 0705762 pushed and deployed with `pnpm run deploy` (Worker version 37245bd5-4e8a-4d0f-9305-bc5cc6a5968c). Checked live: /mcp page for browsers, MCP tools/call, stream GET 405, /families/* 301 to /aesthetics/*, new home copy and random pools, agents list with Construct Computer and logos.

## Phase 21: submissions (started 2026-12-12)
Founder: anyone can submit any website, image or reference with proper links and credits. Decisions: GitHub issue forms plus a no-account form on the site (Worker files the same issue, Turnstile against spam); on `accepted` a bot opens a PR, the founder merges; images under any licence as long as maker and source are credited; merging into main deploys.

Plan:
- [x] src/lib/submit.ts: the four forms (reference, image, look, correction) in one place: fields, the issue body GitHub writes, a parser for it, validation.
- [x] .github/ISSUE_TEMPLATE: four issue forms plus config.yml (blank issues off; takedowns and credit fixes go to email). A test keeps form ids in step with submit.ts.
- [ ] Labels: submission, reference, image, new-look, correction, accepted, needs-info, and decline reasons (duplicate, off-look, not-original, no-maker, ai-generated, broken-link, look-full).
- [x] .github/workflows/submissions.yml + scripts/submissions.ts: check on open (link loads, look exists, not a duplicate, host not blocked) and comment; on `accepted` take our screenshot or fetch the image, add the entry, run build, check and test, open a PR; on a decline label comment the reason and close as not planned.
- [x] Worker POST /api/submit: Turnstile check, files the issue with the same body; 503 with GitHub links when secrets are missing. Tests with a mocked fetch.
- [x] /submit/ page (no account) with the GitHub forms as the other way; "suggest" links on look pages, about, footer and the search's empty state.
- [x] Images under any licence: free-text licence, credit and source link on the card, JSON-LD licence only for PD and CC0, checker allows each image's source host.
- [x] "suggested by" credit on cards when the submitter asks for it.
- [x] .github/workflows/deploy.yml (push to main: build, check, test, wrangler deploy) and ci.yml (pull requests: build, check, test). CONTRIBUTING.md.
- [ ] From the founder: a GitHub token (issues write on this repo) and Turnstile keys for the Worker; a Cloudflare API token as a repo secret for deploys.

Done when: a test submission through the site form and one through GitHub each become an issue, get checked, and on `accepted` become a PR that builds; a decline label closes with the reason; merging deploys; pnpm build, check and test pass.
- 2026-12-12: built and checked locally, not pushed. Bot dry-runs with a fake gh: check passes a new link, flags a duplicate (through Wayback and :80) and adds needs-info; accept takes a 1280x800 screenshot with headless Chrome and writes the entry and PR text; image accept saves the file (960x705) and a CC BY 4.0 credit. Test data restored after. Links that answer 403, 429 or 5xx become a reviewer note, only 404, 410 and no answer count as broken.
- Also: trailingSlash "ignore" so the dev server serves /x and /x/ (Cloudflare still redirects to the slash); body is a flex column with min-height 100dvh so short pages keep the footer at the bottom.
- Waiting on the founder: go-ahead to push and deploy; labels and "Actions can open pull requests" on the repo; a GitHub token (issues write) and Turnstile keys for the Worker; CLOUDFLARE_API_TOKEN repo secret. TURNSTILE_SITE_KEY in src/lib/submit.ts is empty until then, so /submit/ offers GitHub only.
- 2026-12-12: README rewritten: one banner, a one-line summary, one row of links (website, browse, agent setup, MCP, submit, sponsor), then about, agent setup, API, contribute, develop, support, credits. 282 to 98 lines. scripts/readme.ts now writes only the prompt and the two commands, with a link to /agents/ for each agent. Unused README images deleted (wall, search GIFs, kit previews). Checked through GitHub's Markdown renderer. The README links /submit/, which is not live until this batch deploys.

## Phase 22: templates for everything submitted (2026-12-12)
Founder: well-defined templates for everything people send, on GitHub or the site; and the /submit/ form should show.

Plan:
- [x] Submission forms get a required "Before you send" checklist (not already there; maker's own page or original source; licence on the source; made by people). Site and GitHub write the same "- [X]" lines; the check and the Worker refuse unticked ones.
- [x] GitHub-only forms, written by scripts/forms.ts: site problem (bug), agent, MCP or API problem (agents, with a code block for logs), idea. Blank issues off; contact links for the site form and for credits and takedowns.
- [x] .github/pull_request_template.md and SECURITY.md (email, not a public issue).
- [x] The bot comments on the issue with the pull request link when it opens one.
- [x] /submit/ always shows the form. Without the Turnstile key, or when /api/submit is not set up, sending opens the GitHub form with the answers filled in.
Done when: the generated forms match submit.ts (test), the checklist round-trips and blocks unticked submissions (test), the form shows in dev and its fallback opens a filled GitHub link, build, check and test pass.
- 2026-12-12: checked in headless Chrome on the dev server: the form shows without a key, sending is blocked until the checklist is ticked, then it opens the GitHub reference form with link, look, title, maker and what to look for filled in. 53 tests. Labels to create with the push: submission, reference, image, new-style, correction, accepted, needs-info, the seven "decline: ..." labels (duplicate, off-style, not-original, no-maker, ai-generated, broken-link, style-full), bug, agents, idea.

## Phase 23: Turnstile with cf, and the cf migration question (2026-12-12)
- Auth: cf auth profiles. This folder inherits `ankush` (personal, ankush4singh@gmail.com, account c19bfc6b0c700c267321ea7affb78bbd) from ~/Developer; it carries challenge-widgets read and write, Workers scripts, routes and builds. Wrangler uses the same profile.
- Turnstile: widget "internetaesthetics.com submissions", sitekey 0x4AAAAAAGse3mV4qoYur7gz, domains internetaesthetics.com only, managed, made with `cf turnstile widgets create`. Its secret went from the response straight into `wrangler secret put TURNSTILE_SECRET` (stdin, logs off and sanitized), never printed or stored. The dev server uses Cloudflare's always-pass test key. The Worker now also requires siteverify's hostname to be internetaesthetics.com.
- cf migration tried and reverted: `cf migrate` converted wrangler.jsonc cleanly, but `cf build` and `cf deploy` always run a detected framework's own build (astro build) and expect Build Output from the Astro Cloudflare adapter; this static site plus hand-written Worker produces none, and cf (1.0.0-rc.7) has no switch to skip detection. Deploys stay on Wrangler; cf does account work. Paths if wanted later: move the Worker into its own package (no framework detected, Wrangler bundler, assets ../dist), or adopt @astrojs/cloudflare.
- Still open: GITHUB_TOKEN Worker secret (until then /api/submit answers 503 and the form hands off to GitHub, filled in); repo labels and "Actions can open pull requests"; CLOUDFLARE_API_TOKEN repo secret for deploy on merge; push and deploy.

## Phase 24: "look" becomes "style" (2026-12-12)
- Founder: say style, not look ("every style the internet has a name for, and how to build it"). Changed the noun everywhere people or agents read it: site pages, meta, forms and checklists, the bot's replies and labels (new-style, decline: off-style, decline: style-full), MCP instructions and tool descriptions, SKILL.md, llms.txt, DESIGN.md text, entry Markdown, README, CONTRIBUTING. The verb stays (what to look for, what does it look like, look it up). Identifiers stay (form field id look, type look, look_for, ?look= links) so links and data do not change.
- README banners (light and dark) and public/og.jpg redrawn with the new line, from the site's own CSS and the same public domain pictures; the og image also drops the old ASCII emoticons and close marks.


## Phase 25: hero folders and stickers follow the random styles (2026-12-12)
- The two folders now open the families of the styles the hero shows (padded with a random other family when they share one), and the two colour stickers carry a palette colour from two of those styles, preferring colourful entries over greys and near-whites. Server defaults match the default desk for no-JS. Checked over four loads in headless Chrome at 1440: every sticker colour came from a shown style and every folder from a shown family.
- Menu bar logo is now public/favicon.svg itself (was a CSS gradient copy that lost the green hill at 20px), so the tab icon and the site mark are one drawing.

## Phase 26: images load in over a preview of themselves (2026-12-12)
- Every picture (all through Pic.astro) carries a 12px WebP of itself inlined as its background (about 110 bytes; made at build with sharp from src/lib/preview.ts, cached per file), so a soft blur of the real image shows with the HTML. When the image loads it fades in over it: opacity, 300ms, the site --ease. One capture listener on document in the head marks loaded or failed images with data-loaded (load events never reach window). No script: the js class is never set and images show as usual. Reduced motion: the global rule makes it an instant swap.
- Cost: browse page 40.5 to 53.8 KB gzipped, home 26.5 to 36 KB; build about 3s longer.
- Checked in headless Chrome on a throttled connection (blur first, then the fade, 0 to 0.98 opacity in about 180ms), with scripts off (opacity 1), and picture positions on 7 pages at 1440 and 390 match the previous build. Caught on the way: a class named in clashed with the home page .sky .in rule and padded the sky photo, hence the attribute.

## Phase 27: search and identify show each style's picture (2026-12-12)
- The palette gradient squares are gone from the search dialog and the identify results; both now show the style's own picture (pictureOf in data.ts: tile, else cover reference), a 96x72 WebP of about 2 KB made by getImage in search.json.ts and listed there as m. All 168 styles have one; they load only when a row shows. Palette strips on compare and the timeline bars stay, since they show palettes as data. The Poster fallback stays for a future style that arrives with no picture.

## Phase 28: links never split across lines (2026-12-12)
- Scanned 15 pages at 360, 390, 600, 768, 1024 and 1440 for inline links and labels broken across lines. Real cases: image credits (wikimedia commons) and the agents page lede links. Fix: links in .cap, .credit and .lede are nowrap, so a link that will not fit moves to the next line whole. The API path link on /agents/ is class path and still breaks at its slashes (nowrap pushed it 32px past the edge at 320). Overflow rescan at 320, 360 and 390 is clean. Two-word style names under narrow tiles and prompt prose still wrap normally, on purpose.

## Phase 29: the home page entrance, choreographed (2026-12-12)
- One wave from the title outward on a first visit (index.astro): the two title words rise out of a 10px blur 90ms apart (focus, .75s), the line follows at 170ms (4px blur), the buttons at 250 and 300ms, the five windows open outward from the title nearest first at 140, 200, 245, 280 and 305ms (open: scale .94 and a per-slot --from offset toward the title, .7s), stickers and folders only fade at 440ms, and the collection window docks as one object (32px rise, scale .98, .75s): at 380ms when its top is within 92% of the viewport on load, else once when it scrolls in (IntersectionObserver, --bd 0s). Phones: the window row rises as one block at 320ms, after the buttons. All on var(--ease).
- Unchanged: crossfade arrivals skip everything (.vt), reduced motion shows everything at once (global rule), no script shows everything. Final layout matches the old build at 1440x900, 1600x1400 and 390x844. Checked with paused-and-scrubbed filmstrips at 1600 dark and 390 light, and the scroll-in at 1440x900.

## Phase 30: star count in the menu bar (2026-12-12)
- The GitHub link reads: GitHub mark, star, a divider, an outlined star and the count (src/lib/github.ts reads stargazers_count once per build, 5s timeout, no number if GitHub is unreachable; compact format 1, 1.2k, 12k). The star fills gold on hover; the phone menu says star on github · n; the label says the count to screen readers. deploy.yml passes the workflow token to the build so shared runners are not rate limited. The count updates on each deploy (every merge to main), not live. At 1 star today.

## Phase 31: Discord community link (2026-12-12)
- DISCORD in data.ts (https://discord.gg/EUjPc9M7Nq, blurple #5865f2, the Discord mark). Footer on every page: the mark in blurple and discord, first in the second row. About page: a community section above support with the same app-icon gel button as the support links, join the discord. Checker allows discord.gg.

## Deployed (2026-12-12, second time)
- main fast-forwarded to the submissions branch (phases 21 to 31) and pushed; deployed from this machine with pnpm run deploy, Worker version 78043966-1483-482e-9edd-453de688a28b. Live checks: pages 200, /aesthetics 307 to the slash, /families/* 301, the star count and Discord link, search.json with 168 thumbnails.
- Repo labels created for the submission bot and forms (submission, reference, image, new-style, correction, accepted, needs-info, the seven decline labels, agents, idea; bug existed).
- submissions.yml did not parse (a colon in a plain run line); quoted as a block, actionlint clean, pushed as 12d09db.
- The GitHub deploy workflow builds, checks and tests on each push to main but skips the deploy until the CLOUDFLARE_API_TOKEN repo secret exists.
- Still open: GITHUB_TOKEN Worker secret (until then the site form hands off to GitHub, filled in), "Allow GitHub Actions to create pull requests" in repo settings (the bot opens PRs), CLOUDFLARE_API_TOKEN repo secret if merges should deploy themselves.

## Phase 32: search engines, answer engines and agents (2026-12-13)
- Audit of all 197 built pages (titles, descriptions, canonicals, one h1, JSON-LD parse and types, alt, internal links, sitemap coverage). Already right: robots.txt allows the AI crawlers, llms.txt follows the spec, every style has a Markdown twin linked as alternate, JSON-LD (WebSite, Organization, DefinedTerm, BreadcrumbList, ImageObject, CollectionPage), image sitemap, canonicals, ?q= search on /aesthetics/, real 404s. Empty alts on thumbnails are decorative on purpose (the link names the style).
- Fixed: titles fit 60 characters (style pages take the longest of palette, fonts, examples and prompts / palette, fonts and examples / palette and fonts that fits; family pages list as many styles as fit); descriptions fit 160 (fit() in seo.ts, applied in Base, ends on a sentence or a word; family, timeline and compare descriptions rewritten to lead with the facts); /submit/ in the sitemap; Organization sameAs (GitHub, Discord); robots max-image-preview:large on indexable pages.
- Worker (tests in scripts/worker.test.ts): a missing slash now redirects 301 instead of html_handling's 307; an agent whose Accept prefers text/markdown gets a style page's .md (the home page gives llms.txt), with Vary: Accept; each /aesthetics/{id}.md sends Link rel=canonical to its page so the twin is not indexed as a duplicate.

## Setup done (2026-12-13)
- Repo: "Allow GitHub Actions to create and approve pull requests" on (gh api, actions/permissions/workflow; default token permissions stay read). Labels for the bot created earlier.
- CLOUDFLARE_API_TOKEN repo secret: the cf CLI's OAuth cannot request account-api-tokens.write (Cloudflare does not let it mint tokens), so the founder made one from the Edit Cloudflare Workers template; verified active, piped into gh secret set, never printed. Every push to main now deploys through deploy.yml.
- GITHUB_TOKEN Worker secret: fine-grained token, this repo only, Issues read and write, 1 year (renew by 2027-12); checked it reads the repo and issues (200), piped into wrangler secret put with logs off. /api/submit now answers 403 at the spam check for a fake token, where it answered 503 before.
- The star count refreshes on each deploy, so now on every merge to main.

## Phase 33: every meta tag on every page (2026-12-13)
- Base adds: favicon.ico (16, 32, 48), apple-touch-icon (orb on the page colour), web app manifest (192, 512 and a maskable 512), OpenSearch (browsers can add the site as a search engine, template /aesthetics/?q=), application-name, apple-mobile-web-app-title, author, color-scheme, format-detection (no phone links on years), og:locale, og:image:type, explicit twitter title, description, image and alt, and on style pages article modified time, section (family) and tags (name and aliases). Icons come from public/favicon.svg through scripts/icons.mjs (pnpm icons). Checked: all 198 pages carry the full set.
- Fixed on the way: the analytics family_id still matched the old /families/ URLs, so family pages reported none since the move.

## Phase 34: Cloudflare AI Search, Search for Agents (2026-12-13)
- AI Search instance internetaesthetics (default namespace) made with cf ai-search create: web crawler on https://internetaesthetics.com, sitemap parse type (the curated pages, not every .md, DESIGN.md and JSON a link crawl would add), only <main> indexed (no menu or footer text), hybrid vector and keyword search, qwen3-embedding-0.6b, daily sync, linked to the hostname for Search for Agents. Zone setting search_for_agents on (cf zones settings edit). Cloudflare answers /.well-known/search?q= at the edge before our Worker and adds agent:instructions, agent:endpoint, agent:method and agent:documentation meta tags to every HTML page. llms.txt lists the endpoint.
- Cost: billing began 2026-12-01; each month includes 5M ingestion tokens, 10 GB-month storage, 1,000 semantic and 1,000 full-text queries; past that $0.75 per 1,000 semantic queries. The site is about 200 pages, so indexing sits well inside the allowance. Off switch: cf zones settings edit search_for_agents with value off.

## Phase 35: live star count (2026-12-13)
- /api/stars (worker/stars.ts) reads stargazers_count from GitHub with the GITHUB_TOKEN Worker secret, keeps it in the Cloudflare cache for 60 seconds per data centre and tells browsers max-age=60; when GitHub fails it answers 502, no-store. The menu bar and phone menu ship the build's count and site.ts swaps in the live one (low priority fetch), with the screen reader label. So a new star shows within about a minute, without a deploy. compact() moved to src/lib/format.ts so the browser bundle never carries the build-time GitHub call (checked: no bundle mentions api.github.com). Analytics counts /api/stars as an asset, so page views do not each send an event. Tests: two in scripts/worker.test.ts (count with the token and cache header; GitHub failure not cached).
- Live check after the first Actions deploy (eb37f5f): /api/stars answered with max-age=14400, the zone's browser cache TTL rewriting the edge-cached response. stars.ts now caches only the number and builds a fresh response (max-age=60) every time; regression test added.

## Phase 36: AEO Spec v1.0 (Dualmark), every page in Markdown (2026-12-13)
- Dualmark scored 0/20: /index.md was 404. worker/aeo.ts now implements the spec natively (no @dualmark dependency): every page has a twin at <page>.md (/ is /index.md, /x/ is /x.md); a style's written .md or the new /index.md (the llms.txt index) first, else the page's HTML converted by Workers AI toMarkdown (free for HTML; AI binding in wrangler.jsonc), cached under the HTML's ETag. The page URL answers in Markdown when Accept prefers it (wildcards count, ties go to HTML) or when an agent from the spec's registry (GPTBot, ClaudeBot, PerplexityBot and the rest; not Googlebot) did not name text/html; neither acceptable gives 406. Markdown carries content-type with charset, X-Markdown-Tokens, X-Robots-Tag noindex, Vary Accept and User-Agent, X-AEO-Version 1.0, nosniff and a canonical link; HTML pages send Link rel=alternate type=text/markdown and Vary. Every page's head links its twin; /sitemap.md lists every page and twin; llms.txt points to it. src/lib/pages.ts is the one page list for both sitemaps. The checker accepts a .md link whose page exists. Analytics counts a page answered in Markdown as markdown.
- Cloudflare Markdown for Agents (content_converter) cannot be turned on: the zone is on the Free plan (1015 not allowed); the Worker does the same conversion with the same engine and also serves the .md URLs.

## Phase 37: send_feedback over MCP, to Discord (2026-12-13)
- MCP tool send_feedback (worker/mcp.ts): message 10 to 2000 characters (required), kind bug, wrong_info, missing_style, idea or other (anything else becomes other), optional tool (must be a real tool) and aesthetic (an id); annotations not read only, not destructive, open world. Its description says when to use it and when not (questions the tools answer, personal details); the server instructions add one line pointing agents to it. The client name and version from MCP clientInfo travel with the note. Analytics records kind, tool, style and length, never the text.
- Delivery (worker/feedback.ts): a Discord embed, colour per kind, with client, tool and a link to the style, allowed_mentions empty so it can never ping; webhook URL in the DISCORD_FEEDBACK_WEBHOOK Worker secret. Limits: Cloudflare rate limit bindings FEEDBACK_PER_IP (3 a minute per address) and FEEDBACK_ALL (20 a minute overall). The agent is told sent, too many (try in a minute), not set up (with the GitHub issues link) or did not go through; never sent when it was not.
- Docs: llms.txt, /mcp (access: read only, but send_feedback), /agents, the setup prompt and README block, and the skill's tool table. Tests: 5 in mcp.test.ts, 4 in feedback.test.ts.
- Live: deploy of 46e0da9 succeeded; tools/list shows 10 tools; DISCORD_FEEDBACK_WEBHOOK set (format checked, a setup embed and a live send_feedback call both reached the channel, the call answered Sent).

## Phase 38: OpenAEO audit, part 1 (2026-12-13)
- Ran the OpenAEO skill (github.com/wespreadjam/openaeo, read before use; its site_check.py is stdlib only). Audit files live in aeo/ (gitignored: the repo is public and it holds the competitor list and prompts): brand.json, prompts.md (24 discovery + 5 branded, awaiting the founder's edits), paste-pack.md, site-check.json, report.md, fixes/shipped.md.
- Fixed: Markdown served at a page URL no longer sends X-Robots-Tag noindex (AI search crawlers that get Markdown by default were being told to drop every page; noindex stays on .md twins, which is all Dualmark checks); /pricing and /docs 301 to /about/#support and /agents/; SoftwareApplication with a $0 Offer on /, /agents/, /mcp/ and an Organization description; sitemap lastmod per style page from its newest website capture; the compare index shows how to tell each pair apart (a note naming both, else each side's note, never the Both line); homepage meta says free, MCP and API. /identify/ left thin on purpose (the colour matcher is near chance).
- Open: deploy; collect answers (Claude automatically with permission, others by hand); MCP registries and skills directories; Bing Webmaster Tools and Search Console; name the style in each summary's first sentence; GitHub description (needs OK).

## Phase 39: identify, measured (2026-12-13, research only, nothing shipped)
- Test set: the site's own 1,267 labelled images (497 references, 770 website screenshots, 4 to 10 per style), scored with leave-one-out or 5-fold so no image is judged by a model that saw it. Chance: top1 0.6%, top5 3.1%.
- Shipped colour matcher: top1 1.3%, top5 6.0%, right family 10.3% (chance level for families). Its "97% sure" on samples is a +30 boost for known images, not a confidence.
- CLIP-family image models with a linear probe started from text prompts (transformers.js in Node, same ONNX files a browser would load): CLIP ViT-B/32 q8 24.9/54.1 (top1/top5); CLIP ViT-B/16 q8 30.8/57.5; MobileCLIP-B q8 30.3/58.5; MobileCLIP-S0 fp16 29.5/57.4 (top3 47.7, right family about 42%). MobileCLIP-S0 and S2 at q8 are broken (chance level); fp16 works. Vision files: B/16 and MobileCLIP-B 83 MB, S2 35 MB, S0 fp16 21 MB (the only one under the 25 MiB Workers asset limit), about 38 ms an image on CPU.
- Calibration (S0 fp16, 5-fold): stated top confidence 0.6 to 0.8 is right first 65% of the time, over 0.8 73%; answering only at >= 0.5 covers 20% of images at 63% right first, 77% in top 3.
- Founder's 200 local images (Pictures, Downloads, iCloud Drive; Photos library blocked by macOS), run locally only: 97 under 0.2 confidence, 72 at 0.2 to 0.4, 31 at 0.4 or more. Everyday photos, app screenshots and character art come back unsure, which is right; confident picks are mixed (8-bit for pixel lettering, polychrome for a gradient wallpaper, lofi and PC-98 for an anime street are sensible; indie sleaze at 64% for a handwritten signature is not). Contact sheets deleted after review.
- Proposed build (awaiting OK, new dependency @huggingface/transformers): MobileCLIP-S0 fp16 vision model and onnxruntime-web self-hosted, loaded only on /identify/ when someone tries it; text side and probe weights precomputed at build (168 x 512); show likely / could be / no clear match by calibrated confidence, the measured accuracy on the page, and drop the +30 sample boost.

## Phase 40: identify runs MobileCLIP-S0 in the browser (2026-12-13)
- Founder chose MobileCLIP-S0 knowing its weights are under Apple's research-only licence (non-commercial research, no product or service use). Shipped with the licence file and Apple's attribution notice next to the weights and a link on the page; swapping the model means changing MODEL in src/lib/identify.ts, then pnpm identify and pnpm build. Licence-clean fallbacks measured: DINOv2-small (Apache 2.0, 14 MB q4) 15% right first, 35% top 5; CLIP B/16 (MIT, 83 MB) 30.8 / 57.5.
- Pieces: src/lib/identify.ts (model pin; bands likely >= 0.5, could be >= 0.2, else no clear match; softmax ranking; fp16 weights codec; verdict wording), scripts/models.mjs (before every build: fetches and checksums the pinned fp16 image model, adds the licence; copies the onnxruntime-web CPU build to /ort/<version>/), scripts/identify.mjs (pnpm identify, about 4 minutes: embeds the 1,267 labelled images and style text, 5-fold measures, trains the shipped classifier, writes public/identify/weights-<hash>.bin and src/data/identify.json with metrics and held-out sample results), src/scripts/identify-model.ts (loaded only for someone's own image; all from our domain, CPU WebAssembly, one thread), astro.config.mjs (a Vite plugin stops the unused 26 MB WebGPU runtime being copied: over the 25 MiB file limit). /models/* and /ort/* skip the Worker and cache for a year.
- Page: samples show held-out results at once (no download); an upload shows "getting the model, n%" (under the image too, for phones), then likely / could be / no clear match, the top five with real probabilities, colours found, and "tested on 1,267 tagged images it never saw: right first 30% of the time, 63% when it says likely". On a phone the answer scrolls into view. The +30 boost for known samples is gone.
- Measured (5-fold, Node): right first 29.5%, top 3 47.7%, top 5 57.4%, family 45%; likely covers 19.7% of images at 63.1% right first; could be 44.3% at 28.7%; no clear match 36.1% at 12.3%. Browser and Node agree within a few points (canvas vs sharp resizing). First use downloads about 38 MB, then cached. Headless Chrome: no outside hosts, no console errors, 0.3 s per image once loaded.
- Slip: the identify commit first landed on local main (a branch switch failed on .gitignore); cherry-picked onto submissions before anything was pushed.
- First Actions deploy of this failed at pnpm install: ERR_PNPM_IGNORED_BUILDS for onnxruntime-node and protobufjs (pulled in by @huggingface/transformers). Both set to false under allowBuilds in pnpm-workspace.yaml (neither script is needed); a fresh frozen install passes.
## Phase 41: blog plan (2026-12-13, research only, nothing built)
- The founder wants a personal blog on ankush.one, not posts on this site. Plan in aeo/blog-plan.md (local, gitignored; both repos are public): a design track inside ankush.one/blogs (interfaces, websites and the looks they wear, first hand), with a fourth topic pill. This site stays the reference; posts link into style pages and are never cross-posted. Both sites are Ahrefs DR4 16.
- Plug-in pieces: a style chip hast plugin on ankush.one fed by a committed snapshot (pnpm script, build stays offline), demos as sandboxed iframes (no MDX unless approved), project and timeline entries for this site on ankush.one (it is not mentioned there today), and here an Organization founder node plus further reading links on style pages.
- 12 first posts drafted as titles; launch with the Wii U site build story, the internetaesthetics.com launch story and Frutiger Aero buttons in CSS.
- Waiting on the founder: pill name, naming them on this site, who drafts, spend for the Claude Code experiment post, how to handle MobileCLIP's licence in the identify post, outreach.

## Phase 42: where to list the MCP server, skill and site (2026-12-13, research only, nothing submitted)
- Plan in aeo/distribution.md (local, gitignored): about 60 venues checked live, ranked, with rules, blockers and an order. Three parallel research passes, then spot checks.
- Found: no mention of the site anywhere outside the repo; not on the official MCP Registry (/.well-known/mcp-registry-auth 404), which Glama and mcp.directory copy from and which GitHub's registry and the VS Code gallery onboard from. Already listed on skills.sh (page answers 200) and skillsdirectory.com.
- Closed or paused since our last notes: Smithery (2026-10-31), PulseMCP (2026-09-03), Goose's directory. Cursor's docs now say Grok Build.
- Blockers, all the founder's call: a LICENSE (code and entry text separately; most review-based venues need one), a /privacy page with support contact (Claude connectors, OpenAI, Kiro; must describe PostHog replay honestly), a small plugin repo (this one tracks about 238 MiB; skills 1.10.0 clones it whole at depth 1 for a 6 KB skill, and Anthropic's portal stops at 50 MiB), MobileCLIP's research-only weights before any big launch, the stale GitHub description.
- Next: the founder's decisions, then the registry key file and server.json, Search Console, Bing, IndexNow, then the plugin repo.

## Phase 43: discoverability fixes (2026-12-13)
- MCP Registry: live as com.internetaesthetics/internet-aesthetics 1.0.0 (status active). server.json at the root; the domain key is served at /.well-known/mcp-registry-auth (text/plain via _headers). The Ed25519 private key is at ~/.config/internetaesthetics/mcp-registry-key.pem (600), never in the repo; new versions: bump server.json, `mcp-publisher login http --domain internetaesthetics.com --private-key <hex of the key's last 32 DER bytes>`, then `mcp-publisher publish`. serverInfo now carries icons; the nine read-only tools say destructiveHint false.
- Licence (founder: MIT + CC BY 4.0): LICENSE is plain MIT so GitHub detects it (both repos show MIT); the entries' CC BY 4.0 notice sits in src/data/LICENSE.md, not at the root, because a second root licence file makes GitHub report "other". Screenshots, images, fonts, model weights and logos are excluded. Said on /about/#licence, llms.txt and the README.
- /privacy/: PostHog (proxy, EU cloud, cookie, IP, recordings that include typed input), the Worker's counts for API, agent files and MCP (IP, user agent, MCP client), send_feedback (Discord, length only in analytics, IP for the rate limit), identify (in the browser), submit (public GitHub issue, Turnstile), Cloudflare logs, deletion by email. Linked from the footer, /about/#analytics and the sitemap. .narrow and .blk moved to global.css for both text pages.
- Plugin repo https://github.com/ankushKun/internet-aesthetics (public, MIT, topics incl. gemini-cli-extension): .claude-plugin/plugin.json and marketplace.json, .mcp.json, Agent Plugins plugin.json and mcp.json, gemini-extension.json, the skill, assets/logo.png. `claude plugin validate --profile directory --strict` passes; installed in a throwaway HOME (1 skill, 1 MCP server, ~184 tokens always on). A daily Action copies SKILL.md from the site and bumps the patch version in every manifest when it changed. SKILL_REPO points there, so `npx skills add` takes 3.4 s instead of cloning about 238 MiB.
- GitHub: description now matches the README line; topics added (mcp-server, model-context-protocol, agent-skills, design-references, design-system, claude-code).
- MobileCLIP stays (founder).
- Not done, needs the founder: social preview image (repo Settings, no API), Search Console and Bing, the Claude directory submission (paid plan), Glama claim and the listings in aeo/distribution.md.
- wrangler dev cannot start in the agent sandbox (esbuild spawn EBADF); the key file was checked live instead.

## Phase 44: one repo for stars, heavy files in a submodule (2026-12-13)
- Founder: stars should land on this repo, so everything people install or list lives here; only heavy files move out. Undoes the plugin repo from phase 43.
- ankushKun/internetaesthetics-assets (public, issues, wiki and projects off): refs/, shots/ and kit-previews/ (1,604 files, the same list git tracked), mounted as a submodule at src/assets/media with branch main. This repo's HEAD archive is now 11.9 MiB (was about 238). The old images stay in history (pack about 265 MiB), so a full clone is still big; installs, depth-1 clones and archives see only HEAD.
- Builds use the assets repo's latest commit: CI, deploy and the bot run `git submodule update --init --remote --depth 1` after checkout. Locally: `git submodule update --init --remote`. The pinned pointer only needs a bump now and then. data.ts globs media/refs and media/shots; submissions.ts, tiles.mjs, identify.mjs, import_research.py, CONTRIBUTING and src/data/LICENSE.md follow.
- Bot: pushes each accepted picture straight to the assets repo's main (deploy key 173063022, read-write on that repo only; the private half exists only as the ASSETS_DEPLOY_KEY secret here), three tries with a rebase; its pull request carries only src/data and links the picture. A declined pull request leaves an unused picture there, which is harmless. actionlint clean.
- Plugin at this repo's root: .claude-plugin/plugin.json and marketplace.json, .mcp.json, plugin.json and mcp.json (Agent Plugins), gemini-extension.json. `claude plugin validate . --profile directory --strict` passes. Version 1.0.0 pins users: bump it in all three manifests when SKILL.md changes (the MCP server is remote and needs no bump). .mcp.json also makes Claude Code sessions in this repo offer the server as a project MCP server.
- SKILL_REPO is this repo again; README and llms.txt add the one-step plugin installs. Topics add gemini-cli-extension, claude-code-plugin, agent-plugins (18 of 20).
- ankushKun/internet-aesthetics: emptied to a "Moved" README, topics removed, archived. Deleting it needs `gh auth refresh -s delete_repo`. Its skills.sh entry (one test install) stays.
- Checked after deploy 2b908b1: style pages serve their images (CI pulled the submodule). In a throwaway HOME, `npx skills add ankushKun/internetaesthetics.com` installs the skill in about 20 s (HEAD only, no submodule), and `claude plugin marketplace add` plus `install` load 1 skill and 1 MCP server (34 MB in the plugin cache). Wart: because the plugin root is the repo root, Claude Code sees package.json with pnpm-lock.yaml, skips the dependency install and shows "the packages it lists were not installed" on the plugin. Nothing needs them. Fix if wanted: a plugin/ folder holding the skill (the skills CLI follows marketplace.json sources, read in its source), at the cost of moving SKILL.md. Gemini install not tested (no gemini CLI here).

## Phase 45: history without the heavy files (2026-12-13)
- Founder: rewrite and force push. git filter-repo removed src/assets/shots, src/assets/refs and src/kits/_previews from every commit of main (they live in ankushKun/internetaesthetics-assets now), with --prune-empty never, so all 328 commits stay with their authors, dates and messages. Checked commit by commit against the backup: same metadata, same changes minus those folders; the final tree is identical (a43d1b8). History pack 240 MiB to 29.5 MiB.
- Commit hashes quoted in this file were mapped to the new ones. Old commits no longer build on their own, since their pictures are only in the assets repo.
- Backup of the old history: /Users/weeblet/Developer/ankushKun/backups/internetaesthetics.com-before-rewrite-2026-12-13.git (mirror, main e2003f0). Restore with `git push --force` of its main if ever needed.
- Local clones made before this must reset: `git fetch && git reset --hard origin/main` (this machine's is done). T3's local checkpoint refs still hold the old objects here; that is local only.


## Phase 46: the assets repo filed by family and style (2026-12-13)
- Founder: organise the assets repo into folders instead of three flat lists. Layout (src/lib/media.ts): styles/<family>/<style>/references/<style>-<n>.jpg (our screenshots, inspiration.json), styles/<family>/<style>/images/<id>.jpg (credited images, refs.json, under the image's first style; 60 are shared by up to four styles and appear in each style's README), site/sky.jpg (sky.json), kits/desktop and kits/mobile (unpublished kit previews). File names did not change.
- `pnpm media` (scripts/media.ts) finds every picture by name anywhere outside kits/, moves it where the layout says, lists unused ones (never deletes), removes emptied folders and READMEs of styles that are gone, and writes 181 READMEs: the root (layout and families with counts), each family (note and styles with counts) and each style (every picture inline with title, maker, year, link and, for images, licence). Idempotent: a second run moves nothing.
- The site finds pictures by file name (data.ts), so a misplaced picture still builds; two pictures with one name fail the build. The bot writes new pictures straight into their folder and runs pnpm media before pushing to the assets repo; tiles.mjs and identify.mjs use the same paths. Git saw all 1,604 moves as renames, so the assets repo did not grow.
- Assets 93a58c9 pushed first, then main 2d12ca6 (CI builds against the assets repo's latest commit). pnpm build, check (198 pages, 790 files) and 80 tests pass; all 35 tiles, 497 images and 770 references resolve.

## Phase 47: published where it could be done without the founder's logins (2026-12-13)
- MCP 1.1.0: every tool argument described (mcptry's "described arguments", Glama's TDQS), each tool says what it returns and when to use it; registry description sharpened; 1.1.0 published to the official registry (isLatest). Glama scored TDQS A 3.7/5 before the change (match_palette C, list_families B, rest A); mcptry 88/100 (missing: claim 5, speed 0 because not timed yet, 2 for arguments).
- /mcp lists where the server is listed (official registry, Glama); check.mjs allows those two hosts. IndexNow: key at /18328115f72b546c34a5793099202128.txt, scripts/indexnow.mjs runs after each deploy for pages whose sitemap date is from the last two days; first run sent all 198 (202 Accepted).
- Pull requests: public-apis #10321 (API, Art & Design) and #10322 (MCP Servers); punkpeye/awesome-remote-mcp-servers #8270 (Art & Design; repo starred as required; its old fork needed an SSH push because the API sync lacks the workflow scope); docker/mcp-registry #8767 (remote, documentation category, tools.json from TOOLS, their validator passes); raycast/extensions #35023 (MCP registry entry, README row, changelog; ray build, lint and 12 tests pass).
- Issues and requests: GitHub MCP Registry onboarding (github-mcp-server discussion 1257); awesome-web-desktops #148; mcp.so #9688; github/awesome-copilot #7124 (external plugin at tag plugin-v1.0.0 = 9e66179; its contributor check flagged the profile HIGH, likely the burst of submissions, so GitHub submissions paused).
- Web forms (site email aesthetics@ankush.one, free tiers only): mcp.directory server and skill, mcpservers.org (free, review within 2 weeks), llmstxt.site, Toools.design.
- Skipped: Brave and directory.llmstxt.cloud (captcha), Context7 and Muzli (sign-in), Kiro (publisher terms in the founder's name), Cline (form requires confirming a Cline test), punkpeye/awesome-mcp-servers (installable servers only), ComposioHQ list (stale), sickn33 list (heavy preflight; later), awesome-claude-code (eligible from 2026-12-25).
- Needs the founder: claim on mcptry and Glama (sign in, then send the token for /.well-known), Search Console and Bing, Claude directory, OpenAI, Context7, Kiro, Product Hunt, HN, Reddit.
- Recheck 2026-12-13 ~11:00 UTC: all five PRs open; raycast #35023 passes every check (Greptile 5/5), awesome-remote #8270 labelled endpoint-ok and has-connector (its backlink notice is posted on every PR; replied with the /mcp/ link). awesome-copilot #7124: a CLI-made issue lacks the form's label, so intake skipped; adding `<!-- external-plugin-submission -->` ran it, and "Plugin path" must be empty (not "/") for the root; now every gate passes, ready-for-review. Glama TDQS rescored A 4.1/5 (was 3.7), every read-only tool A. mcptry still 88 from its 09:28 check (before 1.1.0). GitHub MCP Registry 0 so far; mcp.directory, mcpservers.org, llmstxt.site, Toools and the Gemini gallery not live yet.

## Phase 48: Reddit plan (2026-12-13, research only, nothing posted)
- aeo/reddit.md (local, gitignored): 20 subreddits chosen from 54 checked against their live rules and weekly active users, a draft per sub (humanizer rules: no dashes, no staged contrasts, facts checked against src/data), 15 open threads to comment on with drafts, a skip list and an order. Reddit blocks scripts (403) and its JSON even in a browser; rules, sizes and search came from the HTML pages in a logged-out tab.
- Rules that shape it: r/webdev posts only on Showoff Saturday and bans LLM-written posts; r/ClaudeAI needs OP karma over 100 and a how-Claude-helped writeup; r/vibecoding needs a how-I-built-it post and mod approval for dev tools; r/FrutigerAero allows links only in the description of your own original work and bans AI media; r/AestheticWiki, r/LiminalSpace and r/InternetIsBeautiful ban this kind of post.
- Rollout started 2026-12-13 on u/TECHIE6023 (founder signed in to the T3 browser's Default profile): comments on r/css and r/ClaudeAI and a link post in r/coolgithubprojects, all checked publicly visible. The rest runs from aeo/reddit-queue.md through a daily T3 scheduled task at 20:30 IST (scheduled-task:97d05b64-b753-4e7b-95f0-cca0336d32dc): one day per run, at most one post and three comments, rules re-read first, stops on any removal or mod message, logs to aeo/reddit-log.md. Subs that ban AI-written or AI-made content are left to the founder.

## Phase 49: reader feedback from Reddit (2026-12-14, plan only, nothing built)
Adam's five points, each checked against the code; all five hold.
- Search: spotlight (search.json `t`, also behind MCP search_aesthetics) indexes aliases, family, era, markers, motifs, type and hues, not summary, origin or reference titles, so "vista" finds nothing. The grid filter (Browser.astro `terms`) matches name, aliases and motifs only, so "glossy" finds just Bubblegum Bling. Plan: add summary and design reference titles to search.json as a separate field ranked below real matches and above typo guesses (find.ts); add markers, summary and reference titles to the grid filter. Tests: "vista" and "glossy" find Frutiger Aero; a name match still wins. search.json is 33 KB gzipped today; measure growth.
- Identify: samples show held-out results. Composition 8 (bauhaus) comes back factory-pomo 47%, bauhaus not in the top 5; The Carlyle (miami-vice) comes back deco-luxe 84%, miami-vice 2%. Plan: trainer lists held-out top-1 for every refs.json image, pick 6 right and "likely" across families, a test that each sample's top result is one of its labels, rerun pnpm identify (local, about 5 min). Accuracy figures stay on the page.
- Prompt subject: lives only in the input. Plan: save it in localStorage and restore it on every style page; one line on /privacy/.
- Compare: 8 curated pairs only. 416 related pairs exist (vaporwave and synthwave relate both ways). Exact shared markers occur in 2 of 416 pairs, so show markers side by side rather than as a shared/unique diff. Plan: a page per related pair, notes where curated; worker redirects the reversed order; "vs" link beside each related style; compare_aesthetics returns those pages.
- Retrofuturism: start 1807 (invented at import, 78df134; the research catalogue has no year) against "late 1800s". Plan: fix the year, add a data test that each start fits its era label (a scan finds only this one).
Founder: go with the recommendations. Built 2026-12-14, not committed or deployed:
- Retrofuturism start 1880; scripts/data.test.ts checks every start year against the period its era label opens with (a bare year, a decade, or a century for 1800s and 1900s).
- Prompt subject kept in localStorage (ia:subject), restored on every style page; one line on /privacy/. No ?subject= link.
- Search: search.json `s` holds summary and design reference words the rest leaves out, ranked 95 (below the look's own words, above typo guesses); spotlight and MCP search read it. search.json 33 to 50 KB gzipped, loaded only when the spotlight opens. Grid filter adds markers, summary and reference titles.
- Identify: composition-8 and the-carlyle-miami-beach replaced by tanguy-fraude-au-jardin (surrealism 85%) and pink-quilted-satin-slipper-with-bow (coquette 97%); the other four were right and stay. The trainer now prints right, sure candidates per family and warns when a sample would show wrong; identify.test.ts fails then too. Training is deterministic (same weights hash 93b72ac41c, same metrics). The Carlyle keeps its miami-vice label.
- Compare: 418 pages (9 with notes, 409 generated from related pairs in alphabetical order, noindex, out of the sitemap). Vaporwave vs synthwave added as the 9th curated pair, so Adam's URL works as is. Worker 301s the reversed order. Style pages say "vaporwave vs miami vice, synthwave, mallsoft, seapunk or webcore". Entry API `compare` lists every compare page; compare_aesthetics returns compare_page from it. Compare columns gained a markers row.
- Checked: pnpm build (609 pages, 40 s cold), pnpm check (608 pages, 1201 files), pnpm test (86 pass); Chromium at 1440 and 390 against astro preview: subject carries over and clears, grid finds Frutiger Aero for glossy and vista, spotlight finds it for vista, no page errors.
- Next if wanted: notes for more confused pairs (each one gets indexed once it has notes).
