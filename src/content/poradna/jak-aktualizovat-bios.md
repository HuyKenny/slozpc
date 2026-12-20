---
title: "Jak zjistit verzi BIOSu a bezpečně naplánovat aktualizaci"
description: "Před výměnou CPU ověř verzi BIOSu, revizi desky i podporu nového procesoru. Zjisti, co si připravit a kdy aktualizaci raději odložit."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/je-ryzen-5-5600-stale-dobra-volba-1200.webp
  alt: "Detailní pohled na základní desku s procesorem AMD"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/black-computer-component-19892598/
sources:
  - title: "ASUS, příklad aktualizace nástrojem EZ Flash 3"
    url: "https://www.asus.com/support/faq/1012815/"
  - title: "Microsoft, vyhledání obnovovacího klíče BitLocker"
    url: "https://support.microsoft.com/cs-cz/windows/security/encryption/find-your-bitlocker-recovery-key"
  - title: "AMD, podpora generací procesorů na AM4"
    url: "https://www.amd.com/en/products/processors/chipsets/am4.html"
related: [am4-vs-am5, windows-11-pozadavky-tpm, jak-zjistit-komponenty-v-pc]
---

Nový procesor může do patice fyzicky pasovat, ale deska ho bez novějšího firmwaru nerozpozná. Nejlepší chvíle k ověření je ještě před vyjmutím starého CPU. Pokud počítač funguje a neřešíš konkrétní problém, nejdřív si přečti, co nová verze opravuje.

## Jak zjistit verzi bez rozebírání PC

Ve Windows stiskni **Win + R**, napiš **msinfo32** a potvrď. V souhrnu systému vyhledej verzi a datum BIOSu, výrobce a [model základní desky](/poradna/jak-zjistit-komponenty-v-pc/). U hotové sestavy nebo notebooku vycházej z podpory výrobce celého zařízení.

Na stránce desky porovnej označení včetně dodatků WiFi, D4 a hardwarové revize. V seznamu podporovaných procesorů najdi přesný nový model a nejstarší podporovanou verzi BIOSu. Číslování kontroluj podle historie vydání daného výrobce.

## Co připravit před změnou

* Zálohuj důležitá data. Používáš-li šifrování zařízení nebo BitLocker, ověř přístup k obnovovacímu klíči i z jiného zařízení.
* Poznamenej si pořadí spouštění, režim řadiče disků a vlastní nastavení ventilátorů a pamětí.
* Projdi poznámky ke všem potřebným meziverzím. Ověř také, zda se zachová podpora dosavadního CPU.
* Pokud počítač náhodně ztrácí napájení nebo pro něj nemáš jednoznačně správný soubor, aktualizaci odlož.

## Jak probíhá aktualizace z UEFI

Například u podporovaných desek ASUS lze připravit soubor na USB podle návodu a v nabídce EZ Flash vybrat příslušnou verzi. Jiní výrobci používají jiné nástroje a pravidla pro pojmenování souboru. Použij postup přesně pro svoji desku.

Během zápisu nevypínej napájení ani nevytahuj médium. Po dokončení ověř novou verzi a rozpoznání disků a paměti. Pokud už starý procesor nemáš, zkontroluj, zda deska výslovně podporuje aktualizaci bez CPU. Jinak můžeš potřebovat servis.
