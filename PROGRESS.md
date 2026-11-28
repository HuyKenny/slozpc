# Progress

_Last update: 2026-11-28 — status: **partially ready** (code + data pipeline done; deployment waits for owner steps)._

## Done
- Data: Smarty.cz eHub feed → 3 580 products in 16 categories with structured specs; Allegro.cz via CJ (PID 101944984) → 931 matched offers from 1 413 GTIN lookups, 51 in the review queue.
- Import guard (kill switch, dry run, daily budget, hard caps, breaker, lock, shrink guard) and static deploy guard (`check-budget.ts`).
- Compatibility engine (20 rules, 4 states, Czech explanations, sources), power estimate with official GPU board power (28 chips, manufacturer URLs).
- Configurator (any order, picker with compatibility filter, quantities, localStorage, multiple builds, share link, CSV, text, print, duplicate, reset), purchase optimisation (≤ 3 shops).
- Category pages with client filters/sort/pagination, curated facet pages, product pages (offers, specs, price history, compatible parts, alternatives, JSON-LD), compare (≤ 4), search.
- Recommended builds (14 presets, published only when valid), "Navrhni mi počítač" wizard, PSU and electricity calculators.
- Content: 4 guides with sources, methodology, data sources, legal pages, glossary, 404, sitemaps, robots.
- Brand: logo/symbol from Geist outlines, favicons, OG image; Canva MCP: 15 category illustrations + hero illustration.
- Tests: 88 unit tests (Vitest); 13 e2e tests (Playwright) on fixture data in CI. `astro check` and ESLint clean.
- Repo `HuyKenny/slozpc` public, secret scanning + push protection, Actions restricted to GitHub-owned + SHA pins, Dependabot, ruleset on main.

## Owner steps (blocked for the agent by the safety classifier)
1. `! python3 scripts/slozpc/cf-token.py` — scoped Cloudflare deploy token.
2. `! bash scripts/slozpc/set-secrets.sh` — CI secrets + variables (SP_ENV=staging).
3. `! python3 scripts/slozpc/zona-setup.py` and `! python3 scripts/slozpc/zona-hardening.py` — DNS (AAAA 100:: proxied), TLS/WAF, redirects, Email Routing info@slozpc.cz, CAA, DNSSEC (KEYSET then in the WEDOS panel).
4. After the staging review: `gh variable set SP_ENV -R HuyKenny/slozpc --body production`, then `! python3 scripts/slozpc/gsc-setup.py`.

## Not done / deferred
- Benchmarks, FPS, bottleneck: no legally usable free data → not published.
- Shipping costs: not in any feed → optimisation is labelled approximate.
- Links to official manufacturer spec pages: not in the feeds (product pages tell the visitor to verify with the manufacturer).
- More shops: only Smarty + Allegro marketplace. Candidates need owner consent (eHub: inComputer.cz is listed; own programmes of CZC/Datart/Alza…).
- PCIe lane sharing (M.2 vs SATA), cooler/RAM clearance: no data.
- Lighthouse audit on the live site (after deploy).
- Cloudflare Web Analytics token (`PUBLIC_CF_BEACON`) — create in the CF dashboard when the site is live.

## Technical debt
- Review queue (`state.queue`) has no UI yet — inspect via the state file.
- Facet thresholds and recommendation budget shares are first guesses; tune after real traffic.
