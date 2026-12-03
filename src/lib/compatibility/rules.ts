// Deterministic compatibility rules. No AI, no guessing: every rule compares concrete spec values and
// returns UNKNOWN when a value it needs is missing. Each rule has unit tests in tests/unit/compatibility.test.ts.
import type { Build, CheckResult, Part, Status } from './types';
import { gpu16pinNeeded, gpu8pinNeeded } from '@/lib/catalog/params';

export interface RuleCtx {
  build: Build;
  one: (slot: keyof Build) => Part | undefined;
  all: (slot: keyof Build) => Part[];
}

export interface Rule {
  id: string;
  title: string;
  run: (ctx: RuleCtx) => CheckResult[];
}

const src = (...ps: Array<Part | undefined>) => [...new Set(ps.flatMap((p) => (p?.src ? [p.src] : [])))];
const r = (rule: Rule, status: Status, message: string, parts: Array<Part | undefined>, advice?: string): CheckResult => ({
  rule: rule.id,
  status,
  title: rule.title,
  message,
  ...(advice ? { advice } : {}),
  parts: parts.flatMap((p) => (p ? [p.id] : [])),
  sources: src(...parts),
});
const unknown = (rule: Rule, what: string, parts: Array<Part | undefined>) =>
  r(rule, 'UNKNOWN', `Chybí údaj: ${what}. Kompatibilitu proto nelze ověřit.`, parts, 'Ověř údaj ve specifikaci výrobce před nákupem.');

const FF_SIZE: Record<string, number> = { ITX: 1, DTX: 2, mATX: 3, ATX: 4, 'E-ATX': 5, CEB: 5, EEB: 6, 'XL-ATX': 6 };
const FF_LABEL: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX', DTX: 'Mini-DTX', CEB: 'SSI-CEB', EEB: 'SSI-EEB', 'XL-ATX': 'XL-ATX' };
export const ffLabel = (f: string) => FF_LABEL[f] ?? f;

/** "AMD Ryzen 9000" -> "ryzen 9000"; "Intel 14. generace" -> "intel 14"; "Ryzen - řada 7000" -> "ryzen 7000"; "Intel Series 2" -> "intel series 2". */
export function genKey(v: string): string | undefined {
  const s = v.toLowerCase();
  let m = s.match(/ryzen[^\d]*(\d{4})/);
  if (m) return `ryzen ${m[1]}`;
  m = s.match(/(\d{1,2})\.\s*generac/);
  if (m) return `intel ${m[1]}`;
  m = s.match(/series\s*(\d)/);
  if (m) return `intel series ${m[1]}`;
  return undefined;
}

export const RULES: Rule[] = [];
const rule = (id: string, title: string, run: (ctx: RuleCtx, self: Rule) => CheckResult[]) => {
  const self: Rule = { id, title, run: (ctx) => run(ctx, self) };
  RULES.push(self);
};

// ---------------------------------------------------------------- CPU × motherboard
rule('cpu-socket', 'Patice procesoru a základní desky', ({ one }, self) => {
  const cpu = one('cpu');
  const mb = one('motherboard');
  if (!cpu || !mb) return [];
  const a = cpu.specs.socket;
  const b = mb.specs.socket;
  if (!a || !b) return [unknown(self, !a ? 'patice procesoru' : 'patice základní desky', [cpu, mb])];
  if (a === b) return [r(self, 'COMPATIBLE', `Procesor i deska mají patici ${a}.`, [cpu, mb])];
  return [r(self, 'INCOMPATIBLE', `Procesor má patici ${a}, deska ${b}. Procesor do desky fyzicky nepasuje.`, [cpu, mb], `Vyber desku s paticí ${a}, nebo procesor pro ${b}.`)];
});

