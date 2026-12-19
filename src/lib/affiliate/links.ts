// One place that turns a shop URL into the merchant's affiliate link, by network.
import type { MerchantInfo } from '@/lib/merchants';
import { apLink } from './affiliateport/links';
import { ehubLink } from './ehub/links';
import { dognetLink } from './dognet/links';
import { alzaLink } from './alza/links';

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

export function affiliateLink(m: Pick<MerchantInfo, 'network' | 'networkId' | 'bannerId'>, shopUrl: string): string {
  const url = cleanShopUrl(shopUrl);
  if (m.network === 'affiliateport') return apLink(m.networkId, url);
  if (m.network === 'ehub') return ehubLink(m.networkId, url);
  if (m.network === 'dognet') return dognetLink(m.networkId, url);
  if (m.network === 'alza') return alzaLink(m.networkId, m.bannerId ?? '', url);
  throw new Error(`no feed link builder for network ${m.network}`);
}

export const NETWORK_LABEL: Record<string, string> = { cj: 'CJ Affiliate', ehub: 'eHub', affiliateport: 'AffiliatePort', dognet: 'Dognet', alza: 'Alza.cz (přímý program)' };
