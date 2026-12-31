# Changelog

## 1.12.0 (2026-12-31)
- On-page SEO pass driven by Search Console + a live crawl (`scripts/validation/onpage-report.mjs`, report in `reports/slozpc-onpage-2026-12-31.md`). Homepage title now leads with "PC konfigurátor a srovnání cen komponent"; GPU "X vs Y" titles fit 60 characters; short or over-long meta descriptions fixed (tools, glossary index, 4 advice articles, prebuilt PC lists, GPU chip hubs); `Base.astro` clips every meta description to 158 characters as a safety net.
- Category pages for fans and hard disks got a buying guide (`categoryGuide.ts`); 14 advice articles link to the weakly linked ones through `related` (gaming PC pages, HDR, mini PC, TPM, RTX 5060 8 vs 16 GB, PC does not start).

- CPU comparison pages (`/porovnani/*`) link to related pairs and the processor category page lists every comparison (they had a single inbound link).
- Game pages (`/herni-pc/<hra>/`) now link to the next games in the list instead of always the first four, so no game page depends on a single inbound link; CPU comparison descriptions carry cores/threads and prices from the catalog.
- Meta descriptions of `/herni-pc/`, `/nejlepsi-graficke-karty/` and the `/sestavy/herni-pc-do-N/` budget pages shortened so they end on a full sentence instead of being cut with an ellipsis.
## 1.11.1 (2026-12-30)
- Guide: one click on "Vybrat" (quick offer or full list) saves the part and moves to the next step (summary after the last one; back to the summary when the step was opened from it). No second click on "Další krok". Alternatives in the same step still stay on the step.
- Headers: `/_astro/*` no longer `immutable` for a year. The rule also applied to 404 responses, so a chunk requested mid-deploy stayed a cached 404 and the guide could not hydrate (buttons dead). Now 1 h + revalidate.

## 1.11.0 (2026-12-30)
- The guide no longer proposes a finished build. Purpose + budget start an empty build and the visitor picks every part step by step ("Začít skládat"; "Bez rozpočtu" keeps the old manual mode).
- Every step shows budget, spent, remaining and how much this part may cost so the remaining required parts still fit at their cheapest listing (`src/lib/recommendation/headroom.ts`). Pricier parts are marked "nad rozpočet o X Kč", never hidden; the full list has a "Vejde se do X Kč" filter.
- Summary over budget offers "Vejít se do rozpočtu" (existing `fitToBudget`, run by the visitor). Homepage widget links to the guide with purpose and budget.
- Removed the auto-proposal from the guide (`guide/propose.ts`); static presets and `/herni-pc/` stay. E2E rewritten for the manual flow (`tests/e2e/helpers.ts`).

## 1.10.1 (2026-12-20)
- BScom technical sentence read literally to fill gaps (board M.2/SATA, PSU length, case cooler/GPU/PSU limits, SSD read speed), validated against Smarty values; shop flag `textSpecs`. Disputed non-defining values of candidate groups are dropped instead of taking the first.

## 1.10.0 (2026-12-19)
- Missing parameters are filled from the literal Alza text of the same EAN (GPU PCIe/power connector, PSU efficiency/modularity, case fans, SSD read speed, cooler height/TDP, AIO sockets, CPU TDP/iGPU, board max memory); primary source wins, disagreements are logged, nothing estimated.
- `spec-coverage.ts` reports how many products carry each parameter.

## 1.9.2 (2026-12-19)
- CI: the fixture build failed at the SEO audit since 16 Dec, so E2E never ran. Broken links to catalogue pages are soft in fixture builds only; hreflang map pairs are checked only on real-data builds. E2E 28/28 green.
- UX check on production, report in `reports/slozpc-ux-2026-12-19.md`.

## 1.9.1 — 2026-12-19

- Alza (`solo` shop) can now also publish processors, motherboards, cases, air coolers and case fans on its own: socket/chipset from its category path, board format, memory type, cores/TDP, case limits and cooler sockets read literally from the labelled block of its descriptions (`alzaSpecs.ts`); descriptions are never stored. Also rescues SSDs, drives and power supplies whose parameters are not in the name. Missing values stay unknown.