rule('cpu-generation', 'Podpora generace procesoru deskou', ({ one }, self) => {
  const cpu = one('cpu');
  const mb = one('motherboard');
  if (!cpu || !mb || !cpu.specs.socket || cpu.specs.socket !== mb.specs.socket) return [];
  const gen = cpu.specs.cpuGeneration ? genKey(cpu.specs.cpuGeneration) : undefined;
  const list = (mb.specs.cpuGenerations ?? []).map(genKey).filter(Boolean);
  if (!gen || !list.length) return [unknown(self, !gen ? 'generace procesoru' : 'seznam podporovaných generací desky', [cpu, mb])];
  if (list.includes(gen)) return [r(self, 'COMPATIBLE', `Deska uvádí podporu generace ${cpu.specs.cpuGeneration}.`, [cpu, mb])];
  return [
    r(
      self,
      'WARNING',
      `Obchod u desky uvádí podporu generací: ${(mb.specs.cpuGenerations ?? []).join(', ')}. Generace ${cpu.specs.cpuGeneration} v seznamu není.`,
      [cpu, mb],
      'Novější procesory na stejné patici často vyžadují aktualizaci BIOSu. Ověř seznam podporovaných procesorů (CPU support list) na webu výrobce desky.',
    ),
  ];
});

// ---------------------------------------------------------------- Memory
rule('ram-type-board', 'Typ paměti a základní deska', ({ one, all }, self) => {
  const mb = one('motherboard');
  const rams = all('ram');
  if (!mb || !rams.length) return [];
  return rams.map((ram) => {
    const a = ram.specs.memoryType;
    const b = mb.specs.memoryType;
    if (!a || !b) return unknown(self, !a ? 'typ paměti (DDR4/DDR5)' : 'typ paměti podporovaný deskou', [ram, mb]);
    if (a === b) return r(self, 'COMPATIBLE', `Deska i paměť jsou ${a}.`, [ram, mb]);
    return r(self, 'INCOMPATIBLE', `Deska podporuje ${b}, paměť je ${a}. Moduly DDR4 a DDR5 mají jiný klíč a do slotu nepasují.`, [ram, mb], `Vyber paměť ${b}.`);
  });
});

rule('ram-type-cpu', 'Typ paměti a procesor', ({ one, all }, self) => {
  const cpu = one('cpu');
  const rams = all('ram');
  if (!cpu || !rams.length) return [];
  return rams.map((ram) => {
    const a = ram.specs.memoryType;
    const list = cpu.specs.memoryTypes;
    if (!a || !list?.length) return unknown(self, !a ? 'typ paměti' : 'typy pamětí podporované procesorem', [ram, cpu]);
    if (list.includes(a)) return r(self, 'COMPATIBLE', `Procesor podporuje ${list.join(' i ')}.`, [ram, cpu]);
    return r(self, 'INCOMPATIBLE', `Procesor podporuje jen ${list.join(', ')}, paměť je ${a}.`, [ram, cpu], `Vyber paměť ${list.join(' nebo ')}.`);
  });
});

rule('ram-slots', 'Počet paměťových modulů', ({ one, all }, self) => {
  const mb = one('motherboard');
  const rams = all('ram');
  if (!mb || !rams.length) return [];
  const mods = rams.map((x) => (x.specs.ramModules ? x.specs.ramModules * x.qty : undefined));
  if (mods.some((m) => m === undefined)) return [unknown(self, 'počet modulů v balení paměti', [...rams, mb])];
  const n = mods.reduce<number>((a, b) => a + (b ?? 0), 0);
  const slots = mb.specs.memorySlots;
  if (!slots) return [unknown(self, 'počet paměťových slotů desky', [...rams, mb])];
  const out: CheckResult[] = [];
  if (n > slots) out.push(r(self, 'INCOMPATIBLE', `Vybrané paměti mají ${n} modulů, deska má ${slots} sloty.`, [...rams, mb], `Sniž počet modulů na ${slots} nebo zvol kit s většími moduly.`));
  else out.push(r(self, 'COMPATIBLE', `${n} ${n === 1 ? 'modul' : n < 5 ? 'moduly' : 'modulů'} ve ${slots} slotech.`, [...rams, mb]));
  const ddr5 = rams.every((x) => x.specs.memoryType === 'DDR5');
  if (ddr5 && n >= 4)
    out.push(
      r(self, 'WARNING', 'Se čtyřmi moduly DDR5 výrobci desek obvykle uvádějí nižší dosažitelnou frekvenci než se dvěma.', [...rams, mb], 'Pro maximální rychlost zvol kit 2 × větší moduly. Podporované sestavy uvádí seznam QVL výrobce desky.'),
    );
  if (rams.length > 1) out.push(r(self, 'WARNING', 'Kombinuješ různé paměťové sady. Smíšené moduly nemusí běžet na deklarované rychlosti.', rams, 'Pro spolehlivý chod kup jednu sadu s potřebnou kapacitou.'));
  return out;
});

