---
title: "Jak otestovat nový počítač: RAM, procesor, grafika, disk"
description: "Jak po složení otestovat nový počítač: test RAM v MemTest86, zátěžový test procesoru a grafiky, kontrola SSD a teplot. Postup krok za krokem a co dělat při chybě."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/jak-otestovat-novy-pocitac-1200.webp
  alt: "Dva monitory s grafy a nástroji na pracovním stole"
  author: "Jakub Zerdzicki"
  authorUrl: https://www.pexels.com/@jakubzerdzicki
  source: Pexels
  pageUrl: https://www.pexels.com/photo/professional-video-editing-studio-setup-39694504/
sources:
  - title: "MemTest86 – test operační paměti"
    url: https://www.memtest86.com/
  - title: "OCCT – zátěžové testy"
    url: https://www.ocbase.com/
  - title: "CrystalDiskInfo – stav disku"
    url: https://crystalmark.info/en/software/crystaldiskinfo/
  - title: "UL 3DMark – grafické testy"
    url: https://benchmarks.ul.com/3dmark
related: [jak-sestavit-pocitac, jak-zjistit-komponenty-v-pc, pocitac-nejde-zapnout]
---

Složil jsi počítač a naběhl Windows. Super, ale než začneš hrát, dej mu hodinu dvě zátěžových testů. Vadný modul RAM nebo přehřívání se tak ukáže hned, ne uprostřed hry nebo po konci lhůty pro vrácení.

## 1. Zkontroluj, že BIOS vidí všechno

V BIOSu ověř procesor, celkovou kapacitu RAM a disky. Zapni profil **XMP/EXPO** ([co ty profily dělají](/slovnik/xmp-expo/)), jinak paměti poběží na základní rychlost. Ve Windows pak zkontroluj ve Správci úloh (Výkon), že RAM běží na deklarované rychlosti.

## 2. Test paměti RAM

Nejspolehlivější je **MemTest86**: nahraješ ho na USB, spustíš z něj počítač a necháš proběhnout aspoň jeden celý průchod. Jakákoli chyba znamená problém: zkus moduly po jednom, případně bez XMP/EXPO.

## 3. Zátěž procesoru

Programem typu **OCCT** pusť zátěžový test procesoru na 20–30 minut a sleduj teploty. Když procesor dosáhne své maximální teploty a výrazně podtaktovává, zkontroluj chladič (fólie, pasta, utažení).

## 4. Zátěž grafiky

Grafický test (např. **3DMark** nebo test grafiky v OCCT) nebo náročná hra na 20–30 minut. Sleduj teploty, pády a artefakty v obraze. Pády bez chyby v ovladači často znamenají slabý nebo špatně zapojený zdroj.

## 5. Disk

**CrystalDiskInfo** ukáže stav SSD (S.M.A.R.T.) a jestli běží v rychlém režimu. U nového disku by měl být stav „Dobrý“.

## Co dělat, když něco selže

1. Zkontroluj zapojení: napájení procesoru (4+4 pin), grafiky, paměti v doporučených slotech podle manuálu desky.
2. Aktualizuj BIOS a ovladače grafiky z webu výrobce.
3. Vrať nastavení XMP/EXPO na výchozí a test opakuj.
4. Když chyba zůstane u jednoho dílu, reklamuj ho u obchodu, kde jsi ho koupil.

Postup složení najdeš v [návodu na složení PC](/navod/jak-slozit-pc/).
