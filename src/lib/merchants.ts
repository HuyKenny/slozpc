import shops from '../../data/shops.json';
import type { Merchant } from '@/types/catalog';

export interface MerchantInfo extends Merchant {
  imgDomain?: string;
  note?: string;
  /** Store slug on our coupon site kuponmat.cz (/shop/<slug>/), linked from /obchody/. */
  coupons?: string;
  logo?: string;
  lw?: number;
  lh?: number;
}
export const MERCHANTS: MerchantInfo[] = shops.merchants as MerchantInfo[];
/** Shops with component offers (prebuilt-only shops excluded). */
export const PART_MERCHANTS: MerchantInfo[] = MERCHANTS.filter((m) => m.role !== 'prebuilt');
export const MERCHANT: Record<string, MerchantInfo> = Object.fromEntries(MERCHANTS.map((m) => [m.id, m]));
export const merchantName = (id: string) => MERCHANT[id]?.name ?? id;
export const merchantLogo = (id: string) => MERCHANT[id]?.logo ?? null;
