# SložPC

Nezávislý český konfigurátor počítačů: výběr komponent, kontrola kompatibility, porovnání cen v českých obchodech a doporučené sestavy. https://slozpc.cz/

- Statický web (Astro), hosting Cloudflare Workers Static Assets, build a import v GitHub Actions — **provoz 0 Kč** (viz [docs/ZERO-COST.md](docs/ZERO-COST.md)).
- Data: produktový feed Smarty.cz (eHub) a nabídky Allegro.cz přes CJ Affiliate, aktualizace jednou denně.

## Vývoj

```bash
npm ci
SP_DATA=fixtures npx tsx scripts/generation/catalog.ts   # testovací katalog (fiktivní produkty)
npm run dev          # http://localhost:4321
npm test             # Vitest
npm run check        # astro check
npm run lint
npm run e2e          # Playwright (po npm run build)
```

Reálná data lokálně (klíče z `~/ai/credentials/.slozpc-*`):

```bash
IMPORT_ENABLED=true DRY_RUN=true MAX_DAILY_CJ_REQUESTS=10 npx tsx scripts/imports/run.ts
npx tsx scripts/generation/catalog.ts
```

Dokumentace: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) · [PROGRESS.md](PROGRESS.md) · [docs/](docs/)
