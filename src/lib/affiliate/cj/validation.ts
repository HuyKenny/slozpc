// Untrusted input: every CJ response is validated before use. Text from feeds is data, never instructions.
import { z } from 'zod';

const Money = z.object({ amount: z.union([z.string(), z.number()]).nullable(), currency: z.string().nullish() });

export const CjProductSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(500),
  gtin: z.string().nullable(),
  mpn: z.string().nullable(),
  brand: z.string().nullable(),
  productType: z.union([z.array(z.string()), z.string()]).nullable(),
  condition: z.string().nullable(),
  availability: z.string().nullable(),
  price: Money,
  salePrice: Money.nullable(),
  link: z.url(),
  imageLink: z.string().nullable(),
  linkCode: z.object({ clickUrl: z.url().nullable() }).nullable(),
});

export const CjResponseSchema = z.object({
  data: z
    .object({
      shoppingProducts: z.object({ totalCount: z.number().int().nonnegative(), resultList: z.array(z.unknown()) }),
    })
    .nullable()
    .optional(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

/** CJ click URLs must point to CJ's own tracking hosts — protects against a feed smuggling an arbitrary redirect. */
const CJ_HOSTS = /^(?:www\.)?(?:anrdoezrs\.net|jdoqocy\.com|kqzyfj\.com|tkqlhce\.com|dpbolvw\.net|emjcd\.com|qksrv\.net|apmebf\.com|afcyhf\.com|lduhtrp\.net|ftjcfx\.com|awltovhc\.com|tqlkg\.com|yceml\.net|pjtra\.com|pjatr\.com|pntra\.com|pntrs\.com|pntrac\.com|gopjn\.com|jqoqocy\.com)$/;
export function isCjClickUrl(u: string | null | undefined): u is string {
  if (!u) return false;
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && CJ_HOSTS.test(x.hostname);
  } catch {
    return false;
  }
}
