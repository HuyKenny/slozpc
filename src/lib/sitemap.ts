// Segmented XML sitemaps: only indexable, canonical URLs with real content.
import { getCollection } from 'astro:content';
import { CATEGORIES, CAT } from '@/lib/catalog/categories';
import { allFacets, byCat, catalog, productUrl, products } from '@/lib/data';
import { budgetIndexable, prebuiltRows } from '@/lib/recommendation/budget';
import { MIN_PREBUILT_INDEX, PREBUILT_PAGES } from '@/lib/prebuilt/pages';
import { legacyChips } from '@/lib/games/legacy';
import { presetResults } from '@/lib/recommendation/fromCatalog';
import { CONTENT_UPDATED, SITE } from '@/lib/site';
import { alternatesFor, hreflangLinks, type Alternates } from '@/lib/hreflang';
import { gamePages, fpsGoals, fpsHref } from '@/lib/games/guides';
import { publicBuilds } from '@/lib/community';
import { topics } from '@/lib/compatibility/topics';
import { cpuPairs } from '@/lib/catalog/compare';
import { listingPages } from '@/lib/catalog/listings';
import { PAIRS, pairSlug } from '@/lib/games/pairs';

export interface Url {
  loc: string;
  lastmod?: string;
  image?: string;
  alternates?: Alternates;
}
const abs = (p: string) => new URL(p, SITE.url).href;
export const PRODUCTS_PER_FILE = 5000;
/** Hand-written pages whose lastmod is the content date (CONTENT_UPDATED), not the nightly catalog import. */
const TEXT_PAGES = new Set(['/cookies/', '/podminky/', '/ochrana-osobnich-udaju/', '/nahlasit-chybu/', '/o-nas/', '/kontakt/', '/metodika-kompatibility/', '/metodika-cen/', '/metodika-fps/', '/zdroje-dat/', '/aktualnost-cen/', '/affiliate/', '/navod/jak-slozit-pc/', '/nastroje/', '/nastroje/kalkulacka-zdroje/', '/nastroje/kalkulacka-spotreby/']);
const withAlternates = (u: Url): Url => ({ ...u, alternates: alternatesFor(new URL(u.loc).pathname) });

export async function sitemapSets(): Promise<Record<string, Url[]>> {
  const day = catalog().lastImport ?? undefined;
  const pages: Url[] = [
    '/',
    '/konfigurator/',
    '/herni-pc/',
    ...gamePages.map(g=>g.href), ...fpsGoals.map(fpsHref), '/herni-pc/4k/',
    '/nejlepsi-graficke-karty/',
    '/komponenty/',
    '/sestavy/',
    ...(publicBuilds().length?['/komunita/',...publicBuilds().map(b=>b.href)]:[]),
    '/cookies/', '/podminky/', '/ochrana-osobnich-udaju/', '/nahlasit-chybu/',
    '/porovnani/',
    ...cpuPairs().map(p=>p.href),
    '/kompatibilita/',
    ...topics.map(t=>t.href),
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
  ].map((p) => ({ loc: abs(p), lastmod: TEXT_PAGES.has(p) ? CONTENT_UPDATED : day }));
  pages.push(...PAIRS.map((p) => ({ loc: abs(`/komponenty/graficke-karty/srovnani/${pairSlug(p)}/`), lastmod: day })));
  pages.push(...legacyChips().map((l) => ({ loc: abs(`/komponenty/graficke-karty/${l.slug}/`), lastmod: day })));
  const pre = prebuiltRows();
  pages.push(...PREBUILT_PAGES.filter((p) => pre.filter(p.match).length >= MIN_PREBUILT_INDEX).map((p) => ({ loc: abs(`/hotove-pc/${p.slug ? `${p.slug}/` : ''}`), lastmod: day })));
  const builds = presetResults()
    .filter((x) => x.result.ok || (x.preset.req.purpose === 'gaming' && budgetIndexable(x.preset.req, x.result)))
    .map((x) => ({ loc: abs(`/sestavy/${x.preset.slug}/`), lastmod: day }));
  const cats: Url[] = [
    ...listingPages().map(row=>({loc:abs(row.href),lastmod:day})),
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
  for (const k of Object.keys(sets)) sets[k] = sets[k]!.map(withAlternates);
  return sets;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xhtml = (a?: Alternates) => (a ? hreflangLinks(a).map((l) => `<xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${esc(l.href)}"/>`).join('') : '');
export const urlset = (urls: Url[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"${urls.some((u) => u.image) ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''}>\n${urls.map((u) => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${xhtml(u.alternates)}${u.image ? `<image:image><image:loc>${esc(u.image)}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`;
