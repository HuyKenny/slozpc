// The local half of the product/facet pairing: what this site publishes at /data/hreflang-index.json.
import { CAT } from '@/lib/catalog/categories';
import { allFacets, productUrl, products } from '@/lib/data';
import { normalise, type HreflangIndex, type HreflangMap, type Site } from '@/lib/hreflangCore';

/** Indexable products (those with offers, the same rule as the sitemap) by id, indexable facet pages by `u:<cs path>`. */
export function localIndex(map: HreflangMap, self: Site): HreflangIndex {
  const out: HreflangIndex = {};
  for (const p of products()) if (p.offers.length) out[p.id] = productUrl(p);
  for (const f of allFacets()) {
    if (!f.index) continue;
    const path = `/komponenty/${CAT[f.cat].slug}/${f.slug}/`;
    out[`u:${normalise(path, { map, self })}`] = path;
  }
  return out;
}
