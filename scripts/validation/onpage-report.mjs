// On-page report on the LIVE site (read-only, polite: 2 parallel GETs with a pause, failed fetches are reported, never counted as pages). Lists title/description/H1 problems, duplicates,
// thin pages and pages with few inbound internal links. Products are sampled (every Nth) to keep the load small.
//   node scripts/validation/onpage-report.mjs [--base https://slozpc.cz] [--products 150] > report.md
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'https://slozpc.cz');
const PRODUCTS = Number(arg('--products', 150));
const get = async (u) => { for (let i = 0; i < 5; i++) { try { const r = await fetch(u, { headers: { 'user-agent': 'slozpc-onpage-audit' } }); if (r.ok) return await r.text(); } catch {} await new Promise((r) => setTimeout(r, 1000 * (i + 1))); } return ''; };
const locs = (x) => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const sets = locs(await get(`${BASE}/sitemap-index.xml`));
let urls = [];
for (const s of sets) {
  const l = locs(await get(s));
  if (/produkty/.test(s)) { const step = Math.max(1, Math.floor(l.length / PRODUCTS)); urls.push(...l.filter((_, i) => i % step === 0)); } else urls.push(...l);
}
urls = [...new Set(urls)];
const rows = [];
const failed = [];
let next = 0;
const text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
await Promise.all(Array.from({ length: 2 }, async () => {
  while (next < urls.length) {
    const u = urls[next++];
    const h = await get(u);
    await new Promise((r) => setTimeout(r, 150));
    if (!h) { failed.push(u); continue; }
    const m = (re) => (h.match(re) || [])[1]?.trim() ?? '';
    const main = (h.match(/<main[\s\S]*?<\/main>/) || [h])[0];
    const links = [...h.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)].map((x) => x[1]);
    rows.push({
      u: u.replace(BASE, '') || '/', title: m(/<title>([\s\S]*?)<\/title>/), desc: m(/name="description" content="([^"]*)"/),
      h1: [...h.matchAll(/<h1[\s>]/g)].length, h1t: text(m(/<h1[^>]*>([\s\S]*?)<\/h1>/)),
      words: text(main).split(' ').length, imgNoAlt: [...h.matchAll(/<img (?![^>]*\balt=)[^>]*>/g)].length, links,
    });
  }
}));
const inbound = new Map();
for (const r of rows) for (const l of new Set(r.links)) inbound.set(l, (inbound.get(l) ?? 0) + 1);
const list = (title, f) => { const x = rows.filter(f); console.log(`\n## ${title} (${x.length})`); for (const r of x.slice(0, 60)) console.log(`- ${r.u} — ${r.title.length}/${r.desc.length} — ${r.title}`); };
console.log(`# On-page report ${BASE} (${rows.length} URLs, products sampled; ${failed.length} fetch failures)`);
for (const u of failed.slice(0, 20)) console.log(`- FETCH FAILED ${u}`);
list('Title > 60', (r) => r.title.length > 60);
list('Title < 30', (r) => r.title.length < 30);
list('Description missing or < 120', (r) => r.desc.length < 120);
list('Description > 160', (r) => r.desc.length > 160);
list('H1 count != 1', (r) => r.h1 !== 1);
list('Images without alt', (r) => r.imgNoAlt > 0);
list('Thin (< 250 words in <main>), non-product', (r) => r.words < 250 && !r.u.startsWith('/komponenty/') );
const dup = (k) => { const m = new Map(); for (const r of rows) m.set(r[k], [...(m.get(r[k]) ?? []), r.u]); return [...m].filter(([, v]) => v.length > 1); };
for (const k of ['title', 'desc']) { const d = dup(k); console.log(`\n## Duplicate ${k} (${d.length})`); for (const [t, v] of d.slice(0, 30)) console.log(`- ${t.slice(0, 90)} ← ${v.length}× e.g. ${v.slice(0, 2).join(', ')}`); }
console.log('\n## Few inbound links among crawled pages (< 3, non-product)');
for (const r of rows.filter((r) => !r.u.startsWith('/komponenty/') || r.u.split('/').length <= 4)) if ((inbound.get(r.u) ?? 0) < 3 && r.u !== '/') console.log(`- ${r.u} — ${inbound.get(r.u) ?? 0}`);
