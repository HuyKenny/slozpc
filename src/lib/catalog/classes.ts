// Derived product classes for filters and landing pages (SEO round 2, 29. 11. 2026): grouped values of parameters the
// shops publish (panel type, resolution, refresh rate, SSD interface). Pure functions over specs, shared by the static
// facet pages (facets.ts) and the client filters (filters.ts) so a landing page and its locked filter always agree.
// Nothing is inferred beyond the published value: no value -> no class.
import type { Specs } from '@/types/catalog';

/** OLED covers OLED, QD-OLED and WOLED panels; IPS covers Fast/Rapid IPS. */
export function panelTech(s: Specs): string[] {
  const p = s.panel ?? '';
  if (/oled/i.test(p)) return ['OLED'];
  if (/\bips\b/i.test(p)) return ['IPS'];
  if (/\bva\b/i.test(p)) return ['VA'];
  return [];
}

const dims = (r: string | undefined): [number, number] | null => {
  const m = r?.match(/(\d{3,4})\s*[x×]\s*(\d{3,4})/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

/** Full HD / QHD / 4K / Ultrawide from the published resolution (ultrawide = aspect ratio over 2:1, e.g. 3440 x 1440). */
export function resClass(s: Specs): string[] {
  const d = dims(s.resolution);
  if (!d) return [];
  const [w, h] = d;
  if (w / h > 2) return ['Ultrawide'];
  if (w === 3840 && h === 2160) return ['4K'];
  if (w === 2560 && h === 1440) return ['QHD'];
  if (w === 1920 && (h === 1080 || h === 1200)) return ['Full HD'];
  return [];
}

export const HZ_144 = '144 Hz a víc';
export const HZ_240 = '240 Hz a víc';
/** Refresh classes (both apply to a 240 Hz monitor). */
export function hzClass(s: Specs): string[] {
  const hz = s.refreshHz;
  if (!hz) return [];
  return [...(hz >= 144 ? [HZ_144] : []), ...(hz >= 240 ? [HZ_240] : [])];
}

/** SSD kinds: NVMe / SATA by protocol, M.2 by form factor, PCIe generation for NVMe drives. */
export function ssdKind(s: Specs): string[] {
  const i = s.storageInterface ?? '';
  const out: string[] = [];
  if (/nvme/i.test(i)) out.push('NVMe');
  else if (/sata/i.test(i)) out.push('SATA');
  if (/m\.2/i.test(s.storageFormat ?? '') || /m\.2/i.test(i)) out.push('M.2');
  const gen = i.match(/pcie\s*(\d)\.0/i);
  if (gen) out.push(`PCIe ${gen[1]}.0`);
  return out;
}
