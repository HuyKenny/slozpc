// Product lookup by GTIN at one advertiser. Returns validated products only.
import type { CjClient } from './client';
import type { CjProduct } from './types';
import { CjProductSchema } from './validation';

const FIELDS = 'id title gtin mpn brand productType condition availability price{amount currency} salePrice{amount currency} link imageLink';

/** GraphQL string literal: only digits/ids are interpolated, but escape anyway. */
const lit = (s: string) => JSON.stringify(s);

export async function productsByGtin(client: CjClient, o: { companyId: string; advertiserId: string; pid: string; gtin14: string; limit?: number }): Promise<CjProduct[]> {
  if (!/^\d{14}$/.test(o.gtin14) || !/^\d+$/.test(o.companyId) || !/^\d+$/.test(o.advertiserId) || !/^\d+$/.test(o.pid)) throw new Error('invalid CJ lookup arguments');
  const q = `{ shoppingProducts(companyId:${lit(o.companyId)}, partnerIds:[${lit(o.advertiserId)}], currency:"CZK", gtin:${lit(o.gtin14)}, limit:${o.limit ?? 25}){ totalCount resultList{ ${FIELDS} linkCode(pid:${lit(o.pid)}){clickUrl} } } }`;
  const r = await client.query(q);
  return r.resultList.flatMap((x) => {
    const p = CjProductSchema.safeParse(x);
    return p.success ? [p.data as CjProduct] : [];
  });
}
