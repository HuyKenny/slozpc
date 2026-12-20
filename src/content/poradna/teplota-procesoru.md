---
title: "Teplota procesoru při hraní. Kdy už řešit chlazení?"
description: "Najdi teplotní limit svého procesoru, změř chování při běžné práci i ve hře a rozliš krátkou špičku od situace, kdy CPU kvůli teplu zpomaluje."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-sestavit-pocitac-1200.webp
  alt: "Ruka vkládá procesor do patice na základní desce"
  author: "IT services EU"
  authorUrl: https://www.pexels.com/@it-services-eu-9278798
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-touching-the-laptop-hardware-7596370/
sources:
  - title: "Intel, teplotní limity a řízení výkonu procesorů"
    url: "https://www.intel.com/content/www/us/en/support/articles/000005597/processors.html"
  - title: "AMD, specifikace Ryzen 5 7600 a teplotní limit"
    url: "https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-7000-series/amd-ryzen-5-7600.html"
  - title: "AMD Ryzen Master, sledování provozních hodnot"
    url: "https://www.amd.com/en/products/software/ryzen-master.html"
related: [airflow-pc-ventilatory, jak-vycistit-pocitac, teplovodiva-pasta-a-chlazeni]
---

Samotný údaj 90 °C nestačí k rozhodnutí, zda koupit lepší chladič. Záleží na modelu procesoru, délce zátěže i tom, zda se spolu s teplotou mění výkon. Začni přesným názvem CPU včetně písmen na konci.

## Kde zjistit maximální teplotu

Ve specifikaci výrobce hledej údaj Tjunction, Tjmax nebo maximální provozní teplotu. Například u AMD Ryzen 5 7600 uvádí AMD Tjmax **95 °C**. Tento údaj patří konkrétnímu modelu. Používat ho jako hranici pro libovolný procesor by byla chyba.

U senzorů dávej pozor na názvy. Teplota základní desky a interní údaj z procesoru se mohou výrazně lišit. Pro další srovnání si ponech stejný nástroj i stejný senzor. U podporovaných Ryzenů můžeš použít Ryzen Master bez změny nastavení výkonu.

## Malý test ve třech krocích

1. Po spuštění počkej, až doběhnou aktualizace. Zapiš pokojovou teplotu, teplotu CPU a otáčky ventilátoru.
2. Zahraj si stejný úsek hry nebo vyexportuj známý projekt. Poznamenej si špičku i hodnotu po několika minutách souvislé zátěže.
3. Sleduj, jestli při srovnatelné práci klesají takty a zhoršuje se čas výpočtu. Pokud nástroj ukazuje omezení výkonu teplotou, zaznamenej i tento údaj.

Krátký vzestup při načítání hry a trvalé zpomalování při exportu jsou odlišné situace. Pokud se počítač vypíná, další zátěžové testy přeruš.

## Co prověřit před nákupem chladiče

Zkontroluj průchodnost filtrů a funkci ventilátorů. Nastal problém bezprostředně po montáži? Po vypnutí a odpojení počítače ověř podle manuálu uchycení chladiče, připojení ventilátoru a případně čerpadla.

Při výběru náhrady ověř [sadu pro patici procesoru](/kompatibilita/procesor-a-chladic/) a maximální výšku ve skříni. Pokud narazíš na vysoké paměti, může se skutečná výška zvýšit posunutím ventilátoru.