rule('ram-capacity', 'Maximální kapacita paměti', ({ one, all }, self) => {
  const mb = one('motherboard');
  const rams = all('ram');
  if (!mb || !rams.length) return [];
  const caps = rams.map((x) => (x.specs.ramTotalGb ? x.specs.ramTotalGb * x.qty : undefined));
  if (caps.some((c) => c === undefined) || !mb.specs.maxMemoryGb) return [unknown(self, !mb.specs.maxMemoryGb ? 'maximální kapacita RAM desky' : 'kapacita paměti', [...rams, mb])];
  const total = caps.reduce<number>((a, b) => a + (b ?? 0), 0);
  if (total > mb.specs.maxMemoryGb) return [r(self, 'INCOMPATIBLE', `Celkem ${total} GB, deska podporuje nejvýše ${mb.specs.maxMemoryGb} GB.`, [...rams, mb], 'Sniž kapacitu paměti.')];
  return [r(self, 'COMPATIBLE', `Celkem ${total} GB z maximálních ${mb.specs.maxMemoryGb} GB.`, [...rams, mb])];
});

// ---------------------------------------------------------------- Case
rule('board-case', 'Formát základní desky a skříň', ({ one }, self) => {
  const mb = one('motherboard');
  const pc = one('case');
  if (!mb || !pc) return [];
  const f = mb.specs.formFactor;
  const list = pc.specs.caseFormFactors;
  if (!f || !list?.length) return [unknown(self, !f ? 'formát desky' : 'podporované formáty desek skříně', [mb, pc])];
  if (list.includes(f)) return [r(self, 'COMPATIBLE', `Skříň podporuje formát ${ffLabel(f)}.`, [mb, pc])];
  const size = FF_SIZE[f] ?? 99;
  const bigger = list.some((x) => (FF_SIZE[x] ?? 0) > size && size <= FF_SIZE.ATX!);
  if (bigger)
    return [
      r(
        self,
        'WARNING',
        `Skříň výslovně uvádí formáty ${list.map(ffLabel).join(', ')}. ${ffLabel(f)} v seznamu není, ačkoli menší desky se do větších skříní obvykle vejdou.`,
        [mb, pc],
        'Ověř u výrobce skříně, zda má otvory pro distanční sloupky menšího formátu.',
      ),
    ];
  return [r(self, 'INCOMPATIBLE', `Deska ${ffLabel(f)} je větší, než skříň podporuje (${list.map(ffLabel).join(', ')}).`, [mb, pc], 'Vyber větší skříň nebo menší desku.')];
});

rule('gpu-length', 'Délka grafické karty ve skříni', ({ one }, self) => {
  const gpu = one('gpu');
  const pc = one('case');
  if (!gpu || !pc) return [];
  const a = gpu.specs.gpuLengthMm;
  const b = pc.specs.caseMaxGpuMm;
  if (!a || !b) return [unknown(self, !a ? 'délka grafické karty' : 'maximální délka grafiky ve skříni', [gpu, pc])];
  if (a > b) return [r(self, 'INCOMPATIBLE', `Karta je dlouhá ${a} mm, skříň pojme nejvýše ${b} mm.`, [gpu, pc], 'Zvol kratší kartu nebo větší skříň.')];
  if (b - a < 10)
    return [r(self, 'WARNING', `Karta ${a} mm se do skříně (max. ${b} mm) vejde s rezervou jen ${Math.round((b - a) * 10) / 10} mm.`, [gpu, pc], 'Přední ventilátory nebo radiátor mohou volnou délku zkrátit — zkontroluj manuál skříně.')];
  return [r(self, 'COMPATIBLE', `Karta ${a} mm, skříň max. ${b} mm.`, [gpu, pc])];
});

