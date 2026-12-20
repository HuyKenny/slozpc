---
title: "HDMI nebo DisplayPort? Jak propojit monitor s grafikou"
description: "Zjisti, který konektor použít pro QHD, 4K nebo vysokou frekvenci. Praktický postup pro výběr kabelu, zapojení redukce i řešení limitu 60 Hz."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/integrovana-vs-dedikovana-grafika-1200.webp
  alt: "Grafická karta GeForce RTX na stole"
  author: "Trần Chính"
  authorUrl: https://www.pexels.com/@tr-n-chinh-587690133
  source: Pexels
  pageUrl: https://www.pexels.com/photo/geforce-rtx-graphics-card-20391486/
sources:
  - title: "RTINGS, přenosové možnosti HDMI a DisplayPortu"
    url: "https://www.rtings.com/monitor/learn/hdmi-vs-displayport"
  - title: "Microsoft, změna obnovovací frekvence ve Windows"
    url: "https://support.microsoft.com/cs-cz/windows/hardware/display-graphics/change-the-refresh-rate-on-your-monitor-in-windows"
  - title: "VESA, DisplayPort přes USB-C"
    url: "https://www.displayport.org/displayport-over-usb-c/"
related: [jak-pripojit-dva-monitory, jak-pripojit-monitor-k-notebooku, vsync-freesync-g-sync]
---

Nejspolehlivější volba je přímý kabel mezi dvěma porty, které podporují požadovaný režim. U stolního PC se často hodí DisplayPort, u televizoru nejčastěji využiješ HDMI. Pokud máš obojí, otevři v manuálu monitoru tabulku podporovaných rozlišení pro každý vstup zvlášť.

## Začni od cílového režimu

Představ si, že chceš na monitoru 2560 × 1440 při 165 Hz. V tabulce najdeš pro HDMI maximum 144 Hz a pro DisplayPort 165 Hz. V tomto příkladu zvol DisplayPort. Ani dražší HDMI kabel nepřidá vstupu monitoru chybějící režim.

Vypiš si vedle sebe čtyři údaje.

1. Jaké rozlišení a frekvenci chceš současně?
2. Zvládne je použitý výstup [grafické karty](/komponenty/graficke-karty/)?
3. Přijme je vybraný vstup monitoru i se zapnutým HDR nebo proměnlivou frekvencí?
4. Odpovídá kabel požadované přenosové rychlosti?

U nejvyšších režimů se může v manuálu objevit zkratka DSC. Jde o kompresi přenášeného obrazu. Pokud ji daný režim vyžaduje, ověř podporu na obou koncích.

## Když potřebuješ redukci

U adaptéru si přečti směr převodu. Kabel z DisplayPortu počítače do HDMI monitoru nemusí fungovat obráceně. U výstupu HDMI a vstupu DisplayPort bývá potřeba aktivní převodník, někdy s vlastním napájením. Zkontroluj i jeho maximální frekvenci. Samotné označení 4K ji neprozradí.

## Proč Windows nabízí jen 60 Hz

Ve Windows 11 otevři **Nastavení → Systém → Obrazovka → Upřesnit zobrazení**. Vyber správný monitor a zkontroluj nabízené frekvence. U některých modelů musíš nejvyšší režim povolit také v menu displeje.

Pokud používáš dokovací stanici, zkus pro kontrolu přímé spojení. Jakmile se vyšší frekvence objeví, prověř limity doku při daném počtu obrazovek. U notebooku může rozhodnout i [konkrétní USB-C port](/poradna/jak-pripojit-monitor-k-notebooku/).
