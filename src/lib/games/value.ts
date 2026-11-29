// Derived numbers from data/games/fps.json for the ranking ("nejlepší grafické karty") and chip-vs-chip pages.
// Rules (data honesty): only cards from ONE test are compared; averages use only games measured for every card in the
// comparison at that resolution and without a note (different upscaler, reduced textures, broken run) for any of them.
// Averages of verbatim values are arithmetic, not estimates. Prices = today's lowest offer of a card with the same chip AND memory.
import { FPS, RES, type FpsData, type FpsGpu } from './fps';

export interface PriceInfo {
  low: number; // haléře
  cards: number;
}
export type PriceOf = (chip: string, vramGb: number) => PriceInfo | null;

export interface RankRow {
  gpu: FpsGpu;
  avg: number; // average FPS over `games`
  price: PriceInfo | null;
  perFps: number | null; // haléře per 1 FPS
}
export interface Ranking {
  test: FpsData['tests'][number];
  res: number;
  games: { slug: string; name: string }[];
  rows: RankRow[];
  /** cards left out because they were measured with different settings in most games */
  excluded: FpsGpu[];
}

const clean = (gpus: FpsGpu[], res: number, d: FpsData) =>
  d.games.filter((g) => gpus.every((x) => x.fps[g.slug]?.[res] != null && !x.notes?.[g.slug])).map((g) => ({ slug: g.slug, name: g.name }));

const round1 = (x: number) => Math.round(x * 10) / 10;

export function ranking(testId: string, res: number, priceOf: PriceOf, d: FpsData = FPS, minGames = 5): Ranking | null {
  const test = d.tests.find((t) => t.id === testId);
  let gpus = d.gpus.filter((g) => g.test === testId && Object.values(g.fps).some((v) => v[res] != null));
  if (!test || gpus.length < 2) return null;
  // a card measured with different settings in most games (e.g. an older upscaler) would empty the common game set:
  // leave that card out of the table rather than the games
  let games = clean(gpus, res, d);
  const excluded: FpsGpu[] = [];
  while (games.length < minGames && gpus.length > 2) {
    const usable = (g: FpsGpu) => d.games.filter((x) => g.fps[x.slug]?.[res] != null && !g.notes?.[x.slug]).length;
    const worst = gpus.slice().sort((x, y) => usable(x) - usable(y))[0]!;
    excluded.push(worst);
    gpus = gpus.filter((g) => g !== worst);
    games = clean(gpus, res, d);
  }
  if (games.length < minGames) return null;
  const rows = gpus
    .map((gpu) => {
      const avg = round1(games.reduce((s, g) => s + gpu.fps[g.slug]![res]!, 0) / games.length);
      const price = priceOf(gpu.chip, gpu.vramGb);
      return { gpu, avg, price, perFps: price ? Math.round(price.low / avg) : null };
    })
    .sort((a, b) => b.avg - a.avg);
  return { test, res, games, rows, excluded };
}

export interface VsGame {
  slug: string;
  name: string;
  a: [number | null, number | null, number | null];
  b: [number | null, number | null, number | null];
  noteA?: string;
  noteB?: string;
}
export interface Versus {
  test: FpsData['tests'][number];
  a: FpsGpu;
  b: FpsGpu;
  games: VsGame[];
  /** per resolution index: average over clean common games, or null */
  avg: Array<{ res: number; a: number; b: number; n: number } | null>;
}

/** Two cards compared only when the same test measured both. */
export function versus(chipA: string, vramA: number, chipB: string, vramB: number, d: FpsData = FPS): Versus | null {
  const a = d.gpus.find((g) => g.chip === chipA && g.vramGb === vramA);
  const b = d.gpus.find((g) => g.chip === chipB && g.vramGb === vramB);
  if (!a || !b || a.test !== b.test) return null;
  const test = d.tests.find((t) => t.id === a.test)!;
  const games = d.games
    .filter((g) => a.fps[g.slug] && b.fps[g.slug])
    .map((g) => ({ slug: g.slug, name: g.name, a: a.fps[g.slug]!, b: b.fps[g.slug]!, noteA: a.notes?.[g.slug], noteB: b.notes?.[g.slug] }));
  const avg = [0, 1, 2].map((res) => {
    const c = clean([a, b], res, d);
    if (c.length < 3) return null;
    return { res, n: c.length, a: round1(c.reduce((s, g) => s + a.fps[g.slug]![res]!, 0) / c.length), b: round1(c.reduce((s, g) => s + b.fps[g.slug]![res]!, 0) / c.length) };
  });
  if (!avg.some(Boolean)) return null;
  return { test, a, b, games, avg };
}

export const resLabel = (i: number) => RES[i] ?? '';
export const short = (chip: string) => chip.replace(/^(GeForce|Radeon) /, '');

/** "Čím ji nahradit": the cheapest card on offer today from the SAME test whose average (over the ranking's common clean
 * games) is at least this card's. null when the card is not in a ranking (measured with different settings in most games)
 * or nothing on offer matches. */
export function replacement(chip: string, vramGb: number, priceOf: PriceOf, d: FpsData = FPS): { ranking: Ranking; me: RankRow; pick: RankRow } | null {
  const g = d.gpus.find((x) => x.chip === chip && x.vramGb === vramGb);
  if (!g) return null;
  const res = [0, 1, 2].find((i) => Object.values(g.fps).some((v) => v[i] != null));
  if (res == null) return null;
  const r = ranking(g.test, res, priceOf, d);
  const me = r?.rows.find((x) => x.gpu === g);
  if (!r || !me) return null;
  const pick = r.rows.filter((x) => x.gpu !== g && x.price && x.avg >= me.avg).sort((a, b) => a.price!.low - b.price!.low)[0];
  return pick ? { ranking: r, me, pick } : null;
}
