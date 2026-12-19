// hreflang gate on the built site (cs-CZ slozpc.cz <-> sk-SK pcnamieru.sk, x-default = cs = this site):
//   node scripts/validation/hreflang-check.mjs dist [--live [N]]
// Checks: exactly cs-CZ + sk-SK + x-default, self-reference == canonical, x-default == cs URL, no hreflang on noindex pages,
// head links == sitemap xhtml:link entries, every own-site page that carries hreflang is in a sitemap, every pair of
// src/data/hreflang-map.json exists here as an indexable page that links to its counterpart (reciprocity within this site's
// data). With --live the counterpart on pcnamieru.sk is fetched (N pages, default 40) and must link back (needs network).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';
const SK = 'https://pcnamieru.sk';
const CS = 'https://slozpc.cz';
const hard = [];
const warn = [];
// staging/fixture builds are noindex everywhere: the noindex assertions only apply to a production build
const PROD = existsSync(join(dist, 'index.html')) && !/<meta name="robots" content="noindex/.test(readFileSync(join(dist, 'index.html'), 'utf8'));
const pages = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n === 'index.html') pages.push(p);
  }
};
walk(dist);
const urlOf = (p) => `/${relative(dist, p).replace(/index\.html$/, '')}`.replace(/\/+$/, '/') || '/';
const sitemap = new Map(); // path -> xhtml links
for (const n of readdirSync(dist).filter((n) => /^sitemap-.*\.xml$/.test(n) && n !== 'sitemap-index.xml')) {
  for (const m of readFileSync(join(dist, n), 'utf8').matchAll(/<url>(.*?)<\/url>/gs)) {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)[1].replace(CS, '');
    const links = [...m[1].matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map((x) => `${x[1]} ${x[2]}`).sort();
    sitemap.set(loc, links);
  }
}
const head = new Map(); // path -> {links, noindex, canon}
for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  const url = urlOf(p);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const links = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`).sort();
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  head.set(url, { links, noindex, canon });
}
let withHreflang = 0;
for (const [url, h] of head) {
  if (!h.links.length) continue;
  withHreflang++;
  const self = `${CS}${url}`;
  const by = Object.fromEntries(h.links.map((l) => l.split(' ')));
  if (h.links.length !== 3 || !by['cs-CZ'] || !by['sk-SK'] || !by['x-default']) hard.push(`${url}: needs exactly cs-CZ, sk-SK, x-default (${h.links.join(' | ')})`);
  if (by['cs-CZ'] !== self) hard.push(`${url}: cs-CZ is not self-referencing (${by['cs-CZ']})`);
  if (h.canon !== self) hard.push(`${url}: canonical ${h.canon} differs from the hreflang self URL`);
  if (by['x-default'] !== by['cs-CZ']) hard.push(`${url}: x-default must equal the cs-CZ URL`);
  if (!by['sk-SK']?.startsWith(`${SK}/`)) hard.push(`${url}: sk-SK target is not on ${SK}`);
  if (PROD && h.noindex) hard.push(`${url}: hreflang on a noindex page`);
  if (!sitemap.has(url)) hard.push(`${url}: has hreflang but is not in a sitemap`);
}
// sitemap xhtml == head
for (const [url, links] of sitemap) {
  const h = head.get(url);
  if (!h) continue;
  if (JSON.stringify(links) !== JSON.stringify(h.links)) hard.push(`${url}: sitemap xhtml:link entries differ from <head> (${links.length} vs ${h.links.length})`);
  if (PROD && h.noindex) hard.push(`${url}: noindex page is listed in a sitemap`);
}
// reciprocity within this site's data: every pair of the shared map must exist here (cs side) and point to its sk counterpart
const map = JSON.parse(readFileSync('src/data/hreflang-map.json', 'utf8'));
let pairsHere = 0;
// the test-fixture catalogue is tiny and noindex: the shared map (real pages, sitemaps) can only be verified on a real-data build
const FIXTURES = process.env.SP_DATA === 'fixtures';
for (const [cs, sk] of FIXTURES ? [] : map.pages) {
  const h = head.get(cs);
  if (!h) {
    // facet pages come and go with the catalog (indexable from 10 products): a renamed-facet pair missing here is a warning, not a failure
    const msg = `map pair ${cs} <-> ${sk}: page ${cs} does not exist in this build`;
    if (/^\/komponenty\/[^/]+\/[^/]+\/$/.test(cs)) warn.push(msg); else hard.push(msg);
    continue;
  }
  if (PROD && h.noindex) { hard.push(`map pair ${cs} <-> ${sk}: ${cs} is noindex`); continue; }
  if (!h.links.includes(`sk-SK ${SK}${sk}`)) hard.push(`map pair ${cs} <-> ${sk}: ${cs} does not link to ${sk}`);
  if (!sitemap.has(cs)) hard.push(`map pair ${cs} <-> ${sk}: ${cs} is not in a sitemap`);
  pairsHere++;
}
// each counterpart must be unique (no two cs pages claiming the same sk URL)
const seen = new Map();
for (const [url, h] of head) {
  const sk = h.links.find((l) => l.startsWith('sk-SK '))?.slice(6);
  if (!sk) continue;
  if (seen.has(sk)) hard.push(`${url} and ${seen.get(sk)} both claim ${sk}`);
  seen.set(sk, url);
}
const live = process.argv.includes('--live');
if (live) {
  const n = Number(process.argv[process.argv.indexOf('--live') + 1]) || 40;
  const sample = [...head].filter(([, h]) => h.links.length).sort(() => Math.random() - 0.5).slice(0, n);
  const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
  for (const [url, h] of sample) {
    const sk = h.links.find((l) => l.startsWith('sk-SK '))?.slice(6);
    try {
      const r = await fetch(sk, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      const html = await r.text();
      if (r.status !== 200) hard.push(`live ${sk}: HTTP ${r.status}`);
      else if (!html.includes(`hreflang="cs-CZ" href="${CS}${url}"`)) hard.push(`live ${sk}: does not link back to ${CS}${url}`);
    } catch (e) {
      hard.push(`live ${sk}: ${e.message}`);
    }
  }
}
console.log(`hreflang-check: ${head.size} pages, ${withHreflang} with hreflang, ${pairsHere}/${map.pages.length} map pairs verified${live ? ', live reciprocity sampled' : ''}`);
if (warn.length) console.warn(`WARN (${warn.length}):\n  ${warn.join('\n  ')}`);
if (hard.length) {
  console.error(`HARD (${hard.length}):\n  ${[...new Set(hard)].slice(0, 60).join('\n  ')}`);
  process.exit(1);
}
