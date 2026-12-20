---
title: "VSync, FreeSync a G-SYNC. Co zapnout při hraní?"
description: "Trhá se obraz při otáčení kamery, nebo hra reaguje se zpožděním? Nauč se rozlišit příčiny a nastavit synchronizaci podle monitoru a grafiky."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-vybrat-stolni-pocitac-1200.webp
  alt: "Pracovní stůl se dvěma monitory a klávesnicí"
  author: "Kampus Production"
  authorUrl: https://www.pexels.com/@kampus
  source: Pexels
  pageUrl: https://www.pexels.com/photo/photo-of-workspace-with-two-monitors-and-keyboard-on-table-8353774/
sources:
  - title: "Intel, synchronizace a odezva hry"
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-fix-input-lag.html"
  - title: "AMD, FreeSync a kompenzace nízké frekvence"
    url: "https://www.amd.com/en/products/graphics/technologies/freesync.html"
  - title: "NVIDIA, zapnutí G-SYNC"
    url: "https://www.nvidia.com/content/Control-Panel-Help/vLatest/en-us/mergedProjects/nvdsp/To_use_variable_refresh_rates.htm"
related: [jak-zvysit-fps, hdmi-vs-displayport, monitor-144-hz-kolik-fps]
---

Při plynulém otočení kamery se svislý okraj dveří uprostřed obrazovky posune o několik pixelů. Tomu se říká tearing. Displej v průběhu jednoho obnovení zobrazil části různých snímků. Pokud se naopak na okamžik zastaví celý obraz, začni měřením doby vykreslování snímků.

## Jak se liší tři možnosti

**VSync** synchronizuje předávání hotových snímků s obnovováním displeje. Dokáže odstranit viditelný zlom v obrazu, v některých situacích ale prodlouží dobu mezi pohybem myši a reakcí na obrazovce.

**FreeSync a G-SYNC** umožňují u podporovaných kombinací měnit frekvenci monitoru podle tempa grafiky. Tento princip se označuje VRR. Funguje v určitém rozsahu frekvencí, který se může u stejného monitoru lišit podle vstupu.

## Co se děje na hranici rozsahu

Vezměme monitor s hypotetickým rozsahem 48 až 144 Hz. Při 80 FPS může displej obnovovat obraz v rytmu hry. Nad 144 FPS už další změnu frekvence nezvládne. Pod spodní hranicí může podporovaná kompenzace LFC snímek zobrazit vícekrát, aby panel zůstal v pracovním rozsahu. Pohyb tím nezíská nové mezikroky.

## Nastavení pro tvoji hru

1. Ve Windows zkontroluj, zda monitor běží na požadované frekvenci. V nabídce monitoru zapni příslušnou volbu Adaptive-Sync nebo FreeSync, pokud ji nabízí.
2. Ověř aktivaci v ovladači grafiky. U G-SYNC zkontroluj, jestli nastavení zahrnuje i režim okna, ve kterém hraješ.
3. Zopakuj průchod stejným místem ve hře. Pokud se obraz trhá při překročení maxima monitoru, vyzkoušej ve hře limit o pár FPS pod jeho horní hranicí.
4. Vyzkoušej změnu VSync zvlášť a porovnej odezvu myši.

Když se hra dál na chvíli zastavuje i hluboko uvnitř rozsahu VRR, projdi [diagnostiku propadů FPS](/poradna/jak-zvysit-fps/).
