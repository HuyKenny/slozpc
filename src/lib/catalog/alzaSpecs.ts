// Parameters of an Alza feed item, read LITERALLY from its category path and from the labelled spec block at the end of its
// description ("AMD B550 Čipset  AMD AM4 Socket  ATX Formát  DDR4 Typ paměti  4× Počet slotů RAM"). The feed has no parameter fields.
// Nothing is guessed: a value that is not stated stays undefined (compatibility then reports UNKNOWN). Descriptions are read, never stored.
import type { CategoryKey } from './categories';
import { pathParts } from './classify';
import { normFormFactor, normSocket } from './params';
import type { Specs } from '@/types/catalog';

const sp = (s: string) => s.replace(/ | /g, ' ').replace(/\s+/g, ' ');
const nz = (n: string) => Number(n.replace(/\s/g, '').replace(',', '.'));
const first = (re: RegExp, s: string) => re.exec(s)?.slice(1);
/** a number is kept only inside a physically sensible range: a mis-parsed value is dropped, never stored */
const within = (n: number, lo: number, hi: number) => (Number.isFinite(n) && n >= lo && n <= hi ? n : undefined);
const uniq = <T>(a: T[]) => [...new Set(a)];

/** CPU socket from a series node of the Alza path. Only series that exist on exactly one socket. */
const SERIES_SOCKET: Array<[RegExp, string]> = [
  [/ryzen (7000|8000|9000)/, 'AM5'],
  [/ryzen (3000|5000)/, 'AM4'],
  [/arrow lake/, 'LGA1851'],
];

/** Memory type is a fact of the platform for these sockets (AMD AM4 = DDR4 only; AM5 and Intel LGA1851 = DDR5 only). */
export const PLATFORM_MEMORY: Record<string, 'DDR4' | 'DDR5'> = { AM4: 'DDR4', AM5: 'DDR5', LGA1851: 'DDR5' };

const SOCKETS_IN_TEXT = /\b(AM[45]|sTR5|TR5|LGA ?\d{4}|11(?:50|51|55|56)|1200|1700|1851)\b/gi;

/** Sockets named in the sentence(s) of a description that talk about sockets/patice. */
function socketsFrom(desc: string): string[] {
  const out = new Set<string>();
  for (const sentence of desc.split(/(?<=[.!?])\s+/)) {
    if (!/\b(socket|sockety|socketu|socketů|patic|lga)/i.test(sentence)) continue;
    for (const m of sentence.matchAll(SOCKETS_IN_TEXT)) {
      const raw = m[1]!.toUpperCase().replace(/\s/g, '');
      const s = /^\d{4}$/.test(raw) ? `LGA${raw}` : raw === 'TR5' ? 'sTR5' : raw === 'STR5' ? 'sTR5' : raw;
      if (/^(AM[45]|sTR5|LGA\d{4})$/.test(s)) out.add(s);
    }
  }
  return [...out];
}

const FORMATS = '(?:E-?ATX|XL-?ATX|micro[ -]?ATX|m-?ATX|ATX|mini[ -]?ITX|m-?ITX|ITX)';
const normFF = (raw: string) => {
  const r = raw.toLowerCase().replace(/[\s-]+/g, ' ').trim();
  return normFormFactor(r === 'mitx' || r === 'm itx' ? 'mini itx' : r);
};

/** Board formats a case states it fits, from the sentence that talks about motherboards. */
function caseFormatsFrom(desc: string): string[] {
  const out = new Set<string>();
  for (const sentence of desc.split(/(?<=[.!?])\s+/)) {
    if (!/(základní desk|motherboard|desek|desky|desku|desce)/i.test(sentence)) continue;
    // parenthesised aliases ("mATX (Micro ATX)") repeat the value before them
    for (const m of sentence.replace(/\([^)]*\)/g, ' ').matchAll(new RegExp(`\\b${FORMATS}\\b`, 'gi'))) {
      const f = normFF(m[0]);
      if (f) out.add(f);
    }
  }
  return [...out];
}

