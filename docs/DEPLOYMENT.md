# Deployment

## Environments
- **staging**: Worker `slozpc-staging` on workers.dev, `SP_ENV=staging` → noindex everywhere.
- **production**: Worker `slozpc` with custom domains `slozpc.cz`, `www.slozpc.cz`. Switch by setting repo variable `SP_ENV=production`.

## Workflows
- `ci.yml` — push/PR: gitleaks, secret check, fixture catalog, astro check, ESLint, Vitest, import-limit check, build, `check-budget`, SEO audit, Playwright. No deploy.
- `build.yml` — nightly 00:50 UTC and manual. Inputs: `fetch` (import), `quick` (fast fix path: no import, no SEO audit, ~3 min). Steps: public-repo guard → state pull → import (continue on error) → catalog + history → build → guards → deploy → state push.
- `lockfile.yml` — regenerate `package-lock.json` on a runner.

## One-time setup (owner)
1. Zone: `python3 scripts/slozpc/zona-setup.py` (workspace) — SSL/TLS, WAF baseline, Email Routing info@ → owner.
2. Token + secrets: `python3 scripts/slozpc/cf-token.py`, then `scripts/slozpc/set-secrets.sh` (CJ_*, FEEDS_JSON, STATE_KEY, CLOUDFLARE_*), environment `production`.
3. Variables: `IMPORT_ENABLED=true`, `MAX_DAILY_CJ_REQUESTS=1200`, `MAX_PRODUCTS_PER_IMPORT=6000`, `MAX_IMPORT_MINUTES=60`, `SP_ENV=staging` → after review `production`.
4. GSC/Bing: `python3 scripts/slozpc/gsc-setup.py`.

## Rollback
`npx wrangler rollback` (previous version) or re-run `build.yml` with `fetch=false` on an older commit. The state is independent of code.