## 1.9.0 — 2026-12-19

- New shop Alza.cz (direct affiliate programme, own partner parameters `idp`/`banner_id` replace the ones in the feed; `src/lib/affiliate/alza/links.ts`, fail-closed check in `catalog.ts`; /go/ uses the whole-link form). Its Google feed adds EAN-matched offers to every catalog product it carries and, as a `solo` shop, may publish GPU/SSD/HDD/RAM/PSU/AIO products on its own when the name carries every defining parameter.
- Alza category paths understood (`classifyFeed.ts`): SSDs directly under "Disky a SSD", desktop memory only from "Paměti | DDR4/DDR5", external GPUs and drive/SSD heatsinks excluded.
- CSP `img-src` allows `image.alza.cz`; logo added.

## 1.8.1 — 2026-12-06

- Fix: build failed the SEO audit (5.–6. 12.) on an article link to a product page that was not generated. A post-build step (`scripts/validation/fix-links.mjs`, before the audit) points links to a missing `/komponenty/<cat>/<slug>/` at the category page; the audit stays on.
- Mobile: share-format validation (`validation/share.ts`) no longer uses zod, so the header build badge (every page) stops pulling ~25 kB gzip of zod.

## 1.8.0 — 2026-12-03

- Configurator: optional budget (kept in the browser) with a progress bar, "Stejný díl levněji" under every part (same defining parameters, passes all compatibility checks; unverifiable cheaper twins are shown separately and say what is missing), per-part lock and "Vejít se do rozpočtu" (equivalents first, then the nearest cheaper model where the relative cut is smallest, with undo).
- Recommender: graphics cards dominated by a cheaper card with at least the same measured FPS (same published test) are no longer proposed.
- `equivalentFor` logic in `alternativesFor`, `fitToBudget` in `src/lib/recommendation/fit.ts`, tests.

## 1.7.2 — 2026-12-03

- Audit fixes: hard disks no longer block the M.2 check; M.2 and ATX read from names when stated literally (fewer "cannot verify" results for SSDs and PSUs); price spread limit 2x for cheap candidates; long marketing tails cut from names; workstation GPUs (RTX PRO/A, Quadro, Radeon PRO, Arc Pro) left out; same-name products get the MPN suffix; motherboards for sockets with no processor in the catalogue are hidden.

## 1.7.1 — 2026-12-03

- Catalog candidates audited by hand and hardened: OEM/server/enterprise parts excluded, desktop-only RAM, required specs per category, promo prefixes and soft hyphens cleaned from names, duplicate names disambiguated with the MPN, models already in Smarty under another EAN skipped (incl. 2.5"/3.5" drive sizes). 463 → 410 products.

## 1.7.0 — 2026-12-03 — products only offers shops list
- Offers shops with `catalog: true` (BScom, Comfor, TERA.cz) can now add catalog products that no specs shop (Smarty) lists:
  GPU, SSD, HDD, RAM, PSU, AIO. Their Google feeds have no parameters, so values are read from the product NAME only where it
  literally states them (`candidates.ts`: GPU chip via `gpu-chips.json`, capacity, wattage, DDR type…); missing = unknown.
- Gate: the same EAN from ≥ 2 shops, category from the feed path (`classifyFeed.ts`, accessories/SO-DIMM/UPS/OEM server drives out),
  defining parameter present and equal in every shop's name, prices within 2.5×, no MPN already in the Smarty catalog.
  Candidates are imported after the matched offers (cap `MAX_PRODUCTS_PER_IMPORT`). Dry run on 3 Dec feeds: ~470 products.
- CPUs and motherboards stay out until a sourced socket/chipset table exists (the socket is not in the name).
- Images from the shops' CDNs (CSP `img-src`: bscom.cz, comfor.b-cdn.net, tera.cz).

## 1.6.0 — 2026-12-03 — TERA.cz via Dognet
- New network `dognet` (`src/lib/affiliate/dognet/links.ts`: `go.dognet.com/?chid=<public id>&url=<encoded product URL>`), host added
  to the trusted click-link list in `catalog.ts`; `/go/` learns the `url=` template like for the other networks.
