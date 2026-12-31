// Short buying guide for the main category pages (SEO + help, Kenny 29. 11. 2026). General, verifiable advice only — no
// prices, no performance numbers (those come from the live catalog or cited sources elsewhere). Links go to our own guides.
import type { CategoryKey } from './categories';

export interface GuideBlock {
  h: string;
  p: string;
}
export interface CategoryGuide {
  title: string;
  blocks: GuideBlock[];
  links: { href: string; label: string }[];
}

export const CATEGORY_GUIDE: Partial<Record<CategoryKey, CategoryGuide>> = {
  cpu: {
    title: 'Jak vybrat procesor',
    blocks: [
      { h: 'Patice rozhoduje o desce', p: 'Procesor pasuje jen do základní desky se stejnou paticí (AM4, AM5, LGA1700, LGA1851). Patice určuje i paměti: AM5 a LGA1851 používají jen DDR5, AM4 jen DDR4, u LGA1700 záleží na konkrétní desce.' },
      { h: 'Jádra, vlákna a herní výkon', p: 'Více jader pomůže při střihu videa, renderování nebo kompilaci. Ve hrách víc rozhoduje výkon na jádro a velikost vyrovnávací paměti; procesory AMD s označením X3D mají navíc vrstvenou paměť cache 3D V-Cache.' },
      { h: 'Integrovaná grafika a chladič', p: 'Intel s písmenem F (např. 14400F) a AMD Ryzen 5000 bez písmene G nemají integrovanou grafiku, sestava pak potřebuje grafickou kartu. Chladič v balení mají jen některé modely; TDP napoví, jak výkonné chlazení je potřeba.' },
    ],
    links: [
      { href: '/poradna/am4-vs-am5/', label: 'Kdy přejít z AM4 na AM5' },
      { href: '/poradna/jak-vybrat-procesor/', label: 'Jak vybrat procesor' },
      { href: '/poradna/je-ryzen-5-5600-stale-dobra-volba/', label: 'Ryzen 5 5600: AM4, nebo AM5?' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, nebo DDR5?' },
    ],
  },
  gpu: {
    title: 'Jak vybrat grafickou kartu',
    blocks: [
      { h: 'Výkon určuje čip', p: 'Karty různých výrobců se stejným čipem (např. GeForce RTX 5070) mají podobný výkon; liší se chladičem, hlučností, délkou a cenou. Proto má každý čip u nás vlastní stránku se všemi kartami a naměřenými FPS.' },
      { h: 'Grafická paměť', p: 'Na Full HD stačí karty s 8 GB, pro vyšší rozlišení a nové hry s vysokými detaily je bezpečnější 12–16 GB. U stejného čipu bývá varianta s větší pamětí dražší.' },
      { h: 'Rozměry a napájení', p: 'Porovnej délku karty s maximální délkou grafiky, kterou uvádí výrobce skříně. Výkonné karty potřebují přídavné napájení (8pin nebo 16pin 12V-2x6) a zdroj s výkonem, který doporučuje výrobce čipu.' },
    ],
    links: [
      { href: '/poradna/co-je-ray-tracing/', label: 'Kdy zapnout ray tracing' },
      { href: '/nejlepsi-graficke-karty/', label: 'Žebříček: cena za FPS' },
      { href: '/poradna/jak-vybrat-grafickou-kartu/', label: 'Jak vybrat grafickou kartu' },
      { href: '/poradna/kolik-vram-potrebujes/', label: 'Kolik VRAM potřebuješ' },
      { href: '/poradna/dlss-fsr-a-generovani-snimku/', label: 'DLSS, FSR a generování snímků' },
      { href: '/poradna/rtx-4060-vyplati-se-dnes/', label: 'RTX 4060: vyplatí se dnes?' },
      { href: '/metodika-fps/', label: 'Naměřená FPS ve hrách' },
      { href: '/nastroje/kalkulacka-zdroje/', label: 'Kalkulačka zdroje' },
    ],
  },
  motherboard: {
    title: 'Jak vybrat základní desku',
    blocks: [
      { h: 'Patice a čipová sada', p: 'Deska musí mít stejnou patici jako procesor. Čipová sada určuje výbavu: počet linek PCIe, portů USB a slotů M.2. U Intelu jde procesor přetaktovat jen na deskách s čipsetem řady Z.' },
      { h: 'Formát a skříň', p: 'ATX je běžná velikost, Micro-ATX (mATX) je menší a levnější, Mini-ITX se vejde do malých skříní, ale má jen dva sloty na paměť. Skříň musí daný formát podporovat.' },
      { h: 'Paměti, disky a připojení', p: 'Deska podporuje buď DDR4, nebo DDR5. Sleduj počet slotů M.2 pro NVMe disky, porty SATA, Wi-Fi a zadní konektory. Pro nejnovější procesory může být nutná aktualizace BIOSu; seznam podporovaných procesorů zveřejňuje výrobce desky.' },
    ],
    links: [
      { href: '/poradna/jak-aktualizovat-bios/', label: 'Jak aktualizovat BIOS' },
      { href: '/poradna/jak-pripojit-pc-k-wifi/', label: 'Jak připojit stolní PC k Wi-Fi' },
      { href: '/poradna/jak-vybrat-zakladni-desku/', label: 'Jak vybrat základní desku' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, nebo DDR5?' },
    ],
  },
  ram: {
    title: 'Jak vybrat operační paměť',
    blocks: [
      { h: 'DDR4, nebo DDR5', p: 'Typ paměti musí odpovídat základní desce, moduly DDR4 a DDR5 mají jiný zářez a nejsou zaměnitelné. Nové platformy AM5 a LGA1851 podporují jen DDR5.' },
      { h: 'Kapacita a počet modulů', p: 'Dva moduly (kit 2 × 8 GB, 2 × 16 GB) běží ve dvoukanálovém režimu, který je rychlejší než jeden modul stejné kapacity. Kolik paměti je potřeba podle použití, rozebíráme v poradně.' },
      { h: 'Rychlost a profily', p: 'Rychlost (MT/s) a časování (CL) se zapnou profilem XMP nebo EXPO v BIOSu; bez něj paměť běží na základní rychlost. Ověř, jakou rychlost podporuje deska i procesor.' },
    ],
    links: [
      { href: '/poradna/jak-zapojit-ram/', label: 'Do kterých slotů zapojit RAM' },
      { href: '/poradna/xmp-a-expo/', label: 'Jak nastavit XMP a EXPO' },
      { href: '/poradna/kolik-ram-potrebuji/', label: 'Kolik RAM potřebuji' },
      { href: '/poradna/ddr4-vs-ddr5/', label: 'DDR4, nebo DDR5?' },
    ],
  },
  ssd: {
    title: 'Jak vybrat SSD disk',
    blocks: [
      { h: 'NVMe, nebo SATA', p: 'Disky M.2 NVMe se zasouvají přímo do desky a jsou výrazně rychlejší než SATA disky ve formátu 2,5", které se připojují kabelem. SATA SSD se hodí jako levné rozšíření starších počítačů.' },
      { h: 'Generace PCIe', p: 'PCIe 4.0 je dnes běžný standard, PCIe 5.0 je rychlejší, ale dražší a víc hřeje. Disk vyšší generace funguje i ve starším slotu, jen pomaleji.' },
      { h: 'Kapacita a slot', p: 'Pro systém a pár her je rozumný základ 1 TB, na větší herní knihovnu 2 TB. Ověř, že deska má volný slot M.2 a podporuje délku disku (nejčastěji 2280).' },
    ],
    links: [
      { href: '/poradna/jak-velky-ssd-disk/', label: 'Jakou kapacitu SSD zvolit' },
      { href: '/poradna/klonovani-disku-na-ssd/', label: 'Jak přenést Windows na SSD' },
      { href: '/poradna/ssd-nvme-nebo-sata/', label: 'SSD: NVMe, nebo SATA?' },
      { href: '/poradna/m2-ssd-formaty-sloty-a-pcie/', label: 'M.2 SSD: formáty a sloty' },
      { href: '/komponenty/ssd-disky/nvme/', label: 'NVMe SSD' },
      { href: '/komponenty/ssd-disky/m-2/', label: 'M.2 SSD' },
      { href: '/komponenty/ssd-disky/sata/', label: 'SATA SSD' },
    ],
  },
  psu: {
    title: 'Jak vybrat napájecí zdroj',
    blocks: [
      { h: 'Výkon s rezervou', p: 'Výkon zdroje odvoď od příkonu procesoru a grafiky a nech si rezervu. Výrobci grafických čipů uvádějí doporučený zdroj pro celou sestavu; náš konfigurátor spotřebu spočítá.' },
      { h: 'Konektory pro grafiku', p: 'Nové karty používají 16pin konektor 12V-2x6 (dříve 12VHPWR), starší a slabší 8pin PCIe. Zdroj s nativním 16pin kabelem se obejde bez redukce.' },
      { h: 'Účinnost, modularita, formát', p: 'Certifikace 80 PLUS (Bronze, Gold, Platinum) udává účinnost. Modulární kabeláž usnadní stavbu. Většina skříní bere zdroj ATX, malé skříně SFX.' },
    ],
    links: [
      { href: '/poradna/spotreba-pc/', label: 'Spotřeba PC v korunách' },
      { href: '/poradna/jak-vybrat-ups/', label: 'Jak vybrat UPS' },
      { href: '/poradna/jak-vybrat-zdroj/', label: 'Jak vybrat zdroj' },
      { href: '/nastroje/kalkulacka-zdroje/', label: 'Kalkulačka zdroje' },
    ],
  },
  case: {
    title: 'Jak vybrat PC skříň',
    blocks: [
      { h: 'Formát desky', p: 'Skříň musí podporovat formát základní desky: do skříně pro ATX se vejde i Micro-ATX a Mini-ITX, opačně to neplatí.' },
      { h: 'Délka grafiky a výška chladiče', p: 'Výrobce skříně uvádí maximální délku grafické karty a výšku chladiče procesoru. Výkonné grafiky často měří přes 300 mm a velké věžové chladiče přes 155 mm.' },
      { h: 'Chlazení a výbava', p: 'Sleduj počet ventilátorů v balení, místo pro radiátory vodního chlazení, prachové filtry a konektory na předním panelu (USB-C).' },
    ],
    links: [{ href: '/poradna/jak-vybrat-pc-skrin/', label: 'Jak vybrat PC skříň' }],
  },
  cooler: {
    title: 'Jak vybrat chladič procesoru',
    blocks: [
      { h: 'Patice a montáž', p: 'Chladič musí podporovat patici procesoru (montážní sady bývají v balení). Na AM5 pasuje většina chladičů pro AM4, protože rozteč úchytů zůstala stejná.' },
      { h: 'Chladicí výkon', p: 'Uváděný chladicí výkon (TDP) by měl odpovídat procesoru s rezervou. Větší chladič se stejným výkonem může běžet tišeji.' },
      { h: 'Výška a skříň', p: 'Velké věžové chladiče mívají kolem 150–170 mm; porovnej výšku s maximem, které uvádí výrobce skříně, a hlídej i vysoké moduly pamětí.' },
    ],
    links: [
      { href: '/poradna/teplota-procesoru/', label: 'Jak měřit teplotu CPU' },
      { href: '/poradna/teplovodiva-pasta-a-chlazeni/', label: 'Teplovodivá pasta a chlazení' },
      { href: '/poradna/vzduchovy-chladic-nebo-aio/', label: 'Vzduch, nebo AIO?' },
    ],
  },
  aio: {
    title: 'Jak vybrat vodní chlazení',
    blocks: [
      { h: 'Velikost radiátoru', p: 'Radiátor 240 mm stačí na většinu procesorů, 360 mm má rezervu pro nejvýkonnější modely. Skříň musí mít pro radiátor místo; výrobce skříně ho uvádí.' },
      { h: 'Patice a výbava', p: 'Ověř podporu patice procesoru a délku hadic. Uzavřené AIO chlazení se neplní ani neudržuje.' },
    ],
    links: [
      { href: '/poradna/teplovodiva-pasta-a-chlazeni/', label: 'Teplovodivá pasta a chlazení' },
      { href: '/poradna/vzduchovy-chladic-nebo-aio/', label: 'Vzduch, nebo AIO?' },
    ],
  },
  fan: {
    title: 'Jak vybrat skříňové ventilátory',
    blocks: [
      { h: 'Velikost a upevnění', p: 'Skříně počítají s ventilátory 120 nebo 140 mm; počet a velikost míst pro ně uvádí výrobce skříně. Stejnou velikost mají i radiátory vodního chlazení, na které se ventilátory také montují.' },
      { h: 'Konektor a řízení', p: 'Ventilátory s 4pin konektorem PWM umí základní deska řídit otáčkami podle teploty, 3pin se reguluje napětím. Zkontroluj, kolik konektorů na ventilátory deska má, případně použij rozbočovač.' },
      { h: 'Průtok a hluk', p: 'Výrobci uvádějí průtok vzduchu a hlučnost v dB(A), ale jen při jejich vlastním měření, proto je srovnávej jen mezi hodnotami od stejného výrobce. Vzduch má ve skříni proudit zepředu dovnitř a nahoře či vzadu ven.' },
    ],
    links: [
      { href: '/poradna/airflow-pc-ventilatory/', label: 'Proudění vzduchu ve skříni' },
      { href: '/poradna/jak-vybrat-pc-skrin/', label: 'Jak vybrat PC skříň' },
      { href: '/poradna/teplota-procesoru/', label: 'Jak měřit teplotu CPU' },
    ],
  },
  hdd: {
    title: 'Jak vybrat pevný disk (HDD)',
    blocks: [
      { h: 'Na co se HDD hodí', p: 'Pevný disk je levnější za gigabajt než SSD, ale pomalejší. Hodí se na zálohy, fotky, filmy a další velká data; operační systém a hry patří na SSD.' },
      { h: 'Formát a rozhraní', p: 'Do stolního PC patří disky 3,5" s rozhraním SATA, notebookové disky mají 2,5". Skříň musí mít pro 3,5" disk pozici a deska volný port SATA.' },
      { h: 'Otáčky, cache a určení', p: 'Běžné disky mají 5400 nebo 7200 otáček za minutu. Disky pro NAS a dohled (např. řady Red, IronWolf, SkyHawk) jsou stavěné na nepřetržitý provoz; výrobce u nich uvádí i dobu záruky.' },
    ],
    links: [
      { href: '/poradna/ssd-vs-hdd/', label: 'SSD, nebo HDD?' },
      { href: '/poradna/jak-velky-ssd-disk/', label: 'Jak velký SSD disk' },
      { href: '/poradna/klonovani-disku-na-ssd/', label: 'Klonování disku na SSD' },
    ],
  },
  monitor: {
    title: 'Jak vybrat monitor',
    blocks: [
      { h: 'Rozlišení a grafika', p: 'Full HD (1920 × 1080) zvládne i levnější grafika, QHD (2560 × 1440) a 4K potřebují výkonnější kartu. Naměřená FPS u grafik ukazují, co karta v daném rozlišení zvládne.' },
      { h: 'Obnovovací frekvence a panel', p: 'Pro hraní se hodí 144 Hz a víc. Panel IPS má věrné barvy, VA vyšší kontrast, OLED nejrychlejší odezvu a dokonalou černou.' },
    ],
    links: [
      { href: '/poradna/jak-vybrat-monitor/', label: 'Jak vybrat monitor k PC' },
      { href: '/poradna/ips-va-nebo-oled/', label: 'IPS, VA nebo OLED' },
      { href: '/komponenty/monitory/herni-144-hz/', label: 'Herní monitory 144 Hz+' },
      { href: '/komponenty/monitory/oled/', label: 'OLED monitory' },
      { href: '/komponenty/monitory/qhd-1440p/', label: 'QHD monitory' },
      { href: '/komponenty/monitory/4k/', label: '4K monitory' },
      { href: '/nejlepsi-graficke-karty/', label: 'Grafika k monitoru: cena za FPS' },
    ],
  },
  keyboard: {
    title: 'Jak vybrat klávesnici',
    blocks: [
      { h: 'Mechanická, membránová, magnetická', p: 'Mechanické spínače mají jasný bod sepnutí a vydrží roky, membránové jsou tišší a levnější. Magnetické (Hall effect) spínače umí nastavit, jak hluboko klávesa sepne, což ocení hráči rychlých her.' },
      { h: 'Velikost', p: 'Plná klávesnice (100 %) má numerickou část. TKL (80 %) ji nemá a myš má víc místa; 75 %, 65 % a 60 % ubírají další klávesy a hodí se na malý stůl.' },
      { h: 'Připojení a rozložení', p: 'Bezdrátové klávesnice používají přijímač 2,4 GHz nebo Bluetooth, na hraní je rychlejší přijímač. Zkontroluj i rozložení kláves (CZ, US) a tvar klávesy Enter.' },
    ],
    links: [
      { href: '/poradna/jak-vybrat-mechanickou-klavesnici/', label: 'Jak vybrat mechanickou klávesnici' },
      { href: '/komponenty/klavesnice/herni/', label: 'Herní klávesnice' },
      { href: '/komponenty/klavesnice/mechanicke/', label: 'Mechanické klávesnice' },
      { href: '/komponenty/klavesnice/bezdratove/', label: 'Bezdrátové klávesnice' },
      { href: '/komponenty/klavesnice/tkl/', label: 'TKL klávesnice' },
    ],
  },
  mouse: {
    title: 'Jak vybrat myš',
    blocks: [
      { h: 'Drátová, nebo bezdrátová', p: 'Bezdrátové myši s přijímačem 2,4 GHz mají odezvu srovnatelnou s kabelem; Bluetooth šetří baterii, ale na hraní je pomalejší. Drátová myš nikdy nepotřebuje nabíjet.' },
      { h: 'Hmotnost a tvar', p: 'Lehké myši (pod 70 g) se hodí na rychlé střílečky. Tvar a úchop (dlaň, prsty, drápek) jsou otázka ruky, proto obchody uvádějí rozměry a hmotnost.' },
    ],
    links: [
      { href: '/poradna/jak-vybrat-herni-mys/', label: 'Jak vybrat herní myš' },
      { href: '/komponenty/mysi/herni/', label: 'Herní myši' },
      { href: '/komponenty/mysi/bezdratove/', label: 'Bezdrátové myši' },
    ],
  },
  headset: {
    title: 'Jak vybrat sluchátka k PC',
    blocks: [
      { h: 'Připojení', p: 'Bezdrátové headsety s přijímačem 2,4 GHz mají nízké zpoždění na hraní, Bluetooth se hodí k telefonu. Kabel 3,5 mm funguje s PC i konzolí bez ovladačů.' },
      { h: 'Konzole', p: 'Ne každý bezdrátový headset funguje s PlayStationem nebo Xboxem; obchod u každého uvádí, pro které platformy je.' },
    ],
    links: [
      { href: '/poradna/jak-vybrat-herni-sluchatka/', label: 'Jak vybrat sluchátka s mikrofonem' },
      { href: '/komponenty/headsety/herni/', label: 'Herní sluchátka' },
      { href: '/komponenty/headsety/bezdratove/', label: 'Bezdrátová sluchátka' },
      { href: '/komponenty/headsety/pro-playstation/', label: 'Headsety pro PlayStation' },
    ],
  },
};
