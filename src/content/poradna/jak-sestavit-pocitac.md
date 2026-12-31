---
title: "Jak sestavit počítač: postup výběru a kontrola kompatibility"
description: "Jak sestavit počítač: v jakém pořadí vybírat komponenty, na co se dívat v parametrech a které kombinace do sebe nezapadnou. Postup od procesoru po zdroj."
published: "2026-11-28"
updated: "2026-11-28"
image:
  src: /images/poradna/jak-sestavit-pocitac-1200.webp
  alt: "Ruka vkládá procesor do patice na základní desce"
  author: "IT services EU"
  authorUrl: https://www.pexels.com/@it-services-eu-9278798
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-touching-the-laptop-hardware-7596370/
sources:
  - title: "AMD – procesory Ryzen pro stolní počítače"
    url: https://www.amd.com/en/products/processors/desktops/ryzen.html
  - title: "Intel – databáze specifikací procesorů (ARK)"
    url: https://www.intel.com/content/www/us/en/ark.html
  - title: "NVIDIA – GeForce RTX 5070, specifikace včetně doporučeného zdroje"
    url: https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/
related: [ddr4-vs-ddr5, jak-vybrat-zdroj, kolik-ram-potrebuji]
---

Počítač se skládá z dílů, které na sebe navazují. Nejvíc práce ušetříš, když postupuješ od procesoru a desky, protože ty určují, jaké paměti, chladiče a skříně můžeš použít. V [konfigurátoru](/konfigurator/) můžeš začít libovolnou komponentou — kontrola kompatibility běží průběžně. Postup krok za krokem popisuje [návod k sestavení PC v konfigurátoru](/poradna/jak-sestavit-pc-v-konfiguratoru/).

## 1. Procesor a patice

Každý procesor má **patici** (socket): AMD Ryzen 7000/8000/9000 používají AM5, starší Ryzen 3000/5000 AM4, Intel Core 12.–14. generace LGA1700 a Intel Core Ultra 200S LGA1851. Procesor jde jen do desky se stejnou paticí. U procesoru zkontroluj také, jestli má **integrovanou grafiku** (bez ní potřebuješ grafickou kartu) a jestli je v balení **chladič**.

## 2. Základní deska

Deska musí mít stejnou patici jako procesor. Čipová sada (např. B650, B850, B760, Z890) určuje výbavu desky. U novějších procesorů na starší desce se stejnou paticí může být potřeba **aktualizace BIOSu** — výrobce desky to uvádí v seznamu podporovaných procesorů.

Formát desky (ATX, Micro-ATX, Mini-ITX) rozhoduje o tom, do jaké skříně se vejde.

## 3. Operační paměť

Deska podporuje buď DDR4, nebo DDR5 — moduly nejsou zaměnitelné (podrobně v článku [DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/)). Pro stolní počítač kupuj moduly **DIMM**, ne notebookové SO-DIMM. Dva stejné moduly využijí dvoukanálový režim.

## 4. Grafická karta

U karty sleduj **délku** (musí se vejít do skříně), **šířku ve slotech** a **napájecí konektory** — novější karty používají 16pinový konektor 12V-2x6. Výrobce čipu uvádí doporučený výkon zdroje, například pro GeForce RTX 5070 je to 650 W.

## 5. Napájecí zdroj

Zdroj musí mít dostatečný výkon s rezervou a správné konektory pro grafickou kartu. Jak na to, popisuje článek [Jak vybrat zdroj](/poradna/jak-vybrat-zdroj/).

## 6. Skříň

Ve specifikacích skříně najdeš podporované formáty desek, **maximální délku grafické karty**, **maximální výšku chladiče** procesoru, maximální délku zdroje a podporované radiátory vodního chlazení. Všechny tyto hodnoty porovnává náš konfigurátor.

## 7. Chlazení procesoru

Chladič musí podporovat patici procesoru a vejít se do skříně. Výrobci chladičů uvádějí chladicí výkon (TDP), který by měl být alespoň takový jako TDP procesoru.

## 8. Disky

Disky M.2 NVMe se zasouvají přímo do desky — počet slotů M.2 je omezený. Disky 2,5" a 3,5" se připojují kabelem SATA.

## Co konfigurátor kontroluje a co ne

Kontrolujeme pevnými pravidly hodnoty z parametrů, které uvádějí obchody (přehled v [metodice](/metodika-kompatibility/)). Pokud údaj chybí, výsledek označíme jako „Nelze ověřit“ — nikdy ho nepovažujeme za kompatibilní. Detaily jako přesné umístění konektorů nebo kolize chladiče s vysokými paměťmi z dat obvykle zjistit nejde; ověř je v manuálu výrobce.

Až budeš mít díly vybrané, přečti si [jak upgradovat PC](/poradna/jak-upgradovat-pc/) a [M.2 SSD: formáty, sloty a PCIe](/poradna/m2-ssd-formaty-sloty-a-pcie/).
