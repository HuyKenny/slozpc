// Content hashes of the site's own images → src/data/gen/assets.json. Pages link images as `/images/x.webp?v=<hash>`
// (src/lib/asset.ts), so a replaced file under the same name is never served from a stale browser/edge cache
// (29. 11. 2026: the transparent v4 purpose icons showed up with the old white background for days).
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = 'public/images';
const out: Record<string, string> = {};
const walk = (d: string) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(webp|png|jpg|svg)$/.test(n)) out[`/${relative('public', p)}`] = createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 8);
  }
};
walk(ROOT);
mkdirSync('src/data/gen', { recursive: true });
writeFileSync('src/data/gen/assets.json', JSON.stringify(out));
console.log(`[assets] ${Object.keys(out).length} image hashes`);
