---
title: "Jak zvýšit FPS ve hrách a zjistit, co brzdí počítač"
description: "Změř propady během stejné herní scény. Podle reakce na nižší rozlišení, dohled a limit snímků poznáš, kam má smysl investovat."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-otestovat-novy-pocitac-1200.webp
  alt: "Dva monitory s grafy a nástroji na pracovním stole"
  author: "Jakub Zerdzicki"
  authorUrl: https://www.pexels.com/@jakubzerdzicki
  source: Pexels
  pageUrl: https://www.pexels.com/photo/professional-video-editing-studio-setup-39694504/
sources:
  - title: "Steam, měření výkonu a rozlišení generovaných snímků"
    url: "https://help.steampowered.com/en/faqs/view/3462-CD4C-36BD-5767"
  - title: "Intel, hledání příčin nízkých FPS"
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-fix-your-low-frame-rate.html"
  - title: "AMD, záznam výkonu během hraní"
    url: "https://www.amd.com/en/resources/support-articles/faqs/DH3-038.html"
related: [vsync-freesync-g-sync, jak-aktualizovat-ovladace-graficke-karty, bottleneck-co-to-je-a-jak-ho-poznat]
---

Nejprve si vyber konkrétní problém. Chceš víc snímků při míření, nebo odstranit krátké záseky při průchodu městem? V prvním případě tě zajímá rychlost vykreslování. Ve druhém může průměr za celou minutu problém úplně skrýt.

## Udělej si opakovatelný test

Načti uloženou pozici a projdi stejnou trasu dvakrát. První průchod nech na načtení scény. Při dalším sleduj FPS a graf doby snímku v nástroji hry nebo ovladače. Ve Steamu můžeš v nastavení překrytí ve hře zapnout sledování výkonu.

Při rovnoměrných 60 FPS připadá na snímek asi 16,7 ms. Když se jeden připravuje 80 ms, uvidíš trhnutí i při pěkném průměru. Poznamenej si, **kde se špička opakuje**. U podporovaných her rozlišuj skutečně vykreslené a dodatečně generované snímky.

## Změň vždy jedinou položku

1. Ověř, zda se počítadlo nezastaví přesně na nastaveném limitu. Pro srovnání krátce vypni omezovač i [vertikální synchronizaci](/poradna/vsync-freesync-g-sync/).
2. Sniž interní rozlišení při zachování stejného výstupu. Pokud se hra zrychlí, vrať původní hodnotu a postupně vyzkoušej levnější odrazy, stíny nebo upscaling.
3. Když rozlišení téměř nic nezmění, zkrať dohled nebo sniž hustotu davů. Sleduj vytížení jednotlivých vláken procesoru. Celkový průměr může zakrýt jedno přetížené vlákno.

## Když se výkon zhoršuje postupně

Porovnej stejnou trasu po startu a po delším hraní. Klesají při stejné zátěži takty a zároveň roste [teplota grafiky](/poradna/teplota-graficke-karty/)? Prověř chlazení. U občasných záseků zkontroluj i paměť a činnost disku.

Nakonec zopakuj měření s běžným limitem FPS. Pokud klesly špičky a ovládání ti vyhovuje, máš dobrý důvod odložit nákup nového dílu.
