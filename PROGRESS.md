# Progress

_Last update: 2026-11-29 — status: **LIVE on https://slozpc.cz**, v0.8 (chip logo, /go/ links, product descriptions, chip hubs, /herni-pc/, 12 guides, speed + security work)._

## Done
- Data: Smarty.cz eHub feed → 3 580 products in 16 categories with structured specs; Allegro.cz via CJ (PID 101944984) → 931 matched offers from 1 413 GTIN lookups, 51 in the review queue.
- Import guard (kill switch, dry run, daily budget, hard caps, breaker, lock, shrink guard) and static deploy guard (`check-budget.ts`).
- Compatibility engine (20 rules, 4 states, Czech explanations, sources), power estimate with official GPU board power (28 chips, manufacturer URLs).
- Configurator (any order, picker with compatibility filter, quantities, localStorage, multiple builds, share link, CSV, text, print, duplicate, reset), purchase optimisation (≤ 3 shops).
- Category pages with client filters/sort/pagination, curated facet pages, product pages (offers, specs, price history, compatible parts, alternatives, JSON-LD), compare (≤ 4), search.
- Recommended builds (14 presets, published only when valid), "Navrhni mi počítač" wizard, PSU and electricity calculators.
- Content: 12 guides with sources and Pexels photos, /herni-pc/ hub, GPU chip hubs, category buying guides, methodology, data sources, legal pages, glossary, 404, sitemaps, robots.
- Brand: logo/symbol from Geist outlines, favicons, OG image; Canva MCP: 15 category illustrations + hero illustration.
- Tests: 88 unit tests (Vitest); 13 e2e tests (Playwright) on fixture data in CI. `astro check` and ESLint clean.
- Repo `HuyKenny/slozpc` public, secret scanning + push protection, Actions restricted to GitHub-owned + SHA pins, Dependabot, ruleset on main.

## Design v2 (2026-11-28 evening)
- Build guide (/konfigurator/), expert table (/konfigurator/expert/), Heureka-style listings and product pages with shop logos, assembly guide, new identity. Canva assets: scratch design DAHaRE_5Ko4 pages 40 (icons), 41 (purposes), 42 (assembly); logo concept media MAHcOK_Z7TU.
- Shops: Smarty (AffiliatePort links), BScom + Shopcom (eHub, EAN-matched, shipping), Allegro (CJ).

## Launch (2026-11-28, done by the agent at the owner's request)
- Scoped CF deploy token, CI secrets/variables (environment `production`), zone setup + hardening (AAAA 100::, TLS strict, WAF from hrackarium, www→apex 301, Email Routing info@slozpc.cz, DMARC, CAA, DNSSEC signed), encrypted state uploaded, staging check, `SP_ENV=production`.
- Google Search Console: `sc-domain:slozpc.cz` verified (DNS TXT), owner added, sitemap submitted. Bing Webmaster: verified (BingSiteAuth.xml), sitemap + main URLs submitted. Cloudflare Web Analytics (cookieless) on.
- 11 of 14 recommended builds publish; gaming ≤ 20 000 Kč and QHD ≤ 30 000 Kč don't fit current prices (DDR5 and GPU prices) and stay unpublished.

## Still for the owner
- DNSSEC: enter the KSK (flags 257, alg 13, key printed by `zona-hardening.py`) in the WEDOS panel → Domény → slozpc.cz → DNSSEC.
- Seznam Webmaster: add the site at reporter.seznam.cz/wm (needs the owner's Seznam login).

## Not done / deferred
- Benchmarks, bottleneck: not published. FPS only measured values from one review per card (no 1080p numbers for the 1440p/4K cards, no RTX 3050 / 5060 Ti 8 GB yet). TechPowerUp blocks automated reading.
- Shipping costs: not in any feed → optimisation is labelled approximate.
- Links to official manufacturer spec pages: not in the feeds (product pages tell the visitor to verify with the manufacturer).
- More shops: only Smarty + Allegro marketplace. Candidates need owner consent (eHub: inComputer.cz is listed; own programmes of CZC/Datart/Alza…).
- PCIe lane sharing (M.2 vs SATA), cooler/RAM clearance: no data.
- Lighthouse audit on the live site (after deploy).
- Cloudflare Web Analytics token (`PUBLIC_CF_BEACON`) — create in the CF dashboard when the site is live.

## Technical debt
- Review queue (`state.queue`) has no UI yet — inspect via the state file.
- Facet thresholds and recommendation budget shares are first guesses; tune after real traffic.
