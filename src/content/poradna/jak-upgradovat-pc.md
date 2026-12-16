---
title: "Upgrade PC: co vyměnit jako první a co pasuje k desce"
description: "Jak upgradovat počítač bez zbytečných chyb: co vyměnit první, kdy stačí SSD nebo RAM, jak ověřit, že deska podporuje nový procesor, a kdy aktualizovat BIOS."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/jak-upgradovat-pc-1200.webp
  alt: "Technik zapojuje kabely v otevřené skříni stolního počítače"
  author: "Anete Lusina"
  authorUrl: https://www.pexels.com/@anete-lusina
  source: Pexels
  pageUrl: https://www.pexels.com/photo/crop-faceless-man-fixing-cables-in-system-unit-4792713/
sources:
  - title: "AMD – procesory Ryzen pro stolní počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "Wikipedia – LGA 1851"
    url: https://en.wikipedia.org/wiki/LGA_1851
  - title: "Wikipedia – Socket AM5"
    url: https://en.wikipedia.org/wiki/Socket_AM5
  - title: "Wikipedia – BIOS"
    url: https://en.wikipedia.org/wiki/BIOS
related: [jak-zjistit-komponenty-v-pc, jak-vymenit-grafickou-kartu, amd-nebo-intel]
---

Upgrade se vyplatí, když vyměníš to, co počítač opravdu brzdí. Špatně zvolený díl často nepomůže vůbec, nebo se ukáže, že se k desce vůbec nehodí. Postup je jednoduchý: zjisti, co máš, urči slabé místo a před nákupem ověř kompatibilitu.

## 1. Zjisti, co v počítači máš

Bez přesného seznamu dílů nelze upgrade plánovat. Potřebuješ znát model procesoru, základní desky, typ a kapacitu paměti, grafickou kartu, disky a výkon zdroje. Jak je zjistit bez šroubováku, popisuje článek [Jak zjistit, jaké komponenty mám v PC](/poradna/jak-zjistit-komponenty-v-pc/). U zdroje se musíš podívat na štítek na jeho boku, Windows ho neukáže.

## 2. Urči, co počítač brzdí

Kde to „drhne“, poznáš podle toho, co ti vadí, a podle vytížení ve Správci úloh:

- **Pomalé spuštění a vypínání, dlouhé načítání programů:** systém běží na klasickém pevném disku. Pomůže SSD, viz [SSD vs. HDD](/poradna/ssd-vs-hdd/).
- **Počítač zpomalí nebo se seká při více otevřených programech:** v záložce Výkon ve Správci úloh je paměť skoro plná. Víc RAM pomůže, kolik jí potřebuješ, najdeš v článku [Kolik RAM potřebuji](/poradna/kolik-ram-potrebuji/).
- **Hra se seká a grafika jede na plný výkon, procesor ne:** brzdí grafická karta. Postup výměny je v článku [Jak vyměnit grafickou kartu](/poradna/jak-vymenit-grafickou-kartu/), u notebooku přichází v úvahu jen [eGPU přes Thunderbolt nebo OCuLink](/poradna/externi-graficka-karta-egpu/).
- **Procesor je při hraní nebo práci stále na hranici vytížení, grafika ne:** brzdí procesor. Tohle je nejnáročnější upgrade, protože se často mění i deska a paměti.

Pravidlo je prosté: kupuj to, co je při tvé práci nejvíc vytížené. Žádné univerzální pořadí neexistuje.

## 3. Nejlevnější upgrady

Dva zásahy zvládne skoro každý počítač:

1. **SSD místo pevného disku** (nebo k němu). Zkontroluj, jestli deska má slot M.2, nebo použij SATA SSD. Víc v článku [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/).
2. **Víc paměti RAM.** Tady je podstatné, že musíš koupit **stejný typ**, který deska podporuje: DDR4 a DDR5 jsou nekompatibilní a nejdou zasunout do stejného slotu (viz [DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/)). Nejlepší jsou dva stejné moduly v páru, nejjistější je dokoupit celou sadu najednou.

## 4. Nový procesor: sedí do desky?

Procesor musí pasovat do **patice** desky. Rozlišuj tři úrovně:

| Úroveň | Co ověřit |
|---|---|
| Patice | AM4 a AM5 jsou jiné patice, stejně jako LGA1700 a LGA1851. Procesor z jiné patice do desky fyzicky nezapadne. |
| Seznam podpory | I při stejné patici deska nemusí každý procesor podporovat. Výrobce desky zveřejňuje seznam procesorů pro každý model desky. |
| Verze BIOSu | Procesor novější než deska může vyžadovat novější BIOS. Seznam podpory u každého procesoru uvádí minimální verzi. |

U AMD je to praktické: patice AM5 podporuje procesory Ryzen 7000, 8000 a 9000 a paměti DDR5, kdežto AM4 (Ryzen 1000–5000) pracuje s DDR4. Při přechodu mezi paticemi tedy **vyměníš procesor, desku i paměti** a už nejde o prostý upgrade, ale o novou sestavu. Přehled platforem najdeš v článku [AMD, nebo Intel](/poradna/amd-nebo-intel/).

## 5. Aktualizace BIOSu

BIOS je program na desce, který po zapnutí spouští hardware. Aktualizace přidává podporu nových procesorů a opravuje chyby. Co o něm potřebuješ vědět, najdeš v hesle [BIOS / UEFI](/slovnik/bios/). Pro upgrade platí:

- Zjisti **aktuální verzi BIOSu** (ve Windows ji ukáže Informace o systému, příkaz `msinfo32`).
- Na stránce výrobce desky najdi seznam podporovaných procesorů a **minimální verzi BIOSu** pro svůj nový procesor.
- Pokud je tvoje verze nižší, aktualizuj **před výměnou procesoru**, dokud ještě funguje ten starý. Postup (soubor, USB flash disk, nástroj v BIOSu) popisuje manuál desky.
- Během aktualizace počítač nevypínej a nerestartuj. Přerušená aktualizace může desku poškodit.
- Některé desky umí aktualizovat BIOS i bez procesoru, což pomůže, když nový procesor starý BIOS nepozná. Jestli tvoje deska tuto funkci má, zjistíš v manuálu.

## 6. Zdroj, chlazení a skříň

Nový výkonný díl zatíží i zbytek sestavy:

- **Zdroj:** zkontroluj výkon a konektory, zvlášť u výkonnější grafiky. Orientaci dá [kalkulačka zdroje](/nastroje/kalkulacka-zdroje/) a článek [Jak vybrat zdroj](/poradna/jak-vybrat-zdroj/).
- **Chlazení:** novému procesoru někdy nevyhoví starý chladič. Při výměně procesoru nezapomeň na novou pastu, viz [Teplovodivá pasta a chlazení](/poradna/teplovodiva-pasta-a-chlazeni/).
- **Skříň:** u dlouhé grafiky ověř délku, u velkého chladiče jeho výšku.

## Kdy už se upgrade nevyplatí

Když by upgrade znamenal vyměnit procesor, desku, paměti a ještě zdroj, blíží se cena nové sestavě. Tehdy porovnej obě cesty. [Volný konfigurátor](/konfigurator/volny/) ti umožní poskládat nové díly a ukáže, co se k sobě hodí, a konfigurátor hlídá [kompatibilitu](/metodika-kompatibility/) mezi všemi díly. Pokud nevíš, kde začít, projdi si průvodce na stránce [konfigurátoru](/konfigurator/).
