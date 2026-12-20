import { FPS } from './fps';
import steam from '../../../data/games/steam-ids.json';

// Selected examples for Windows, first minimum and then recommended. Each row links to the publisher's full listing.
interface Guide {
  cpu: [string, string];
  gpu: [string, string];
  ram: [number, number];
  note: string;
}
const guides: Record<string, Guide> = {
  'cyberpunk-2077': {
    cpu: ['Ryzen 5 1600', 'Ryzen 7 7800X3D'],
    gpu: ['GTX 1060 6 GB', 'RTX 2060 SUPER'],
    ram: [12, 16],
    note: 'Na disku SSD si nech 70 GB. Při porovnávání testů si ověř, zda používají stejné nastavení ray tracingu a škálování obrazu.',
  },
  'call-of-duty-black-ops-7': {
    cpu: ['Ryzen 5 1400', 'Ryzen 5 1600X'],
    gpu: ['GTX 970', 'RTX 3060'],
    ram: [8, 12],
    note: 'Při vydání uváděl obchod 161 GB na SSD. Před instalací zkontroluj volné místo i požadavky na zabezpečení počítače.',
  },
  'battlefield-6': {
    cpu: ['Ryzen 5 2600', 'Ryzen 7 3700X'],
    gpu: ['RTX 2060', 'RTX 3060 Ti'],
    ram: [16, 16],
    note: 'Kromě grafiky a procesoru zkontroluj v počítači TPM 2.0 a UEFI Secure Boot. Hra vyžaduje obě funkce zapnuté.',
  },
  'hogwarts-legacy': {
    cpu: ['Ryzen 5 1400', 'Ryzen 5 3600'],
    gpu: ['GTX 960 4 GB', 'GTX 1080 Ti'],
    ram: [16, 16],
    note: 'Minimum míří na 720p při 30 FPS s nízkými detaily. Pro 1080p při 60 FPS a vysoké detaily počítej i s SSD a 85 GB volného místa.',
  },
  'kingdom-come-deliverance-2': {
    cpu: ['Ryzen 5 2600', 'Ryzen 7 7800X3D'],
    gpu: ['GTX 1060 6 GB', 'RTX 4070'],
    ram: [16, 32],
    note: 'Kingdom Come: Deliverance II vyžaduje SSD se 100 GB volného místa. Mezi minimem a doporučenou konfigurací se kapacita RAM zdvojnásobí.',
  },
  'arc-raiders': {
    cpu: ['Ryzen 5 1600', 'Ryzen 5 3600'],
    gpu: ['GTX 1050 Ti', 'RTX 2070'],
    ram: [12, 16],
    note: 'Pokud už máš 16 GB operační paměti, splňuješ doporučenou kapacitu RAM. Další krok je porovnat grafiku při rozlišení tvého monitoru.',
  },
  'doom-the-dark-ages': {
    cpu: ['Ryzen 7 3700X', 'Ryzen 7 5700X'],
    gpu: ['RTX 2060 SUPER', 'RTX 3080'],
    ram: [16, 32],
    note: 'Počítej s hardwarovým ray tracingem, osmi jádry a šestnácti vlákny procesoru a NVMe SSD se 100 GB místa. Doporučená konfigurace cílí na vysoké detaily ve 1440p.',
  },
  'indiana-jones-great-circle': {
    cpu: ['Ryzen 5 3600', 'Ryzen 7 7700'],
    gpu: ['RTX 2060 SUPER 8 GB', 'RTX 3080 Ti 12 GB'],
    ram: [16, 32],
    note: 'Hra vyžaduje hardwarový ray tracing a SSD se 120 GB místa. Výrobce u doporučené sestavy uvádí nativních 1440p, v testu níže se může používat upscaling.',
  },
  'f1-25': {
    cpu: ['Ryzen 3 1200', 'Ryzen 5 2600X'],
    gpu: ['GTX 1060 6 GB', 'RTX 2070'],
    ram: [8, 16],
    note: 'Příklady platí pro běžný monitor. Pro virtuální realitu nebo ray tracing má F1 25 samostatné požadavky. Pro ray tracing uvádí vydavatel v doporučené třídě například RTX 3070.',
  },
  'resident-evil-requiem': {
    cpu: ['Ryzen 5 3500', 'Ryzen 5 5500'],
    gpu: ['GTX 1660 6 GB', 'RTX 2060 SUPER 8 GB'],
    ram: [16, 16],
    note: 'Doporučených 60 FPS ve Full HD počítá s upscalingem z 720p. Výsledek proto nesrovnávej přímo s testem v nativním rozlišení.',
  },
  'the-last-of-us-part-ii': {
    cpu: ['Ryzen 3 1300X', 'Ryzen 5 3600'],
    gpu: ['GTX 1650', 'RTX 3060'],
    ram: [16, 16],
    note: 'Verze Remastered pro PC vyžaduje SSD a 150 GB volného místa. Obě úrovně požadavků uvádějí 16 GB RAM, rozdíl je hlavně v procesoru a grafice.',
  },
  'warhammer-40k-space-marine-2': {
    cpu: ['Ryzen 5 2600X', 'Ryzen 7 5800X'],
    gpu: ['GTX 1060 6 GB', 'RTX 3070 8 GB'],
    ram: [8, 16],
    note: 'Obě úrovně počítají s SSD a 75 GB místa. Ve Full HD se minimum vztahuje k nízkým detailům při 30 FPS, doporučená sestava k režimu Ultra při 60 FPS.',
  },
};
export const gamePages = FPS.games.flatMap((g) => {
  const req = guides[g.slug];
  const store = steam[g.slug as keyof typeof steam];
  if (!req || !store) return [];
  return [{ ...g, req, href: '/herni-pc/' + g.slug + '/', source: 'https://store.steampowered.com/app/' + store.appid + '/' }];
});
export const gameHref = (slug: string) => gamePages.find((g) => g.slug === slug)?.href;
export const fpsGoals = [60, 90, 120, 144, 165];
export const fpsHref = (goal: number) => '/herni-pc/' + goal + '-fps/';
