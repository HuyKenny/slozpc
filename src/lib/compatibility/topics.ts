import { CAT, type CategoryKey } from '@/lib/catalog/categories';
import { byCat } from '@/lib/data';
import { candidateStatus, type Part } from './index';
import type { Product } from '@/types/catalog';
import { encodeBuild } from '@/lib/validation/share';

function topic(slug: string, a: CategoryKey, b: CategoryKey, title: string, question: string, steps: string[], guide: string) {
  return { slug, href: '/kompatibilita/' + slug + '/', a, b, title, question, steps, guide: '/poradna/' + guide + '/' };
}
export const topics = [
  topic(
    'procesor-a-deska',
    'cpu',
    'motherboard',
    'Kompatibilita procesoru a základní desky',
    'Stačí stejná patice?',
    [
      'Porovnej označení patice procesoru se socketem desky. AM4 a AM5 nejsou navzájem zaměnitelné.',
      'V seznamu podporovaných procesorů u výrobce desky vyhledej přesný model včetně koncovky. Zkontroluj také revizi desky.',
      'Ověř nejnižší podporovanou verzi BIOSu. Pokud má deska starší verzi, zjisti, zda ji lze aktualizovat bez osazeného procesoru.',
    ],
    'jak-vybrat-zakladni-desku',
  ),
  topic(
    'ram-a-deska',
    'motherboard',
    'ram',
    'Kompatibilita RAM a základní desky',
    'Jak poznat správnou sadu pamětí?',
    [
      'Zjisti generaci paměti z přesného označení desky. Varianta D4 může mít jiné sloty než podobně pojmenovaná deska pro DDR5.',
      'Zkontroluj provedení modulů, počet volných slotů a limit kapacity celé desky. Při rozšíření přičti stávající moduly.',
      'Pro konkrétní rychlost porovnej označení sady se seznamem otestovaných pamětí výrobce. O dosažitelné frekvenci rozhoduje i řadič v procesoru.',
    ],
    'ddr4-vs-ddr5',
  ),
  topic(
    'grafika-a-zdroj',
    'gpu',
    'psu',
    'Jaký zdroj ke grafické kartě',
    'Stačí výkon uvedený u grafiky?',
    [
      'Zkontroluj doporučený výkon zdroje pro přesnou variantu grafiky. Nezaměňuj ho se spotřebou samotné karty.',
      'Spočítej napájecí konektory a ověř typ kabelu v dokumentaci obou dílů. Počet pinů a výkon zdroje jsou dvě odlišné kontroly.',
      'Do konfigurátoru přidej i procesor, disky a ventilátory. Až pak posuzuj rezervu zdroje pro celý počítač.',
    ],
    'jak-vybrat-zdroj',
  ),
  topic(
    'grafika-a-skrin',
    'gpu',
    'case',
    'Vejde se grafická karta do skříně?',
    'Jak změřit prostor pro grafiku?',
    [
      'Ověř délku konkrétní edice grafiky v milimetrech. Dvě karty se stejným čipem mohou mít úplně jiný chladič.',
      'Zkontroluj limit skříně při osazených ventilátorech a předním radiátoru. Při měření odečti překážky, které výrobce do limitu nezahrnul.',
      'Zkontroluj také tloušťku karty, počet volných záslepek a prostor u bočnice pro napájecí kabel. Samotná délka tyto rozměry nepostihuje.',
    ],
    'jak-vybrat-pc-skrin',
  ),
  topic(
    'procesor-a-chladic',
    'cpu',
    'cooler',
    'Jaký chladič vybrat k procesoru',
    'Co ověřit kromě patice?',
    [
      'Zkontroluj montážní sadu v balení pro konkrétní patici. Starší revize chladiče nemusí obsahovat novější držák.',
      'Uvedený chladicí výkon porovnej s TDP procesoru. Pro dlouhé zatížení počítej i s limity spotřeby při boostu.',
      'Změř výšku chladiče vůči bočnici. Vysoké moduly RAM mohou vyžadovat posunutí ventilátoru výš.',
    ],
    'vzduchovy-chladic-nebo-aio',
  ),
  topic(
    'deska-a-skrin',
    'motherboard',
    'case',
    'Kompatibilita desky a PC skříně',
    'Jak vybrat správnou velikost?',
    [
      'U desky najdi formát PCB, například ATX, mATX nebo Mini-ITX. Porovnej ho s výčtem podporovaných formátů skříně.',
      'U širších desek ověř přesnou šířku, polohu průchodek pro kabely a rozložení montážních otvorů.',
      'Před nákupem porovnej porty na čelním panelu s interními konektory desky. Shoda formátu ještě nezajišťuje funkčnost každého portu.',
    ],
    'jak-vybrat-pc-skrin',
  ),
  topic(
    'ssd-a-deska',
    'motherboard',
    'ssd',
    'Jak vybrat SSD k základní desce',
    'Jak zjistit, který slot použít?',
    [
      'Zjisti, zda disk používá M.2 nebo kabel SATA. U M.2 porovnej i rozhraní disku a slotu, například PCIe pro NVMe.',
      'Zkontroluj podporovanou délku modulu. Označení 2280 znamená šířku 22 mm a délku 80 mm.',
      'V manuálu desky ověř, zda osazení druhého M.2 slotu neodpojí jiný port a které sloty podporuje tvůj procesor. Počet slotů sám o sobě nestačí.',
    ],
    'm2-ssd-formaty-sloty-a-pcie',
  ),
];
const asPart = (p: Product): Part => ({ id: p.id, cat: p.cat, name: p.name, specs: p.specs, qty: 1 });
export function examples(t: (typeof topics)[number]) {
  const pool = byCat(t.b).filter((p) => p.offers.length);
  const out = [];
  for (const a of byCat(t.a).filter((p) => p.offers.length)) {
    const build = { [CAT[a.cat].slot]: [asPart(a)] };
    for (const b of pool) {
      const result = candidateStatus(build, CAT[b.cat].slot, asPart(b));
      if (result.status !== 'COMPATIBLE' || !result.checked) continue;
      const key = encodeBuild([a, b].map((p) => ({ slot: CAT[p.cat].slot, id: p.id, qty: 1 })));
      out.push({ a, b, key, checks: result.checked });
      break;
    }
    if (out.length >= 8) break;
  }
  return out;
}
