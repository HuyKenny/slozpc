# Infrastructure

| Piece | Where | Cost |
|---|---|---|
| Domain slozpc.cz | WEDOS registrar, NS → Cloudflare (registered 2026-11-28) | paid by Kenny (yearly) |
| DNS, CDN, TLS | Cloudflare zone `slozpc.cz` (Free plan) | 0 |
| Hosting | Worker `slozpc` (production, custom domains slozpc.cz + www) and `slozpc-staging` (workers.dev), static assets only | 0 |
| Build, import, tests | GitHub Actions in public repo `HuyKenny/slozpc` | 0 |
| Import state | encrypted release asset `state` (AES-256, key = secret `STATE_KEY`) | 0 |
| Analytics | Cloudflare Web Analytics (cookieless), enabled when `PUBLIC_CF_BEACON` is set | 0 |
| Search consoles | Google Search Console, Bing Webmaster Tools | 0 |

Why Workers Static Assets instead of Pages: same free limits (20 000 files), and the workspace already has hardened deploy tooling and zone scripts for it (vterinka, damenic). No Worker script is ever deployed.

Free-plan facts used for the design are listed with sources in [ZERO-COST.md](ZERO-COST.md).
