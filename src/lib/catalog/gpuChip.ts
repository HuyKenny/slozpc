// GPU chip lookup in data/specs/gpu-chips.json (official board power with sources). Matching rules are documented in the
// file's `_doc`: lower-case, non-alphanumerics -> one space, an entry matches when a `match` substring is present and no
// `exclude` substring is.
import gpuChips from '../../../data/specs/gpu-chips.json';

export interface ChipRow {
  chip: string;
  match: string[];
  exclude?: string[];
  vramGb?: number | null;
  boardPowerW: number | null;
  psuW?: number | null;
  src: string;
}

export const CHIPS: ChipRow[] = (gpuChips as { chips?: ChipRow[] }).chips ?? [];

export const normChip = (s: string) =>
  ` ${s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    // "RTX 5O6O" (letter O instead of zero, seen in a shop feed) -> "rtx 5060"
    .replace(/\b[0-9o]{4}\b/g, (t) => (/\d/.test(t) ? t.replace(/o/g, '0') : t))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;

/** All rows of the first matching chip (variants differ by VRAM). */
export function chipRows(name: string | null | undefined, rows: ChipRow[] = CHIPS): ChipRow[] {
  if (!name) return [];
  const c = normChip(name);
  const hits = rows.filter((x) => x.match.some((m) => c.includes(m)) && !(x.exclude ?? []).some((e) => c.includes(e)));
  return hits.length ? hits.filter((h) => h.chip === hits[0]!.chip) : [];
}

/** Canonical chip name ("GeForce RTX 5070") for a free-text GPU name, or null. */
export const chipName = (name: string | null | undefined): string | null => chipRows(name)[0]?.chip ?? null;

/** Row for board power: the variant with the product's VRAM; if undecidable, the HIGHEST board power (safe for PSU sizing). */
export function boardPowerRow(name: string | undefined, vram: number | undefined): ChipRow | undefined {
  const rows = chipRows(name, CHIPS.filter((c) => c.boardPowerW));
  if (!rows.length) return undefined;
  return rows.find((h) => h.vramGb != null && h.vramGb === vram) ?? rows.find((h) => h.vramGb == null) ?? [...rows].sort((a, b) => (b.boardPowerW ?? 0) - (a.boardPowerW ?? 0))[0];
}
