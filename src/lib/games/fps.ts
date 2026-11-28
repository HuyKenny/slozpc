// Measured game FPS for a build's graphics card (data/games/fps.json). Only verbatim values from one published review per
// card; a card without a measurement of the same chip AND memory size gets nothing — never an estimate.
import data from '../../../data/games/fps.json';
import { chipName } from '@/lib/catalog/gpuChip';

export interface FpsTest {
  id: string;
  source: string;
  title: string;
  url: string;
  date: string;
  cpu: string;
  settings: string;
}
export interface FpsGame {
  slug: string;
  name: string;
  /** Steam header image (public/images/games), © publisher */
  img?: string;
  urls: Record<string, string>;
}
export interface FpsGpu {
  chip: string;
  vramGb: number;
  label: string;
  test: string;
  /** game key -> [1080p, 1440p, 4K], null = not measured */
  fps: Record<string, [number | null, number | null, number | null]>;
  notes?: Record<string, string>;
}
export interface FpsData {
  tests: FpsTest[];
  games: FpsGame[];
  gpus: FpsGpu[];
}

export const FPS = data as unknown as FpsData;
export const RES = ['1080p', '1440p', '4K'] as const;

export interface FpsResult {
  gpu: FpsGpu;
  test: FpsTest;
  games: Array<{ slug: string; name: string; img?: string; url: string | null; fps: [number | null, number | null, number | null]; note?: string }>;
  /** Resolutions (indexes into RES) with at least one value. */
  resolutions: number[];
}

export function fpsFor(gpuChip: string | null | undefined, vramGb: number | null | undefined, d: FpsData = FPS): FpsResult | null {
  const chip = chipName(gpuChip);
  if (!chip || !vramGb) return null;
  const gpu = d.gpus.find((g) => g.chip === chip && g.vramGb === vramGb);
  const test = gpu && d.tests.find((t) => t.id === gpu.test);
  if (!gpu || !test) return null;
  const games = d.games
    .filter((g) => gpu.fps[g.slug]?.some((v) => v != null))
    .map((g) => ({ slug: g.slug, name: g.name, img: g.img, url: g.urls[test.id] ?? null, fps: gpu.fps[g.slug]!, note: gpu.notes?.[g.slug] }));
  if (!games.length) return null;
  const resolutions = [0, 1, 2].filter((i) => games.some((g) => g.fps[i] != null));
  return { gpu, test, games, resolutions };
}

export type Band = 'low' | 'ok' | 'smooth' | 'fast';
/** Fixed reading bands of a measured number (not a prediction): <30, 30–59, 60–119, 120+. */
export const band = (v: number): Band => (v < 30 ? 'low' : v < 60 ? 'ok' : v < 120 ? 'smooth' : 'fast');
export const BAND_LABEL: Record<Band, string> = { low: 'pod 30 FPS', ok: 'hratelné', smooth: 'plynulé', fast: 'kompetitivní' };

/** Problems in the dataset (empty = valid). Used by scripts/check-fps-data.ts in CI and by unit tests. */
export function validateFps(d: FpsData, knownChips: string[]): string[] {
  const err: string[] = [];
  const tests = new Set(d.tests.map((t) => t.id));
  const games = new Set(d.games.map((g) => g.slug));
  for (const t of d.tests) if (!/^https:\/\//.test(t.url) || !t.date || !t.cpu || !t.settings) err.push(`test ${t.id}: url, date, cpu and settings are required`);
  for (const g of d.games) for (const [tid, u] of Object.entries(g.urls)) if (!tests.has(tid) || !/^https:\/\//.test(u)) err.push(`game ${g.slug}: bad url for ${tid}`);
  const seen = new Set<string>();
  for (const g of d.gpus) {
    const k = `${g.chip}|${g.vramGb}`;
    if (seen.has(k)) err.push(`gpu ${k}: duplicate`);
    seen.add(k);
    if (!knownChips.includes(g.chip)) err.push(`gpu ${k}: chip not in gpu-chips.json`);
    if (!tests.has(g.test)) err.push(`gpu ${k}: unknown test ${g.test}`);
    for (const [gk, vals] of Object.entries(g.fps)) {
      if (!games.has(gk)) err.push(`gpu ${k}: unknown game ${gk}`);
      if (!Array.isArray(vals) || vals.length !== 3) err.push(`gpu ${k} ${gk}: expected [1080p, 1440p, 4K]`);
      for (const v of vals) if (v != null && !(typeof v === 'number' && v > 0 && v < 1000)) err.push(`gpu ${k} ${gk}: value ${String(v)} out of range`);
    }
  }
  return err;
}
