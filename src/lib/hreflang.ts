// hreflang entry point for this site: re-exports the pure core and exposes the ready-made `alternatesFor(pathname)`
// (JSON map + facet/product index of both sites). See hreflangCore.ts for the design.
import { existsSync, readFileSync } from 'node:fs';
import map from '@/data/hreflang-map.json';
import { createAlternates, type Alternates, type HreflangIndex, type HreflangMap, type Site } from '@/lib/hreflangCore';
import { localIndex } from '@/lib/hreflangIndex';

export * from '@/lib/hreflangCore';
export const SELF: Site = 'cs';
export const REMOTE_FILE = 'src/data/gen/hreflang-remote.json';

let instance: ((p: string) => Alternates) | null = null;
/** Alternates of one page of this site (build time only: reads the generated catalog and the fetched remote index). */
export function alternatesFor(pathname: string): Alternates {
  if (!instance) {
    const remote = existsSync(REMOTE_FILE) ? (JSON.parse(readFileSync(REMOTE_FILE, 'utf8')) as HreflangIndex | null) : null;
    const m = map as HreflangMap;
    instance = createAlternates({ map: m, self: SELF, local: localIndex(m, SELF), remote });
  }
  return instance(pathname);
}
