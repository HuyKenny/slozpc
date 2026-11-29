// Streaming parser for Heureka-format XML feeds (SHOP/SHOPITEM). The feed is untrusted: values are length-limited,
// HTML is stripped, URLs are checked against the shop's own domain, and nothing from the feed is ever executed.
import sax from 'sax';
import { plainText } from '../../security/text';
import type { Readable } from 'node:stream';

export interface FeedItem {
  itemId: string;
  title: string;
  url: string;
  img: string | null;
  price: number; // haléře incl. VAT
  ean: string | null;
  manufacturer: string | null;
  category: string;
  deliveryDays: number | null;
  itemType: string; // new | used | bazar …
  params: Record<string, string>; // lower-cased name -> value
  mpn: string | null;
  /** plain-text description, only when the caller asks for it (keepDescription) — read for specs, never stored or published */
  description?: string;
}

const MAX = 2000;
const clip = (s: string) => plainText(s, MAX);

export function stripHtml(s: string): string {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function safeHttpUrl(u: string | null | undefined, hostSuffix?: string): string | null {
  if (!u) return null;
  try {
    const x = new URL(u.trim());
    if (x.protocol !== 'https:' && x.protocol !== 'http:') return null;
    if (hostSuffix && !(x.hostname === hostSuffix || x.hostname.endsWith(`.${hostSuffix}`))) return null;
    x.protocol = 'https:';
    return x.toString();
  } catch {
    return null;
  }
}

/** Shoptet feeds escape the HTML inside DESCRIPTION once more (&lt;p&gt;); sax decodes one level, this the second. */
const decodeEntities = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const price = (v: string | undefined) => {
  const n = Number(String(v ?? '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
};

/**
 * Parse a Heureka XML stream. `keep` is called with the raw category path first, so the parser can skip PARAM collection
 * for the ~30 000 items we don't need (Smarty's feed is ~110 MB).
 */
export async function parseHeurekaFeed(stream: Readable, opts: { shopDomain: string; imgDomain?: string; keepDescription?: boolean; onItem: (it: FeedItem) => void }): Promise<{ items: number }> {
  const parser = sax.createStream(true, { trim: false });
  let items = 0;
  let cur: Record<string, string> | null = null;
  let params: Record<string, string> = {};
  let pName = '';
  let pVal = '';
  let inParam = false;
  let field: string | null = null;
  let buf = '';
  parser.on('opentag', (node) => {
    const n = node.name;
    if (n === 'SHOPITEM') {
      cur = {};
      params = {};
    } else if (cur && n === 'PARAM') {
      inParam = true;
      pName = '';
      pVal = '';
    } else if (cur) {
      field = n;
      buf = '';
    }
  });
  const onText = (t: string) => {
    if (field) buf += t;
  };
  parser.on('text', onText);
  parser.on('cdata', onText);
  parser.on('closetag', (n) => {
    if (!cur) return;
    if (n === 'SHOPITEM') {
      const c = cur as Record<string, string>;
      cur = null;
      items++;
      const url = safeHttpUrl(c.URL, opts.shopDomain);
      const p = price(c.PRICE_VAT);
      const title = clip(c.PRODUCTNAME || c.PRODUCT || '');
      if (!url || !p || !title) return;
      const dd = c.DELIVERY_DATE?.trim();
      opts.onItem({
        itemId: clip(c.ITEM_ID || url),
        title,
        url,
        img: safeHttpUrl(c.IMGURL, opts.imgDomain),
        price: p,
        ean: c.EAN?.trim() || null,
        manufacturer: c.MANUFACTURER ? clip(c.MANUFACTURER) : null,
        category: clip(c.CATEGORYTEXT || ''),
        deliveryDays: dd && /^\d{1,3}$/.test(dd) ? Number(dd) : null,
        itemType: (c.ITEM_TYPE || 'new').trim().toLowerCase(),
        params,
        mpn: c.PRODUCTNO?.trim() || null,
        ...(opts.keepDescription ? { description: clip(stripHtml(decodeEntities(c.DESCRIPTION ?? ''))) } : {}),
      });
      return;
    }
    if (n === 'PARAM') {
      inParam = false;
      if (pName) params[pName.toLowerCase()] = clip(pVal);
      return;
    }
    if (field === n) {
      const v = buf;
      field = null;
      if (inParam) {
        if (n === 'PARAM_NAME') pName = clip(v);
        else if (n === 'VAL') pVal = v;
      } else if (!(n in (cur as Record<string, string>))) (cur as Record<string, string>)[n] = n === 'DESCRIPTION' && !opts.keepDescription ? '' : v; // descriptions are not stored (copyright + size)
    }
  });
  await new Promise<void>((resolve, reject) => {
    parser.on('end', resolve);
    parser.on('error', reject);
    stream.on('error', reject);
    stream.pipe(parser);
  });
  return { items };
}
