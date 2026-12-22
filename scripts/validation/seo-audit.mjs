// Technical SEO gate on the built site: every indexable page has exactly one <h1>, a self-referencing canonical,
// a <title> and meta description, is listed in a sitemap, and internal links resolve. Fails CI on hard errors.
//   node scripts/validation/seo-audit.mjs dist
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const SITE = 'https://slozpc.cz';
const pages = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (p !== join(d, 'go') || d !== dist) walk(p); } // /go/ = noindex redirect pages to shops
    else if (n === 'index.html') pages.push(p);
  }
};
walk(dist);
const urlOf = (p) => `/${relative(dist, p).replace(/index\.html$/, '')}`.replace(/\/+$/, '/') || '/';
const sitemapUrls = new Set();
for (const n of readdirSync(dist).filter((n) => /^sitemap-.*\.xml$/.test(n) && n !== 'sitemap-index.xml')) {
  for (const m of readFileSync(join(dist, n), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(m[1].replace(SITE, ''));
}
const hard = [];
const soft = [];
const existing = new Set(pages.map(urlOf));
if (existsSync(join(dist, 'go'))) for (const shop of readdirSync(join(dist, 'go'))) existing.add(`/go/${shop}/`);
// staging/fixture builds are noindex everywhere; the noindex-vs-sitemap assertion only makes sense on a production build
const PROD = existsSync(join(dist, 'index.html')) && !/<meta name="robots" content="noindex/.test(readFileSync(join(dist, 'index.html'), 'utf8'));
// the test-fixture catalogue is tiny on purpose: articles and the glossary link to catalogue pages (products, facets, prebuilt PCs) it does not have
const FIXTURES = process.env.SP_DATA === 'fixtures';
const titles = new Map();
let indexable = 0;
for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  const url = urlOf(p);
  // redirect pages of products that left the catalog (Astro.redirect: instant meta refresh, noindex, canonical to the category)
  if (/<meta http-equiv="refresh" content="0;url=\/komponenty\/[a-z0-9/-]*">/.test(html) && /<meta name="robots" content="noindex">/.test(html)) {
    if (PROD && sitemapUrls.has(url)) hard.push(`${url}: redirect page listed in a sitemap`);
    continue;
  }
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  if (!title) hard.push(`${url}: missing <title>`);
  if (!/<meta name="description" content="[^"]{20,}/.test(html)) hard.push(`${url}: missing meta description`);
  if (PROD && noindex && sitemapUrls.has(url)) hard.push(`${url}: noindex page listed in a sitemap`);
  if (h1 !== 1 && url !== '/404/') hard.push(`${url}: ${h1} <h1>`);
  if (/kvalita|lorem ipsum/i.test(title)) soft.push(`${url}: suspicious title`);
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = m[1];
    if (/\.(svg|png|ico|webp|woff2|xml|json|txt|webmanifest|css|js)$/.test(href) || href.startsWith('/_astro/') || href.startsWith('/data/')) continue;
    if (existing.has(href.endsWith('/') ? href : `${href}/`)) continue;
    (FIXTURES && /^\/(komponenty|hotove-pc)\//.test(href) && !/^\/komponenty\/[a-z0-9-]+\/$/.test(href) ? soft : hard).push(`${url}: broken internal link ${href}`);
  }
  if (noindex) continue;
  indexable++;
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canon) hard.push(`${url}: missing canonical`);
  else if (canon.replace(SITE, '') !== url) hard.push(`${url}: canonical points elsewhere (${canon})`);
  if (!sitemapUrls.has(url) && url !== '/404/') soft.push(`${url}: indexable but not in a sitemap`);
  if (titles.has(title)) soft.push(`${url}: duplicate title with ${titles.get(title)}`);
  if (title.length > 60) soft.push(`${url}: title ${title.length} chars (limit 60)`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if (desc.length > 160 || desc.length < 120) soft.push(`${url}: description ${desc.length} chars (want 120-160)`);
  if (!/<meta property="og:image:alt" content="[^"]+"/.test(html)) hard.push(`${url}: missing og:image:alt`);
  titles.set(title, url);
}
for (const u of sitemapUrls) if (!existing.has(u)) hard.push(`sitemap lists a missing page ${u}`);
if (!existsSync(join(dist, '404.html')) && !existsSync(join(dist, '404/index.html'))) hard.push('missing 404 page');
const uniq = (a) => [...new Set(a)];
console.log(`seo-audit: ${pages.length} pages, ${indexable} indexable, ${sitemapUrls.size} in sitemaps`);
if (soft.length) {
  const kinds = {};
  for (const m of uniq(soft)) { const k = m.replace(/^\S+: /, '').replace(/\d+/g, 'N').slice(0, 60); kinds[k] = (kinds[k] ?? 0) + 1; }
  console.log(`soft by kind: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `${n}x ${k}`).join('; ')}`);
}
if (soft.length) console.log(`soft (${soft.length}):\n  ${uniq(soft).slice(0, 30).join('\n  ')}`);
if (hard.length) {
  console.error(`HARD (${hard.length}):\n  ${uniq(hard).slice(0, 60).join('\n  ')}`);
  process.exit(1);
}
