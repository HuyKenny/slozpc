// Links written by hand in articles must never lead to a page this build did not generate (a product disappears from the
// catalogue when its last offer does). A product/facet link whose page is missing falls back to its category page.
import { CAT, CATEGORIES } from '@/lib/catalog/categories';
import { allFacets, products } from '@/lib/data';

let routes: Set<string> | null = null;
const known = () =>
  (routes ??= new Set([
    ...products().map((p) => `${CAT[p.cat].slug}/${p.slug}`),
    ...allFacets().map((f) => `${CAT[f.cat].slug}/${f.slug}`),
  ]));
const catSlugs = () => new Set(CATEGORIES.map((c) => c.slug));

/** href unchanged unless it is /komponenty/<category>/<slug>/ of a page that does not exist; then the category page. */
export function safeHref(href: string | undefined): string | undefined {
  const m = href?.match(/^\/komponenty\/([^/]+)\/([^/#?]+)\/?([#?].*)?$/);
  if (!m || !catSlugs().has(m[1]!)) return href;
  return known().has(`${m[1]}/${m[2]}`) ? href : `/komponenty/${m[1]}/`;
}
