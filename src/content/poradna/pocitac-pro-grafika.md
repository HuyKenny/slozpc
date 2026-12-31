---
title: "Počítač pro grafika a Photoshop. RAM, pracovní disk a barvy"
description: "Vyzkoušej na vrstveném PSD, co zpomaluje Photoshop. Zjisti, jak nastavit paměť, vybrat odkládací disk a připravit monitor na práci s barvami."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-otestovat-novy-pocitac-1200.webp
  alt: "Dva monitory s grafy a nástroji na pracovním stole"
  author: "Jakub Zerdzicki"
  authorUrl: https://www.pexels.com/@jakubzerdzicki
  source: Pexels
  pageUrl: https://www.pexels.com/photo/professional-video-editing-studio-setup-39694504/
sources:
  - title: "Adobe, přidělení operační paměti Photoshopu"
    url: "https://helpx.adobe.com/photoshop/desktop/troubleshoot/performance-stability-issues/adjust-allocated-memory.html"
  - title: "Adobe, nastavení odkládacích disků"
    url: "https://helpx.adobe.com/uk/photoshop/desktop/troubleshoot/troubleshoot-tools-resources/set-up-and-manage-scratch-disks.html"
  - title: "Adobe, kalibrace a profilování monitoru"
    url: "https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/calibrate-and-profile-your-monitor.html"
related: [jak-vybrat-monitor, jak-uvolnit-misto-na-disku, kolik-ram-potrebuji, pc-na-blender]
---

Malý JPEG z webu a plakát s desítkami vrstev zatíží počítač odlišně. Pro výběr sestavy si vezmi kopii většího projektu, na kterém běžně pracuješ. Otevři i další programy, které při práci potřebuješ, třeba prohlížeč s podklady.

## Proč velikost PSD nestačí

Fotografie s rozměry 6 000 × 4 000 bodů má 24 milionů pixelů. Při třech barevných kanálech RGB a osmi bitech na kanál zabere jedna plná vrstva bez komprese přibližně 72 MB obrazových dat. Při šestnácti bitech počítej zhruba se 144 MB.

Deset takových šestnáctibitových vrstev představuje už 1,44 GB. K tomu přibývají masky, historie, náhledy a další otevřené dokumenty. Jde o výpočet samotných pixelů, skutečnou spotřebu RAM si zkontroluj při práci.

## Jak poznat nedostatek RAM a místa na disku

1. V předvolbách výkonu Photoshopu si poznamenej doporučený rozsah paměti. Nech prostor také systému a ostatním aplikacím.
2. Na kopii dokumentu zopakuj náročnou transformaci, několik kroků zpět a uložení. Ve Správci úloh porovnej využití paměti a disku.
3. Při hlášení **Scratch disks are full** zkontroluj přímo v předvolbách vybraný odkládací disk. Uvolni na něm prostor nebo vyber jiný rychlý místní disk s dostatkem místa.

Volná kapacita na jiném disku automaticky nepomůže, pokud ho Photoshop k odkládání dat nepoužívá. Před čištěním si [ověř obsah odstraňovaných souborů](/poradna/jak-uvolnit-misto-na-disku/).

## Co má při práci s barvami přednost

Pro web si ověř pokrytí prostoru sRGB a rovnoměrnost obrazu. U tisku zjisti, s jakým profilem pracuje dodavatel. [Monitor](/poradna/jak-vybrat-monitor/) zkalibruj ve stabilním osvětlení, vytvoř jeho profil a po změně restartuj Photoshop. Profil konkrétního displeje patří do správy barev systému. Při exportu pro klienta zvol dohodnutý barevný prostor dokumentu.
