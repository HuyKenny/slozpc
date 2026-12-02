// Verifies src/data/hreflang-map.json (the file is generated on pcnamieru.sk by its scripts/generation/hreflang-map.ts and kept
// IDENTICAL on both sites; this script never writes it). Every pair is checked against the sitemaps of the built site (dist/, cs side)
// and the live sitemaps of the other site (sk side).
//   npx tsx scripts/generation/hreflang-map.ts [--dist dist] [--live-dir <dir with pages.xml kategorie.xml poradna.xml of pcnamieru.sk>]
// Exit code 1 when a pair is missing on either side (facet pairs are paired at build time through hreflang-index.json and not checked here).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const dist = arg('dist') ?? 'dist';
const liveDir = arg('live-dir');
const CS = 'https://slozpc.cz';
const SK = 'https://pcnamieru.sk';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const SETS = ['pages', 'kategorie', 'poradna'] as const;

const locs = (xml: string, host: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(host, ''));
const fetchLive = (set: string) => {
  if (liveDir) return readFileSync(join(liveDir, `${set}.xml`), 'utf8');
  return execFileSync('curl', ['-sSf', '--max-time', '30', '-A', UA, `${SK}/sitemap-${set}.xml`], { encoding: 'utf8' });
};
const cs = new Set<string>();
const sk = new Set<string>();
for (const set of SETS) {
  const f = join(dist, `sitemap-${set}.xml`);
  if (!existsSync(f)) throw new Error(`missing ${f}: run a production build first`);
  for (const u of locs(readFileSync(f, 'utf8'), CS)) cs.add(u);
  for (const u of locs(fetchLive(set), SK)) sk.add(u);
}
if (sk.size < 50) throw new Error(`live pcnamieru sitemaps look wrong (${sk.size} URLs)`);

const map = JSON.parse(readFileSync('src/data/hreflang-map.json', 'utf8')) as { pages: Array<[string, string]> };
const bad: string[] = [];
for (const [c, s] of map.pages) {
  if (!cs.has(c)) bad.push(`${c}: not in the cs sitemaps (pair ${c} <-> ${s})`);
  if (!sk.has(s)) bad.push(`${s}: not in the live sk sitemaps (pair ${c} <-> ${s})`);
}
console.log(`hreflang-map: ${map.pages.length} pairs checked, ${bad.length} problems`);
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
