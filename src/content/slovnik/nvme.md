---
term: "NVMe"
title: "Co je NVMe: rychlé SSD disky přes PCIe"
description: "Co je NVMe: protokol pro rychlé SSD disky přes sběrnici PCI Express, rozdíl oproti SATA a AHCI, souvislost s formátem M.2 a generacemi PCIe 3.0, 4.0 a 5.0."
updated: "2026-11-30"
category: /komponenty/ssd-disky/
guide: /poradna/ssd-nvme-nebo-sata/
sources:
  - title: "Wikipedia – NVM Express"
    url: https://en.wikipedia.org/wiki/NVM_Express
  - title: "NVM Express – oficiální stránky standardu"
    url: https://nvmexpress.org/
---

**NVMe (NVM Express) je rozhraní a komunikační protokol pro SSD disky, které se připojují přes sběrnici PCI Express.** Navrhli ho speciálně pro flash paměti, aby využil jejich schopnost vyřizovat mnoho příkazů najednou.

## Rozdíl oproti SATA

Starší protokol AHCI vznikl pro pomalé pevné disky, a SSD proto brzdí. NVMe má víc a delší fronty příkazů a nižší zpoždění, takže je pro SSD vhodnější. Disky NVMe běžně najdeš ve formátu **M.2**, ale existují i jako karty do slotu PCIe nebo ve formátu U.2.

## NVMe a M.2 není totéž

M.2 je tvar konektoru, NVMe je protokol. M.2 disk může být SATA, nebo NVMe, proto se u koupě dívej na obojí. Víc v hesle [M.2](/slovnik/m2/).

## Generace PCIe

Rychlost NVMe disku omezuje generace sběrnice PCIe (3.0, 4.0, 5.0). Každá přibližně zdvojnásobuje rychlost jedné linky a generace jsou zpětně kompatibilní. Porovnání je v článku [SSD disk: NVMe, nebo SATA?](/poradna/ssd-nvme-nebo-sata/). Nabídka: [NVMe SSD disky](/komponenty/ssd-disky/nvme/).
