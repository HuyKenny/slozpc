// Category registry: one source of truth for URLs, names, configurator slots and how shop feeds map into categories.
// Keep slugs stable — they are public URLs.

export const CATEGORY_KEYS = [
  'cpu',
  'cooler',
  'aio',
  'motherboard',
  'ram',
  'gpu',
  'ssd',
  'hdd',
  'psu',
  'case',
  'fan',
  'os',
  'monitor',
  'keyboard',
  'mouse',
  'headset',
] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export interface Category {
  key: CategoryKey;
  slug: string; // /komponenty/<slug>/
  name: string; // plural, nominative ("Procesory")
  one: string; // singular ("Procesor")
  icon: string; // lucide-static icon name
  /** Configurator slot this category fills. Air and liquid coolers share the "cooler" slot. */
  slot: SlotKey;
  /** true = part of the computer itself (power estimate, compatibility); false = peripheral. */
  core: boolean;
  intro: string; // one factual sentence for the category page
  /** H1/title wording with the head search term where it differs from the menu name (Ahrefs CZ: „monitor k pc“ 3 100) */
  seo?: string;
}

export const SLOT_KEYS = ['cpu', 'cooler', 'motherboard', 'ram', 'gpu', 'ssd', 'hdd', 'psu', 'case', 'fan', 'os', 'monitor', 'keyboard', 'mouse', 'headset'] as const;
export type SlotKey = (typeof SLOT_KEYS)[number];

export interface Slot {
  key: SlotKey;
  name: string;
  cats: CategoryKey[];
  /** Max quantity of one item in the slot (RAM kits are counted as kits). */
  maxQty: number;
  /** Several different items allowed (e.g. two SSDs of different models). */
  multi: boolean;
  required: boolean; // needed for a bootable computer
}

export const CATEGORIES: Category[] = [
  { key: 'cpu', slug: 'procesory', name: 'Procesory', one: 'Procesor', icon: 'cpu', slot: 'cpu', core: true, intro: 'Mozek mašiny. Procesory AMD Ryzen a Intel Core s paticí, počtem jader a TDP, ať víš, k jaké desce patří.' },
  { key: 'cooler', slug: 'chladice-procesoru', name: 'Chladiče procesoru', one: 'Chladič procesoru', icon: 'fan', slot: 'cooler', core: true, intro: 'Ať procesor nehřeje jako kamna. Vzduchové chladiče s výškou a paticemi, které podporují.' },
  { key: 'aio', slug: 'vodni-chlazeni', name: 'Vodní chlazení', one: 'Vodní chlazení', icon: 'droplets', slot: 'cooler', core: true, intro: 'Uzavřené vodní chlazení (AIO) pro výkonné procesory a čistý look. S velikostí radiátoru a paticemi.' },
  { key: 'motherboard', slug: 'zakladni-desky', name: 'Základní desky', one: 'Základní deska', icon: 'circuit-board', slot: 'motherboard', core: true, intro: 'Páteř celé sestavy. Základní desky podle patice, čipové sady, formátu a typu pamětí.' },
  { key: 'ram', slug: 'operacni-pameti', name: 'Operační paměti', one: 'Operační paměť', icon: 'memory-stick', slot: 'ram', core: true, intro: 'Paměti DDR4 a DDR5 do stolního PC. Podle kapacity, počtu modulů a rychlosti, ať se nic nesekne.' , seo: 'Operační paměti RAM' },
  { key: 'gpu', slug: 'graficke-karty', name: 'Grafické karty', one: 'Grafická karta', icon: 'gpu', slot: 'gpu', core: true, intro: 'Tady se rodí FPS. Grafické karty NVIDIA GeForce, AMD Radeon a Intel Arc s délkou karty a doporučeným zdrojem.' },
  { key: 'ssd', slug: 'ssd-disky', name: 'SSD disky', one: 'SSD disk', icon: 'hard-drive', slot: 'ssd', core: true, intro: 'Konec načítacích obrazovek. Interní SSD M.2 NVMe a SATA podle kapacity a rozhraní.' , seo: 'SSD disky M.2 NVMe i SATA' },
  { key: 'hdd', slug: 'hdd-disky', name: 'HDD disky', one: 'HDD disk', icon: 'database', slot: 'hdd', core: true, intro: 'Velké a levné místo na zálohy, fotky a filmy. Interní pevné disky 3,5" a 2,5".' },
  { key: 'psu', slug: 'napajeci-zdroje', name: 'Napájecí zdroje', one: 'Napájecí zdroj', icon: 'plug-zap', slot: 'psu', core: true, intro: 'Na zdroji se nešetří. Zdroje ATX a SFX podle výkonu, účinnosti a konektorů pro grafiku.' , seo: 'PC zdroje (napájecí zdroje)' },
  { key: 'case', slug: 'pc-skrine', name: 'PC skříně', one: 'PC skříň', icon: 'box', slot: 'case', core: true, intro: 'Domov pro tvoje díly. Skříně s podporovanými formáty desek, maximální délkou grafiky a výškou chladiče.' },
  { key: 'fan', slug: 'ventilatory', name: 'Ventilátory', one: 'Ventilátor', icon: 'wind', slot: 'fan', core: true, intro: 'Víc vzduchu, míň stupňů. Skříňové ventilátory 120 a 140 mm.' },
  { key: 'os', slug: 'operacni-systemy', name: 'Operační systémy', one: 'Operační systém', icon: 'app-window', slot: 'os', core: false, intro: 'Licence operačních systémů.' },
  { key: 'monitor', slug: 'monitory', name: 'Monitory', one: 'Monitor', icon: 'monitor', slot: 'monitor', core: false, intro: 'Ať vidíš, co grafika umí. Monitory podle úhlopříčky, rozlišení a obnovovací frekvence.' , seo: 'Monitory k PC' },
  { key: 'keyboard', slug: 'klavesnice', name: 'Klávesnice', one: 'Klávesnice', icon: 'keyboard', slot: 'keyboard', core: false, intro: 'Klávesnice k počítači, od kancelářských po herní.' , seo: 'Klávesnice k PC' },
  { key: 'mouse', slug: 'mysi', name: 'Myši', one: 'Myš', icon: 'mouse', slot: 'mouse', core: false, intro: 'Myši drátové i bezdrátové, od kanceláře po headshoty.' , seo: 'Myši k PC' },
  { key: 'headset', slug: 'headsety', name: 'Headsety', one: 'Headset', icon: 'headphones', slot: 'headset', core: false, intro: 'Sluchátka s mikrofonem na hraní, Discord i porady.' , seo: 'Sluchátka a headsety k PC' },
];

