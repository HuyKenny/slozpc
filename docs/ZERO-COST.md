# ZERO-COST GUARD

Goal: SložPC runs for 0 Kč/month beyond the domain. A failed import is acceptable; an unexpected bill is not.

## Community exception (20 December 2026)

The cost guard continues to apply to the static site. The owner authorized one separate Worker and D1 database for opt-in publication and voting at `/api/komunita/*`. The same service checks eligibility before serving each opt-in community detail at `/komunita/sestavy/*`. The table below applies to the static site. Dynamic usage is metered separately. No paid plan was added. The community endpoint limits writes and retained builds. These limits are not an account spending cap. See `community/README.md`.

## Official limits vs. internal limits

| Service | Official free limit (checked 2026-11-28) | What we use | Internal limit (enforced) |
|---|---|---|---|
| Cloudflare Workers Static Assets | Requests to static assets free and unlimited when no Worker script runs; 20 000 files per version and 25 MiB per file on Workers Free ([limits](https://developers.cloudflare.com/workers/platform/limits/)) | Static assets only, no `main` | `check-budget.ts`: ≤ 19 000 files, ≤ 10 MiB per file, ≤ 600 MiB total; no bindings, no `run_worker_first` |
| Cloudflare Workers requests | 100 000/day on Free, only counts Worker invocations | 0 (no Worker code) | config guard |
| Cloudflare D1 / KV / R2 / Queues / Cron | free tiers exist but are not used | none | forbidden in `wrangler.jsonc` |
| GitHub Actions | unlimited standard-runner minutes for **public** repos; private repos share 2 000 min/month on GitHub Free | public repo | build stops when the repo is private (`REPO_PRIVATE`) |
| GitHub release assets (state) | 2 GiB per file | one encrypted state (~0.5 MB) | overwritten each run, no history |
| CJ Affiliate Product API | free for publishers; no published rate limit (throttling, HTTP 429) | sequential GTIN lookups | `MAX_DAILY_CJ_REQUESTS` (default 50, production var 1200, hard cap 3 000), ≥ 450 ms between calls, breaker on 401/403/429 |
| eHub feed | free for approved publishers | 1 download/day (~110 MB) | shrink guard (< 50 % of last good → keep previous) |
| Canva | used manually for brand assets only | — | no runtime dependency |

The Cloudflare account was on Workers Paid until 22. 12. 2026 (cancellation already scheduled). Static assets are not billed on either plan, and the primary site has no Worker code or bindings. The community exception above is separate.

## Runtime guard (`scripts/imports/guard.ts`)
- **Kill switch** `IMPORT_ENABLED` (repo variable). Default `false` = no network requests at all.
- **Dry run** `DRY_RUN` (default `true` locally): fetches but writes nothing.
- **Daily CJ budget** counted in the state per UTC day, checked *before* each request.
- **Product cap** `MAX_PRODUCTS_PER_IMPORT`, **time limit** `MAX_IMPORT_MINUTES`.
- **Hard caps** (`HARD_CAP`) that no variable can raise: 3 000 requests, 12 000 products, 90 minutes.
- **Circuit breaker**: HTTP 401/403 (repeated) → CJ skipped for 1 day; 429 → 2 days.
- **Exponential backoff** for network errors and 5xx; no retry on 429.
- **Lock file** + GitHub `concurrency: build` prevent parallel imports.
- **Idempotence / dedup**: offers keyed by EAN; state rewritten atomically; unchanged data produce identical output.
- **Feed shrink guard**: keep the previous snapshot when a feed drops below 50 %.

## Static guard (`scripts/check-budget.ts`) — runs before every deploy
Fails on Worker code/bindings in `wrangler.jsonc`, a private repo, too many/too large files.

## Public API abuse
No request can trigger an import. Only the community API can write to D1.
