# Architecture

```
Smarty.cz XML feed (eHub) ─┐
                           ├─ scripts/imports/run.ts ── data/state/state.json.gz (encrypted release asset in CI)
CJ GraphQL (Allegro.cz) ───┘            │
                                        ▼
                   scripts/generation/catalog.ts ── src/data/gen/catalog.json  (build-time data)
                                        │          public/data/c/<cat>.json    (configurator, filters)
                                        ▼          public/data/search.json     (search)
                                   astro build ── dist/ ── wrangler deploy (static assets only)
```

## Decisions
- **Static first.** Every page is pre-rendered; interactivity (configurator, filters, compare, calculators, wizard) runs in Preact islands over static JSON. The community API is isolated from this build and uses a separate Worker with D1. See `community/README.md`.
- **Preact instead of React** for islands: same component model, ~40 kB less JavaScript (the brief allows React "only if really needed").
- **Tailwind 4** with explicit `@source` (Tailwind 4 otherwise scans from the git root of the workspace).
- **Source-independent model** (`src/types/catalog.ts`): `Product` ↔ `Offer[]`, specs with provenance, prices in haléře, `source: feed|fixture`.
- **Price history** is a step series of the day's lowest price per product (only change points stored), 400-day retention, inside the encrypted state — the repo never grows with snapshots.
- **No D1.** Nothing needs per-request dynamic data; builds are a function of the state.
- **Filters without crawlable URLs.** Category filters live in the URL hash; only curated facet pages (≥ 6 products, indexable from 10) get real URLs.

## Islands
`Configurator`, `Picker`, `CategoryBrowser`, `CompareView`, `SearchBox`, `ProductActions`, `BudgetWizard`, `PowerCalculator`, `EnergyCalculator`. Shared client state: `buildStore.ts` (localStorage `slozpc:builds:v1`, validated on read), `compareStore.ts`.

## Deferred (see PROGRESS.md)
Benchmarks/FPS/bottleneck (no legal free data), shipping-aware optimisation (feeds have no shipping), manufacturer spec links (not in feeds), more shops.
