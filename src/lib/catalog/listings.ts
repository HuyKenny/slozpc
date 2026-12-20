import { byCat, allFacets } from '@/lib/data';
import { CAT, CATEGORIES, type CategoryKey } from './categories';
import { pageCount, pageHref, pageItems } from './pagination';
import type { Product } from '@/types/catalog';

interface Root {
  cat: CategoryKey;
  name: string;
  facet?: string;
  preset?: Record<string, string>;
  items: Product[];
}
function more({ cat, name, facet, preset, items }: Root) {
  const listing = CAT[cat].slug + (facet ? '/' + facet : '');
  const base = '/komponenty/' + listing + '/';
  const pages = pageCount(items.length);
  return Array.from({ length: pages - 1 }, (_, i) => {
    const page = i + 2;
    return {
      listing,
      base,
      href: pageHref(base, page),
      page,
      pages,
      cat,
      name,
      preset,
      items: pageItems(items, page),
      count: items.length,
    };
  });
}
let cache: ReturnType<typeof more> | undefined;
export const listingPages = () =>
  (cache ??= [
    ...CATEGORIES.flatMap((c) => more({ cat: c.key, name: c.name, items: byCat(c.key).filter((p) => p.offers.length) })),
    ...allFacets()
      .filter((f) => f.index)
      .flatMap((f) => more({ cat: f.cat, name: f.h1, facet: f.slug, preset: f.preset ?? { [f.key]: f.value }, items: f.products })),
  ]);
