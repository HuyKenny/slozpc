// "Build or buy?": prebuilt PCs from shop feeds with the same graphics chip (or both without a card), a processor of a
// similar class (by name only) and at least ~70 % of the build's memory. Prices are the shops' own; nothing is estimated.
import type { Build } from '@/lib/compatibility';
import { chipName } from '@/lib/catalog/gpuChip';
import { cpuClass, similarCpu } from '@/lib/catalog/prebuilt';
import type { PrebuiltRow } from '@/types/catalog';

export interface BuildFacts {
  cpu: string | null;
  gpu: string | null; // canonical chip
  ram: number | null; // GB
  disk: number | null; // GB
  win: boolean;
}

export function buildFacts(build: Build): BuildFacts {
  const ram = (build.ram ?? []).reduce((a, p) => a + (p.specs.ramTotalGb ?? 0) * p.qty, 0);
  const disk = [...(build.ssd ?? []), ...(build.hdd ?? [])].reduce((a, p) => a + (p.specs.capacityGb ?? 0) * p.qty, 0);
  const gpu = build.gpu?.[0];
  return {
    cpu: build.cpu?.[0]?.name ?? null,
    gpu: gpu ? chipName(gpu.specs.gpuChip ?? gpu.name) : null,
    ram: ram || null,
    disk: disk || null,
    win: (build.os ?? []).some((p) => /windows/i.test(p.name)),
  };
}

export interface Comparison {
  ours: BuildFacts;
  /** Comparable prebuilt PCs, cheapest first (max 3). */
  matches: PrebuiltRow[];
  /** Cheapest comparable prebuilt minus the build total (haléře); > 0 = building saves money. */
  saving: number | null;
  /** The processor could not be classified, so only graphics and memory were compared. */
  cpuUnchecked: boolean;
}

export function comparePrebuilt(build: Build, total: number, rows: PrebuiltRow[]): Comparison {
  const ours = buildFacts(build);
  const hasGpu = !!build.gpu?.length;
  const mine = cpuClass(ours.cpu);
  // A card we can't map to a known chip can't be compared honestly.
  if (!build.cpu?.length || (hasGpu && !ours.gpu)) return { ours, matches: [], saving: null, cpuUnchecked: !mine };
  const matches = rows
    .filter((r) => !r.r) // refurbished PCs are not compared with a build of new parts
    .filter((r) => (hasGpu ? r.gpu === ours.gpu : r.gpu == null))
    .filter((r) => !mine || similarCpu(mine, cpuClass(r.cpu)))
    .filter((r) => !ours.ram || r.ram >= ours.ram * 0.7)
    .sort((a, b) => a.p - b.p)
    .slice(0, 3);
  return { ours, matches, saving: matches[0] && total > 0 ? matches[0].p - total : null, cpuUnchecked: !mine };
}
