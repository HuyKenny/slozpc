// Allegro.cz offers through CJ: one GTIN lookup per catalog product, rotating so each product is refreshed every few days
// within the daily request budget. Only exact-EAN matches without variant conflicts are accepted.
import { CjClient } from '../../src/lib/affiliate/cj/client';
import { normalizeCj } from '../../src/lib/affiliate/cj/normalizer';
import { productsByGtin } from '../../src/lib/affiliate/cj/products';
import { CjAuthError, CjBudgetError, CjRateLimitError } from '../../src/lib/affiliate/cj/types';
import { matchProduct } from '../../src/lib/matching';
import { CAT } from '../../src/lib/catalog/categories';
import type { Offer } from '../../src/types/catalog';
import { Budget, breakerOpen, tripBreaker } from './guard';
import { today, type RawProduct, type ReviewItem, type State } from './state';

export const ALLEGRO_ADVERTISER = '6464420';
/** An offer older than this is not shown (prices on a marketplace move fast). */
export const ALLEGRO_MAX_AGE_DAYS = 7;

export async function refreshAllegro(
  s: State,
  products: RawProduct[],
  budget: Budget,
  env: { token: string; companyId: string; pid: string },
  log: (m: string) => void,
): Promise<{ requests: number; matched: number; review: number; status: string }> {
  const out = { requests: 0, matched: 0, review: 0, status: 'ok' };
  const open = breakerOpen(s, 'cj');
  if (open) return { ...out, status: `skipped: breaker open (${open})` };
  if (!env.token || !env.companyId || !env.pid) return { ...out, status: 'skipped: CJ credentials missing' };
  const byEan = new Map<string, RawProduct>();
  // Only computer parts are looked up on Allegro (peripherals would spend the budget on low-value lookups).
  for (const p of products) if (p.ean && CAT[p.cat].core && !byEan.has(p.ean)) byEan.set(p.ean, p);
  const queue = [...byEan.values()].sort((a, b) => (s.allegro[a.ean!]?.checked ?? '').localeCompare(s.allegro[b.ean!]?.checked ?? ''));
  const client = new CjClient({ token: env.token, spend: budget.spendCj, log });
  for (const p of queue) {
    if (budget.cjLeft <= 0 || budget.timeUp()) {
      out.status = budget.timeUp() ? 'stopped: time limit' : 'stopped: daily budget';
      break;
    }
    try {
      out.requests++;
      const found = await productsByGtin(client, { companyId: env.companyId, advertiserId: ALLEGRO_ADVERTISER, pid: env.pid, gtin14: p.ean!.padStart(14, '0') });
      let best: Offer | null = null;
      for (const raw of found) {
        const o = normalizeCj(raw);
        if (!o || !o.isNew || !o.inStock) continue;
        if (o.cat && o.cat !== p.cat) continue;
        const m = matchProduct({ title: p.title, eans: [p.ean!], price: p.price }, { title: o.title, eans: o.ean ? [o.ean] : [], price: o.price });
        if (m.review) {
          out.review++;
          const item: ReviewItem = { date: today(), productKey: `ean:${p.ean}`, productTitle: p.title, offerTitle: o.title, shop: 'allegro', via: m.via, confidence: m.confidence, reasons: m.reasons };
          s.queue.push(item);
          continue;
        }
        if (!m.match) continue;
        if (!best || o.price < best.price) best = { shop: 'allegro', price: o.price, url: o.url, dispatchDays: null, shipping: null, seen: today(), title: o.title };
      }
      s.allegro[p.ean!] = { checked: today(), offer: best };
      if (best) out.matched++;
    } catch (e) {
      if (e instanceof CjBudgetError) {
        out.status = `stopped: ${e.message}`;
        break;
      }
      if (e instanceof CjAuthError || e instanceof CjRateLimitError) {
        tripBreaker(s, 'cj', e.message, e instanceof CjRateLimitError ? 2 : 1);
        out.status = `breaker tripped: ${e.message}`;
        log(`CJ: ${e.message} — circuit breaker open, CJ skipped until ${s.breaker.cj?.until}`);
        break;
      }
      out.status = `error: ${(e as Error).message.slice(0, 120)}`;
      log(`CJ lookup failed for ${p.ean}: ${(e as Error).message.slice(0, 120)}`);
    }
  }
  return out;
}