- TERA.cz (Google feed, role `offers`: EAN-matched offers only). Dry check against the current catalog: ~850 EAN matches
  (monitors, keyboards/mice, components) before the variant/price check. Feed URL only in `FEEDS_JSON` (`dn_tera`).

## 1.5.0 — 2026-11-30 — content gap round 3
- Ahrefs CZ gap (KD ≤ 12): models (rtx 4060 4 600/měs., rtx 5060 2 400, ryzen 5 5600 cluster ~5 000), DLSS, VRAM, M.2, eGPU, used GPUs.
- 10 new poradna guides (Ryzen 5 5600 / AM4 vs AM5, RTX 4060, RTX 5060 + 5060 Ti 8 vs 16 GB, DLSS/FSR, VRAM, bottleneck without
  percentages, M.2 formats and slots, PC upgrade + BIOS, eGPU, used GPU) and 8 glossary terms (DLSS, VRAM, PCIe, TDP, M.2, NVMe,
  chipset, XMP/EXPO). FPS numbers only from `fps.json` (one test per comparison); no FPS for cards we have no data for.
- Back-links from 8 older guides and the category guide blocks (CPU, GPU, SSD).

## 1.4.0 — 2026-11-29 — Google Tag Manager
- GTM GTM-NQV7SSJ2 (GA4 inside the container) on production only, Consent Mode v2: everything „denied“ until the visitor
  agrees in the consent bar (`Consent.astro`, choice in localStorage `slozpc:consent`, „Nastavení cookies“ in the footer).
  gtm.js loads when the browser is idle after load or at the first interaction, never in a speculative prerender.
- CSP: googletagmanager.com scripts, GA collect hosts. Inline scripts (GTM boot, speculation rules) get their hash via
  `Astro.csp.insertScriptHash`: Astro hashes only processed scripts, so the speculation rules had been blocked since launch.
- Cookies and privacy pages describe GA4 under consent.

## 1.3.0 — 2026-11-29 — „PC konfigurátor“ + new shops
- Target „pc konfigurátor“ (400/měs., KD 0; cluster ~1 500 incl. konfigurátor pc, sestavení pc, pc na míru). SERP: Alza
  (DR 81, URL with 3 RD), Smarty (7 RD), TSBOHEMIA, hal3000, CZC article, forgaming (0 RD), Mironet; PAA „Jak si sestavit
  vlastní PC?“, „Kolik stojí složení PC?“, „Jak zjistím konfiguraci PC?“. Shop configurators are apps without text.
- /konfigurator/: start step server-rendered (no „Načítám…“), ~1 000 words of content (how it works, the real checks from
  rules.ts, live numbers, modes, shop vs. independent configurator, FAQ), WebApplication + FAQPage JSON-LD, breadcrumbs.
- Anchors „PC konfigurátor“ in nav, footer, homepage H1, guides CTA, /herni-pc/; volný/expert retitled (no cannibalisation).
- Guide „Jak sestavit PC v konfigurátoru: návod krok za krokem“.
- Shops: Počítače24.cz (refurbished desktops, own /hotove-pc/repasovane/ pages, never in build-vs-buy), XM.cz (EAN offers),
  Comfor.cz (EAN offers via the Pi relay); CSP img-src for HPmarket and the Shoptet CDN.

## 1.2.0 — 2026-11-29 — SEO round 2: keyword analysis + content gap (Ahrefs CZ)
- CPU detail pages as hubs (~25 tis. searches on CPU models, KD 0–4): what the CPU needs (boards on its socket, memory,
  cooler with enough TDP), same-socket comparison table, builds using it, data-answered FAQ + FAQPage JSON-LD.
- CPU series pages (AMD Ryzen 5/7/9, Intel Core i5) from the shop's performance-class parameter.
- Class landing pages via derived classes shared with the filters (`src/lib/catalog/classes.ts`): monitors OLED / 4K /
  QHD / Full HD / ultrawide / curved / 144 Hz+ / 240 Hz+ and brands; SSD NVMe / M.2 / SATA / PCIe 5.0 / 4.0; mice,
  keyboards and headsets wireless, mechanical, magnetic, TKL, for PlayStation / Xbox; „herní“ only when the shop names
  the product so. Category headings with head terms (Monitory k PC, SSD disky M.2 NVMe i SATA…), guides for
  monitors and peripherals.
