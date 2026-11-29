// Graphics chips we have measured FPS for but (almost) no offers: previous generations people still search for
// (Ahrefs CZ 29. 11. 2026: "rtx 4070" 5 700, "rtx 4090" 5 000, "rtx 4060" 4 600, "rtx 3060" 2 800). They get an FPS page
// with "čím ji dnes nahradit" instead of a product hub. Only cards a cited test measured — never estimated.
import { allFacets } from '@/lib/data';
import { slugify } from '@/lib/catalog/facets';
import { FPS, type FpsGpu } from './fps';

export interface LegacyChip {
  chip: string;
  gpu: FpsGpu;
  slug: string;
}

let cache: LegacyChip[] | null = null;
export function legacyChips(): LegacyChip[] {
  if (cache) return cache;
  const hubs = new Set(allFacets().filter((f) => f.key === 'gpuChip' && f.index).map((f) => f.value));
  const seen = new Set<string>();
  cache = FPS.gpus
    .filter((g) => !hubs.has(g.chip) && !seen.has(g.chip) && seen.add(g.chip))
    .map((g) => ({ chip: g.chip, gpu: g, slug: slugify(g.chip) }));
  return cache;
}

/** Link to the chip's page: the product hub when it exists, else the FPS page for a chip without offers. */
export function chipHref(chip: string): string | null {
  const f = allFacets().find((x) => x.key === 'gpuChip' && x.value === chip && x.index);
  if (f) return `/komponenty/graficke-karty/${f.slug}/`;
  const l = legacyChips().find((x) => x.chip === chip);
  return l ? `/komponenty/graficke-karty/${l.slug}/` : null;
}
