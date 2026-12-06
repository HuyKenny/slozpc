// Runs after `astro build`, before the SEO audit: a hand-written link to /komponenty/<category>/<slug>/ whose page was not
// generated (a product vanishes from the catalogue with its last offer) is pointed at the category page instead of failing the build.
//   node scripts/validation/fix-links.mjs dist
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const pages = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n === 'index.html') pages.push(p);
  }
};
walk(dist);
const re = /href="(\/komponenty\/([a-z0-9-]+)\/([a-z0-9-]+)\/)((?:#[^"]*)?)"/g;
let fixed = 0;
const examples = new Set();
for (const f of pages) {
  const html = readFileSync(f, 'utf8');
  if (!html.includes('/komponenty/')) continue;
  const out = html.replace(re, (all, path, cat, _slug, hash) => {
    if (existsSync(join(dist, path.slice(1), 'index.html')) || !existsSync(join(dist, 'komponenty', cat, 'index.html'))) return all;
    fixed++;
    examples.add(`${path} -> /komponenty/${cat}/`);
    return `href="/komponenty/${cat}/"`;
  });
  if (out !== html) writeFileSync(f, out);
}
console.log(`fix-links: ${fixed} link(s) to missing product pages pointed at the category${examples.size ? `: ${[...examples].join(', ')}` : ''}`);