rule('cooler-height', 'Výška chladiče ve skříni', ({ one }, self) => {
  const c = one('cooler');
  const pc = one('case');
  if (!c || !pc || c.specs.coolerType !== 'air') return [];
  const a = c.specs.coolerHeightMm;
  const b = pc.specs.caseMaxCoolerMm;
  if (!a || !b) return [unknown(self, !a ? 'výška chladiče' : 'maximální výška chladiče ve skříni', [c, pc])];
  if (a > b) return [r(self, 'INCOMPATIBLE', `Chladič je vysoký ${a} mm, skříň pojme ${b} mm.`, [c, pc], 'Zvol nižší chladič, vodní chlazení nebo širší skříň.')];
  if (b - a < 5) return [r(self, 'WARNING', `Chladič ${a} mm ve skříni s limitem ${b} mm — rezerva pod 5 mm.`, [c, pc], 'Bočnice s ventilátory nebo kabely mohou prostor zmenšit.')];
  return [r(self, 'COMPATIBLE', `Chladič ${a} mm, skříň max. ${b} mm.`, [c, pc])];
});

rule('aio-radiator', 'Radiátor vodního chlazení ve skříni', ({ one }, self) => {
  const c = one('cooler');
  const pc = one('case');
  if (!c || !pc || c.specs.coolerType !== 'aio') return [];
  const a = c.specs.radiatorMm;
  const list = pc.specs.caseRadiatorsMm;
  if (!a || !list?.length) return [unknown(self, !a ? 'velikost radiátoru' : 'podporované radiátory skříně', [c, pc])];
  if (list.includes(a)) return [r(self, 'COMPATIBLE', `Skříň podporuje radiátor ${a} mm.`, [c, pc])];
  return [r(self, 'INCOMPATIBLE', `Radiátor ${a} mm, skříň uvádí podporu ${list.join(', ')} mm.`, [c, pc], 'Vyber vodní chlazení s podporovaným radiátorem.')];
});

// ---------------------------------------------------------------- Cooling
rule('cooler-socket', 'Patice procesoru a chladič', ({ one }, self) => {
  const cpu = one('cpu');
  const c = one('cooler');
  if (!cpu || !c) return [];
  const a = cpu.specs.socket;
  const list = c.specs.coolerSockets;
  if (!a || !list?.length) return [unknown(self, !a ? 'patice procesoru' : 'podporované patice chladiče', [cpu, c])];
  if (list.includes(a)) return [r(self, 'COMPATIBLE', `Chladič podporuje patici ${a}.`, [cpu, c])];
  return [r(self, 'INCOMPATIBLE', `Chladič uvádí patice ${list.join(', ')}, procesor má ${a}.`, [cpu, c], `Vyber chladič s podporou ${a}, případně ověř u výrobce montážní sadu.`)];
});

rule('cooler-tdp', 'Chladicí výkon', ({ one }, self) => {
  const cpu = one('cpu');
  const c = one('cooler');
  if (!cpu || !c) return [];
  const a = cpu.specs.tdpW;
  const b = c.specs.coolerTdpW;
  if (!a || !b) return [];
  if (b < a) return [r(self, 'WARNING', `Výrobce chladiče uvádí ${b} W, TDP procesoru je ${a} W.`, [cpu, c], 'Procesor může při zátěži snižovat takty. Zvaž výkonnější chladič.')];
  return [r(self, 'COMPATIBLE', `Chladič ${b} W pro procesor s TDP ${a} W.`, [cpu, c])];
});

rule('cpu-cooler-missing', 'Chlazení procesoru', ({ one }, self) => {
  const cpu = one('cpu');
  if (!cpu || one('cooler')) return [];
  const inc = cpu.specs.coolerIncluded;
  if (inc === true) return [r(self, 'COMPATIBLE', 'Procesor se dodává s chladičem v balení.', [cpu])];
  if (inc === false) return [r(self, 'WARNING', 'Procesor se prodává bez chladiče a v sestavě žádný chladič není.', [cpu], 'Přidej chladič procesoru nebo vodní chlazení.')];
  return [unknown(self, 'zda je v balení procesoru chladič', [cpu])];
});

