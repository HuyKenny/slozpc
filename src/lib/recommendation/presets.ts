// Recommended builds (/sestavy/<slug>/): fixed requests run through the same rule engine at build time on real offers.
// A preset is published only when the engine finds a complete build within budget with no conflict or unknown value.
import type { Request, Purpose, Resolution } from './index';

export interface Preset {
  slug: string;
  name: string;
  short: string;
  req: Request;
  lead: string;
}

export const defaultResolution = (kc: number): Resolution => kc >= 50000 ? '4k' : kc >= 30000 ? 'qhd' : 'fhd';
const g = (k: number, res = defaultResolution(k * 1000)): Preset => ({
  slug: `herni-pc-do-${k * 1000}`,
  name: `Herní PC do ${k} 000 Kč`,
  short: `do ${k} 000 Kč`,
  req: { budget: k * 1000 * 100, purpose: 'gaming', resolution: res, size: 'any' },
  lead: `Herní sestava s rozpočtem ${k} 000 Kč, cílené rozlišení ${res === 'fhd' ? 'Full HD (1080p)' : res === 'qhd' ? 'QHD (1440p)' : '4K'}.`,
});

export const PRESETS: Preset[] = [
  g(10),
  g(15),
  g(20),
  g(25),
  g(30),
  g(35),
  g(40),
  g(45),
  g(50),
  g(60),
  { slug: 'kancelarske-pc', name: 'Kancelářské PC', short: 'kancelář', req: { budget: 1_500_000, purpose: 'office', size: 'any' }, lead: 'Počítač na kancelářskou práci, prohlížeč a videohovory. Bez grafické karty, obraz zajistí grafika v procesoru.' },
  { slug: 'pocitac-pro-studenty', name: 'Počítač pro studenty', short: 'student', req: { budget: 1_800_000, purpose: 'study', size: 'any', wifi: true }, lead: 'Levný počítač na studium s Wi-Fi na desce, bez grafické karty.' },
  { slug: 'kompaktni-mini-itx-pc', name: 'Kompaktní Mini-ITX PC', short: 'Mini-ITX', req: { budget: 3_500_000, purpose: 'gaming', resolution: 'fhd', size: 'itx' }, lead: 'Malý herní počítač v Mini-ITX skříni.' },
  { slug: 'tiche-pc', name: 'Tiché PC', short: 'tiché', req: { budget: 3_000_000, purpose: 'gaming', resolution: 'fhd', quiet: true }, lead: 'Sestava s chladičem s velkou rezervou chladicího výkonu, aby ventilátory nemusely běžet naplno.' },
  { slug: 'pracovni-stanice', name: 'Pracovní stanice', short: 'pracovní stanice', req: { budget: 6_000_000, purpose: '3d', upgrade: true }, lead: 'Výkonný počítač pro 3D a náročnou práci s 32 GB RAM a 8+ jádry.' },
  { slug: 'pocitac-pro-strih-videa', name: 'Počítač pro střih videa', short: 'střih videa', req: { budget: 4_500_000, purpose: 'video' }, lead: 'Sestava pro střih videa: 8+ jader, 32 GB RAM, 2 TB SSD a grafika s 12+ GB paměti.' },
  { slug: 'pocitac-pro-programatory', name: 'Počítač pro programátory', short: 'programování', req: { budget: 3_000_000, purpose: 'dev', wifi: true }, lead: 'Počítač na vývoj: 8+ jader, 32 GB RAM, rychlý SSD, bez herní grafiky.' },
];

export function defaultsFor(purpose: Purpose): Request {
  return PRESETS.find(p => p.req.purpose === purpose && (purpose !== 'gaming' || p.slug === 'herni-pc-do-30000'))?.req
    ?? {purpose, budget: purpose === 'server' ? 2000000 : purpose === 'streaming' ? 4000000 : 6000000};
}
