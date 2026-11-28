// CJ product -> source-independent raw offer.
import { classify } from '@/lib/catalog/classify';
import type { CategoryKey } from '@/lib/catalog/categories';
import { normEan } from '@/lib/matching';
import { trackingUrl } from './links';
import type { CjProduct } from './types';

export interface RawOffer {
  sourceId: string;
  title: string;
  ean: string | null;
  mpn: string | null;
  brand: string | null;
  cat: CategoryKey | null;
  price: number; // haléře
  url: string; // tracking URL
  img: string | null;
  isNew: boolean;
  inStock: boolean;
}

const toHal = (v: string | number | null | undefined) => {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
};

export function normalizeCj(p: CjProduct): RawOffer | null {
  const url = trackingUrl(p);
  if (!url) return null;
  const path = Array.isArray(p.productType) ? p.productType.join(' > ') : (p.productType ?? '');
  const reg = toHal(p.price.amount);
  const sale = toHal(p.salePrice?.amount);
  const price = sale > 0 && sale < reg ? sale : reg;
  if (!price) return null;
  if ((p.price.currency ?? 'CZK') !== 'CZK') return null;
  return {
    sourceId: p.id,
    title: p.title.replace(/\s+/g, ' ').trim(),
    ean: normEan(p.gtin),
    mpn: p.mpn?.trim() || null,
    brand: p.brand?.trim() || null,
    cat: classify(path, p.title, {}),
    price,
    url,
    img: p.imageLink,
    isNew: !p.condition || /^new$/i.test(p.condition),
    inStock: !p.availability || /in[\s_]?stock/i.test(p.availability),
  };
}
