// Google Merchant feed import for an "offers" shop (BScom, Shopcom): only items whose EAN matches a catalog product from a
// specs shop are kept, and only when the titles show no variant conflict and the price is plausible (else: review queue).
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { parseGoogleFeed } from '../../src/lib/affiliate/feeds/google';
import { matchProduct, normEan } from '../../src/lib/matching';
import type { MerchantInfo } from '../../src/lib/merchants';
import { today, type RawProduct, type ReviewItem } from './state';

export async function importGoogleOffers(
  m: MerchantInfo,
  feedUrl: string,
  ref: Map<string, RawProduct>,
  queue: ReviewItem[],
  log: (s: string) => void,
): Promise<{ items: number; kept: RawProduct[] }> {
  const res = await fetch(feedUrl, { headers: { 'User-Agent': 'SlozPC-import/1.0 (+https://slozpc.cz/zdroje-dat/)' }, signal: AbortSignal.timeout(20 * 60_000) });
  if (!res.ok || !res.body) throw new Error(`${m.id} feed HTTP ${res.status}`);
  const best = new Map<string, RawProduct>();
  let review = 0;
  const { items } = await parseGoogleFeed(Readable.fromWeb(res.body as unknown as WebReadableStream), {
    shopDomain: m.domain,
    onItem: (it) => {
      if (it.condition !== 'new' || it.availability === 'out_of_stock') return;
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
        dispatchDays: it.availability === 'in_stock' ? 0 : null,
        shipping: it.shipping,
      });
    },
  });
  const kept = [...best.values()];
  log(`${m.id}: ${items} items in feed, ${kept.length} matched to catalog products by EAN, ${review} to review`);
  return { items, kept };
}