- /hotove-pc/: prebuilt PCs from the feeds (all, herní, mini PC, kancelářské, do 20 000 Kč, pracovní stanice) with
  build-vs-buy context per graphics chip; nav item „Hotové PC“.
- Previous-gen GPUs: RTX 4060, 4070, 4090, RX 7800 XT, Arc B580 measured FPS (verbatim ComputerBase, validated against
  existing records), FPS pages with „čím ji dnes nahradit“ (same test, ≥ average FPS, cheapest on offer), 6 upgrade VS
  pages. Correction: Indiana Jones medium-texture note on all 8 GB cards of the low-end review.

## 1.1.0 — 2026-11-29 — playful motion without a speed cost
- CSS-only motion (no JS library), transform/opacity only, nothing on the LCP element, all off with `prefers-reduced-motion`.
- Cross-document view transitions (header stays, content fades/lifts); `.hl` marker is drawn on load; homepage purpose tiles pop in (`.stagger`); hero price tag bobs (`.bob`).
- Scroll reveal `.reveal` / `.reveal-grid` via scroll-driven animations behind `@supports` (no IntersectionObserver; unsupported browsers show content as is). Timeline sits in its own rule: the minifier otherwise folds it into the `animation` shorthand, which Chromium drops.
- Logo pins power up on load and on hover; animated 404 (wobbling processor, flickering pins).
- Configurator: parts slot in (`.slot-in`), total price bumps and status chip pops/shakes via `useBump` (Web Animations API, `src/islands/ui.tsx`); guide purpose pick hops.
- Chips lean on hover, arrow icons nudge (`Icon.astro` adds `.nudge` to arrow-right), product sticker shine.

