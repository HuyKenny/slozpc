---
title: "Teplota grafické karty a hotspot. Co sledovat při hraní"
description: "Proč grafika ukazuje dvě různé teploty a ventilátory se někdy netočí? Změř chování karty ve hře a zjisti, kdy má smysl řešit chlazení."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/bottleneck-co-to-je-a-jak-ho-poznat-1200.webp
  alt: "Detail počítače s grafickou kartou a vodním chlazením"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-computer-with-a-fan-and-water-cooling-system-27350790/
sources:
  - title: "AMD, názvy senzorů a záznam výkonu grafiky"
    url: "https://www.amd.com/en/resources/support-articles/faqs/DH3-038.html"
  - title: "ASUS, podmínky zastavení ventilátorů grafické karty"
    url: "https://www.asus.com/us/support/faq/1016128/"
  - title: "Noctua, proudění vzduchu kolem komponent"
    url: "https://www.noctua.at/en/support/faqs/airflow-guide-fundamentals"
related: [airflow-pc-ventilatory, jak-vycistit-pocitac, jak-otestovat-novy-pocitac]
---

V jednom okně vidíš teplotu GPU, ve druhém vyšší údaj označený **Hotspot** nebo **Junction**. Oba mohou být správně. Hotspot sleduje nejteplejší měřené místo čipu, zatímco běžná teplota GPU popisuje jiný údaj. Paměti karty mohou mít ještě vlastní senzor.

## Která čísla si zapsat

U podporovaných karet Radeon otevři v AMD Software část s metrikami výkonu. Vyber dostupné údaje o teplotě GPU, junction, otáčkách ventilátorů, vytížení, frekvenci a příkonu. Pokud některá položka chybí, nenahrazuj ji hodnotou jiného snímače.

Spusť uloženou pozici ve hře a několik minut se pohybuj stejným úsekem. Poznamenej si také rozlišení, limit FPS a přibližnou teplotu místnosti. Při dalším měření zachovej nastavení. Porovnání neomezeného menu s hraním při omezených FPS může být zavádějící.

## Ventilátory stojí i po zapnutí

Řada modelů má při malé zátěži pasivní režim. Podmínky spuštění se liší podle konkrétní karty. V dokumentaci hledej například označení 0dB nebo Zero RPM. Po skončení hry mohou ventilátory ještě chvíli běžet, i když už teplota výrazně klesla.

Pokud teplota při hraní soustavně roste a ventilátory se ani za podmínek uvedených výrobcem nerozběhnou, zátěž ukonči. Za chodu se jich nedotýkej.

## Kdy začít u skříně

Zhoršily se výsledky po přidání předního radiátoru nebo přesunutí počítače pod stůl? Prověř [přívod chladného vzduchu](/poradna/airflow-pc-ventilatory/) a zanesení filtrů. Stejná teplota při výrazně vyšších otáčkách může také ukazovat na horší podmínky.

Při opakovaných pádech nebo obrazových chybách si ulož záznam senzorů a verzi ovladače pro servis. Samotný rozdíl mezi hotspotem a teplotou GPU nestačí jako důvod k rozebrání karty.
