---
term: "PCIe"
title: "Co je PCIe (PCI Express): sloty, verze a rychlost"
description: "Co je PCIe, jak se liší sloty x1, x4 a x16, co znamenají verze PCIe 3.0, 4.0 a 5.0 a kam se zapojuje grafická karta a SSD disk."
updated: "2026-11-30"
category: /komponenty/zakladni-desky/
guide: /poradna/m2-ssd-formaty-sloty-a-pcie/
sources:
  - title: "Wikipedia – PCI Express"
    url: https://en.wikipedia.org/wiki/PCI_Express
---

**PCIe (PCI Express) je sběrnice, kterou základní deska propojuje procesor s grafickou kartou, rychlými SSD disky a dalšími rozšiřujícími kartami.** Zapojuje se do slotů na desce, nebo přímo do slotu M.2 u NVMe SSD.

## Sloty a linky

Rychlost závisí na počtu **linek** (x1, x4, x8, x16). Grafická karta se obvykle zapojuje do slotu x16, NVMe SSD běží zpravidla na čtyřech linkách (x4). Slot může být fyzicky delší než počet linek, který desce skutečně zapojuje, to uvádí výrobce v manuálu.

## Verze

Každá nová verze (3.0, 4.0, 5.0) zhruba **zdvojnásobí** přenosovou rychlost na jednu linku. Zařízení i deska se vždy domluví na společné verzi, nová karta ve starší desce poběží, jen pomaleji. U SSD to znamená, že rychlý disk PCIe 4.0 v desce s PCIe 3.0 nevyužije plný výkon.

Víc v článku [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/). Desky najdeš v [katalogu](/komponenty/zakladni-desky/).
