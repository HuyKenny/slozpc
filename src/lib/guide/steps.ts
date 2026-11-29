// Content of the build guide steps: why the part matters and what to look at. Factual, short, no performance promises.
// Used by the guide island (client) and by the static assembly guide page.
import type { SlotKey } from '@/lib/catalog/categories';

export interface GuideStep {
  slot: SlotKey;
  title: string;
  icon: string; // /images/categories/<icon>.webp
  why: string;
  lookAt: string[];
  tip?: string;
  article?: { href: string; label: string };
  optional?: boolean;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    slot: 'cpu',
    title: 'Procesor',
    icon: 'cpu',
    why: 'Procesor je mozek mašiny a zároveň rozhoduje o patici. Ta určí, jakou desku a jaké paměti můžeš použít. Proto začínáme tady.',
    lookAt: [
      'Patice (AM5, AM4, LGA1700, LGA1851) — deska musí mít stejnou.',
      'Počet jader — víc jader pomáhá při střihu videa, 3D a programování.',
      'Integrovaná grafika — bez ní potřebuješ grafickou kartu, jinak monitor zůstane černý.',
      'Chladič v balení — když chybí, přidáš ho v kroku Chladič.',
    ],
    tip: 'Na hraní obvykle stačí šest až osm jader. Ušetřené peníze dej do grafiky, ta dělá FPS.',
    article: { href: '/poradna/jak-vybrat-procesor/', label: 'Jak vybrat procesor' },
  },
  {
    slot: 'motherboard',
    title: 'Základní deska',
    icon: 'motherboard',
    why: 'Deska je páteř, do které se všechno zapojí. Musí mít stejnou patici jako procesor a určuje typ pamětí (DDR4, nebo DDR5), počet disků M.2 i velikost skříně.',
    lookAt: [
      'Patice a čipová sada — nabízíme jen desky, které k procesoru pasují.',
      'Formát: ATX (velká), Micro-ATX (střední), Mini-ITX (malá skříň).',
      'Typ paměti DDR4, nebo DDR5 — rozhoduje i o tom, kolik dáš za paměti.',
      'Wi-Fi a počet slotů M.2, pokud je potřebuješ.',
    ],
    tip: 'Novější procesor na starší desce může chtít aktualizaci BIOSu. Upozorníme tě dřív, než to zjistíš černou obrazovkou.',
    article: { href: '/poradna/jak-vybrat-zakladni-desku/', label: 'Jak vybrat základní desku' },
  },
  {
    slot: 'ram',
    title: 'Operační paměť',
    icon: 'ram',
    why: 'RAM je pracovní stůl počítače. Když dojde, všechno se začne sekat. Typ (DDR4, nebo DDR5) musí sedět s deskou.',
    lookAt: [
      'Kapacita — 16 GB pro kancelář a hry, 32 GB pro střih, 3D a vývoj.',
      'Sada dvou modulů (2 × 8 GB, 2 × 16 GB) využije dvoukanálový režim.',
      'Rychlost (MT/s) a profil XMP/EXPO se zapíná v BIOSu.',
    ],
    tip: 'Kup rovnou jednu sadu s potřebnou kapacitou. Míchané moduly nemusí běžet na plnou rychlost.',
    article: { href: '/poradna/kolik-ram-potrebuji/', label: 'Kolik RAM potřebuji' },
  },
  {
    slot: 'gpu',
    title: 'Grafická karta',
    icon: 'gpu',
    why: 'Grafika kreslí obraz a ve hrách dělá FPS. Na hraní a střih videa je to nejdražší a nejdůležitější díl, na kancelář ji často vůbec nepotřebuješ.',
    lookAt: [
      'Grafická paměť (VRAM) — pro Full HD 8 GB, pro QHD 12 GB, pro 4K 16 GB a víc.',
      'Délka karty — musí se vejít do skříně (hlídáme v kroku Skříň).',
      'Napájecí konektory a doporučený zdroj od výrobce.',
    ],
    tip: 'Když má procesor integrovanou grafiku a nehraješ, klidně tenhle krok přeskoč.',
    optional: true,
    article: { href: '/poradna/jak-vybrat-grafickou-kartu/', label: 'Jak vybrat grafickou kartu' },
  },
  {
    slot: 'ssd',
    title: 'Disk',
    icon: 'ssd',
    why: 'Na disku je systém, hry i tvoje data. Rychlé SSD M.2 NVMe zkrátí start počítače i načítací obrazovky.',
    lookAt: [
      'Kapacita — 1 TB je rozumný základ, pro hry a video 2 TB.',
      'M.2 NVMe je rychlejší než SATA; deska musí mít volný slot M.2.',
    ],
    tip: 'Na zálohy a archiv fotek můžeš přidat levnější HDD.',
    article: { href: '/poradna/ssd-nvme-nebo-sata/', label: 'SSD: NVMe, nebo SATA?' },
  },
  {
    slot: 'cooler',
    title: 'Chladič procesoru',
    icon: 'cooler',
    why: 'Chladič drží procesor v klidu. Některé procesory ho mají v krabici, jiné ne.',
    lookAt: [
      'Podporovaná patice procesoru.',
      'Chladicí výkon (TDP) alespoň jako TDP procesoru — s rezervou bude tišší.',
      'Výška chladiče — musí se vejít do skříně.',
    ],
    tip: 'Když má procesor chladič v balení, krok přeskoč. Chceš tichou mašinu? Vezmi chladič s rezervou výkonu.',
    article: { href: '/poradna/teplovodiva-pasta-a-chlazeni/', label: 'Pasta a chlazení procesoru' },
    optional: true,
  },
  {
    slot: 'psu',
    title: 'Napájecí zdroj',
    icon: 'psu',
    why: 'Na zdroji se nešetří. Slabý zdroj nebo zdroj bez správných konektorů znamená pády ve hrách, nebo grafiku vůbec nezapojíš.',
    lookAt: [
      'Výkon — počítáme odhad spotřeby a doporučení výrobce grafiky.',
      'Konektory pro grafickou kartu (8pin, 16pin 12V-2x6).',
      'Účinnost 80 PLUS — Gold a lepší znamená méně tepla a nižší spotřebu.',
    ],
    article: { href: '/poradna/jak-vybrat-zdroj/', label: 'Jak vybrat zdroj' },
  },
  {
    slot: 'case',
    title: 'Skříň',
    icon: 'case',
    why: 'Skříň musí pojmout desku, grafiku, chladič i zdroj. Ukazujeme jen skříně, do kterých se tvoje díly podle rozměrů vejdou.',
    lookAt: [
      'Podporovaný formát desky.',
      'Maximální délka grafiky a výška chladiče.',
      'Počet ventilátorů v balení — čím líp proudí vzduch, tím tišší a chladnější mašina.',
    ],
    article: { href: '/poradna/jak-vybrat-pc-skrin/', label: 'Jak vybrat PC skříň' },
  },
];

/** Optional extras after the core steps. */
export const EXTRA_SLOTS: SlotKey[] = ['hdd', 'fan', 'monitor', 'keyboard', 'mouse', 'headset', 'os'];

export const PURPOSE_INFO: Record<string, { label: string; text: string; img: string }> = {
  office: { label: 'Kancelář', text: 'Tabulky, maily, videohovory', img: 'office' },
  study: { label: 'Studium', text: 'Úkoly, výuka, lehčí programy', img: 'study' },
  gaming: { label: 'Hraní', text: 'Full HD, QHD nebo 4K', img: 'gaming' },
  streaming: { label: 'Streamování', text: 'Hraješ a vysíláš zároveň', img: 'streaming' },
  video: { label: 'Střih videa', text: 'Střih, barvy, rychlý export', img: 'video' },
  '3d': { label: '3D modelování', text: 'Modelování, rendering, CAD', img: '3d' },
  dev: { label: 'Programování', text: 'Kód, kontejnery, virtuálky', img: 'dev' },
  server: { label: 'Domácí server', text: 'Zálohy, NAS, filmy, nízká spotřeba', img: 'server' },
  ai: { label: 'Lokální AI', text: 'Modely na vlastní grafice', img: 'ai' },
};
