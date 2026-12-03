// One place that turns a shop URL into the merchant's affiliate link, by network.
import type { MerchantInfo } from '@/lib/merchants';
import { apLink } from './affiliateport/links';
import { ehubLink } from './ehub/links';
import { dognetLink } from './dognet/links';

/** Tracking parameters of other channels are removed so the visit is attributed only through our affiliate link. */
export function cleanShopUrl(u: string): string {
  try {
    const x = new URL(u);
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|gclid$|fbclid$|srsltid$)/i.test(k)) x.searchParams.delete(k);
    return x.toString();
  } catch {
    return u;
  }
}

export function affiliateLink(m: Pick<MerchantInfo, 'network' | 'networkId'>, shopUrl: string): string {
  const url = cleanShopUrl(shopUrl);
  if (m.network === 'affiliateport') return apLink(m.networkId, url);
  if (m.network === 'ehub') return ehubLink(m.networkId, url);
  if (m.network === 'dognet') return dognetLink(m.networkId, url);
  throw new Error(`no feed link builder for network ${m.network}`);
}

export const NETWORK_LABEL: Record<string, string> = { cj: 'CJ Affiliate', ehub: 'eHub', affiliateport: 'AffiliatePort', dognet: 'Dognet' };
