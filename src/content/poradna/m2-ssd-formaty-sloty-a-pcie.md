---
title: "M.2 SSD: formáty 2230, 2242, 2280, sloty a PCIe"
description: "Co znamená M.2 u SSD: rozměry 2230, 2242 a 2280, rozdíl mezi SATA a NVMe, klíče B a M, generace PCIe a jak poznat, jaký disk do tvé desky zapadne."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/m2-ssd-formaty-sloty-a-pcie-1200.webp
  alt: "Disk SSD NVMe ve formátu M.2 zasazený do desky s plošnými spoji"
  author: "Przemek Leśniewski"
  authorUrl: https://www.pexels.com/@lesior
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-lexar-nvme-ssd-on-circuit-board-35984425/
sources:
  - title: "Wikipedia – M.2 (formáty, klíče, rozhraní)"
    url: https://en.wikipedia.org/wiki/M.2
  - title: "Wikipedia – NVM Express"
    url: https://en.wikipedia.org/wiki/NVM_Express
  - title: "Wikipedia – PCI Express (rychlosti jednotlivých generací)"
    url: https://en.wikipedia.org/wiki/PCI_Express
  - title: "NVM Express – oficiální stránky standardu"
    url: https://nvmexpress.org/
related: [ssd-nvme-nebo-sata, jak-vybrat-zakladni-desku, ssd-vs-hdd]
---

**M.2 není rychlost, ale tvar a konektor.** Říká jen, jak je disk velký a jak se zasouvá do desky. Jestli je uvnitř pomalejší SATA, nebo rychlé NVMe, se pozná podle jiného údaje. Právě tady lidé nejčastěji kupují špatně, proto si to rozebereme.

## Co znamenají čísla 2230, 2242 a 2280

Čtyřčíslí je kód rozměru: první dvě číslice jsou **šířka v milimetrech**, zbylé dvě **délka**. Disk **2280** je tedy 22 mm široký a 80 mm dlouhý, disk **2242** má 42 mm na délku. Standard M.2 počítá s několika délkami (30, 42, 60, 80 a 110 mm), v počítačích se ale nejčastěji potkáš s těmito:

| Kód | Rozměr | Kde se používá |
|---|---|---|
| 2230 | 22 × 30 mm | kompaktní zařízení a malé notebooky |
| 2242 | 22 × 42 mm | kompaktní notebooky a mini PC |
| 2280 | 22 × 80 mm | stolní desky, nejběžnější volba |
| 22110 | 22 × 110 mm | delší disky, hlavně pro servery a pracovní stanice |

Do stolního PC se nejčastěji kupuje **2280**. Základní deska má u slotu otvory pro zajišťovací šroub na několika vzdálenostech, takže si před nákupem ověř v manuálu, jaké délky disku tvůj slot přijme. Kratší disky (2230, 2242) se kupují hlavně do kompaktních zařízení.

## SATA, nebo NVMe: rozhoduje klíč a rozhraní

Konektor M.2 umí přenášet až **čtyři linky PCI Express** a také jeden port SATA 3.0 (6 Gbit/s). Jaké rozhraní disk skutečně používá, ukazuje výřez v konektoru, takzvaný **klíč**:

- **M.2 SATA** má obvykle klíč **B**. Běží přes stejný protokol jako 2,5" SATA disky, takže rychlost nejde nad hranici SATA.
- **M.2 NVMe** má obvykle klíč **M** a komunikuje přes PCIe a protokol NVMe, který je navržený přímo pro SSD a zvládá mnoho příkazů najednou.
- Některé disky mají klíč **B+M** a zasunou se do obou typů slotů.

Pozor: SATA disk a NVMe disk vypadají skoro stejně a oba mají označení M.2. Slot v desce ale nemusí umět oba typy. Údaj „podporuje NVMe“ nebo „podporuje SATA“ najdeš u slotu v manuálu základní desky. Víc o rozdílu v rychlosti a o tom, kolik terabajtů potřebuješ, najdeš v článku [SSD disk: NVMe, nebo SATA?](/poradna/ssd-nvme-nebo-sata/).

## PCIe 3.0, 4.0 a 5.0

NVMe disk běží na sběrnici [PCI Express](/slovnik/pcie/) a její **generace** určuje strop rychlosti. Každá generace přibližně zdvojnásobuje rychlost jedné linky: PCIe 3.0 dává asi 985 MB/s na linku, PCIe 4.0 zhruba dvojnásobek a PCIe 5.0 opět dvojnásobek (32 GT/s). Disk používá obvykle čtyři linky.

Co z toho plyne pro nákup:

- Generace jsou navzájem **zpětně kompatibilní**. Disk PCIe 4.0 funguje i ve slotu PCIe 3.0, jen poběží pomaleji.
- Disk PCIe 5.0 má smysl jen ve slotu, který PCIe 5.0 opravdu umí. Do desky s PCIe 4.0 ho zasunout půjde, ale rychlost bude omezená deskou.
- Maximální rychlost z krabice je číslo z ideálních podmínek. Jak se konkrétní disk chová při dlouhém kopírování nebo za horka, ukážou jen nezávislé testy daného modelu.

Přehledně ve sbírce: [SSD disky PCIe 4.0](/komponenty/ssd-disky/pcie-4-0/), [SSD disky PCIe 5.0](/komponenty/ssd-disky/pcie-5-0/) a [všechny NVMe disky](/komponenty/ssd-disky/nvme/).

## Kolik slotů M.2 má tvoje deska

Počet slotů M.2 se liší od desky k desce: levnější desky mívají jeden nebo dva, dražší tři i více. Navíc **nemusí být všechny stejně rychlé**. Jeden slot bývá napojený přímo na procesor, další přes čipovou sadu desky a mohou mít nižší generaci PCIe. Některé desky také sdílejí linky mezi slotem M.2 a SATA porty, takže zapojení jednoho disku může vypnout jiný port. Přesné zapojení vždy zjistíš v manuálu své desky.

Konfigurátor to za tebe hlídá: pokud vybereš víc disků M.2, než má deska slotů, označí sestavu jako nekompatibilní a navrhne řešení. Když desce chybí údaj o počtu slotů, napíše „Nelze ověřit“, ne že je vše v pořádku. Jak kontrola funguje, vysvětluje [metodika kompatibility](/metodika-kompatibility/).

## Chlazení disku

NVMe disky se při dlouhé zátěži zahřívají. Mnoho desek proto nese pod slotem M.2 hliníkový chladič a některé disky mají chladič vlastní. Pokud kupuješ disk s vlastním chladičem, hlídej, jestli se vejde pod kryt slotu a pod grafickou kartu. Pokud ho kupuješ bez chladiče, vyplatí se použít ten od desky.

## Rychlý postup výběru

1. Podívej se do manuálu desky: kolik má slotů M.2, jaký typ (NVMe, SATA) a jakou generaci PCIe.
2. Pro hlavní disk vyber **M.2 2280 NVMe** odpovídající generace desky.
3. Pokud je rozpočet omezený, stačí PCIe 3.0 nebo 4.0, protože rozdíl se projeví hlavně při kopírování velkých souborů.
4. Zkontroluj, jestli disk nepotřebuje chladič, který se do skříně nevejde.
5. Sestavu zkontroluj v [konfigurátoru](/konfigurator/), který ohlídá počet slotů.

Pokud vybíráš celou sestavu, začni v [konfigurátoru](/konfigurator/) nebo si ve [volném režimu](/konfigurator/volny/) poskládej díly sám. Pro orientaci v rychlostech obecně si přečti i článek [SSD vs. HDD](/poradna/ssd-vs-hdd/).
