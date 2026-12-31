---
title: "PC na CS2 pro 144 a 240 Hz. Jak otestovat stabilitu FPS"
description: "V Counter-Strike 2 si zapni telemetrii a odliš propady FPS od problémů se sítí. Zjisti, co ověřit před nákupem rychlejšího monitoru nebo CPU."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/dlss-fsr-a-generovani-snimku-1200.webp
  alt: "Herní setup s dvěma monitory a počítačem s RGB osvětlením"
  author: "Atahan Demir"
  authorUrl: https://www.pexels.com/@atahandemir
  source: Pexels
  pageUrl: https://www.pexels.com/photo/vibrant-rgb-gaming-setup-with-dual-monitors-33050962/
sources:
  - title: "Valve, systémové požadavky Counter-Strike 2 pro Windows a Linux"
    url: "https://store.steampowered.com/app/730/CounterStrike2/?l=english"
  - title: "Steam Support, telemetrie času snímku a kvality připojení"
    url: "https://help.steampowered.com/en/faqs/view/5E6F-5B36-5485-F6B9"
  - title: "Steam, měření výkonu ve hře"
    url: "https://help.steampowered.com/en/faqs/view/3462-CD4C-36BD-5767"
related: [monitor-144-hz-kolik-fps, jak-zvysit-fps, internet-na-hrani-a-streamovani, pc-na-fortnite, pc-na-minecraft]
---

Při vykouknutí zpoza rohu potřebuješ pravidelné snímky i ve chvíli, kdy před tebou vybuchne granát. Údaj o FPS ze začátku kola proto porovnej s nejrušnější částí zápasu. Rozdíl ti při výběru PC řekne víc než nejvyšší číslo, kterého dosáhneš na prázdné mapě.

## Co vyčteš z minima na Steamu

Pro Windows uvádí Valve procesor se čtyřmi hardwarovými vlákny, 8 GB RAM, grafiku s alespoň 1 GB paměti a podporou DirectX 11 a Shader Model 5.0. Na disku požaduje 85 GB volného místa. Pro nákup sestavy k rychlému monitoru potřebuješ navíc měření ze hry.

Při 144 Hz se displej obnovuje přibližně po **6,94 ms**, při 240 Hz po **4,17 ms**. To je užitečné měřítko pro graf doby snímku. Ani vysoký průměr FPS nevylučuje výrazně pomalejší jednotlivé snímky.

## Jak otestovat sestavu v CS2

1. V nastavení hry otevři telemetrii. Zapni průběžné zobrazení času snímku a FPS i přehled síťových potíží.
2. Pusť stejný úsek záznamu zápasu s několika hráči a kouřem. Poznamenej si největší špičky a test zopakuj s nižším rozlišením při stejném poměru stran.
3. Jestli špičky přetrvají, zkontroluj limit snímků, aplikace na pozadí a [vytížení CPU](/poradna/bottleneck-co-to-je-a-jak-ho-poznat/). Pokud výrazně ustoupí, vyzkoušej nižší vyhlazování hran.

## Jak poznat potíže s připojením

V ostrém zápase sleduj, jestli se při přeskočení hráče současně objeví varování sítě. Když doba vykreslení zůstane stabilní, zkus pro srovnání kabelové připojení a pozastav přenosy na pozadí.

Před výměnou monitoru ještě ve Windows ověř [skutečně nastavenou obnovovací frekvenci](/poradna/monitor-144-hz-kolik-fps/). Nový displej může po připojení běžet v pomalejším režimu.
