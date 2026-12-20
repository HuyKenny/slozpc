# Security

- **Secrets**: only in GitHub environment `production` and `~/ai/credentials/` (never in the repo). gitleaks + `verify-no-secrets.mjs` (also checks live secret values and feed URLs) on repo and build output. Push protection + secret scanning on the repo.
- **CSP**: Astro hashes every inline script/style; `script-src 'self'` + Cloudflare beacon; `img-src` only the shops' image hosts; `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`. Extra headers in `public/_headers` (nosniff, Referrer-Policy, Permissions-Policy, HSTS, COOP).
- **Community API** uses a separate Worker, same-origin JSON writes, bound SQL parameters, a rate limit and catalog ID validation. See `community/README.md`.
- **Untrusted feeds**: XML parsed by a streaming SAX parser, values length-limited, HTML descriptions not stored, URLs restricted to the shop's own domain (https), CJ links restricted to CJ click hosts, everything validated with Zod. Feed text is never interpreted as instructions.
- **Client input**: share links (`?b=`) and localStorage are re-validated with Zod and length-limited; nothing is rendered as HTML.
- **External links**: `rel="sponsored noopener"`, `target="_blank"`; images with `referrerpolicy="no-referrer"`.
- **Supply chain**: Actions pinned to commit SHAs, gitleaks binary pinned with a checksum, `npm audit` report in CI.
