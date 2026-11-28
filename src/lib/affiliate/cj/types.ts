// CJ Affiliate GraphQL Product Search (https://ads.api.cj.com/query) — only the fields SložPC uses.
export interface CjMoney {
  amount: string | number | null;
  currency?: string | null;
}
export interface CjProduct {
  id: string;
  title: string;
  gtin: string | null;
  mpn: string | null;
  brand: string | null;
  productType: string[] | string | null;
  condition: string | null;
  availability: string | null;
  price: CjMoney;
  salePrice: CjMoney | null;
  link: string;
  imageLink: string | null;
  linkCode: { clickUrl: string | null } | null;
}
export interface CjProductsResult {
  totalCount: number;
  resultList: CjProduct[];
}
export class CjAuthError extends Error {}
export class CjRateLimitError extends Error {}
export class CjBudgetError extends Error {}
