# Implementation plan

Source brief: owner's master prompt (2026-11-28). Approved plan decisions:

1. **Data**: CJ (Allegro.cz, PID 101944984) + eHub (Smarty.cz, already approved). No new network registrations.
2. **Repo**: public `HuyKenny/slozpc` (free Actions minutes), state encrypted in a release asset.
3. **Hosting**: Cloudflare Workers Static Assets (no Worker code), no D1 in the MVP.
4. **Stack**: Astro 7 static, TS strict, Tailwind 4, Preact islands, Zod, Lucide, Vitest, Playwright — template `apps/damenic`.

## Phases
| Phase | Scope | Status |
|---|---|---|
| 0 Analysis | limits, CJ identity + advertisers, feed analysis, data model | done |
| 1 Foundation | Astro scaffold, design system, layout, homepage, SEO base, CI, docs | done |
| 2 Product integration | CJ client, eHub feed parser, import guard, matching, categories, product pages, affiliate links | done |
| 3 Core features | configurator, compatibility engine, pricing + purchase optimisation, save/share/export, compare | done |
| 4 Advanced | price history, recommended builds, budget wizard, calculators, guides, facets | done (MVP content) |
| 5 Production | zone hardening, secrets, staging → production, GSC/Bing, Lighthouse | in progress — needs owner steps |

## Risks
- Only two shops (Smarty + Allegro marketplace) → limited price comparison. Mitigation: modular sources; owner decides on more programmes.
- No shipping data in feeds → optimisation results are approximate (labelled).
- No legal free benchmark data → FPS/bottleneck deferred.
- Allegro is a marketplace: offers vary quickly → 7-day max age, EAN + variant + price checks.
