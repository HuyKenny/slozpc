// Today's lowest price of a graphics card with a given chip AND memory size (for FPS value pages).
import { byCat } from '@/lib/data';
import type { PriceInfo } from './value';

export function gpuPrice(chip: string, vramGb: number): PriceInfo | null {
  const cards = byCat('gpu').filter((p) => p.offers.length && p.specs.gpuChip === chip && p.specs.vramGb === vramGb);
  if (!cards.length) return null;
  return { low: Math.min(...cards.map((p) => p.offers[0]!.price)), cards: cards.length };
}
