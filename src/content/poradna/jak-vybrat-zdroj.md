---
title: "Jak vybrat počítačový zdroj: výkon, konektory, účinnost"
description: "Jak vybrat počítačový zdroj: kolik wattů potřebuje, proč sledovat konektor 12V-2x6 pro grafiku, co říká certifikace 80 PLUS a jak zdroj zkontrolovat před koupí."
published: "2026-11-28"
updated: "2026-11-28"
image:
  src: /images/poradna/jak-vybrat-zdroj-1200.webp
  alt: "Počítačový zdroj s ventilátorem na žlutém pozadí"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/black-power-supply-unit-on-yellow-background-32710071/
sources:
  - title: "CLEAResult – program certifikace 80 PLUS"
    url: https://www.clearesult.com/80plus/
  - title: "NVIDIA – GeForce RTX 5070, specifikace včetně doporučeného zdroje"
    url: https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/
  - title: "AMD – Radeon RX 9070 XT, specifikace včetně doporučeného zdroje"
    url: https://www.amd.com/en/products/graphics/desktops/radeon/9000-series/amd-radeon-rx-9070xt.html
related: [jak-sestavit-pocitac, pocitac-nejde-zapnout]
---

Zdroj napájí všechny díly počítače. Slabý nebo nevhodně vybavený zdroj se projeví nestabilitou při zátěži, a když chybí konektor pro grafickou kartu, počítač ani nesložíš.

## Výkon

Výrobci grafických čipů uvádějí **doporučený výkon zdroje** pro celý počítač — například 650 W pro GeForce RTX 5070 a 750 W pro Radeon RX 9070 XT. Toto číslo počítá s typickým procesorem a rezervou.

Náš [kalkulátor zdroje](/nastroje/kalkulacka-zdroje/) sečte [TDP](/slovnik/tdp/) procesoru, příkon grafického čipu podle výrobce a paušál za ostatní díly a přidá 35% rezervu. Výsledek porovná s doporučením výrobce karty a použije vyšší hodnotu. Je to orientační odhad, ne měření.

## Konektory pro grafickou kartu

- **PCIe 8pin (6+2)** — starší a menší karty potřebují jeden až tři.
- **16pinový 12V-2x6** (dříve 12VHPWR) — používají ho výkonnější karty generace RTX 40 a 50 i některé karty AMD. Zdroje podle specifikace ATX 3.x ho obvykle mají nativně — ověř to v parametrech zdroje.

Karta s 16pinovým konektorem jde často připojit i redukcí z několika 8pinových konektorů, pokud je redukce v balení karty. Konfigurátor v takovém případě zobrazí upozornění a uvede, kolik 8pinových konektorů je potřeba.

## Formát a rozměry

Většina skříní je pro zdroje **ATX**. Kompaktní skříně mohou vyžadovat **SFX**. Skříně uvádějí maximální délku zdroje — u dlouhých zdrojů s modulární kabeláží ji zkontroluj.

## Účinnost 80 PLUS

Certifikace 80 PLUS (Bronze, Silver, Gold, Platinum, Titanium) vyjadřuje **účinnost** přeměny energie, ne kvalitu zdroje jako celku. Vyšší účinnost znamená méně tepla a nižší spotřebu ze zásuvky při stejné zátěži.

## Modularita

U plně modulárního zdroje připojuješ jen kabely, které potřebuješ. Usnadní to stavbu, na funkci počítače to vliv nemá.
