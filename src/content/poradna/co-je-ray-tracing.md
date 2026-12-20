---
title: "Co je ray tracing a kdy ve hře zapnout path tracing"
description: "Na odrazech ve skle a světle z okna poznáš rozdíl mezi běžnou grafikou a sledováním paprsků. Vyzkoušej si, co má cenu zapnout."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/kolik-stoji-pocitac-1200.webp
  alt: "Otevřený herní počítač s grafickou kartou a vodním chlazením"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/high-performance-gaming-pc-build-interior-view-33644890/
sources:
  - title: "NVIDIA Developer, princip sledování paprsků"
    url: "https://developer.nvidia.com/discover/ray-tracing"
  - title: "NVIDIA, plné sledování paprsků v Cyberpunku 2077"
    url: "https://www.nvidia.com/en-us/geforce/news/gfecnt/20234/cyberpunk-2077-ray-tracing-overdrive-update-launches-april-11/"
  - title: "NVIDIA Research, rekonstrukce obrazu a generování snímků"
    url: "https://research.nvidia.com/labs/adlr/projects/dlss4/"
related: [dlss-fsr-a-generovani-snimku, jak-zvysit-fps, kolik-vram-potrebujes]
---

Představ si výlohu, ve které má být vidět auto stojící za tebou. Běžný efekt odrazů počítaný z obrazu na monitoru o něm nemá dost informací. Jakmile auto zmizí ze záběru, může zmizet i z odrazu. **Ray tracing** umí při hledání odrazu pracovat také s geometrií mimo záběr.

## Co přesně se ve hře mění

Vývojáři mohou paprsky použít zvlášť pro odrazy, stíny nebo nepřímé osvětlení. Zbytek obrazu přitom vzniká tradičním způsobem. Dvě hry se zapnutou volbou RT proto mohou vypadat rozdílně a mít úplně jiné nároky.

Path tracing sleduje cesty světla přes více odrazů. V místnosti s červenou podlahou může světlo z okna po odrazu zabarvit i spodní část bílé stěny. Herní režimy s plným sledováním paprsků musí z omezeného počtu vzorků dopočítat čistý obraz.

## Jak rozdíl vyzkoušet během pěti minut

* Ulož si pozici před výlohou, kaluží nebo vstupem do tmavého interiéru. Zachovej počasí, denní dobu i rozlišení.
* Zapni jen odrazy a pomalu otáčej kamerou. Sleduj okraje obrazu a stabilitu drobných detailů v pohybu.
* Pokud to hra dovoluje, porovnej zvlášť nepřímé osvětlení. U každé varianty zkontroluj [dobu vykreslení snímku](/poradna/jak-zvysit-fps/) a odezvu myši.

## Čemu dát přednost při nízkém výkonu

Vyber efekt, kterého sis při běžné hře opravdu všiml. U příběhové hry v nočních ulicích to mohou být odrazy. V rychlém závodě můžeš ocenit spíš plynulý pohyb.

[Rekonstrukce z nižšího rozlišení a generování snímků](/poradna/dlss-fsr-a-generovani-snimku/) fungují odlišně. Při porovnání grafik vždy ověř, které z těchto funkcí měl autor testu zapnuté.
