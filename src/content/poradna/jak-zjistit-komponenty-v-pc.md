---
title: "Jak zjistit, jaké komponenty mám v PC (i grafiku)"
description: "Jak zjistit procesor, grafickou kartu, RAM, základní desku a disk ve svém počítači: Správce úloh, Informace o systému, dxdiag a CPU-Z. Bez šroubováku."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/jak-zjistit-komponenty-v-pc-1200.webp
  alt: "Ruce s měřicím přístrojem nad základní deskou"
  author: "Mikhail Nilov"
  authorUrl: https://www.pexels.com/@mikhail-nilov
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-holding-a-motherboard-9242893/
sources:
  - title: "CPUID – CPU-Z"
    url: https://www.cpuid.com/softwares/cpu-z.html
  - title: "TechPowerUp – GPU-Z"
    url: https://www.techpowerup.com/gpuz/
related: [jak-otestovat-novy-pocitac, jak-vymenit-grafickou-kartu, windows-11-pozadavky-tpm]
---

Chceš vědět, co máš v počítači, než začneš upgradovat nebo prodávat? Nemusíš nic rozšroubovat. Windows to umí ukázat samy a pár malých programů dodá detaily.

## Správce úloh: rychlý přehled

**Ctrl + Shift + Esc**, karta **Výkon**. Uvidíš procesor (název, počet jader), paměť (kapacita, rychlost, počet použitých slotů), disky a grafiku (název, grafická paměť).

## Informace o systému: deska a BIOS

Do vyhledávání napiš **Informace o systému** (msinfo32). Najdeš tam výrobce a model základní desky, verzi BIOSu a procesor.

## dxdiag: grafika

Win + R, napiš **dxdiag**. Na kartě Zobrazení je název grafické karty, výrobce a velikost paměti.

## CPU-Z a GPU-Z: všechny detaily

- **CPU-Z** ukáže přesný model procesoru, patici, základní desku, čipovou sadu a paměti po jednotlivých modulech (výrobce, kapacita, časování).
- **GPU-Z** ukáže čip grafiky, verzi BIOSu karty a připojení PCIe.

## Co s tím dál

- **Upgrade grafiky:** potřebuješ vědět výkon zdroje (štítek na zdroji uvnitř skříně) a místo ve skříni. Postup je v článku [Jak vyměnit grafickou kartu](/poradna/jak-vymenit-grafickou-kartu/).
- **Víc RAM:** z CPU-Z zjistíš typ (DDR4/DDR5) a počet volných slotů.
- **Nový procesor:** patice desky a seznam podporovaných procesorů u výrobce desky.

Kompatibilitu nových dílů ti ohlídá [konfigurátor](/konfigurator/volny/).

Potřebuješ parametry někomu poslat? Vyfoť je, návod je v článku [print screen na PC](/poradna/print-screen-na-pc/). Chceš díly vyměnit? Pokračuj článkem [Jak upgradovat PC](/poradna/jak-upgradovat-pc/).
