// Feed import for an "offers" shop (BScom, Shopcom, Comfor — Google feeds; XM.cz — Heureka feed): only items whose EAN
// matches a catalog product from a specs shop are kept, and only when the titles show no variant conflict and the price is
// plausible (else: review queue). Sources that refuse cloud runners fall back to the encrypted relay copy (feed-relay.sh).
import { createReadStream, existsSync } from 'node:fs';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { parseGoogleFeed } from '../../src/lib/affiliate/feeds/google';
import { parseHeurekaFeed } from '../../src/lib/affiliate/ehub/feed';
import { matchProduct, normEan } from '../../src/lib/matching';
import { textSpecs } from '../../src/lib/catalog/textSpecs';
import { alzaSpecs } from '../../src/lib/catalog/alzaSpecs';
import { alzaPathSaysDesktopRam, classifyFeedItem, pathSaysDesktopRam } from '../../src/lib/catalog/classifyFeed';
import type { CategoryKey } from '../../src/lib/catalog/categories';
import type { Specs } from '../../src/types/catalog';
import type { MerchantInfo } from '../../src/lib/merchants';
import { today, type RawProduct, type ReviewItem } from './state';

/** Direct download, or the relay copy in data/state/feeds/<id>.xml when the source refuses this runner. */
export async function openFeed(m: MerchantInfo, feedUrl: string, log: (s: string) => void, minutes = 20): Promise<Readable> {
  const res = await fetch(feedUrl, { headers: { 'User-Agent': 'SlozPC-import/1.0 (+https://slozpc.cz/zdroje-dat/)' }, signal: AbortSignal.timeout(minutes * 60_000) }).catch((e: Error) => e);
  if (!(res instanceof Error) && res.ok && res.body) return Readable.fromWeb(res.body as unknown as WebReadableStream);
  const relay = `data/state/feeds/${m.id}.xml`;
  if (existsSync(relay)) {
    log(`${m.id}: direct download failed (${res instanceof Error ? res.message : `HTTP ${res.status}`}) — using the relay copy`);
    return createReadStream(relay);
  }
  throw new Error(`${m.id} feed ${res instanceof Error ? res.message : `HTTP ${res.status}`}, no relay copy`);
}

/** Image hosts of candidate shops; must match the CSP img-src in astro.config.mjs (anything else is dropped, the page shows no photo). */
const CAND_IMG_HOSTS = new Set(['www.bscom.cz', 'comfor.b-cdn.net', 'www.tera.cz', 'image.alza.cz']);
const candImg = (u: string | null | undefined) => {
  try {
    return u && CAND_IMG_HOSTS.has(new URL(u).hostname) ? u : null;
  } catch {
    return null;
  }
};

interface OfferItem {
  id: string;
  title: string;
  url: string;
  price: number;
  gtin: string | null;
  mpn: string | null;
  brand: string | null;
  inStock: boolean;
  shipping: number | null;
  /** feed category path (Google feeds only) and image, used for catalog candidates */
  path?: string;
  img?: string | null;
  /** description text, only read for `solo` shops to extract literal parameters; never stored */
  description?: string;
}

/** Literal parameters a shop's own feed text states (Alza labelled block / BScom technical sentence); {} for other shops. */
function feedSpecs(m: MerchantInfo, cat: CategoryKey, path: string, title: string, description: string | undefined): Specs {
  if (m.solo) return alzaSpecs(cat, path, title, description ?? '');
  if (m.textSpecs) return textSpecs(cat, description ?? '');
  return {};
}

export async function importGoogleOffers(
  m: MerchantInfo,
  feedUrl: string,
  ref: Map<string, RawProduct>,
  queue: ReviewItem[],
  log: (s: string) => void,
): Promise<{ items: number; kept: RawProduct[] }> {
  const stream = await openFeed(m, feedUrl, log);
  const best = new Map<string, RawProduct>();
  const cands = new Map<string, RawProduct>();
  let review = 0;
  const take = (it: OfferItem) => {
    const ean = normEan(it.gtin);
    const p = ean ? ref.get(ean) : undefined;
    if (ean && !p && m.catalog && it.path) {
      // not in any specs shop: keep as a candidate when the feed path says it is a real PC part we can describe from its name
      const cat = classifyFeedItem(it.path, it.title);
      const cur = cands.get(ean);
      if (cat && !(cur && cur.price <= it.price)) {
        cands.set(ean, { shop: m.id, itemId: it.id, title: it.title, url: affiliateLink(m, it.url), img: candImg(it.img), price: it.price, ean, mpn: it.mpn, brand: it.brand, cat, params: [], specs: feedSpecs(m, cat, it.path, it.title, it.description), dispatchDays: it.inStock ? 0 : null, shipping: it.shipping, cand: true, desktop: cat === 'ram' ? pathSaysDesktopRam(it.path) || (!!m.solo && alzaPathSaysDesktopRam(it.path)) : undefined });
      }
      return;
    }
    if (!ean || !p) return;
    const r = matchProduct({ title: p.title, eans: [ean], price: p.price }, { title: it.title, eans: [ean], mpn: it.mpn, price: it.price });
    if (!r.match) {
      if (r.review) {
        review++;
        queue.push({ date: today(), productKey: `ean:${ean}`, productTitle: p.title, offerTitle: it.title, shop: m.id, via: r.via, confidence: r.confidence, reasons: r.reasons });
      }
      return;
    }
    const cur = best.get(ean);
    if (cur && cur.price <= it.price) return;
    best.set(ean, {
      shop: m.id,
      itemId: it.id,
      title: it.title,
      url: affiliateLink(m, it.url),
      img: null,
      price: it.price,
      ean,
      mpn: it.mpn,
      brand: it.brand,
      cat: p.cat,
      params: [],
      // a solo shop's literal text also fills gaps in the specs of products another shop defines (src/lib/catalog/enrich.ts)
      specs: feedSpecs(m, p.cat, it.path ?? '', it.title, it.description),
      dispatchDays: it.inStock ? 0 : null,
      shipping: it.shipping,
    });
  };
  const { items } =
    m.feedFormat === 'heureka'
      ? await parseHeurekaFeed(stream, {
          shopDomain: m.domain,
          imgDomain: m.imgDomain,
          onItem: (it) => {
            if (it.itemType !== 'new') return;
            // Heureka DELIVERY_DATE: 0 = in stock; days otherwise; anything over two weeks is not a real offer for a build
            if (it.deliveryDays != null && it.deliveryDays > 14) return;
            take({ id: it.itemId, title: it.title, url: it.url, price: it.price, gtin: it.ean, mpn: it.mpn, brand: it.manufacturer, inStock: it.deliveryDays === 0, shipping: null });
          },
        })
      : await parseGoogleFeed(stream, {
          shopDomain: m.domain,
          keepDescription: !!(m.solo || m.textSpecs),
          onItem: (it) => {
            if (it.condition !== 'new' || it.availability === 'out_of_stock') return;
            take({ id: it.id, title: it.title, url: it.url, price: it.price, gtin: it.gtin, mpn: it.mpn, brand: it.brand, inStock: it.availability === 'in_stock', shipping: it.shipping, path: it.productType, img: it.img, description: it.description });
          },
        });
  const kept = [...best.values(), ...cands.values()];
  log(`${m.id}: ${items} items in feed, ${best.size} matched to catalog products by EAN, ${review} to review${cands.size ? `, ${cands.size} catalog candidates` : ''}`);
  return { items, kept };
}
