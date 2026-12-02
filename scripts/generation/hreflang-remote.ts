// Build step: fetch the sibling site's hreflang index into src/data/gen/hreflang-remote.json (null on any failure).
// Never fails the build: without the file, product/facet hreflang is simply skipped.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_ = 'https://pcnamieru.sk/data/hreflang-index.json';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
let out: Record<string, string> | null = null;
if (process.env.SP_DATA === 'fixtures') console.log('hreflang-remote: fixtures build, skipped');
else {
  // 1) The sibling publishes the index as an asset of its public repo's `state` release (Cloudflare's WAF refuses
  // GitHub runner IPs on the site itself). 2) Fallback: the live URL.
  try {
    const dir = mkdtempSync(join(tmpdir(), 'hl-'));
    execFileSync('gh', ['release', 'download', 'state', '-R', 'HuyKenny/pcnamieru', '-p', 'hreflang-index.json', '-D', dir, '--clobber'], { stdio: 'pipe', timeout: 60_000 });
    const j = JSON.parse(readFileSync(join(dir, 'hreflang-index.json'), 'utf8')) as unknown;
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('not an object');
    out = j as Record<string, string>;
    console.log(`hreflang-remote: ${Object.keys(out).length} keys from release HuyKenny/pcnamieru`);
  } catch (e) {
    console.warn(`hreflang-remote: release asset unavailable (${(e as Error).message.split('\n')[0]}), trying the live URL`);
  }
  if (!out) try {
    const r = await fetch(URL_, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = (await r.json()) as unknown;
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('not an object');
    out = j as Record<string, string>;
    console.log(`hreflang-remote: ${Object.keys(out).length} keys from ${URL_}`);
  } catch (e) {
    console.warn(`hreflang-remote: ${URL_} unavailable (${(e as Error).message}), products/facets get no hreflang this build`);
  }
}
mkdirSync('src/data/gen', { recursive: true });
writeFileSync('src/data/gen/hreflang-remote.json', JSON.stringify(out));
