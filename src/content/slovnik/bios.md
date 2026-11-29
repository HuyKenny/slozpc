---
term: "BIOS / UEFI"
title: "Co je BIOS (UEFI) a k čemu ho potřebuješ"
description: "Co je BIOS a UEFI, jak se do něj dostat, co v něm nastavit po složení PC (XMP/EXPO, pořadí disků) a kdy aktualizovat BIOS kvůli novému procesoru."
updated: "2026-11-29"
category: /komponenty/zakladni-desky/
guide: /poradna/jak-vybrat-zakladni-desku/
sources:
  - title: "Wikipedia – BIOS"
    url: https://en.wikipedia.org/wiki/BIOS
  - title: "Wikipedia – UEFI"
    url: https://en.wikipedia.org/wiki/UEFI
---

**BIOS je firmware základní desky, který po zapnutí otestuje hardware, nastaví ho a spustí operační systém.** Dnešní desky používají jeho moderní nástupce **UEFI**, ale běžně se mu pořád říká BIOS.

## Jak se do BIOSu dostaneš

Hned po zapnutí opakovaně mačkej **Delete** nebo **F2** (podle výrobce desky). Ve Windows jde také přes Nastavení → Obnovení → Rozšířené spuštění.

## Co v BIOSu nastavit po složení PC

- **XMP / EXPO:** zapne deklarovanou rychlost pamětí, jinak běží na základní.
- **Pořadí spouštění:** z USB při instalaci systému, potom ze systémového disku.
- **Kontrola:** že deska vidí procesor, všechnu RAM a disky.

## Aktualizace BIOSu

Novější procesor může na starší desce potřebovat novější BIOS. Seznam podporovaných procesorů a verzí BIOSu zveřejňuje výrobce desky. Při aktualizaci počítač nevypínej.
