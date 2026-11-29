// Google feed of a "prebuilt" shop (HPmarket.cz): only desktop PCs in stock, specs read from the shop's description
// (processor, graphics, memory, disk). The description itself is never stored or published.
import { createReadStream, existsSync } from 'node:fs';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { affiliateLink } from '../../src/lib/affiliate/links';
import { parseGoogleFeed } from '../../src/lib/affiliate/feeds/google';
import { fromDescription, fromSpecList, type Prebuilt } from '../../src/lib/catalog/prebuilt';
import { parseHeurekaFeed } from '../../src/lib/affiliate/ehub/feed';
import type { MerchantInfo } from '../../src/lib/merchants';

/** product_type of desktop PCs ("Počítače > …"); notebooks, monitors, printers and accessories are skipped. */
export const isDesktopPc = (productType: string) => /^Počítače\b/i.test(productType.trim());

export async function importGooglePrebuilt(m: MerchantInfo, feedUrl: string, log: (s: string) => void): Promise<{ items: number; prebuilt: Prebuilt[] }> {
  const res = await fetch(feedUrl, { headers: { 'User-Agent': 'SlozPC-import/1.0 (+https://slozpc.cz/zdroje-dat/)' }, signal: AbortSignal.timeout(10 * 60_000) }).catch((e: Error) => e);
  // AffiliatePort refuses cloud runners (HTTP 403): fall back to the encrypted relay copy (scripts/feed-relay.sh).
  const relay = `data/state/feeds/${m.id}.xml`;
  let stream: Readable;
  if (!(res instanceof Error) && res.ok && res.body) stream = Readable.fromWeb(res.body as unknown as WebReadableStream);
  else if (existsSync(relay)) {
    log(`${m.id}: direct download failed (${res instanceof Error ? res.message : `HTTP ${res.status}`}) — using the relay copy`);
    stream = createReadStream(relay);
  } else throw new Error(`${m.id} feed ${res instanceof Error ? res.message : `HTTP ${res.status}`}, no relay copy`);
  const prebuilt: Prebuilt[] = [];
  const { items } = await parseGoogleFeed(stream, {
    shopDomain: m.domain,
    keepDescription: true,
    onItem: (it) => {
      if (it.condition !== 'new' || it.availability !== 'in_stock' || !isDesktopPc(it.productType)) return;
      const pc = fromDescription(it.description ?? '', it.title, it.productType);
      if (!pc.cpu || !pc.ramGb) return;
      prebuilt.push({ shop: m.id, id: it.id, name: it.title, price: it.price, url: affiliateLink(m, it.url), img: it.img, dispatchDays: 0, ...pc });
    },
  });
  log(`${m.id}: ${items} items in feed, ${prebuilt.length} prebuilt PCs in stock`);
  return { items, prebuilt };
}

/** Shoptet "universal" (Heureka-format) feed of a refurbished-PC shop (Počítače24.cz): desktop PCs from the shop's own
 * "Repasované počítače" category, in stock, specs from the description's comma list. Flagged refurb; mini by the shop's category. */
export const isRefurbDesktop = (category: string) => /^Repasované počít/i.test(category.trim());
export async function importHeurekaPrebuilt(m: MerchantInfo, feedUrl: string, log: (s: string) => void): Promise<{ items: number; prebuilt: Prebuilt[] }> {
  const res = await fetch(feedUrl, { headers: { 'User-Agent': 'SlozPC-import/1.0 (+https://slozpc.cz/zdroje-dat/)' }, signal: AbortSignal.timeout(10 * 60_000) });
  if (!res.ok || !res.body) throw new Error(`${m.id} feed HTTP ${res.status}`);
  const prebuilt: Prebuilt[] = [];
  const { items } = await parseHeurekaFeed(Readable.fromWeb(res.body as unknown as WebReadableStream), {
    shopDomain: m.domain,
    imgDomain: m.imgDomain,
    keepDescription: true,
    onItem: (it) => {
      if (!isRefurbDesktop(it.category) || it.deliveryDays == null || it.deliveryDays > 7) return;
      const pc = fromSpecList(it.description ?? '', it.title);
      if (!pc.cpu || !pc.ramGb) return;
      prebuilt.push({ shop: m.id, id: it.itemId, name: it.title, price: it.price, url: affiliateLink(m, it.url), img: it.img, dispatchDays: it.deliveryDays, ...pc, refurb: true, mini: /\|\s*Mini PC\s*$/i.test(it.category) });
    },
  });
  log(`${m.id}: ${items} items in feed, ${prebuilt.length} refurbished desktop PCs in stock`);
  return { items, prebuilt };
}
