---
title: "Jak vybrat základní desku: patice, čipset a formát"
description: "Jak vybrat základní desku k procesoru: patice, čipová sada, formát ATX, Micro-ATX a Mini-ITX, typ pamětí, sloty M.2, Wi-Fi a aktualizace BIOSu."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/jak-vybrat-zakladni-desku-1200.webp
  alt: "Patice procesoru na zelené základní desce"
  author: "Pok Rie"
  authorUrl: https://www.pexels.com/@pok-rie-33563
  source: Pexels
  pageUrl: https://www.pexels.com/photo/closed-up-photo-of-black-dell-central-processing-unit-1432680/
sources:
  - title: "AMD – čipové sady pro patici AM5"
    url: https://www.amd.com/en/products/processors/chipsets/am5.html
  - title: "AMD – čipové sady pro patici AM4"
    url: https://www.amd.com/en/products/processors/chipsets/am4.html
  - title: "Wikipedia – ATX (rozměry formátů)"
    url: https://en.wikipedia.org/wiki/ATX
  - title: "Wikipedia – Mini-ITX"
    url: https://en.wikipedia.org/wiki/Mini-ITX
related: [jak-vybrat-procesor, ddr4-vs-ddr5, ssd-nvme-nebo-sata]
---

Základní deska propojuje všechny díly. Určuje, jaký procesor a paměti použiješ, kolik disků připojíš a do jaké skříně se počítač vejde.

## Patice musí sedět s procesorem

Deska a procesor musí mít **stejnou patici** (AM4, AM5, LGA1700, LGA1851). Patice rozhoduje i o typu pamětí: AM5 a LGA1851 jen DDR5, AM4 jen DDR4. U LGA1700 existují desky pro DDR4 i pro DDR5, každá ale podporuje jen jeden typ.

## Čipová sada

Čipová sada (chipset) určuje výbavu desky:

- **AMD AM5:** A620 (základní, bez přetaktování procesoru), B650 a B850 (střední třída), X670 a X870 (víc [linek PCIe](/slovnik/pcie/) a USB).
- **Intel LGA1851:** H810, B860, Z890. Přetaktovat procesor s písmenem K jde jen na čipsetu řady Z.
- **Intel LGA1700:** H610, B660/B760, Z690/Z790.

Pro běžnou herní sestavu stačí střední třída (B). Dražší čipset má smysl, když potřebuješ víc disků M.2, rychlejší USB nebo přetaktování.

## Formát a skříň

| Formát | Rozměry | Sloty pro RAM |
|---|---|---|
| ATX | 305 × 244 mm | obvykle 4 |
| Micro-ATX | 244 × 244 mm | 2–4 |
| Mini-ITX | 170 × 170 mm | 2 |

Skříň musí formát desky podporovat. Do skříně pro ATX se vejdou i menší desky, opačně to nejde.

## Disky a připojení

- **Sloty M.2** pro rychlé NVMe disky (dnes běžně 2–4). Některé desky při obsazení určitého slotu M.2 vypnou část portů SATA; uvádí to manuál. Rozdíly mezi formáty a generacemi slotů vysvětluje článek [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/).
- **Porty SATA** pro 2,5" a 3,5" disky.
- **Wi-Fi a Bluetooth**: deska je buď má (často označení WIFI v názvu), nebo je doplníš kartou. Na hraní je ale lepší kabel, viz [Wi-Fi, nebo kabel při hraní](/poradna/internet-na-hrani-a-streamovani/).
- Zadní konektory: počet USB, USB-C, výstupy pro integrovanou grafiku procesoru.

## BIOS

Nové procesory mohou na starší desce vyžadovat aktualizaci BIOSu. Ověř v seznamu podporovaných procesorů na webu výrobce desky, od které verze BIOSu je procesor podporovaný.

Kompatibilitu desky s procesorem, pamětmi a skříní ověří [konfigurátor](/konfigurator/).
