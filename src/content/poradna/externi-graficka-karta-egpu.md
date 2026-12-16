---
title: "Externí grafická karta (eGPU): jak funguje a vyplatí se?"
description: "Externí grafická karta pro notebook: jak eGPU funguje přes Thunderbolt, USB4 nebo OCuLink, jaká jsou omezení rychlosti, co potřebuješ a kdy je lepší stolní PC."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/externi-graficka-karta-egpu-1200.webp
  alt: "Notebook s připojeným kabelem a rozbočovačem USB-C na stole"
  author: "kaboompics"
  authorUrl: https://www.pexels.com/@karola-g
  source: Pexels
  pageUrl: https://www.pexels.com/photo/usb-hub-type-c-dock-adapter-4195406/
sources:
  - title: "Wikipedia – Graphics processing unit (External GPU)"
    url: https://en.wikipedia.org/wiki/Graphics_processing_unit
  - title: "Wikipedia – Thunderbolt"
    url: https://en.wikipedia.org/wiki/Thunderbolt_(interface)
  - title: "Wikipedia – PCI Express (OCuLink, externí PCIe)"
    url: https://en.wikipedia.org/wiki/PCI_Express
related: [integrovana-vs-dedikovana-grafika, jak-vybrat-grafickou-kartu, slozit-pc-nebo-koupit-hotove]
---

**Externí grafická karta (eGPU) je samostatná grafická karta v krabici, kterou připojíš k notebooku kabelem.** Notebook pak počítá hry a grafiku na ní místo na vlastním slabším čipu. Zní to jako ideální řešení, ale má několik háčků, které je dobré znát před nákupem.

## Co si pod „externí grafickou kartou“ lidé představují

Pod tímto výrazem se hledá dvojí věc:

1. **eGPU** – skutečná grafická karta (třeba GeForce nebo Radeon) v pouzdru, o které je tento článek.
2. **Grafický adaptér na USB** – malá krabička, která notebooku přidá výstup na další monitor (HDMI, DisplayPort). Nezvyšuje herní výkon, jen přidává obrazové výstupy.

Pokud chceš jen víc monitorů, stačí adaptér nebo dokovací stanice. Pokud chceš ve hrách vyšší výkon, pokračuj dál.

## Jak eGPU funguje

Karta v počítači komunikuje přes sběrnici **PCI Express**. U eGPU se tato sběrnice vede ven z notebooku kabelem. Jako takový kabel slouží:

- **Thunderbolt 3, 4 a 5 a USB4 s podporou Thunderbolt.** Thunderbolt 3 přenáší PCIe po čtyřech linkách a nabízí až 40 Gbit/s (zhruba 5 GB/s). Thunderbolt 4 zaručuje pro PCIe alespoň 32 Gbit/s a Thunderbolt 5 nabízí na PCIe dvojnásobek, tedy 64 Gbit/s (PCIe 4.0 ×4).
- **OCuLink.** Jde o kabelové vedení [sběrnice PCIe](/slovnik/pcie/). První verze podporuje až čtyři linky PCIe 3.0 (asi 3,9 GB/s), novější OCuLink-2 pak 8 nebo 16 GB/s. Najdeš ho jen u omezeného počtu notebooků a mini PC.
- **Starší ExpressCard nebo mPCIe.** Mají mnohem nižší propustnost a dnes se pro eGPU téměř nepoužívají.

Pouzdro (dok) s kartou má vlastní napájecí zdroj, protože výkonná grafika může odebírat stovky wattů a notebook by ji neutáhl.

## Hlavní omezení: propustnost sběrnice

Ve stolním počítači je grafická karta zasunutá do slotu **PCIe ×16**. Například PCIe 4.0 ×16 přenese asi 31,5 GB/s v každém směru. Thunderbolt 3 poskytuje zhruba 5 GB/s, tedy několikrát míň. Data mezi procesorem a kartou tak jdou užším „potrubím“ a karta nemůže ukázat plný výkon, který by měla ve stolním počítači. Jak velká ztráta bude, záleží na kartě, hře a nastavení. Konkrétní čísla proto nenabízíme a doporučujeme hledat nezávislé testy konkrétní kombinace notebooku, pouzdra a karty.

Další věci, které výsledek ovlivňují:

- **Procesor notebooku.** I když je karta silná, výkon ve hře omezí slabý procesor.
- **Obraz na displej notebooku.** Pokud se obraz vrací do displeje notebooku, nese ho stejná sběrnice. Výstup přímo na externí monitor připojený ke kartě bývá pro sběrnici šetrnější.
- **Podpora.** Ne každý notebook má port, který eGPU zvládá. Ověř, že port nese označení Thunderbolt nebo že výrobce notebooku eGPU výslovně podporuje.

## Co potřebuješ

1. Notebook s portem Thunderbolt (nebo OCuLink) a podporou eGPU.
2. Pouzdro s napájecím zdrojem a místem pro kartu (zkontroluj délku a konektory karty).
3. Grafickou kartu, která se do pouzdra vejde a odpovídá jeho zdroji. Kartu vybereš podle článku [Jak vybrat grafickou kartu](/poradna/jak-vybrat-grafickou-kartu/).
4. Ovladače výrobce karty a aktuální BIOS a ovladače notebooku.

## Vyplatí se eGPU?

Je to rozumné řešení, pokud:

- **už vlastníš notebook,** který chceš zachovat, a potřebuješ mu občas přidat grafický výkon doma,
- chceš nosit notebook na cesty a doma ho připojit k velkému monitoru,
- máš k dispozici grafickou kartu, kterou chceš znovu využít.

Je to horší nápad, pokud:

- kupuješ vše nově. Pouzdro, karta a kabel dohromady jsou nákladné a výkon je kvůli sběrnici nižší než ve stolním počítači,
- stačí ti občasné hraní. Notebook s dedikovanou grafikou nebo [hotový stolní počítač](/hotove-pc/) může vyjít lépe,
- potřebuješ přenosnost bez pouzdra (eGPU se s sebou nosí špatně).

Pokud má počítač stát doma na stole, je obvykle výhodnější klasická sestava. Porovnání je v článku [Složit PC, nebo koupit hotové?](/poradna/slozit-pc-nebo-koupit-hotove/) a návrh dílů ti sestaví [PC konfigurátor](/konfigurator/). Rozdíl mezi grafikou v procesoru a samostatnou kartou vysvětluje článek [Integrovaná, nebo dedikovaná grafika](/poradna/integrovana-vs-dedikovana-grafika/).

## Shrnutí

- eGPU vede sběrnici PCIe ven z notebooku přes Thunderbolt, USB4 nebo OCuLink.
- Kabel je užší než slot ve stolním PC, proto karta nepodá plný výkon.
- Dává smysl jako doplněk k notebooku, který už máš. Při nákupu od nuly se vyplatí porovnat stolní počítač.
