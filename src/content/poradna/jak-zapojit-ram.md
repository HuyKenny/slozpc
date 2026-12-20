---
title: "Jak zapojit RAM do správných slotů pro dual channel"
description: "Kam patří jeden, dva a čtyři moduly RAM? Nauč se přečíst schéma desky, zkontrolovat využitou kapacitu a najít chybu, když se nový modul nehlásí."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-sestavit-pc-v-konfiguratoru-1200.webp
  alt: "Ruce při montáži základní desky do počítače"
  author: "Mikhail Nilov"
  authorUrl: https://www.pexels.com/@mikhail-nilov
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-holding-a-mother-board-9242899/
sources:
  - title: "ASUS, doporučené pozice a montáž modulů DIMM"
    url: "https://www.asus.com/us/support/faq/1047257/"
  - title: "Kingston, kombinování sad a podpora operačních pamětí"
    url: "https://www.kingston.com/en/support/technical/products/desktop-notebook-memory"
related: [xmp-a-expo, rozsireni-ram-v-notebooku, ddr4-vs-ddr5]
---

Na desce se čtyřmi sloty může dvojice pamětí těsně vedle sebe obsadit jediný kanál. Začni proto v manuálu u obrázku doporučeného osazení pamětí. U řady běžných desek najdeš pro dvojici označení **A2 a B2**. U konkrétního modelu má přednost jeho schéma.

## Jak číst označení na desce

Písmeno obvykle rozlišuje kanál, číslice pozici v něm. Vezmi jako příklad pořadí A1, A2, B1, B2 směrem od procesoru. Pro doporučenou kombinaci A2 a B2 vložíš moduly do druhého a čtvrtého slotu. S jediným modulem může manuál požadovat pozici A2. Dvouslotová deska bude mít vlastní schéma.

Chceš-li později přidat další dva moduly, zkontroluj podporu čtyř kusů při zamýšlené rychlosti. Ani dvě sady se stejným obchodním názvem nemusejí být ověřené společně.

## Osazení krok za krokem

1. Vypni počítač, vypni zdroj a odpoj napájení. Dodrž postup ochrany před statickou elektřinou z manuálu.
2. Otevři pohyblivé západky. Některé desky mají západku jen na jednom konci.
3. Porovnej výřez v kontaktech s výstupkem ve slotu. Pokud nesedí, zkontroluj orientaci a generaci DDR.
4. Modul drž za okraje a rovnoměrně zatlač podle manuálu. Zkontroluj zajištění na obou koncích.

## Po spuštění vidíš jen polovinu kapacity

Počkej na dokončení prvního nastavení RAM. V UEFI zkontroluj kapacitu v každém obsazeném slotu. Pokud jeden modul chybí, při odpojeném napájení ho znovu usaď. Potom vyzkoušej oba moduly jednotlivě ve stejném doporučeném slotu.

Když oba samostatně fungují, vrať dvojici do doporučených pozic a nejdřív ji otestuj na základní rychlosti. Teprve poté zkoušej [XMP nebo EXPO](/poradna/xmp-a-expo/).