## 1.0.0 — 2026-11-29 — content gap vs. competitors (Ahrefs)
- /herni-pc/ targets „herní pc / herní počítač“ (~20 tis. hledání): budget table with measured Cyberpunk FPS, buying guide, PAA answers (CPU and PSU for RTX 5070).
- Budget pages always exist (herní PC do 10/15/20 tis.): honest answer when no gaming build fits — cheapest real build and how much over, an iGPU build within budget, real prebuilt PCs from the feeds; noindex without an alternative.
- /sestavy/ targets „pc sestavy“: grouped by purpose, collages, FPS, FAQ; nav label „PC sestavy“.
- /nejlepsi-graficke-karty/: Kč per FPS ranking per resolution (one test per table, today's prices); 9 „X vs Y“ pages for searched chip pairs measured in the same test (`src/lib/games/value.ts`, `pairs.ts`, tests).
- 8 new guides (cost of a PC with live build prices, choosing a gaming / desktop PC, AMD vs Intel, SSD vs HDD, testing a new PC, finding your components, replacing a GPU) — 20 guides in total.
- Glossary pages „co je …“ (procesor, RAM, SSD, GPU, BIOS, základní deska, zdroj) with DefinedTerm, linked from categories.

## 0.9.0 — 2026-11-29 — centred guides, clean categories, copy for players, on-page SEO
- Poradna as a centred blog (white sheet, reading time, sticky contents + configurator CTA, „Čti dál“), overview with lead article and topics; all text pages centred.
- Images are linked with a content hash (`?v=`, `scripts/generation/asset-hashes.ts` before every build): replaced icons never show a stale white version from a 7-day cache. No white tiles behind icons.
- Categories keep only real parts (`src/lib/catalog/plausible.ts`): USB blanking plate, GPU holder, UPS units, cables, fan filters and brackets, TPM module… are dropped; the catalog log lists them.
- Copy: tykání with a wink for men around 30 (`docs/copy.md`) — homepage, header/footer, guide steps, configurators, category intros, 404, guides.
- SEO: keyword-first titles (products „…: cena od X Kč“, chips „RTX 5070: cena od…, N karet a FPS“, builds „… s FPS“), Product `sku` + `itemCondition`, compound landing pages DDR5/DDR4 16/32/64 GB and SSD 1/2 TB NVMe, presets 35 and 45 tis., footer columns for GPU chips and gaming builds, „Co se teď nejvíc hledá“ on the homepage, image sitemap for guides, product photo alts, title/description length warnings.

## 0.8.0 — 2026-11-29 — chip logo, /go/ links, descriptions, speed, security, SEO
- Logo v4.1: a processor from above (green package, yellow pins, mint die with „SP“); favicons without letters. Homepage hero halved, sharper hero image.
- UI: uniform tinted purpose tiles; product grids 12/12/6 instead of carousels; preset cards show a collage of the build's real part photos (+ purpose badge); no site-wide shop count anywhere; selected purpose in the guide is a filled green tile with a check; „Nelze ověřit“/„Upozornění“ chip opens the reasons (click/hover); expert table actions no longer overlap the status.
- Shop links via static `/go/<shop>/?u=/path` pages (`src/lib/affiliate/go.ts`): no raw affiliate link on hover, redirects only to the shop's own https hosts, every link rebuilt and compared at build time; noindex, robots Disallow, excluded from speculation rules. Offers whose link is not an official network click link are dropped.
- Product descriptions written from the specs (`src/lib/catalog/describe.ts`, shop parameters as fallback for peripherals), also in meta description and Product JSON-LD; misfiled coolers/headphones no longer count as monitors.
- Security: JSON-LD escaping (`jsonLd()`), plain-text feed titles, security.txt, CORP on /data.
- SEO: GPU chip hubs (official board power + PSU with sources, measured FPS, data FAQ, related chips; indexed from 3 cards), category buying guides + data FAQ + keyword titles, /herni-pc/ hub, „PC konfigurátor“ titles, 8 new /poradna/ guides; every article has a required Pexels photo (`scripts/generation/article-photos.py`).
- Speed: one SearchBox hydrates per viewport, preconnect to the image CDN, reserved height for client-rendered configurators (CLS 0.36 → 0), smaller tile/collage images; manual Lighthouse workflow `perf.yml` (measure staging — production answers Actions with the Cloudflare challenge).

## 0.7.0 — 2026-11-28 — design v4 „Dílna“
- Kenny: „hravé, moderní, ne jako od AI, ne obdélníkové“ like alkoholicky/auty/koupimnic/sporteka: 2px ink frames + hard offset shadows, pill buttons/chips/search, cards r=18 with hover lift, warm page, mint PCB-pattern hero, yellow info bar, dark footer with circuit traces.
- Fonts Bricolage (headings, prices) + Figtree (text), self-hosted Czech subsets; Plus Jakarta removed from pages.
- Own shapes: RAM-module price tag, tilted stickers („Rozdíl až“, sale %), yellow marker under key words, icons tilt on hover, cart badge pops.
- Canva: 16 category icons, 9 purpose illustrations, homepage hero — all transparent WebP (`slice-sheet.py` cuts the white background); new logo (circuit-trace „S“, concept from Canva, redrawn as SVG), favicons and OG image (`make-brand.py`).

## 0.6.1 — 2026-11-28 — shop choice per part, new logo
- Build summary (guide + free configurator): each part shows the shop it is bought from with „Jiný obchod (N)“ → list of every shop's offer (price, dispatch); picking one updates the total, „Kde nakoupit“ and the header cart. „Nechci nakupovat u:“ toggles in „Kde nakoupit“ drop a shop from the whole build (a part sold only there stays, with a note). Choices live only in localStorage (`src/islands/shopPrefs.ts`, key `slozpc:shops:v1`, validated against known shop ids).
- New mark: green rounded tile with a rounded-stroke „S“ (replaces processor + check mark); favicon.svg, favicon.ico (16/32/48), touch/manifest icons, logo SVGs and OG image regenerated by `scripts/generation/make-brand.py`.

## 0.6.0 — 2026-11-28 — design v3 „Heureka“
- E-shop look: grey page with white panels, info bar, large search, „Moje sestava“ cart with count and price, Komponenty mega menu, dark footer with benefits.
- Homepage: search hero with popular searches, category tiles with counts and lowest prices, tool banners, carousels from real offers (largest price difference between shops, cheapest card per GPU chip, most offers).
- Category list rows like a price comparison (key specs, badges, „od X Kč v N obchodech“, Porovnat ceny), list/grid toggle, sort tabs.
- Product page: sticky price box („Do obchodu za X Kč“), section tabs, offers table.
- FPS card: game tiles with Steam header images (27 games, verified app ids).

## 0.5.0 — 2026-11-28 — advanced filters
- `src/lib/catalog/filters.ts` + `FilterPanel`: multi-select facets with live counts, ranges with dual slider, yes/no, price, brands, shops, availability, several shops, active filter chips, more sorts (price per GB, shortest card, fastest read…); state in the URL hash.
- Category pages: „Jen kompatibilní s mou sestavou“ (candidateStatus against the visitor's build), mobile filter dialog with result count.
- Configurator part lists: „Další filtry“ with the category's parameters.
- Picker: a missing graphics card/cooler is a warning, not a conflict (F/KF processors were hidden when starting with the CPU).

## 0.4.0 — 2026-11-28 — free configurator, FPS, build vs. buy
- Free configurator /konfigurator/volny/ (slots in any order, inline compatible lists, running summary, start over + undo); mode switch Průvodce / Volně / Tabulka. Product list extracted to `PartList` (shared with the Picker dialog).
- Guide summary: „Poskládat znovu“ — a different proposal for the same request (skips the current CPU×GPU pair) or start from scratch.
- Measured game FPS (data/games/fps.json): 14 cards × 12 games from two ComputerBase.de reviews (Ryzen 7 9800X3D, DLSS/FSR Quality), verbatim, matched by chip AND memory size; methodology page /metodika-fps/; CI check `scripts/check-fps-data.ts`.
- Build vs. buy: prebuilt desktop PCs from the Smarty feed and new partner HPmarket.cz (AffiliatePort offer 1992, role `prebuilt`) compared by GPU chip, processor class (name only) and memory; card with saving in Kč and Windows licence note.

## 0.3.0 — 2026-11-28 — design v2 „Svěží“
- Step-by-step build guide at /konfigurator/ (purpose + budget → proposal → 8 steps with why/what to look at, cheaper/better alternatives with parameter differences, budget bar, summary with where to buy); expert table moved to /konfigurator/expert/.
- Heureka-style category grid + filter sidebar, product page with price range, offer rows with shop logos and cheaper/better variant.
- Assembly guide /navod/jak-slozit-pc/ (12 steps, Canva illustrations).
- New visual identity: green + sunny yellow, Plus Jakarta Sans, rounded cards, pill buttons; logo (CPU + check) from a Canva concept; 16 category icons, 9 purpose illustrations, 12 assembly illustrations from Canva; shop logos.
- Recommender: frugal builds for office/study/server; default budget per purpose.

## 0.2.0 — 2026-11-28
- Smarty.cz links via AffiliatePort (3.9 % instead of 0.1 % for components in eHub).
- New shops BScom.cz (~2 800 matched offers) and Shopcom.cz (~360) from eHub Google feeds, with published shipping.
- Recommender: CPU × GPU search, board + RAM chosen together, balance rule; Wi-Fi parsing fixed.

## 0.1.0 — 2026-11-28
- First version: catalog of ~3 600 products (Smarty.cz feed) with ~930 Allegro.cz offers via CJ.
- Configurator with 20 deterministic compatibility rules, power estimate, purchase optimisation, save/share/CSV/print.
- Category pages with client filters, product pages with offers, specs, price history, compatible parts and alternatives.
- Recommended builds and "Navrhni mi počítač" rule engine; PSU and electricity calculators; compare view.
- Guides (4 articles), methodology, legal and data-source pages; sitemaps, JSON-LD, robots.
- ZERO-COST GUARD (runtime + static checks), CI with fixtures, nightly build workflow.
