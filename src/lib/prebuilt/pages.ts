// /hotove-pc/ (SEO round 2, Ahrefs CZ 29. 11. 2026: „počítač“ 7 600, „mini pc“ 2 100, „stolní počítač“ 1 500, „levná pc“ 300):
// listing pages of real prebuilt PCs from the shops' feeds (public/data/prebuilt.json). Classes come only from the feed
// (graphics chip from its parameters, "mini" only from the product name). Each gaming PC gets the honest build-vs-buy
// context: what a compatible build with the same graphics chip costs today.
import type { PrebuiltRow } from '@/types/catalog';

export interface PrebuiltPage {
  slug: string; // '' = /hotove-pc/
  h1: string;
  title: string;
  lead: string;
  match: (r: PrebuiltRow) => boolean;
}

/** Consumer gaming chips only: workstation cards (RTX A400, RTX PRO, Ada) are not gaming PCs. */
export const isGamingGpu = (g: string | null) => !!g && /^(GeForce (RTX|GTX)|Radeon RX|Intel Arc [AB]\d)/.test(g);
export const isWorkstationGpu = (g: string | null) => !!g && !isGamingGpu(g);
export const isMini = (name: string) => /(^|[^\p{L}])(mini|tiny|nuc)(?!\p{L})/iu.test(name) && !/tower/i.test(name);

export const PREBUILT_PAGES: PrebuiltPage[] = [
  {
    slug: '',
    h1: 'Hotové PC: stolní počítače z českých obchodů',
    title: 'Hotové PC a stolní počítače: srovnání cen',
    lead: 'Skutečné stolní počítače z nabídky obchodů, seřazené podle ceny. U herních ukážeme, kolik by stála složená sestava se stejnou grafikou.',
    match: (r) => !r.r,
  },
  {
    slug: 'herni',
    h1: 'Hotová herní PC',
    title: 'Hotová herní PC: srovnání cen, grafika a složení',
    lead: 'Stolní počítače se samostatnou herní grafikou (GeForce RTX, Radeon RX). U každého vidíš, za kolik dnes složíš sestavu se stejnou grafikou.',
    match: (r) => !r.r && isGamingGpu(r.gpu),
  },
  {
    slug: 'mini-pc',
    h1: 'Mini PC',
    title: 'Mini PC: malé stolní počítače, srovnání cen',
    lead: 'Malé počítače (mini PC, NUC, Tiny), které obchod tak sám označuje v názvu. Úsporné, tiché a schované za monitorem.',
    match: (r) => !r.r && (!!r.m || isMini(r.n)),
  },
  {
    slug: 'kancelarske',
    h1: 'Kancelářské a domácí počítače',
    title: 'Kancelářské počítače: stolní PC na práci a domů, ceny',
    lead: 'Stolní počítače bez samostatné grafické karty. Na kancelář, studium, internet a video stačí grafika v procesoru.',
    match: (r) => !r.r && !r.gpu,
  },
  {
    slug: 'do-20000',
    h1: 'Levné počítače do 20 000 Kč',
    title: 'Levné počítače do 20 000 Kč: hotové stolní PC',
    lead: 'Hotové stolní počítače s cenou do 20 000 Kč z dnešní nabídky obchodů.',
    match: (r) => !r.r && r.p <= 2_000_000,
  },
  {
    slug: 'pracovni-stanice',
    h1: 'Pracovní stanice',
    title: 'Pracovní stanice s profesionální grafikou: ceny',
    lead: 'Stolní počítače s profesionální grafikou NVIDIA RTX (A400, Ada, PRO) pro CAD, 3D a výpočty.',
    match: (r) => !r.r && isWorkstationGpu(r.gpu),
  },
  // „repasované pc“ 1 100/měs. (Ahrefs CZ): refurbished desktops from refurb shops (Počítače24.cz), never mixed with new PCs
  {
    slug: 'repasovane',
    h1: 'Repasované počítače',
    title: 'Repasované počítače: stolní PC, srovnání cen',
    lead: 'Repasované (renovované) stolní počítače z nabídky obchodů. Jde o starší modely, proto je ukazujeme zvlášť a nesrovnáváme je se sestavami z nových dílů. Záruku a stav uvádí obchod u každého kusu.',
    match: (r) => !!r.r,
  },
  {
    slug: 'repasovane-herni',
    h1: 'Repasovaná herní PC',
    title: 'Repasovaná herní PC se samostatnou grafikou: ceny',
    lead: 'Repasované stolní počítače, ve kterých je podle obchodu samostatná herní grafika (GeForce RTX, Radeon RX). U každého vidíš, kolik stojí samotná grafika.',
    match: (r) => !!r.r && isGamingGpu(r.gpu),
  },
  {
    slug: 'repasovane-mini-pc',
    h1: 'Repasované mini PC',
    title: 'Repasované mini PC: malé počítače, srovnání cen',
    lead: 'Repasované malé počítače (Micro, Tiny, Mini), které obchod řadí mezi mini PC. Tiché, úsporné a schovají se za monitor.',
    match: (r) => !!r.r && (!!r.m || isMini(r.n)),
  },
];

export const MIN_PREBUILT_PAGE = 3;
export const MIN_PREBUILT_INDEX = 10;
export const PREBUILT_SHOWN = 60;
