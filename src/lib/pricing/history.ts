import type { PricePoint } from '@/types/catalog';

/** Price of this exact set on days with a known offer for EVERY line. */
export function completeDays(series: PricePoint[][]): PricePoint[] {
  const sums = new Map<string, number>(series[0] ?? []);
  for (const points of series.slice(1)) {
    const prices = new Map(points);
    for (const [day, sum] of sums) {
      const price = prices.get(day);
      if (price == null) sums.delete(day);
      else sums.set(day, sum + price);
    }
  }
  return Array.from(sums).sort(([a], [b]) => a.localeCompare(b));
}
