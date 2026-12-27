// One ordered list for the article index, the topic backlink and the related tools.
// Keep the original fragment IDs so bookmarks to sections keep working.
export const articleTopics: { id: string; label: string; articles: string[]; links: [string, string][] }[] = [
  {
    id: 'servis',
    label: 'Řešení problémů',
    articles: [
      'pocitac-nejde-zapnout',
      'monitor-bez-signalu',
      'jak-zrychlit-pocitac',
      'jak-vycistit-pocitac',
      'windows-11-pozadavky-tpm',
      'jak-aktualizovat-ovladace-graficke-karty',
      'jak-zjistit-komponenty-v-pc',
      'jak-otestovat-novy-pocitac',
      'jak-pripojit-pc-k-wifi',
      'print-screen-na-pc',
    ],
    links: [
      ['/kompatibilita/', 'Ověření kompatibility dílů'],
      ['/komponenty/operacni-systemy/', 'Operační systémy'],
    ],
  },
  {
    id: 'hry',
    label: 'Hry a FPS',
    articles: [
      'jak-zvysit-fps',
      'pc-na-fortnite',
      'pc-na-minecraft',
      'pc-na-cs2',
      'pc-na-world-of-warcraft',
      'jak-vybrat-herni-pocitac',
      'bottleneck-co-to-je-a-jak-ho-poznat',
      'internet-na-hrani-a-streamovani',
      'vsync-freesync-g-sync',
    ],
    links: [
      ['/herni-pc/', 'PC podle hry a rozpočtu'],
      ['/herni-pc/144-fps/', 'Herní PC na 144 FPS'],
    ],
  },
  {
    id: 'stavba',
    label: 'Stavba a nákup PC',
    articles: [
      'jak-sestavit-pocitac',
      'jak-sestavit-pc-v-konfiguratoru',
      'jak-upgradovat-pc',
      'jak-vybrat-stolni-pocitac',
      'slozit-pc-nebo-koupit-hotove',
      'kolik-stoji-pocitac',
      'jak-nakoupit-pc-po-obchodech',
      'jak-vybrat-mini-pc',
      'herni-notebook-nebo-stolni-pc',
    ],
    links: [
      ['/sestavy/', 'Dnešní ceny sestav'],
      ['/kompatibilita/', 'Ověření dílů před nákupem'],
    ],
  },
  {
    id: 'grafiky',
    label: 'Grafické karty',
    articles: [
      'jak-vybrat-grafickou-kartu',
      'co-je-ray-tracing',
      'kolik-vram-potrebujes',
      'dlss-fsr-a-generovani-snimku',
      'integrovana-vs-dedikovana-grafika',
      'jak-cist-testy-grafickych-karet',
      'externi-graficka-karta-egpu',
      'jak-vymenit-grafickou-kartu',
      'pouzita-graficka-karta-z-bazaru',
      'rtx-4060-vyplati-se-dnes',
      'rtx-5060-a-5060-ti-8-vs-16-gb',
      'teplota-graficke-karty',
    ],
    links: [
      ['/porovnani/', 'Srovnání výkonu grafik'],
      ['/kompatibilita/grafika-a-zdroj/', 'Výběr zdroje ke grafice'],
    ],
  },
  {
    id: 'procesory',
    label: 'Procesory a chlazení',
    articles: [
      'jak-vybrat-procesor',
      'teplota-procesoru',
      'amd-nebo-intel',
      'airflow-pc-ventilatory',
      'vzduchovy-chladic-nebo-aio',
      'teplovodiva-pasta-a-chlazeni',
      'je-ryzen-5-5600-stale-dobra-volba',
    ],
    links: [
      ['/komponenty/procesory/', 'Procesory a jejich ceny'],
      ['/kompatibilita/procesor-a-chladic/', 'Kontrola procesoru a chladiče'],
    ],
  },
  {
    id: 'pameti',
    label: 'Paměti a základní desky',
    articles: [
      'kolik-ram-potrebuji',
      'jak-zapojit-ram',
      'jak-vybrat-zakladni-desku',
      'xmp-a-expo',
      'ddr4-vs-ddr5',
      'am4-vs-am5',
      'rozsireni-ram-v-notebooku',
      'jak-aktualizovat-bios',
    ],
    links: [
      ['/kompatibilita/ram-a-deska/', 'Výběr paměti pro desku'],
      ['/kompatibilita/procesor-a-deska/', 'Kontrola procesoru a desky'],
    ],
  },
  {
    id: 'disky-desky',
    label: 'SSD a pevné disky',
    articles: [
      'klonovani-disku-na-ssd',
      'jak-velky-ssd-disk',
      'novy-disk-se-nezobrazuje',
      'jak-uvolnit-misto-na-disku',
      'm2-ssd-formaty-sloty-a-pcie',
      'ssd-nvme-nebo-sata',
      'zivotnost-ssd',
      'ssd-vs-hdd',
    ],
    links: [
      ['/kompatibilita/ssd-a-deska/', 'Jaký disk pasuje do desky'],
      ['/komponenty/ssd-disky/', 'Porovnání SSD disků'],
    ],
  },
  {
    id: 'monitory',
    label: 'Monitory a obraz',
    articles: [
      'jak-vybrat-monitor',
      'ips-va-nebo-oled',
      'jak-pripojit-dva-monitory',
      'hdmi-vs-displayport',
      'co-je-hdr',
      'jak-pripojit-monitor-k-notebooku',
      'monitor-144-hz-kolik-fps',
    ],
    links: [
      ['/komponenty/monitory/', 'Monitory podle parametrů'],
      ['/komponenty/graficke-karty/', 'Grafické karty'],
    ],
  },
  {
    id: 'prace',
    label: 'Grafika, video a stream',
    articles: ['pc-na-strih-videa', 'pc-na-streamovani', 'pocitac-pro-grafika', 'pc-na-blender'],
    links: [
      ['/komponenty/operacni-pameti/', 'Operační paměti'],
      ['/komponenty/ssd-disky/', 'SSD pro práci s daty'],
    ],
  },
  {
    id: 'napajeni',
    label: 'Skříně a napájení',
    articles: ['spotreba-pc', 'jak-vybrat-zdroj', 'jak-vybrat-pc-skrin', 'jak-vybrat-ups'],
    links: [
      ['/nastroje/kalkulacka-zdroje/', 'Kalkulačka výkonu zdroje'],
      ['/nastroje/kalkulacka-spotreby/', 'Kolik stojí provoz PC'],
    ],
  },
  {
    id: 'periferie',
    label: 'Myši, klávesnice a zvuk',
    articles: ['klavesove-zkratky', 'jak-vybrat-herni-mys', 'jak-vybrat-mechanickou-klavesnici', 'jak-vybrat-herni-sluchatka'],
    links: [
      ['/komponenty/mysi/', 'Myši k PC'],
      ['/komponenty/klavesnice/', 'Klávesnice'],
      ['/komponenty/headsety/', 'Sluchátka s mikrofonem'],
    ],
  },
];

export function articleTopic(slug: string) {
  return articleTopics.find((topic) => topic.articles.includes(slug));
}
