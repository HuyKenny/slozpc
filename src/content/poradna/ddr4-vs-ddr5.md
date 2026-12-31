---
title: "DDR4 vs. DDR5: rozdíly a kompatibilita"
description: "DDR4 vs. DDR5: proč nejde DDR5 zasunout do desky pro DDR4, které platformy podporují který typ a co znamenají profily XMP a EXPO. Co se vyplatí dnes."
published: "2026-11-28"
updated: "2026-11-28"
image:
  src: /images/poradna/ddr4-vs-ddr5-1200.webp
  alt: "Dva moduly paměti DDR5 na žlutém pozadí"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/t-force-delta-rgb-ddr5-ram-on-yellow-background-31993524/
sources:
  - title: "JEDEC – standardy pamětí DDR4 (JESD79-4) a DDR5 (JESD79-5)"
    url: https://www.jedec.org/
  - title: "AMD – procesory Ryzen pro stolní počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "Intel – databáze specifikací procesorů (ARK)"
    url: https://www.intel.com/content/www/us/en/ark.html
related: [kolik-ram-potrebuji, jak-sestavit-pocitac]
---

DDR4 a DDR5 jsou dvě generace operačních pamětí definované standardy organizace JEDEC. Pro stavbu počítače je nejdůležitější jedna věc: **nejsou vzájemně zaměnitelné**.

## Fyzicky nepasují

Moduly DDR4 i DDR5 pro stolní počítače mají 288 kontaktů, ale zářez v liště je na jiném místě. Paměť DDR5 proto do slotu pro DDR4 nezasuneš a naopak. Typ pamětí určuje základní deska — v parametrech desky hledej „Typ paměti“.

## Které platformy podporují který typ

| Platforma | Patice | Paměti |
| --- | --- | --- |
| AMD Ryzen 7000, 8000, 9000 | AM5 | jen DDR5 |
| AMD Ryzen 3000, 5000 | AM4 | jen DDR4 |
| Intel Core 12.–14. generace | LGA1700 | DDR4 i DDR5 — podle desky |
| Intel Core Ultra 200S | LGA1851 | jen DDR5 |

U platformy LGA1700 rozhoduje konkrétní deska: existují desky pro DDR4 i pro DDR5, nikdy ale pro oba typy současně.

## Čím se DDR5 liší

- **Vyšší přenosové rychlosti.** Běžné moduly DDR4 pracují do 3 200–3 600 MT/s, DDR5 běžně od 4 800 do 6 000 MT/s a výš.
- **Napájení na modulu.** DDR5 má vlastní obvod pro regulaci napětí (PMIC) přímo na modulu.
- **Dva subkanály na modul.** Každý modul DDR5 se dělí na dva nezávislé 32bitové subkanály.
- **On-die ECC.** Čipy DDR5 opravují chyby uvnitř čipu. Neplést s plnohodnotnou ECC pamětí pro servery, kterou musí podporovat procesor i deska.

## XMP a EXPO

Paměti se po instalaci spouštějí na základní rychlosti podle JEDEC. Vyšší deklarovanou rychlost zapneš v BIOSu profilem: **XMP** (Intel) nebo **EXPO** (AMD), podrobněji v hesle [XMP a EXPO](/slovnik/xmp-expo/). Mnoho modulů nese oba profily. U desek AMD bývá podporováno i načtení profilu XMP, záleží však na výrobci desky.

## Kolik modulů

Dva moduly využijí dvoukanálový režim. U DDR5 výrobci desek pro osazení čtyř modulů obvykle uvádějí nižší dosažitelnou frekvenci než pro dva — proto náš konfigurátor u čtyř modulů DDR5 zobrazí upozornění. Kolik kapacity potřebuješ, řeší článek [Kolik RAM potřebuji](/poradna/kolik-ram-potrebuji/).
