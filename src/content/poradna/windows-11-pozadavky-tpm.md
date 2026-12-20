---
title: "Windows 11 a TPM 2.0. Splňuje tvůj počítač požadavky?"
description: "Zjisti, proč kontrola Windows 11 odmítla počítač. Prověř model procesoru, stav TPM 2.0, způsob spuštění systému i dostupný prostor na disku."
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
  - title: "Microsoft, systémové požadavky Windows 11"
    url: "https://support.microsoft.com/cs-cz/windows/experience/compatibility/windows-11-system-requirements"
  - title: "Microsoft, ověření a povolení TPM 2.0"
    url: "https://support.microsoft.com/cs-cz/windows/security/devicesecurity/enable-tpm-2-0-on-your-pc"
  - title: "Microsoft, obnovovací klíč nástroje BitLocker"
    url: "https://support.microsoft.com/cs-cz/windows/security/encryption/find-your-bitlocker-recovery-key"
related: [jak-aktualizovat-bios, am4-vs-am5, jak-uvolnit-misto-na-disku]
---

Když kontrola kompatibility hlásí chybějící TPM 2.0, s nákupem modulu do základní desky počkej. Řada počítačů podporuje TPM přímo ve firmwaru a funkce může být jen vypnutá. Nejdřív si poznamenej všechny důvody, které uvádí aplikace Kontrola stavu osobního počítače od Microsoftu.

## Jak ověřit TPM ve Windows

Stiskni **Win + R**, napiš **tpm.msc** a potvrď. Pokud se zobrazí informace o připraveném čipu, zkontroluj v údajích o výrobci položku Verze specifikace. Pro Windows 11 hledáš hodnotu 2.0. Číslo verze firmwaru výrobce je samostatný údaj.

Když systém kompatibilní čip nenajde, otevři dokumentaci přesného počítače. Hledej označení Intel PTT, AMD fTPM nebo Security Device Support. Před změnou firmwaru si ověř přístup k obnovovacímu klíči šifrovaného disku. **Kvůli kontrole kompatibility nemaž obsah TPM.**

## Co zkontrolovat vedle procesoru

Pro běžnou instalaci Windows 11 Microsoft uvádí mimo jiné kompatibilní 64bitový procesor s alespoň dvěma jádry a frekvencí 1 GHz, 4 GB RAM, úložiště o kapacitě alespoň 64 GB, TPM 2.0 a UEFI s podporou Secure Boot. Důležité jsou také požadavky na grafiku a displej. Samotné splnění počtu jader nestačí, ověř i podporu konkrétního modelu procesoru.

V nástroji **msinfo32** vyhledej režim systému BIOS. Pokud vidíš starší režim Legacy, nepřepínej ho naslepo na UEFI. Stávající instalace by nemusela nastartovat.

## Má cenu měnit díly?

Pokud kontrola po povolení TPM projde, upgrade kvůli této chybě odpadá. U nepodporovaného procesoru si nejdřív zjisti, [jaké CPU přijme současná deska](/kompatibilita/procesor-a-deska/). Při nedostatku paměti ověř [možnosti rozšíření RAM](/poradna/rozsireni-ram-v-notebooku/). Minimální parametry operačního systému ještě nevypovídají o nárocích tvých aplikací.
