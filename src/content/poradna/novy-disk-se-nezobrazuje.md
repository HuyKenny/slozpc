---
title: "Nový SSD se nezobrazuje ve Windows. Jak najít příčinu"
description: "Rozliš disk bez písmene, nový disk bez oddílu a jednotku, kterou nevidí ani základní deska. Zjisti, kdy je bezpečné disk inicializovat."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-upgradovat-pc-1200.webp
  alt: "Technik zapojuje kabely v otevřené skříni stolního počítače"
  author: "Anete Lusina"
  authorUrl: https://www.pexels.com/@anete-lusina
  source: Pexels
  pageUrl: https://www.pexels.com/photo/crop-faceless-man-fixing-cables-in-system-unit-4792713/
sources:
  - title: "Microsoft Learn, inicializace nového disku"
    url: "https://learn.microsoft.com/cs-cz/windows-server/storage/disk-management/initialize-new-disks"
  - title: "Microsoft Learn, přiřazení písmene jednotky"
    url: "https://learn.microsoft.com/cs-cz/windows-server/storage/disk-management/change-a-drive-letter"
  - title: "Microsoft Learn, řešení potíží se správou disků"
    url: "https://learn.microsoft.com/windows-server/storage/disk-management/troubleshooting-disk-management"
related: [klonovani-disku-na-ssd, zivotnost-ssd, m2-ssd-formaty-sloty-a-pcie]
---

Po instalaci druhého SSD otevři nabídku po kliknutí pravým tlačítkem na Start a vyber **Správa disků**. Průzkumník ukazuje přístupné jednotky. Správa disků navíc zobrazí fyzický disk, který zatím nemá vytvořený svazek.

Než cokoli potvrdíš, zjisti, zda je disk opravdu nový a prázdný. U použitého disku s důležitými daty odmítni výzvu k inicializaci nebo formátování, dokud neznáš příčinu.

## Disk vidíš ve spodní části okna

Porovnej kapacitu s koupeným modelem a ve vlastnostech ověř jeho identitu. Číslo Disk 0 nebo Disk 1 samo o sobě neříká, který disk jsi právě přidal.

* **V pořádku, ale bez písmene.** U běžného datového svazku s podporovaným souborovým systémem může stačit volba pro změnu písmene jednotky a přidání volného písmene. Systémové a obnovovací oddíly nech beze změny.
* **Neinicializováno.** U ověřeného prázdného SSD pro současný počítač s Windows obvykle zvolíš GPT. Potom v nepřiděleném prostoru vytvoř jednoduchý svazek.
* **Nepřiděleno na zcela novém disku.** Průvodce vytvořením svazku nabídne velikost, písmeno a formátování. Pro interní datovou jednotku ve Windows se běžně používá NTFS.
* **RAW nebo nepřiděleno na starém disku.** Pokud očekáváš soubory, zastav zápis a řeš jejich obnovu.

## Disk úplně chybí

Zkus ve Správě disků znovu vyhledat disky a ověř, zda ho detekuje UEFI v přehledu úložišť. Prázdný SSD se nemusí objevit v seznamu spouštěcích zařízení.

U SATA zkontroluj po vypnutí a odpojení počítače datový i napájecí kabel. U M.2 si v manuálu desky ověř [podporu slotu pro konkrétní disk](/kompatibilita/ssd-a-deska/). Některé sloty jsou dostupné jen s určitou generací procesoru nebo sdílejí připojení s jiným portem.
