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
    why: 'Procesor rozhoduje o patici, a tím i o tom, jakou základní desku a jaké paměti můžete použít. Proto ho vybíráme jako první.',
    lookAt: [
      'Patice (AM5, AM4, LGA1700, LGA1851) — deska musí mít stejnou.',
      'Počet jader — víc jader pomáhá při střihu videa, 3D a programování.',
      'Integrovaná grafika — bez ní potřebujete grafickou kartu.',
      'Chladič v balení — když chybí, přidáte ho v kroku Chladič.',
    ],
    tip: 'Pro hraní obvykle stačí šest až osm jader, peníze se víc vyplatí dát do grafické karty.',
    article: { href: '/poradna/jak-vybrat-procesor/', label: 'Jak vybrat procesor' },
  },
  {
    slot: 'motherboard',
    title: 'Základní deska',
    icon: 'motherboard',
    why: 'Deska propojuje všechny díly. Musí mít stejnou patici jako procesor a určuje typ pamětí (DDR4, nebo DDR5), počet disků M.2 i velikost skříně.',
    lookAt: [
      'Patice a čipová sada — nabízíme jen desky, které k procesoru pasují.',
      'Formát: ATX (velká), Micro-ATX (střední), Mini-ITX (malá skříň).',
      'Typ paměti DDR4, nebo DDR5 — rozhoduje o ceně pamětí.',
      'Wi-Fi a počet slotů M.2, pokud je potřebujete.',
    ],
    tip: 'Novější procesor na starší desce může potřebovat aktualizaci BIOSu — konfigurátor vás upozorní.',
    article: { href: '/poradna/jak-vybrat-zakladni-desku/', label: 'Jak vybrat základní desku' },
  },
  {
    slot: 'ram',
    title: 'Operační paměť',
    icon: 'ram',
    why: 'Paměť drží data běžících programů. Když dojde, počítač se zpomalí. Typ (DDR4/DDR5) musí sedět s deskou.',
    lookAt: [
      'Kapacita — 16 GB pro kancelář a hry, 32 GB pro střih, 3D a vývoj.',
      'Sada dvou modulů (2 × 8 GB, 2 × 16 GB) využije dvoukanálový režim.',
      'Rychlost (MT/s) a profil XMP/EXPO se zapíná v BIOSu.',
    ],
    tip: 'Kupte rovnou jednu sadu s potřebnou kapacitou — míchané moduly nemusí běžet na plné rychlosti.',
    article: { href: '/poradna/kolik-ram-potrebuji/', label: 'Kolik RAM potřebuji' },
  },
  {
    slot: 'gpu',
    title: 'Grafická karta',
    icon: 'gpu',
    why: 'Grafická karta kreslí obraz. Pro hraní a střih videa je to nejdražší a nejdůležitější díl, pro kancelář ji často nepotřebujete.',
    lookAt: [
      'Grafická paměť (VRAM) — pro Full HD 8 GB, pro QHD 12 GB, pro 4K 16 GB a víc.',
      'Délka karty — musí se vejít do skříně (hlídáme v kroku Skříň).',
      'Napájecí konektory a doporučený zdroj od výrobce.',
    ],
    tip: 'Pokud má procesor integrovanou grafiku a nehrajete, tento krok můžete přeskočit.',
    optional: true,
    article: { href: '/poradna/jak-vybrat-grafickou-kartu/', label: 'Jak vybrat grafickou kartu' },
  },
  {
    slot: 'ssd',
    title: 'Disk',
    icon: 'ssd',
    why: 'Na disku je systém, programy a vaše data. Rychlý SSD disk M.2 NVMe zkrátí start počítače i načítání.',
    lookAt: [
      'Kapacita — 1 TB je rozumný základ, pro hry a video 2 TB.',
      'M.2 NVMe je rychlejší než SATA; deska musí mít volný slot M.2.',
    ],
    tip: 'Na zálohy a archiv můžete přidat levnější HDD disk.',
    article: { href: '/poradna/ssd-nvme-nebo-sata/', label: 'SSD: NVMe, nebo SATA?' },
  },
  {
    slot: 'cooler',
    title: 'Chladič procesoru',
    icon: 'cooler',
    why: 'Chladič odvádí teplo z procesoru. Některé procesory ho mají v balení, jiné ne.',
    lookAt: [
      'Podporovaná patice procesoru.',
      'Chladicí výkon (TDP) alespoň jako TDP procesoru — s rezervou bude tišší.',
      'Výška chladiče — musí se vejít do skříně.',
    ],
    tip: 'Má-li procesor chladič v balení, krok můžete přeskočit. Pro tichý počítač vyberte chladič s rezervou výkonu.',
    article: { href: '/poradna/teplovodiva-pasta-a-chlazeni/', label: 'Pasta a chlazení procesoru' },
    optional: true,
  },
  {
    slot: 'psu',
    title: 'Napájecí zdroj',
    icon: 'psu',
    why: 'Zdroj napájí celý počítač. Slabý zdroj nebo zdroj bez správných konektorů znamená nestabilitu, nebo počítač vůbec nezapojíte.',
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
    why: 'Skříň musí pojmout desku, grafickou kartu, chladič i zdroj. Nabízíme jen skříně, do kterých se vaše díly podle rozměrů vejdou.',
    lookAt: [
      'Podporovaný formát desky.',
      'Maximální délka grafiky a výška chladiče.',
      'Počet ventilátorů v balení — lepší proudění vzduchu.',
    ],
    article: { href: '/poradna/jak-vybrat-pc-skrin/', label: 'Jak vybrat PC skříň' },
  },
];

/** Optional extras after the core steps. */
export const EXTRA_SLOTS: SlotKey[] = ['hdd', 'fan', 'monitor', 'keyboard', 'mouse', 'headset', 'os'];

export const PURPOSE_INFO: Record<string, { label: string; text: string; img: string }> = {
  office: { label: 'Kancelář', text: 'Dokumenty, tabulky, prohlížeč, videohovory', img: 'office' },
  study: { label: 'Studium', text: 'Úkoly, online výuka, lehčí programy', img: 'study' },
  gaming: { label: 'Hraní', text: 'Hry ve Full HD, QHD nebo 4K', img: 'gaming' },
  streaming: { label: 'Streamování', text: 'Hraní a vysílání zároveň', img: 'streaming' },
  video: { label: 'Střih videa', text: 'Střih, barvy, export videa', img: 'video' },
  '3d': { label: '3D modelování', text: 'Modelování, rendering, CAD', img: '3d' },
  dev: { label: 'Programování', text: 'Vývoj, kontejnery, virtuální stroje', img: 'dev' },
  server: { label: 'Domácí server', text: 'Zálohy, NAS, média, nízká spotřeba', img: 'server' },
  ai: { label: 'Lokální AI', text: 'Spouštění modelů na vlastní grafice', img: 'ai' },
};
