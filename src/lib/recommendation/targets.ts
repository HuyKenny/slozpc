import { FPS, RES, fpsFor } from '@/lib/games/fps';
import { ranking } from '@/lib/games/value';
import type { Request, Resolution } from './index';
import type { Specs } from '@/types/catalog';

export const resolutions = { fhd: 'Full HD (1080p)', qhd: 'QHD (1440p)', '4k': '4K' };
export const resIndex = (r?: Resolution) => (r === '4k' ? 2 : r === 'qhd' ? 1 : 0);
export const targets = [30, 60, 90, 120, 144, 165, 240];
export const measuredGames = (res?: Resolution) =>
  FPS.games
    .filter((g) => FPS.gpus.some((card) => card.fps[g.slug]?.[resIndex(res)] != null && !card.notes?.[g.slug]))
    .sort((a, b) => a.name.localeCompare(b.name, 'cs'));

const averages = new Map<string, { value: number; count: number }>();
for (const test of FPS.tests)
  for (let i = 0; i < RES.length; i++) {
    const ranks = ranking(test.id, i, () => null);
    if (ranks) for (const row of ranks.rows) averages.set(row.gpu.label + ':' + i, { value: row.avg, count: ranks.games.length });
  }

/** One source, exact chip, memory size and resolution. Never infer missing measurements. */
export function measurement(sp: Specs, request: Pick<Request, 'resolution' | 'game'>) {
  const f = fpsFor(sp.gpuChip, sp.vramGb);
  if (!f) return null;
  const i = resIndex(request.resolution);
  const title = request.game && f.games.find((g) => g.slug === request.game);
  const avg = averages.get(f.gpu.label + ':' + i);
  const value = request.game ? (title && !title.note ? title.fps[i] : null) : avg?.value;
  if (value == null) return null;
  return {
    value,
    test: f.test,
    label: title ? title.name : 'Průměr z ' + avg!.count + ' her',
    resolution: RES[i],
    url: (title && title.url) || f.test.url,
  };
}
