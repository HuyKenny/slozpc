---
title: "Monitor hlásí No Signal, ale počítač běží. Co zkusit?"
description: "Jak odlišit vadný kabel od problému s grafikou nebo startem počítače. Postupuj podle toho, kdy obraz zmizí a která kontrolka na desce svítí."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-vymenit-grafickou-kartu-1200.webp
  alt: "Grafická karta s podsvícením v pozadí"
  author: "KyoRa Kee"
  authorUrl: https://www.pexels.com/@kyora-kee-1424366
  source: Pexels
  pageUrl: https://www.pexels.com/photo/high-performance-graphics-card-with-led-lights-36644343/
sources:
  - title: "ASUS, diagnostika počítače bez obrazu"
    url: "https://www.asus.com/us/support/faq/1042632/"
  - title: "Microsoft, režimy zobrazení a rozpoznání monitorů"
    url: "https://support.microsoft.com/cs-cz/windows/hardware/display-graphics/how-to-use-multiple-monitors-in-windows"
related: [pocitac-nejde-zapnout, jak-zapojit-ram, jak-aktualizovat-ovladace-graficke-karty]
---

Nápis **No Signal** vytváří monitor. Znamená, že na zvoleném vstupu právě nerozpozná použitelný signál. To, že se v počítači točí ventilátory, ještě nepotvrzuje úspěšný start. Nejdůležitější otázka zní, zda jsi po zapnutí aspoň na okamžik viděl logo výrobce desky.

## Nikdy se neukáže ani logo

Otevři tlačítkem na monitoru jeho vlastní nabídku. Vyber přesný vstup, například HDMI 2 místo HDMI 1. Nech zapojenou jedinou obrazovku a odpoj dok, redukci nebo přepínač. U počítače se samostatnou grafikou přesuň kabel do výstupu na kartě.

Zkus dva křížové testy, ideálně bez dalších změn.

* Připoj ke stejnému kabelu a monitoru funkční notebook. Pokud obraz naskočí, máš ověřenou cestu alespoň pro jeho rozlišení a frekvenci.
* Připoj počítač k jiné funkční obrazovce. Pokud na ní vidíš obraz, nastav podporovaný režim původního monitoru a znovu ho vyzkoušej.

## Po výměně pamětí je obrazovka černá

Po změně RAM může desce první nastavení pamětí chvíli trvat. Sleduj indikátory podle jejího manuálu. Kontrolka DRAM, která se trvale zastaví ve stejné fázi, ukazuje, kde začít hledat. Po vypnutí a odpojení napájení zkus původní modul nebo [jeden modul v doporučeném slotu](/poradna/jak-zapojit-ram/). U indikátoru VGA ověř osazení a napájení grafiky podle návodu výrobce.

## Logo vidíš, obraz zmizí až při načítání Windows

Poznamenej si, zda potíže začaly s novým ovladačem nebo změnou frekvence. Přes funkční výstup nastav doporučené rozlišení, dočasně sniž frekvenci a odpoj další displeje. Jestli problém začal po aktualizaci, zvaž [návrat k poslednímu funkčnímu ovladači](/poradna/jak-aktualizovat-ovladace-graficke-karty/).

Závada, která se opakuje i před načtením systému, si zaslouží kontrolu hardwaru dřív, než se pustíš do přeinstalace Windows.
