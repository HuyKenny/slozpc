---
title: "Jak vybrat procesor: patice, jádra, grafika a chlazení"
description: "Jak vybrat procesor do stolního PC: patice a kompatibilita s deskou, kolik jader potřebuješ, co znamenají písmena F, K, X3D a G a kdy dokoupit chladič."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/jak-vybrat-procesor-1200.webp
  alt: "Procesor se zlatými piny zblízka"
  author: "Jimmy Chan"
  authorUrl: https://www.pexels.com/@jimbear
  source: Pexels
  pageUrl: https://www.pexels.com/photo/chipset-computer-cyber-hardware-2105927/
sources:
  - title: "AMD – procesory Ryzen pro stolní počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "AMD – technologie 3D V-Cache"
    url: https://www.amd.com/en/products/processors/technologies/3d-v-cache.html
  - title: "AMD – procesory Ryzen 8000 s integrovanou grafikou"
    url: https://www.amd.com/en/products/processors/desktops/ryzen/8000-series.html
  - title: "Wikipedia – LGA 1851"
    url: https://en.wikipedia.org/wiki/LGA_1851
related: [jak-vybrat-zakladni-desku, ddr4-vs-ddr5, teplovodiva-pasta-a-chlazeni]
---

Procesor určuje, jakou základní desku a jaké paměti můžeš použít. Výběr proto začíná u **patice**, ne u počtu jader.

## Patice a platforma

| Patice | Procesory | Paměti |
|---|---|---|
| AM4 | AMD Ryzen 1000–5000 | DDR4 |
| AM5 | AMD Ryzen 7000, 8000 a 9000 | DDR5 |
| LGA1700 | Intel Core 12.–14. generace | DDR4 nebo DDR5 podle desky |
| LGA1851 | Intel Core Ultra 200S | DDR5 |

Procesor pasuje jen do desky se stejnou paticí. U starších desek může být nutná aktualizace BIOSu pro novější procesory. Seznam podporovaných procesorů zveřejňuje výrobce desky.

## Kolik jader

- **6 jader / 12 vláken** stačí na hry a běžnou práci.
- **8 jader a více** se vyplatí pro střih videa, 3D, streamování při hraní nebo programování s kompilací.
- Ve hrách rozhoduje hlavně výkon jednoho jádra a velikost vyrovnávací paměti. Procesory AMD s označením **X3D** mají navíc vrstvenou paměť cache (3D V-Cache), která ve hrách pomáhá.

## Co znamenají písmena

- **Intel F / KF**: bez integrované grafiky, sestava potřebuje grafickou kartu.
- **Intel K**: odemčený násobič pro přetaktování, potřebuje desku s čipsetem řady Z.
- **AMD G** (například Ryzen 7 8700G): výkonnější integrovaná grafika, počítač zvládne i bez karty.
- **AMD Ryzen 5000** bez písmene G integrovanou grafiku nemají. Ryzen 7000 a 9000 mají základní grafiku (kromě modelů s F), vhodnou pro kancelář.

Rozdíl mezi integrovanou a samostatnou grafikou popisujeme v článku [Integrovaná, nebo dedikovaná grafika](/poradna/integrovana-vs-dedikovana-grafika/).

## Chlazení a TDP

**TDP** napoví, kolik tepla musí chladič odvést. Některé procesory mají chladič v balení (označení BOX s chladičem), jiné ne. Výkonnější modely je vhodné chladit větším věžovým chladičem nebo vodou. Jak správně nanést pastu, popisuje článek [Teplovodivá pasta a chlazení](/poradna/teplovodiva-pasta-a-chlazeni/).

## Shrnutí

1. Vyber platformu (patici) podle rozpočtu a pamětí.
2. Podle použití zvol počet jader.
3. Ověř, jestli potřebuješ integrovanou grafiku a chladič v balení.

Kompatibilitu s deskou a pamětmi zkontroluje [konfigurátor](/konfigurator/).

Starší platformu řeší článek [Je Ryzen 5 5600 pořád dobrá volba?](/poradna/je-ryzen-5-5600-stale-dobra-volba/). Jestli procesor nebrzdí grafiku, ukáže [postup měření bottlenecku](/poradna/bottleneck-co-to-je-a-jak-ho-poznat/).
