// Segmented XML sitemaps: only indexable, canonical URLs with real content.
import { getCollection } from 'astro:content';
import { CATEGORIES, CAT } from '@/lib/catalog/categories';
import { allFacets, byCat, catalog, productUrl, products } from '@/lib/data';
import { budgetIndexable, prebuiltRows } from '@/lib/recommendation/budget';
import { MIN_PREBUILT_INDEX, PREBUILT_PAGES } from '@/lib/prebuilt/pages';
import { legacyChips } from '@/lib/games/legacy';
import { presetResults } from '@/lib/recommendation/fromCatalog';
import { SITE } from '@/lib/site';
import { PAIRS, pairSlug } from '@/lib/games/pairs';

export interface Url {
  loc: string;
  lastmod?: string;
  image?: string;
}
const abs = (p: string) => new URL(p, SITE.url).href;
export const PRODUCTS_PER_FILE = 5000;

export async function sitemapSets(): Promise<Record<string, Url[]>> {
  const day = catalog().lastImport ?? undefined;
  const pages: Url[] = [
    '/',
    '/konfigurator/',
    '/herni-pc/',
    '/nejlepsi-graficke-karty/',
    '/komponenty/',
    '/sestavy/',
    '/porovnani/',
    '/historie-cen/',
    '/nastroje/',
    '/navod/jak-slozit-pc/',
    '/konfigurator/volny/',
    '/konfigurator/expert/',
    '/nastroje/kalkulacka-zdroje/',
    '/nastroje/kalkulacka-spotreby/',
    '/poradna/',
    '/slovnik/',
    '/obchody/',
    '/o-nas/',
    '/kontakt/',
    '/metodika-kompatibility/',
    '/metodika-cen/',
    '/metodika-fps/',
    '/zdroje-dat/',
    '/aktualnost-cen/',
    '/affiliate/',
  ].map((p) => ({ loc: abs(p) }));
  pages.push(...PAIRS.map((p) => ({ loc: abs(`/komponenty/graficke-karty/srovnani/${pairSlug(p)}/`) })));
  pages.push(...legacyChips().map((l) => ({ loc: abs(`/komponenty/graficke-karty/${l.slug}/`) })));
  const pre = prebuiltRows();
  pages.push(...PREBUILT_PAGES.filter((p) => pre.filter(p.match).length >= MIN_PREBUILT_INDEX).map((p) => ({ loc: abs(`/hotove-pc/${p.slug ? `${p.slug}/` : ''}`) })));
  const builds = presetResults()
    .filter((x) => x.result.ok || (x.preset.req.purpose === 'gaming' && budgetIndexable(x.preset.req, x.result)))
    .map((x) => ({ loc: abs(`/sestavy/${x.preset.slug}/`), lastmod: day }));
  const cats: Url[] = [
    ...CATEGORIES.filter((c) => byCat(c.key).filter((p) => p.offers.length).length >= 5).map((c) => ({ loc: abs(`/komponenty/${c.slug}/`), lastmod: day })),
    ...allFacets()
      .filter((f) => f.index)
      .map((f) => ({ loc: abs(`/komponenty/${CAT[f.cat].slug}/${f.slug}/`), lastmod: day })),
  ];
  const terms = (await getCollection('slovnik')).map((t) => ({ loc: abs(`/slovnik/${t.id}/`), lastmod: t.data.updated }));
  const guides = (await getCollection('poradna')).map((a) => ({ loc: abs(`/poradna/${a.id}/`), lastmod: a.data.updated, image: abs(a.data.image.src) }));
  const prods = products()
    .filter((p) => p.offers.length)
    .map((p) => ({ loc: abs(productUrl(p)), lastmod: p.offers[0]?.seen }));
  const sets: Record<string, Url[]> = { pages: [...pages, ...builds], kategorie: cats, poradna: [...guides, ...terms] };
  for (let i = 0; i * PRODUCTS_PER_FILE < prods.length; i++) sets[`produkty-${i + 1}`] = prods.slice(i * PRODUCTS_PER_FILE, (i + 1) * PRODUCTS_PER_FILE);
  return sets;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const urlset = (urls: Url[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${urls.some((u) => u.image) ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''}>\n${urls.map((u) => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${u.image ? `<image:image><image:loc>${esc(u.image)}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`;
