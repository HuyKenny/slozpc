// Heureka XML feed import for a specs shop (Smarty.cz). Keeps only new, desktop-PC-relevant items with a recognized category.
// The affiliate link is built for the merchant's network (Smarty: AffiliatePort, higher commission than eHub).
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { parseHeurekaFeed } from '../../src/lib/affiliate/ehub/feed';
import { classify } from '../../src/lib/catalog/classify';
import { extractSpecs } from '../../src/lib/catalog/params';
import { normEan } from '../../src/lib/matching';
import type { MerchantInfo } from '../../src/lib/merchants';
import { fromHeurekaParams, type Prebuilt } from '../../src/lib/catalog/prebuilt';
import type { RawProduct } from './state';

export async function importHeurekaFeed(m: MerchantInfo, feedUrl: string, log: (s: string) => void): Promise<{ items: number; kept: RawProduct[]; prebuilt: Prebuilt[] }> {
  const res = await fetch(feedUrl, { headers: { 'User-Agent': 'SlozPC-import/1.0 (+https://slozpc.cz/zdroje-dat/)' }, signal: AbortSignal.timeout(15 * 60_000) });
  if (!res.ok || !res.body) throw new Error(`${m.id} feed HTTP ${res.status}`);
  const kept: RawProduct[] = [];
  const prebuilt: Prebuilt[] = [];
  const skipped: Record<string, number> = {};
  const { items } = await parseHeurekaFeed(Readable.fromWeb(res.body as unknown as WebReadableStream), {
    shopDomain: m.domain,
    imgDomain: m.imgDomain,
    onItem: (it) => {
      if (it.itemType !== 'new') return void (skipped.used = (skipped.used ?? 0) + 1);
      // Prebuilt desktop PCs (compared with custom builds): only items the shop ships within a week.
      if (m.prebuilt && /\|\s*Stolní počítače\s*$/.test(it.category)) {
        if (it.deliveryDays == null || it.deliveryDays > 7) return;
        const pc = fromHeurekaParams(it.params, it.title);
        if (pc.cpu && pc.ramGb) prebuilt.push({ shop: m.id, id: it.itemId, name: it.title, price: it.price, url: affiliateLink(m, it.url), img: it.img, dispatchDays: it.deliveryDays, ...pc });
        return;
      }
      const cat = classify(it.category, it.title, it.params);
      if (!cat) return;
      kept.push({
        shop: m.id,
        itemId: it.itemId,
        title: it.title,
        url: affiliateLink(m, it.url),
        img: it.img,
        price: it.price,
        ean: normEan(it.ean),
        mpn: it.mpn,
        brand: it.manufacturer,
        cat,
        params: Object.entries(it.params)
          .filter(([k]) => !/^(distribuce|stav zboží|třída zařízení)$/i.test(k))
          .slice(0, 40)
          .map(([k, v]) => [k, v.slice(0, 200)]),
        specs: extractSpecs(cat, it.params, it.title),
        dispatchDays: it.deliveryDays,
      });
    },
  });
  log(`${m.id}: ${items} items in feed, ${kept.length} kept, ${prebuilt.length} prebuilt PCs (${Object.entries(skipped).map(([k, v]) => `${k} ${v}`).join(', ') || 'no used'})`);
  return { items, kept, prebuilt };
}