// ---------------------------------------------------------------- Graphics output
rule('display-output', 'Grafický výstup', ({ one }, self) => {
  const cpu = one('cpu');
  if (!cpu || one('gpu')) return [];
  const ig = cpu.specs.igpu;
  if (ig === true) return [r(self, 'COMPATIBLE', `Bez grafické karty použiješ integrovanou grafiku procesoru${cpu.specs.igpuName ? ` (${cpu.specs.igpuName})` : ''}.`, [cpu])];
  if (ig === false) return [r(self, 'INCOMPATIBLE', 'Procesor nemá integrovanou grafiku a v sestavě chybí grafická karta — počítač nebude mít obraz.', [cpu], 'Přidej grafickou kartu nebo zvol procesor s integrovanou grafikou.')];
  return [unknown(self, 'zda má procesor integrovanou grafiku', [cpu])];
});

// ---------------------------------------------------------------- Power
rule('psu-gpu-recommended', 'Doporučený zdroj pro grafickou kartu', ({ one }, self) => {
  const gpu = one('gpu');
  const psu = one('psu');
  if (!gpu || !psu) return [];
  const need = gpu.specs.gpuRecommendedPsuW;
  const have = psu.specs.psuW;
  if (!need || !have) return [unknown(self, !have ? 'výkon zdroje' : 'doporučený zdroj grafické karty', [gpu, psu])];
  if (have >= need) return [r(self, 'COMPATIBLE', `Zdroj ${have} W, výrobce karty doporučuje ${need} W.`, [gpu, psu])];
  return [r(self, 'WARNING', `Zdroj ${have} W je slabší než doporučení výrobce karty (${need} W).`, [gpu, psu], `Zvol zdroj alespoň ${need} W.`)];
});

rule('psu-connectors', 'Napájecí konektory grafické karty', ({ one }, self) => {
  const gpu = one('gpu');
  const psu = one('psu');
  if (!gpu || !psu) return [];
  const power = gpu.specs.gpuPower;
  if (!power) return [unknown(self, 'napájecí konektory grafické karty', [gpu, psu])];
  if (power === 'none') return [r(self, 'COMPATIBLE', 'Karta nevyžaduje přídavné napájení.', [gpu, psu])];
  const n16 = gpu16pinNeeded(power) ?? 0;
  const n8 = gpu8pinNeeded(power) ?? 0;
  const p16 = psu.specs.psu16pin;
  const p8 = psu.specs.psu8pin;
  if (n16 > 0) {
    if (p16 === undefined && p8 === undefined) return [unknown(self, 'konektory zdroje', [gpu, psu])];
    if ((p16 ?? 0) >= n16) return [r(self, 'COMPATIBLE', `Karta potřebuje ${n16}× 16pin (12V-2x6/12VHPWR), zdroj ho má.`, [gpu, psu])];
    const viaAdapter = power.match(/\((\d)x8pin\)/i);
    const need8 = viaAdapter?.[1] ? Number(viaAdapter[1]) * n16 : undefined;
    if (need8 && (p8 ?? 0) >= need8)
      return [r(self, 'WARNING', `Zdroj nemá konektor 16pin. Karta jde připojit redukcí z ${need8}× 8pin (zdroj jich má ${p8}).`, [gpu, psu], 'Redukce bývá v balení karty; ověř to. Spolehlivější je zdroj s nativním 12V-2x6.')];
    return [r(self, 'INCOMPATIBLE', `Karta potřebuje 16pin konektor, zdroj nemá 16pin ani dost 8pin konektorů (${p8 ?? 0}).`, [gpu, psu], 'Zvol zdroj ATX 3.x s konektorem 12V-2x6.')];
  }
  if (n8 > 0) {
    if (p8 === undefined) return [unknown(self, 'počet PCIe 6+2pin konektorů zdroje', [gpu, psu])];
    if (p8 >= n8) return [r(self, 'COMPATIBLE', `Karta potřebuje ${n8}× PCIe 8pin, zdroj má ${p8}.`, [gpu, psu])];
    return [r(self, 'INCOMPATIBLE', `Karta potřebuje ${n8}× PCIe 8pin, zdroj má jen ${p8}.`, [gpu, psu], 'Zvol zdroj s dostatkem PCIe konektorů.')];
  }
  return [unknown(self, 'počet napájecích konektorů karty', [gpu, psu])];
});

