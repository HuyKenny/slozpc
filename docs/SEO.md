# SEO

- Static HTML for every indexable page; canonical = self; `staging` and fixture builds are `noindex` and robots `Disallow: /`.
- Sitemaps: `/sitemap-index.xml` → `sitemap-pages`, `sitemap-kategorie`, `sitemap-poradna`, `sitemap-produkty-N` (5 000 URLs each). Only indexable URLs with real offers.
- JSON-LD: Organization, WebSite, BreadcrumbList, Product + Offer/AggregateOffer (real prices, availability only when "skladem"), ItemList (categories, facets, builds), Article. Never ratings/reviews.
- Facets (`src/lib/catalog/facets.ts`): single-attribute pages only (socket, VRAM, chip, chipset, form factor, DDR, capacity, wattage, refresh rate, size), generated from 6 products, indexable from 10, never shadowing a product URL. Filter combinations live in the URL hash — no crawlable parameters.
- Titles: "<name> od <price>" for products, "<category> – srovnání cen od <price>" for listings.
- Internal links: category → facets, product → compatible parts, alternatives, its facets; footer → categories/tools/methodology.
- Gate: `scripts/validation/seo-audit.mjs` (HARD: one h1, title, description, self canonical, og:image:alt, no noindex URL in a sitemap, sitemap coverage, broken links; WARN: title > 60, description outside 120-160, duplicate titles) and `scripts/validation/hreflang-check.mjs` (see below). Both run in ci.yml and build.yml.
- To do after production launch: GSC + Bing verification (`scripts/slozpc/gsc-setup.py` in the workspace), sitemap submission, IndexNow.
- Title: the ` | SložPC` suffix is dropped when it would exceed 60 characters (home keeps "PC konfigurátor a srovnání cen komponent | SložPC").
- Open Graph/Twitter: og:image:alt, twitter:title/description/image(/alt), og:type product for products, article:published_time/modified_time (poradna; slovnik only modified) via `layouts/Page.astro` props `published`/`modified`; `og:locale:alternate sk_SK` on pages with hreflang.
- Schema: Organization has `contactPoint` (SITE.email); Product offers carry `priceValidUntil` (last import + 7 days). The product/facet breadcrumb's last crumb uses the canonical URL.
- `/llms.txt` is generated from SITE, categories and the newest poradna articles. Sitemap `lastmod`: catalog import date for data pages, `CONTENT_UPDATED` (src/lib/site.ts) for hand-written pages.

## hreflang cs-CZ (slozpc.cz) <-> sk-SK (pcnamieru.sk)

- Same design as on pcnamieru.sk: `x-default` = the cs-CZ URL (this site); hreflang only on indexable pages with a verified counterpart, emitting self + counterpart + x-default in `<head>` (`layouts/Base.astro`, `alternatesFor(canonical path)`) and as `xhtml:link` in the sitemaps. No counterpart = nothing; none on noindex pages.
- `src/data/hreflang-map.json` is a byte-identical copy of the pcnamieru.sk file (first element of a pair = cs path, second = sk path). It is generated there (`npm run hreflang-map` on pcnamieru.sk); here `npm run hreflang-map` only VERIFIES every pair against `dist/sitemap-*.xml` and the live pcnamieru.sk sitemaps (never writes). Re-copy the file after it changes there.
- Products and facets: this site publishes `/data/hreflang-index.json` (same format) and `scripts/generation/hreflang-remote.ts` (run by `npm run build`) fetches `https://pcnamieru.sk/data/hreflang-index.json` into the git-ignored `src/data/gen/hreflang-remote.json`; any failure = no product/facet hreflang, the build never fails. Pairing is by product id (sha1 of EAN) / `u:<cs facet path>` present in both indexes. Note: robots.txt disallows `/data/` for crawlers, the file is for build-time fetches only.
- Two-pass rollout: deploy this site first (publishes its index), then rebuild pcnamieru.sk (finds our index), then rebuild slozpc.cz (finds theirs). Until then products have no hreflang (static pairs are always both-sided).
- Check: `node scripts/validation/hreflang-check.mjs dist [--live N]` (3 links, self-reference = canonical, x-default = self, head == sitemap, map pairs present and indexable, unique targets; `--live` requires the back-link on pcnamieru.sk). A map pair whose renamed-facet page is absent from this build is a WARN (facets depend on catalog thresholds), any other missing pair is HARD.
