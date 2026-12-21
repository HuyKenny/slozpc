// Manufacturer-verified correction for one exact GTIN, not a feed-wide adjustment.
import type { CategoryKey } from './categories';
import type { Product } from '@/types/catalog';

const PROBE_600_EAN = '4710273779942'; // ADATA PROBE600B-BKCEU
const XPG_SOURCE = 'https://www.xpg.com/pl/xpg/pc-components-probe-bronze?tab=spec';

export function verifiedPsu(cat: CategoryKey, ean: string | null | undefined, params: Product['params']) {
  if (cat !== 'psu' || ean !== PROBE_600_EAN) return undefined;
  return {
    watts: 600,
    source: XPG_SOURCE,
    // Preserve the imported row in state, but don't display its contradictory wattage.
    params: params.filter(([name]) => name.trim().toLowerCase() !== 'výkon zdroje'),
  };
}