export const SLOTS: Slot[] = [
  { key: 'cpu', name: 'Procesor', cats: ['cpu'], maxQty: 1, multi: false, required: true },
  { key: 'cooler', name: 'Chladič procesoru', cats: ['cooler', 'aio'], maxQty: 1, multi: false, required: false },
  { key: 'motherboard', name: 'Základní deska', cats: ['motherboard'], maxQty: 1, multi: false, required: true },
  { key: 'ram', name: 'Operační paměť', cats: ['ram'], maxQty: 4, multi: false, required: true },
  { key: 'gpu', name: 'Grafická karta', cats: ['gpu'], maxQty: 1, multi: false, required: false },
  { key: 'ssd', name: 'SSD disk', cats: ['ssd'], maxQty: 4, multi: true, required: false },
  { key: 'hdd', name: 'HDD disk', cats: ['hdd'], maxQty: 4, multi: true, required: false },
  { key: 'psu', name: 'Napájecí zdroj', cats: ['psu'], maxQty: 1, multi: false, required: true },
  { key: 'case', name: 'PC skříň', cats: ['case'], maxQty: 1, multi: false, required: true },
  { key: 'fan', name: 'Ventilátory', cats: ['fan'], maxQty: 10, multi: true, required: false },
  { key: 'os', name: 'Operační systém', cats: ['os'], maxQty: 1, multi: false, required: false },
  { key: 'monitor', name: 'Monitor', cats: ['monitor'], maxQty: 3, multi: true, required: false },
  { key: 'keyboard', name: 'Klávesnice', cats: ['keyboard'], maxQty: 1, multi: false, required: false },
  { key: 'mouse', name: 'Myš', cats: ['mouse'], maxQty: 1, multi: false, required: false },
  { key: 'headset', name: 'Headset', cats: ['headset'], maxQty: 1, multi: false, required: false },
];

export const CAT: Record<CategoryKey, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<CategoryKey, Category>;
export const SLOT: Record<SlotKey, Slot> = Object.fromEntries(SLOTS.map((s) => [s.key, s])) as Record<SlotKey, Slot>;
export const catBySlug = (slug: string): Category | undefined => CATEGORIES.find((c) => c.slug === slug);
export const isCategoryKey = (v: unknown): v is CategoryKey => typeof v === 'string' && (CATEGORY_KEYS as readonly string[]).includes(v);