rule('psu-length', 'Délka zdroje ve skříni', ({ one }, self) => {
  const psu = one('psu');
  const pc = one('case');
  if (!psu || !pc) return [];
  const a = psu.specs.psuLengthMm;
  const b = pc.specs.caseMaxPsuMm;
  if (!a || !b) return [];
  if (a > b) return [r(self, 'INCOMPATIBLE', `Zdroj je dlouhý ${a} mm, skříň pojme ${b} mm.`, [psu, pc], 'Zvol kratší zdroj nebo větší skříň.')];
  return [r(self, 'COMPATIBLE', `Zdroj ${a} mm, skříň max. ${b} mm.`, [psu, pc])];
});

rule('psu-format', 'Formát zdroje', ({ one }, self) => {
  const psu = one('psu');
  const pc = one('case');
  if (!psu || !pc) return [];
  const f = psu.specs.psuFormat;
  if (!f) return [unknown(self, 'formát zdroje', [psu, pc])];
  if (/^SFX/.test(f) && pc.specs.caseFormFactors?.includes('ATX'))
    return [r(self, 'WARNING', 'Zdroj SFX ve skříni pro ATX zdroje potřebuje přechodový rámeček.', [psu, pc], 'Ověř, zda je rámeček v balení zdroje nebo skříně.')];
  return [];
});

// ---------------------------------------------------------------- Storage
const isM2 = (p: Part) => /^M\.2/i.test(p.specs.storageFormat ?? '');
const isSata = (p: Part) => /SATA/i.test(p.specs.storageInterface ?? '') && !isM2(p);

rule('storage-m2', 'Sloty M.2', ({ one, all }, self) => {
  const mb = one('motherboard');
  const drives = [...all('ssd'), ...all('hdd')];
  if (!mb || !drives.length) return [];
  // a hard disk is never M.2, so only a drive of unknown format that could be an SSD blocks the check
  if (all('ssd').some((d) => !d.specs.storageFormat)) return [unknown(self, 'formát disku', [...drives, mb])];
  const n = drives.filter(isM2).reduce((a, d) => a + d.qty, 0);
  if (!n) return [];
  const slots = mb.specs.m2Slots;
  if (slots === undefined) return [unknown(self, 'počet slotů M.2 desky', [...drives, mb])];
  if (n > slots) return [r(self, 'INCOMPATIBLE', `Disků M.2: ${n}, deska má ${slots} ${slots === 1 ? 'slot' : 'sloty'} M.2.`, [...drives.filter(isM2), mb], 'Uber disk M.2, nebo použij SATA disk či rozšiřující kartu.')];
  return [r(self, 'COMPATIBLE', `Disků M.2: ${n} z ${slots} slotů.`, [...drives.filter(isM2), mb])];
});

rule('storage-sata', 'Porty SATA', ({ one, all }, self) => {
  const mb = one('motherboard');
  const drives = [...all('ssd'), ...all('hdd')].filter(isSata);
  if (!mb || !drives.length) return [];
  const n = drives.reduce((a, d) => a + d.qty, 0);
  const ports = mb.specs.sataPorts;
  if (ports === undefined) return [unknown(self, 'počet portů SATA desky', [...drives, mb])];
  if (n > ports) return [r(self, 'INCOMPATIBLE', `Disků SATA: ${n}, deska má ${ports} portů SATA.`, [...drives, mb], 'Sniž počet SATA disků nebo přidej řadič.')];
  return [r(self, 'COMPATIBLE', `Disků SATA: ${n} z ${ports} portů.`, [...drives, mb])];
});
