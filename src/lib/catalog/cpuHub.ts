// Processor detail pages as hubs (SEO round 2, 29. 11. 2026: "ryzen 7 9800x3d" 1 400+800/měs., "ryzen 5 5600" 1 200 …,
// ~25 tis. hledání na modely procesorů, KD 0–4). Everything is derived from the published parameters and today's catalog:
// what the CPU needs (socket -> boards, memory type, cooler), its nearest neighbours on the same socket, the builds that
// use it and a FAQ answered from data. No benchmark scores, no estimates.
import type { Product } from '@/types/catalog';
import { formatCzk } from '@/lib/pricing';

const param = (p: Product, re: RegExp) => p.params.find(([k]) => re.test(k))?.[1];
const low = (p: Product) => p.offers[0]?.price ?? Infinity;

export interface CpuHub {
  name: string;
  short: string; // "Ryzen 7 9800X3D" — how people search it
  socket?: string;
  boards: { count: number; low: Product | null; chipsets: string[] };
  coolers: { count: number; low: Product | null; minTdp?: number } | null; // null = cooler in the box
  memory: string[];
  neighbours: Array<{ p: Product; cores?: number; threads?: number; boost?: string; l3?: string; tdp?: number }>;
  faq: [string, string][];
}

export function cpuHub(p: Product, all: Product[], builds: Array<{ name: string; slug: string; cpuId?: string }>): CpuHub {
  const s = p.specs;
  const short = p.name.replace(/^(AMD|Intel)\s+/i, '').replace(/\s*\(.*$/, '').trim();
  const boardsAll = s.socket ? all.filter((x) => x.cat === 'motherboard' && x.offers.length && x.specs.socket === s.socket).sort((a, b) => low(a) - low(b)) : [];
  const chipCount = new Map<string, number>();
  for (const b of boardsAll) if (b.specs.chipset) chipCount.set(b.specs.chipset, (chipCount.get(b.specs.chipset) ?? 0) + 1);
  const chipsets = [...chipCount.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c).slice(0, 6);
  const needCooler = s.coolerIncluded !== true;
  const coolersAll =
    needCooler && s.socket
      ? all
          .filter((x) => (x.cat === 'cooler' || x.cat === 'aio') && x.offers.length && x.specs.coolerSockets?.includes(s.socket!) && (!s.tdpW || (x.specs.coolerTdpW ?? 0) >= s.tdpW))
          .sort((a, b) => low(a) - low(b))
      : [];
  const memory = s.memoryTypes ?? [];
  const neighbours = s.socket
    ? all
        .filter((x) => x.cat === 'cpu' && x.id !== p.id && x.offers.length && x.specs.socket === s.socket)
        .sort((a, b) => Math.abs(low(a) - low(p)) - Math.abs(low(b) - low(p)))
        .slice(0, 3)
    : [];
  const row = (x: Product) => ({ p: x, cores: x.specs.cores, threads: x.specs.threads, boost: param(x, /boost frekvence/i), l3: param(x, /^l3 cache/i), tdp: x.specs.tdpW });

  const faq: [string, string][] = [];
  if (s.socket)
    faq.push([
      `Jaká základní deska k ${short}?`,
      `${short} má patici ${s.socket}, takže potřebuješ desku se stejnou paticí.${boardsAll.length ? ` V nabídce obchodů je dnes ${boardsAll.length} takových desek${chipsets.length ? ` (nejčastěji s čipsetem ${chipsets.slice(0, 3).join(', ')})` : ''}, nejlevnější za ${formatCzk(boardsAll[0]!.offers[0]!.price)}.` : ''} Starší deska může potřebovat aktualizaci BIOSu, ověř podporu procesoru u výrobce desky.`,
    ]);
  if (memory.length) faq.push([`Jaké paměti podporuje ${short}?`, `Podle výrobce paměti ${memory.join(' a ')}.${param(p, /max\. rychlost ddr5/i) ? ` Nejvyšší oficiálně podporovaná rychlost DDR5 je ${param(p, /max\. rychlost ddr5/i)}.` : ''} Typ paměti musí sedět i s deskou.`]);
  if (s.coolerIncluded != null)
    faq.push([
      `Je u ${short} chladič v balení?`,
      s.coolerIncluded
        ? `Ano, v balení je chladič${param(p, /model boxového chladiče/i) ? ` (${param(p, /model boxového chladiče/i)})` : ''}. Na tišší provoz se vyplatí koupit lepší.`
        : `Ne, chladič je potřeba koupit zvlášť.${coolersAll.length ? ` Chladičů s paticí ${s.socket}${s.tdpW ? ` a chladicím výkonem aspoň ${s.tdpW} W` : ''} je v nabídce ${coolersAll.length}, nejlevnější za ${formatCzk(coolersAll[0]!.offers[0]!.price)}.` : ''}`,
    ]);
  if (s.igpu != null) faq.push([`Má ${short} integrovanou grafiku?`, s.igpu ? `Ano${s.igpuName ? ` (${s.igpuName})` : ''}. Na kancelář a video stačí, na hraní potřebuješ samostatnou grafickou kartu.` : `Ne. Bez samostatné grafické karty počítač nezobrazí obraz.`]);
  if (s.tdpW) faq.push([`Jaký zdroj potřebuji k ${short}?`, `Procesor má TDP ${s.tdpW} W. Velikost zdroje určuje hlavně grafická karta; celou sestavu spočítá naše kalkulačka zdroje.`]);
  if (s.cores) faq.push([`Kolik jader má ${short}?`, `${s.cores} jader${s.threads ? ` a ${s.threads} vláken` : ''}${param(p, /boost frekvence/i) ? `, maximální boost ${param(p, /boost frekvence/i)}` : ''}${param(p, /^l3 cache/i) ? `, L3 cache ${param(p, /^l3 cache/i)}` : ''}.`]);
  const inBuilds = builds.filter((b) => b.cpuId === p.id);
  if (inBuilds.length) faq.push([`Ve kterých sestavách je ${short}?`, `Dnes ho používáme v sestavách: ${inBuilds.map((b) => b.name).join(', ')}.`]);

  return {
    name: p.name,
    short,
    socket: s.socket,
    boards: { count: boardsAll.length, low: boardsAll[0] ?? null, chipsets },
    coolers: needCooler ? { count: coolersAll.length, low: coolersAll[0] ?? null, minTdp: s.tdpW } : null,
    memory,
    neighbours: [row(p), ...neighbours.map(row)],
    faq,
  };
}
