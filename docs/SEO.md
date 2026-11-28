# SEO

- Static HTML for every indexable page; canonical = self; `staging` and fixture builds are `noindex` and robots `Disallow: /`.
- Sitemaps: `/sitemap-index.xml` → `sitemap-pages`, `sitemap-kategorie`, `sitemap-poradna`, `sitemap-produkty-N` (5 000 URLs each). Only indexable URLs with real offers.
- JSON-LD: Organization, WebSite, BreadcrumbList, Product + Offer/AggregateOffer (real prices, availability only when "skladem"), ItemList (categories, facets, builds), Article. Never ratings/reviews.
- Facets (`src/lib/catalog/facets.ts`): single-attribute pages only (socket, VRAM, chip, chipset, form factor, DDR, capacity, wattage, refresh rate, size), generated from 6 products, indexable from 10, never shadowing a product URL. Filter combinations live in the URL hash — no crawlable parameters.
- Titles: "<name> od <price>" for products, "<category> – srovnání cen od <price>" for listings.
- Internal links: category → facets, product → compatible parts, alternatives, its facets; footer → categories/tools/methodology.
- Gate: `scripts/validation/seo-audit.mjs` (one h1, title, description, self canonical, sitemap coverage, broken internal links).
- To do after production launch: GSC + Bing verification (`scripts/slozpc/gsc-setup.py` in the workspace), sitemap submission, IndexNow.
