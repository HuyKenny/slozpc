// Chip pairs with a "X vs Y" page: only pairs measured in the SAME test (value.ts refuses others) and searched in CZ
// (Ahrefs 29. 11. 2026: "5060 ti vs 5070", "9070 xt vs 5070", "9070 xt vs 5070 ti", "5080 vs 5070 ti", "9060 xt vs 5060 ti"…).
import { versus } from './value';

export interface Pair {
  a: { chip: string; vram: number };
  b: { chip: string; vram: number };
}
const P = (a: string, va: number, b: string, vb: number): Pair => ({ a: { chip: a, vram: va }, b: { chip: b, vram: vb } });
const ALL: Pair[] = [
  P('GeForce RTX 5070',12,'GeForce RTX 5080',16),
  P('Radeon RX 9070',16,'Radeon RX 9070 XT',16),
  P('Radeon RX 9070 GRE',12,'GeForce RTX 5070',12),
  P('Radeon RX 9070 GRE',12,'Radeon RX 9070',16),
  P('Radeon RX 9070 XT',16,'GeForce RTX 5080',16),
  P('GeForce RTX 5050',8,'GeForce RTX 5060',8),
  P('GeForce RTX 4060',8,'Radeon RX 7600',8),
  P('GeForce RTX 4070',12,'Radeon RX 7800 XT',16),
  P('GeForce RTX 5060',8,'GeForce RTX 5060 Ti',16),
  P('GeForce RTX 5070',12,'Radeon RX 9060 XT',16),
  P('Radeon RX 9070',16,'GeForce RTX 5070 Ti',16),
  P('GeForce RTX 5060 Ti', 16, 'GeForce RTX 5070', 12),
  P('Radeon RX 9070 XT', 16, 'GeForce RTX 5070', 12),
  P('Radeon RX 9070 XT', 16, 'GeForce RTX 5070 Ti', 16),
  P('GeForce RTX 5070 Ti', 16, 'GeForce RTX 5080', 16),
  P('Radeon RX 9060 XT', 16, 'GeForce RTX 5060 Ti', 16),
  P('GeForce RTX 5070', 12, 'GeForce RTX 5070 Ti', 16),
  P('Radeon RX 9060 XT', 8, 'GeForce RTX 5060', 8),
  P('Radeon RX 9070', 16, 'GeForce RTX 5070', 12),
  P('GeForce RTX 5080', 16, 'GeForce RTX 5090', 32),
  // upgrade questions from the previous generation (SEO round 2): "rtx 4060 vs 5060", "rtx 4070 vs 5070"
  P('GeForce RTX 4060', 8, 'GeForce RTX 5060', 8),
  P('GeForce RTX 3060', 12, 'GeForce RTX 5060', 8),
  P('GeForce RTX 3060', 12, 'GeForce RTX 4060', 8),
  P('GeForce RTX 4070', 12, 'GeForce RTX 5070', 12),
  P('GeForce RTX 4090', 24, 'GeForce RTX 5090', 32),
  P('Intel Arc B580', 12, 'GeForce RTX 5060', 8),
];
export const PAIRS = ALL.filter((p) => versus(p.a.chip, p.a.vram, p.b.chip, p.b.vram));
const slug = (chip: string) => chip.replace(/^(GeForce|Radeon|Intel) /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const pairSlug = (p: Pair) => `${slug(p.a.chip)}-vs-${slug(p.b.chip)}`;
