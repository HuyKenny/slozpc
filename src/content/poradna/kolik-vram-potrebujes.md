---
title: "Kolik VRAM potřebuješ: 8, 12, nebo 16 GB u grafiky"
description: "Kolik grafické paměti (VRAM) potřebuje grafická karta na hry v 1080p, 1440p a 4K. Co jsme zjistili z naměřených FPS a proč 8 GB může být u nových her málo."
published: "2026-11-30"
updated: "2026-12-20"
image:
  src: /images/poradna/kolik-vram-potrebujes-1200.webp
  alt: "Paměťové čipy DRAM na zelené desce s plošnými spoji"
  author: "Adriano Ponte Abreu"
  authorUrl: https://www.pexels.com/@adriano-ponte-abreu-2162631677
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-sk-hynix-dram-chips-on-circuit-board-38361204/
sources:
  - title: "Wikipedia – Video random-access memory"
    url: https://en.wikipedia.org/wiki/Video_random-access_memory
  - title: "ComputerBase – test grafik 2026 (RTX 5070, RTX 4070, RX 9070 GRE)"
    url: https://www.computerbase.de/artikel/grafikkarten/nvidia-geforce-amd-radeon-benchmark-test-2026.97097/
  - title: "ComputerBase – grafiky do 300 eur (RTX 5060, RTX 4060, RX 9060 XT 8 GB)"
    url: https://www.computerbase.de/artikel/grafikkarten/rtx-5060-rtx-4060-rtx-3060-rx-7600-b580-rx-9060-xt-test.97078/
related: [jak-vybrat-grafickou-kartu, dlss-fsr-a-generovani-snimku, jak-vybrat-herni-pocitac, integrovana-vs-dedikovana-grafika, rtx-5060-a-5060-ti-8-vs-16-gb]
---

Grafická paměť ([VRAM](/slovnik/vram/)) je rychlé úložiště přímo na grafické kartě. Drží v sobě textury, modely a další data, která se právě vykreslují. Když paměti nestačí, hra musí data dotahovat z běžné paměti RAM nebo disku a snímky se začnou sekat, nebo hra spadne.

Často se hledá „kolik VRAM stačí“. Jednoduchou odpověď ale žádný výrobce ani test neslibuje, protože záleží na hře, nastavení textur a rozlišení. Tady je, co z toho víme jistě a co jsme viděli v testech, ze kterých čerpáme.

## Co spotřebu paměti zvyšuje

- **Kvalita textur.** Nastavení Ultra nahrává do paměti nejpodrobnější textury.
- **Rozlišení.** Vyšší rozlišení potřebuje víc paměti na snímkové buffery. Rozdíl mezi 1080p a 4K je znatelný.
- **Ray tracing.** Počítání odrazů a světla si žádá další datové struktury.
- **Upscaling.** Hra se vykresluje v nižším rozlišení, což zátěž snižuje. Víc o funkcích v článku [DLSS, FSR a generování snímků](/poradna/dlss-fsr-a-generovani-snimku/).

Co paměť zvyšuje málo: samotná šířka sběrnice nebo rychlost chodu karty. Víc paměti také **nezrychlí** kartu, která má dostatek VRAM. Přínos nastane jen tam, kde by jinak došlo místo. Jak to vypadá v praxi u karet s 16 a 12 GB, ukazuje [RTX 5060 Ti vs. RTX 5070](/komponenty/graficke-karty/srovnani/rtx-5060-ti-vs-rtx-5070/).

Pokud na kartě také tvoříš 3D grafiku, změř využití paměti v nejnáročnějším záběru svého projektu. Jak nastavit výpočet přes GPU a vyhodnotit testovací scénu, ukazuje [výběr počítače pro Blender](/poradna/pc-na-blender/).

## Co jsme viděli v testech

V datech, která používáme pro naše FPS tabulky, se nejvíc ukázala paměť v jedné hře: Indiana Jones and the Great Circle (běh s ray tracingem).

- **8 GB karty** (GeForce RTX 4060, RTX 5060, RTX 5050, Radeon RX 9060 XT 8 GB) hrály tuto hru v testu ComputerBase na 1080p s **texturami Medium**, protože s vyššími by jim paměť nestačila. U RTX 5060 Ti s 8 GB jsme výsledek kvůli stejnému důvodu do tabulek nezařadili, test ji spouštěl se sníženými texturami.
- **12 GB karty** (GeForce RTX 5070, RTX 4070, Radeon RX 9070 GRE) v téže hře ve 4K naměřily jen **1 FPS** a RTX 4070 spadla i s nízkými texturami. Ve vyšším rozlišení pak 12 GB v této hře nestačilo.

To neznamená, že 8 GB je „málo na všechno“ ani že 12 GB je málo obecně. Znamená to, že **v nejnáročnějších hrách s ray tracingem a vysokými texturami** už paměť rozhoduje. V ostatních hrách z našeho testu 8GB karty běžely bez poznámky.

## Orientační pravidlo pro výběr

Bez slibování čísel, která nikdo neměřil: jde o rovnováhu mezi rozlišením a náročností her, které hraješ.

1. **1080p a lehčí hry (e-sport, starší tituly):** 8 GB zvládá většinu her, ale u nových her počítej s tím, že textury budeš muset snížit.
2. **1440p a nové hry:** vyplatí se model s větší pamětí nebo varianta stejné karty s víc VRAM. Pro tento případ stojí za pozornost, že některé čipy existují ve dvou provedeních (8 GB a 16 GB).
3. **4K nebo ray tracing na vysoké detaily:** paměť by neměla být to, na čem šetříš.

Dej si pozor na to, že **stejný název karty může mít dvě verze s různou pamětí**. U nás se karta spáruje s naměřenými FPS jen tehdy, když sedí čip i velikost VRAM, a v seznamech to uvádíme zvlášť (například „RTX 5060 Ti 8 GB“ a „16 GB“).

## Jak zjistit, kolik paměti hra bere

Ve Windows otevři **Správce úloh** (Ctrl + Shift + Esc), záložka Výkon, GPU. Najdeš tam **vyhrazenou paměť GPU**. Pokud je při hře pořád plná a snímky skáčou, paměť je úzké místo. Aktuální čísla ale vždy vztahuj ke konkrétní hře a nastavení, ne k obecnému tvrzení.

## Co s tím při koupi

- Porovnej ve [žebříčku grafik](/nejlepsi-graficke-karty/) kartu se stejným čipem a různou pamětí a podívej se na poznámky u her.
- Zkontroluj, že karta se vejde do skříně a zdroj na ni stačí. [Konfigurátor](/konfigurator/) to hlídá.
- Pokud máš starší monitor 1080p a hraješ nenáročné hry, nehoň se za nejvíc VRAM. Peníze ti pomohou víc u procesoru, SSD nebo RAM.

Základy výběru karty najdeš v článku [Jak vybrat grafickou kartu](/poradna/jak-vybrat-grafickou-kartu/), nabídky v [katalogu grafických karet](/komponenty/graficke-karty/).
