// Published pairing index (product id / facet key -> local path), read by the sibling site at its build.
import type { APIRoute } from 'astro';
import map from '@/data/hreflang-map.json';
import { SELF } from '@/lib/hreflang';
import type { HreflangMap } from '@/lib/hreflangCore';
import { localIndex } from '@/lib/hreflangIndex';
import { IS_PROD } from '@/lib/site';
import { isFixture } from '@/lib/data';

export const GET: APIRoute = () => {
  const body = IS_PROD && !isFixture() ? localIndex(map as HreflangMap, SELF) : {};
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