export function alzaSpecs(cat: CategoryKey, path: string, title: string, rawDescription: string): Specs {
  const parts = pathParts(path);
  const d = sp(rawDescription);
  const s: Specs = {};
  const set = <K extends keyof Specs>(k: K, v: Specs[K] | undefined) => {
    if (v !== undefined && !(Array.isArray(v) && v.length === 0)) s[k] = v;
  };
  const nameFold = title.toLowerCase();

  switch (cat) {
    case 'motherboard': {
      const sock = parts.find((x) => /^socket /.test(x));
      set('socket', sock ? normSocket(sock.replace(/^socket /, '')) : undefined);
      const t = first(/\b((?:AMD|Intel)\s?(?:AM[45]|sTR5|TR5|\d{4}))\s+Socket\b/i, d)?.[0];
      if (!s.socket && t) set('socket', normSocket(t));
      const chip = first(/\b(?:AMD|Intel)\s+([A-Z]\d{3}[A-Z]?|WRX\d{2}|TRX\d{2})\s+Čipset\b/i, d)?.[0];
      set('chipset', chip ? chip.toUpperCase() : (parts[parts.length - 1]?.toUpperCase().match(/^[A-Z]\d{3}$/) ? parts[parts.length - 1]!.toUpperCase() : undefined));
      const ff = first(new RegExp(`\\b(${FORMATS})(?:\\s\\([^)]*\\))?\\s+Formát\\b`, 'i'), d)?.[0];
      if (ff) set('formFactor', normFF(ff));
      const mt = first(/\b(DDR[45])\s+Typ paměti\b/i, d)?.[0]?.toUpperCase();
      if (mt === 'DDR4' || mt === 'DDR5') set('memoryType', mt);
      else if (s.socket && PLATFORM_MEMORY[s.socket]) set('memoryType', PLATFORM_MEMORY[s.socket]);
      const slots = first(/\b(\d)\s?[×x]\s+Počet slotů RAM\b/i, d)?.[0];
      set('memorySlots', slots ? Number(slots) : undefined);
      const mx = first(/\bkapacit\w+\s+(?:paměti\s+)?(?:až|do)\s+(\d{2,3})\s?GB/i, d)?.[0];
      if (mx && [32, 48, 64, 96, 128, 192, 256, 384, 512].includes(Number(mx))) set('maxMemoryGb', Number(mx));
      break;
    }
    case 'gpu': {
      const pcie = first(/\bPCIe\s?([2-5])\.0\s?x\d+\s+Rozhraní sběrnice(?!\w)/i, d)?.[0];
      set('gpuPcie', pcie ? `PCI Express ${pcie}.0` : undefined);
      // power connector label ("3x 8-pin Přídavné napájení"): only a single connector type is read, mixed sets stay unknown
      const pw = first(/(?:^|\s)((?:\d\s?[x×]\s?)?(?:6\+2|6|8|16)[- ]?pin(?:\s?\+\s?(?:\d\s?[x×]\s?)?(?:6\+2|6|8|16)[- ]?pin)*|Není)\s+Přídavné napájení(?!\w)/i, d)?.[0];
      if (pw && /^není$/i.test(pw)) set('gpuPower', 'none');
      else if (pw && !/\+\s?(?:\d\s?[x×]\s?)?\d/.test(pw.replace(/6\+2/g, '62'))) {
        const m = pw.match(/^(?:(\d)\s?[x×]\s?)?(6\+2|6|8|16)/);
        if (m) set('gpuPower', `${m[1] ?? 1}x ${m[2] === '6+2' ? '8' : m[2]}pin`);
      }
      break;
    }
    case 'cpu': {
      const series = parts.join(' / ');
      for (const [re, sock] of SERIES_SOCKET) if (re.test(series)) set('socket', sock);
      if (!s.socket) {
        const t = first(/\b(?:AMD\s+)?(AM[45]|sTR5)\s+Socket\b/i, d)?.[0] ?? first(/\bIntel\s+(\d{4})\s+Socket\b/i, d)?.[0];
        set('socket', t ? normSocket(/^\d{4}$/.test(t) ? `LGA${t}` : t) : undefined);
      }
      const cv = first(/\b(\d{1,3})\s?\/\s?(\d{1,3})\s+Počet jader/i, d);
      if (cv) {
        set('cores', Number(cv[0]));
        set('threads', Number(cv[1]));
      }
      const tdp = first(/\b(\d{2,3})\s?W\s+(?:Tepelný výkon|TDP)\b/i, d)?.[0] ?? first(/\bTDP\s+(?:je\s+|činí\s+|dělá\s+)?(\d{2,3})\s?W\b/i, d)?.[0] ?? first(/\bTepelný výkon procesoru činí (?:pouze\s+)?(\d{2,3})\s?W\b/i, d)?.[0];
      set('tdpW', tdp ? within(Number(tdp), 15, 400) : undefined);
      // integrated graphics only when the text says the processor has them; absence of the sentence proves nothing
      if (/integrovan\w+\s+grafick/i.test(d) && !/(bez|nemá|neobsahuje)\s+(?:\w+\s+)?integrovan\w+\s+grafik/i.test(d)) set('igpu', true);
      if (s.socket && PLATFORM_MEMORY[s.socket]) set('memoryTypes', [PLATFORM_MEMORY[s.socket]!]);
      break;
    }
    case 'case': {
      set('caseFormFactors', caseFormatsFrom(d));
      const g = first(/\b(\d{3,4})\s?mm\s+Maximální délka grafické karty\b/i, d)?.[0];
      set('caseMaxGpuMm', g ? Number(g) : undefined);
      const c = first(/\b(\d{2,3})\s?mm\s+Max\. výška chladiče CPU\b/i, d)?.[0];
      set('caseMaxCoolerMm', c ? Number(c) : undefined);
      const fans = first(/\b(\d{1,2})\s?[×x]\s+Počet osazených ventilátorů(?!\w)/i, d)?.[0];
      set('caseFansIncluded', fans ? within(Number(fans), 0, 12) : undefined);
      break;
    }
    case 'cooler': {
      set('coolerType', 'air');
      set('coolerSockets', socketsFrom(d));
      // cooling capacity stated as "230 W TDP" (the cooler's own figure, not a processor)
      const tdp = first(/\b(\d{2,3})\s?W\s+TDP\b/i, d)?.[0] ?? first(/\bTDP\s+(?:až\s+)?(?:do\s+)?(\d{2,3})\s?W\b/i, d)?.[0];
      set('coolerTdpW', tdp ? within(Number(tdp), 30, 500) : undefined);
      // height only from a sentence that says it is the cooler's height ("výška chladiče činí 133 mm"); "A × B × C mm" dimensions are ambiguous
      const h = first(/\bvýšk\w*\s+chladiče[^.\d]{0,25}(\d{2,3})\s?mm/i, d)?.[0];
      set('coolerHeightMm', h ? within(Number(h), 40, 200) : undefined);
      break;
    }
    case 'aio': {
      set('coolerSockets', socketsFrom(d));
      break;
    }
    case 'psu': {
      const w = first(/\b(\d{3,4})\s?W\s+Výkon\b/i, d)?.[0];
      set('psuW', w ? Number(w) : undefined);
      const f = first(/\b(ATX|SFX-?L|SFX|TFX|Flex ATX)\s+Formát\b/i, d)?.[0];
      set('psuFormat', f ? f.toUpperCase().replace(/\s+/g, '-') : undefined);
      // efficiency tier and modularity as the product text states them (exactly one tier / one class mentioned, otherwise unknown)
      const tiers = uniq([...d.matchAll(/80\s?PLUS\s(Bronze|Silver|Gold|Platinum|Titanium)/gi)].map((m) => m[1]!.toLowerCase()));
      if (tiers.length === 1) set('psuEfficiency', `80 PLUS ${tiers[0]![0]!.toUpperCase()}${tiers[0]!.slice(1)}`);
      const mod = uniq([
        ...(/\bPlně\s+modul/i.test(d) ? ['Plně (Full-modular)'] : []),
        ...(/\b(?:Semi|Částečně)[- ]?modul/i.test(d) ? ['Částečně (Semi-modular)'] : []),
        ...(/\bnemodul/i.test(d) ? ['Ne'] : []),
      ]);
      if (mod.length === 1) set('psuModular', mod[0]);
      break;
    }
    case 'ssd':
    case 'hdd': {
      const cap = first(/\b(\d{1,3}(?:[ .,]\d{3})?|\d{1,2}[.,]\d)\s?(GB|TB)\s+Kapacita\b/i, d);
      if (cap) set('capacityGb', Math.round(nz(cap[0]!) * (cap[1]!.toUpperCase() === 'TB' ? 1000 : 1)));
      const itf = first(/\b((?:NVMe\s?)?PCIe\s?(?:Gen\s?)?[345](?:\.0)?(?:\s?[x×]\d)?(?:\s?NVMe)?|NVMe|SATA\s?(?:III|3)?|M\.2 SATA)\s+Rozhraní(?!\w)/i, d)?.[0];
      if (itf) {
        const gen = itf.match(/PCIe\s?(?:Gen\s?)?([345])/i)?.[1];
        set('storageInterface', /m\.2 sata/i.test(itf) ? 'M.2 SATA' : /nvme|pcie/i.test(itf) ? (gen ? `NVMe PCIe ${gen}.0` : 'NVMe') : 'SATA');
      }
      const fmt = first(/\b(2[.,]5"|3[.,]5"|M\.2(?:\s?2280|\s?2230|\s?2242)?|mSATA)\s+Formát\b/i, d)?.[0];
      if (fmt) set('storageFormat', /^m\.2/i.test(fmt) ? fmt.replace(/\s/g, ' ').replace(/^m\.2$/i, 'M.2').replace(/^M\.2\s?/i, 'M.2 ') : /msata/i.test(fmt) ? 'mSATA' : fmt.startsWith('2') ? '2.5"' : '3.5"');
      if (cat === 'ssd') {
        const num = (x: string | undefined) => (x ? within(Number(x.replace(/\s/g, '')), 100, 15000) : undefined);
        const lab = num(first(/\b(\d[\d ]{2,5}?)\s?(?:\/\s?\d[\d ]{2,5}\s?)?MB\/s\s+Rychlost čtení(?!\w)/i, d)?.[0]);
        const pro = num(first(/(?<!\w)čtení\s+(?:až\s+)?(\d[\d ]{2,5}?)\s?MB\/s/i, d)?.[0]);
        // two statements that disagree = unknown
        if (lab !== undefined && (pro === undefined || pro === lab)) set('readMbs', lab);
        else if (lab === undefined && pro !== undefined) set('readMbs', pro);
      }
      break;
    }
    case 'fan': {
      const mm = first(/\b(80|92|120|140|200)\s?mm\b/i, nameFold) ?? first(/\b(80|92|120|140|200)\s?mm\s+Velikost\b/i, d);
      set('fanMm', mm ? Number(mm[0]) : undefined);
      break;
    }
    default:
      break;
  }
  return s;
}
