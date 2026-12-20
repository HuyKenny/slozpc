---
title: "Jak aktualizovat ovladače grafické karty ve Windows"
description: "Najdi správný ovladač pro NVIDIA, AMD nebo Intel, zkontroluj jeho verzi a připrav si návrat k předchozí verzi, pokud se hra začne sekat."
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
  - title: "Microsoft, aktualizace a vrácení ovladače ve Správci zařízení"
    url: "https://support.microsoft.com/cs-cz/windows/hardware/drivers/update-drivers-through-device-manager-in-windows"
  - title: "NVIDIA, správa ovladačů v aplikaci NVIDIA"
    url: "https://www.nvidia.com/cs-cz/geforce/news/nvidia-app-download-and-features/"
  - title: "AMD, automatické rozpoznání podporované grafiky"
    url: "https://www.amd.com/en/resources/support-articles/faqs/gpu-131.html"
  - title: "Intel, instalace grafického ovladače ve Windows"
    url: "https://www.intel.com/content/www/us/en/support/articles/000005629/graphics-drivers.html"
related: [monitor-bez-signalu, jak-zvysit-fps, jak-zjistit-komponenty-v-pc]
---

Jestli konkrétní hra po aktualizaci požaduje novější ovladač, opiš si číslo požadované verze. Když řešíš pády, poznamenej si i poslední verzi, se kterou hra fungovala. Bez těchto údajů se po několika pokusech těžko poznává, co se změnilo.

## Kterou grafiku ve skutečnosti používáš

Ve **Správci zařízení** rozbal Grafické adaptéry. Otevři vlastnosti karty a na kartě Ovladač si zapiš datum a verzi. Číslování ve Windows může vypadat jinak než číslo balíčku na webu výrobce.

U notebooku často uvidíš dvě zařízení. Ve Správci úloh v přehledu procesů můžeš zobrazit sloupec Modul GPU a přiřadit jeho číslo k názvu grafiky na kartě Výkon. Integrovanou grafiku kvůli tomu nevypínej, může obsluhovat displej.

## Kde vzít instalační balíček

* **GeForce** nabízí aktualizace v aplikaci NVIDIA. Pro nové hry hledej Game Ready, u tvůrčích aplikací ověř doporučení jejich výrobce pro Studio.
* **Radeon** můžeš na podporovaném počítači identifikovat pomocí nástroje AMD Auto-Detect. Zkontroluj, které součásti nabízí k instalaci.
* **Intel** vybírej podle přesného modelu grafiky a verze Windows. U notebooků všech značek nejprve ověř, zda výrobce počítače nedoporučuje vlastní upravený balíček.

Ulož práci, zavři hry a nech instalaci doběhnout. Obraz může krátce probliknout. Po požadovaném restartu ověř novou verzi a [zopakuj stejnou herní scénu](/poradna/jak-zvysit-fps/).

## Když se po instalaci objeví problémy

Ve vlastnostech konkrétního adaptéru zkus na kartě Ovladač volbu **Vrátit změny ovladače**. Pokud je nedostupná, Windows nemusí mít starý balíček uložený. Stáhni poslední funkční verzi od výrobce zařízení. Vyhni se univerzálním instalátorům z reklam ve vyhledávání.
