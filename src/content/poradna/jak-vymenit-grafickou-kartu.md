---
title: "Jak vyměnit grafickou kartu: postup krok za krokem"
description: "Jak vyměnit grafickou kartu v PC: kontrola zdroje a místa ve skříni, odinstalace ovladačů, vyjmutí staré karty, montáž nové a první spuštění. Bez zbytečných chyb."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/jak-vymenit-grafickou-kartu-1200.webp
  alt: "Grafická karta s podsvícením v pozadí"
  author: "KyoRa Kee"
  authorUrl: https://www.pexels.com/@kyora-kee-1424366
  source: Pexels
  pageUrl: https://www.pexels.com/photo/high-performance-graphics-card-with-led-lights-36644343/
sources:
  - title: "NVIDIA – ovladače GeForce"
    url: https://www.nvidia.com/en-us/drivers/
  - title: "AMD – ovladače Radeon"
    url: https://www.amd.com/en/support/download/drivers.html
  - title: "TechPowerUp – GPU-Z"
    url: https://www.techpowerup.com/gpuz/
related: [jak-vybrat-grafickou-kartu, jak-zjistit-komponenty-v-pc, jak-vybrat-zdroj]
---

Výměna grafiky je nejčastější upgrade a zvládneš ji za půl hodiny. Většina problémů ale vzniká ještě před šroubovákem: karta se nevejde, nebo ji zdroj neutáhne.

## Před nákupem

1. **Zdroj:** výkon a konektory. Výrobce čipu uvádí doporučený zdroj; nové karty často chtějí 16pin 12V-2x6 nebo více 8pin konektorů. Víc v článku [Jak vybrat zdroj](/poradna/jak-vybrat-zdroj/).
2. **Místo ve skříni:** změř volné místo od zadního plechu po přední ventilátory a porovnej s délkou karty. Hlídej i šířku (počet slotů).
3. **Deska:** slot PCIe x16; novější karty fungují i ve starší generaci PCIe, jen s menší propustností. Notebook ani mini PC slot nemají, tam zbývá [externí grafická karta (eGPU)](/poradna/externi-graficka-karta-egpu/).

Co máš v počítači teď, zjistíš podle článku [Jak zjistit komponenty v PC](/poradna/jak-zjistit-komponenty-v-pc/).

## Výměna krok za krokem

1. **Ovladače:** při přechodu mezi NVIDIA a AMD starý ovladač odinstaluj.
2. **Vypni a odpoj** počítač ze zásuvky, chvíli podrž tlačítko napájení, ať se vybijí kondenzátory. Dotkni se kovové části skříně.
3. **Odpoj napájení** staré karty a vyšroubuj šrouby na zadním plechu.
4. **Uvolni západku** slotu PCIe (bývá na konci slotu) a kartu vytáhni rovně nahoru.
5. **Novou kartu** zasuň do slotu, až cvakne západka, přišroubuj ji a zapoj napájení. Těžké karty podepři podpěrou, je-li v balení.
6. **Monitor** zapoj do výstupu na kartě, ne na desce.

## Po spuštění

Nainstaluj aktuální ovladač z webu výrobce ([NVIDIA](https://www.nvidia.com/en-us/drivers/), [AMD](https://www.amd.com/en/support/download/drivers.html)). V GPU-Z zkontroluj, že karta běží na správném PCIe. Pak pusť náročnou hru nebo zátěžový test, viz [Jak otestovat nový počítač](/poradna/jak-otestovat-novy-pocitac/).

Kolik FPS nová karta dá, najdeš v [žebříčku grafik](/nejlepsi-graficke-karty/).

Kartu z bazaru zkontroluj podle [průvodce použitou grafikou](/poradna/pouzita-graficka-karta-z-bazaru/).
