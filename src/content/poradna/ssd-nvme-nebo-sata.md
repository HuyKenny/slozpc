---
title: "SSD disk: NVMe, nebo SATA? A kolik TB potřebuješ"
description: "Rozdíl mezi SSD NVMe a SATA, co znamená PCIe 4.0 a 5.0, formát M.2 2280 a jak velký disk vybrat pro systém, hry a práci."
published: "2026-11-29"
updated: "2026-11-29"
image:
  src: /images/poradna/ssd-nvme-nebo-sata-1200.webp
  alt: "Dva SSD disky M.2 NVMe na šedém povrchu"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/high-performance-nvme-ssd-on-gray-surface-28666524/
sources:
  - title: "NVM Express – organizace za standardem NVMe"
    url: https://nvmexpress.org/
  - title: "Crucial – M.2 s rozhraním PCIe, nebo SATA"
    url: https://www.crucial.com/articles/about-ssd/m2-with-pcie-or-sata
  - title: "Wikipedia – M.2"
    url: https://en.wikipedia.org/wiki/M.2
related: [jak-vybrat-zakladni-desku, jak-sestavit-pocitac]
---

SSD disk zrychlí start systému i načítání her a programů. Hlavní volba je mezi **NVMe** a **SATA**.

## NVMe (M.2)

- Disk se zasouvá přímo do slotu M.2 na základní desce, bez kabelů.
- Komunikuje přes sběrnici PCIe. Disky **PCIe 4.0** dosahují sekvenčního čtení kolem 7 000 MB/s, **PCIe 5.0** i více než dvojnásobku.
- Nejběžnější velikost je **M.2 2280** (22 mm široký, 80 mm dlouhý).

## SATA

- **SATA SSD ve formátu 2,5"** se připojuje datovým kabelem SATA a napájením ze zdroje. Rozhraní SATA III má strop kolem 550 MB/s.
- Existují i **M.2 SATA** disky: vypadají jako NVMe, ale jsou pomalejší a ne každý slot M.2 je podporuje.
- SATA se hodí jako levné rozšíření kapacity nebo do starších počítačů bez slotu M.2.

## Je rozdíl v praxi poznat?

Proti klasickému pevnému disku (HDD) je obrovský skok jakékoli SSD. Mezi SATA a NVMe je rozdíl znát hlavně při kopírování velkých souborů a práci s videem. Mezi PCIe 4.0 a 5.0 je rozdíl v běžném používání a hrách malý; disky PCIe 5.0 jsou dražší a víc hřejí, často potřebují chladič.

## Kolik TB

- **500 GB**: systém a programy na kancelářském PC.
- **1 TB**: systém a několik her; rozumný základ herní sestavy.
- **2 TB a víc**: větší herní knihovna, video, fotky.

Moderní hry často zabírají desítky GB, proto se u herního PC vyplatí 1–2 TB.

## Před nákupem ověř

1. Má deska volný slot M.2 a podporuje NVMe (případně jakou generaci PCIe)?
2. Podporuje slot délku disku (2280, některé desky i 22110)?
3. Neobsadí slot M.2 některé porty SATA?

Rozhraní a formát disků najdeš v parametrech v kategorii [SSD disky](/komponenty/ssd-disky/).

Rozměry 2230, 2242 a 2280, klíče a sloty na desce rozebírá článek [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/).
