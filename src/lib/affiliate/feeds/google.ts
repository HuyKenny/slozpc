// Streaming parser for Google Merchant XML feeds (rss/channel/item with g: fields). Untrusted input: values are
// length-limited, URLs restricted to the shop's domain, descriptions not stored.
import sax from 'sax';
import { plainText } from '../../security/text';
import type { Readable } from 'node:stream';
import { safeHttpUrl, stripHtml } from '@/lib/affiliate/ehub/feed';

export interface GoogleItem {
  id: string;
  title: string;
  url: string;
  img: string | null;
  price: number; // haléře
  gtin: string | null;
  mpn: string | null;
  brand: string | null;
  condition: string;
  availability: string; // in_stock | backorder | preorder | out_of_stock
  productType: string;
  /** Cheapest CZ delivery published in the feed, haléře; null = none published. */
  shipping: number | null;
  /** Plain-text description, only when `keepDescription` is set (used to read prebuilt PC specs; never published). */
  description?: string;
}

const clip = (s: string, n = 500) => plainText(s, n);
const money = (v: string | undefined) => {
  const m = (v ?? '').replace(/\s/g, '').replace(',', '.').match(/^(\d+(?:\.\d+)?)(CZK)?$/i);
  return m?.[1] ? Math.round(Number(m[1]) * 100) : null;
};

/** AffiliatePort tracking links in a feed point to the shop through `deep_link`; validate and store the shop URL. */
export function unwrapTracking(u: string | undefined): string | undefined {
  if (!u) return u;
  try {
    const x = new URL(u.trim());
    if (x.hostname === 'tracking.affiliateport.eu') return x.searchParams.get('deep_link') ?? undefined;
  } catch {
    /* not a URL */
  }
  return u;
}

export async function parseGoogleFeed(stream: Readable, opts: { shopDomain: string; keepDescription?: boolean; onItem: (it: GoogleItem) => void }): Promise<{ items: number }> {
  const parser = sax.createStream(true, { trim: false });
  let items = 0;
  let cur: Record<string, string> | null = null;
  let ship: Record<string, string> | null = null;
  let ships: number[] = [];
  let field: string | null = null;
  let buf = '';
  const name = (n: string) => n.replace(/^g:/, '');
  parser.on('opentag', (node) => {
    const n = name(node.name);
    if (n === 'item' || n === 'entry') {
      cur = {};
      ships = [];
    } else if (cur && n === 'shipping') ship = {};
    else if (cur) {
      field = n;
      buf = '';
    }
  });
  const onText = (t: string) => {
    if (field) buf += t;
  };
  parser.on('text', onText);
  parser.on('cdata', onText);
  parser.on('closetag', (raw) => {
    const n = name(raw);
    if (!cur) return;
    if (n === 'item' || n === 'entry') {
      const c = cur as Record<string, string>;
      cur = null;
      items++;
      const url = safeHttpUrl(unwrapTracking(c.link), opts.shopDomain);
      const price = money(c.sale_price) ?? money(c.price);
      const title = clip(c.title ?? '');
      if (!url || !price || !title) return;
      opts.onItem({
        id: clip(c.id || url, 120),
        title,
        url,
        img: safeHttpUrl(c.image_link),
        price,
        gtin: c.gtin?.trim() || null,
        mpn: c.mpn?.trim() || null,
        brand: c.brand ? clip(c.brand, 80) : null,
        condition: (c.condition || 'new').trim().toLowerCase(),
        availability: (c.availability || '').trim().toLowerCase().replace(/\s+/g, '_'),
        productType: clip(c.product_type ?? '', 300),
        shipping: ships.length ? Math.min(...ships) : null,
        ...(opts.keepDescription && c.description ? { description: stripHtml(c.description).slice(0, 2000) } : {}),
      });
      return;
    }
    if (n === 'shipping' && ship) {
      const country = (ship.country ?? 'CZ').trim().toUpperCase();
      const p = money(ship.price);
      if (country === 'CZ' && p != null) ships.push(p);
      ship = null;
      return;
    }
    if (field === n) {
      const v = buf;
      field = null;
      if (ship) ship[n] = v;
      else if ((n !== 'description' || opts.keepDescription) && !(n in (cur as Record<string, string>))) (cur as Record<string, string>)[n] = v;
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
