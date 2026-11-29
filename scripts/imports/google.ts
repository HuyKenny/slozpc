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
  let review = 0;
  const take = (it: OfferItem) => {
    const ean = normEan(it.gtin);
    const p = ean ? ref.get(ean) : undefined;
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
      specs: {},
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
          onItem: (it) => {
            if (it.condition !== 'new' || it.availability === 'out_of_stock') return;
            take({ id: it.id, title: it.title, url: it.url, price: it.price, gtin: it.gtin, mpn: it.mpn, brand: it.brand, inStock: it.availability === 'in_stock', shipping: it.shipping });
          },
        });
  const kept = [...best.values()];
  log(`${m.id}: ${items} items in feed, ${kept.length} matched to catalog products by EAN, ${review} to review`);
  return { items, kept };
}
