---
title: "Jak vybrat počítač na Blender a nastavit GPU pro Cycles"
description: "Zjisti, zda tvoji scénu omezuje výkon procesoru, kapacita VRAM nebo nastavení Cycles. Nauč se číst výsledky Blender Open Data při výběru grafiky."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/bottleneck-co-to-je-a-jak-ho-poznat-1200.webp
  alt: "Detail počítače s grafickou kartou a vodním chlazením"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-computer-with-a-fan-and-water-cooling-system-27350790/
sources:
  - title: "Blender Foundation, požadavky na počítač"
    url: "https://www.blender.org/download/requirements/"
  - title: "Blender Manual, podporované grafiky a nastavení Cycles"
    url: "https://docs.blender.org/manual/en/5.1/render/cycles/gpu_rendering.html"
  - title: "Blender Open Data, význam skóre a průběh testu"
    url: "https://opendata.blender.org/about/"
related: [kolik-vram-potrebujes, co-je-ray-tracing, pc-na-strih-videa]
---

Při modelování tě může zdržovat každé otočení objektu, zatímco u animace rozhoduje čas potřebný na stovky snímků. Než začneš vybírat grafickou kartu podle žebříčku, změř si zvlášť práci v editoru a finální render.

## Jak zapnout výpočet přes grafiku

V předvolbách Blenderu otevři **System** a v části Cycles Render Devices zkontroluj dostupná zařízení. Podle podporovaného hardwaru můžeš narazit na CUDA nebo OptiX u NVIDIA, HIP u AMD, oneAPI u Intelu a Metal na Macu.

Vyber zařízení a v nastavení renderu scény nastav Cycles a GPU Compute. Pokud karta chybí, ověř v dokumentaci přesnou generaci, operační systém a požadovanou verzi ovladače. Pouhá přítomnost samostatné grafiky podporu konkrétního rozhraní nezaručuje.

## Co změřit na vlastní scéně

* Vyber záběr s nejsložitější geometrií a velkými texturami. Zachovej stejné rozlišení, počet vzorků i odšumování.
* Vyrenderuj jej na CPU a potom na GPU. První běh může ovlivnit příprava výpočetních programů, proto pokus zopakuj.
* Sleduj využití [videopaměti](/poradna/kolik-vram-potrebujes/) při přípravě i během výpočtu. Když render selže, zkus na kopii projektu zmenšit textury a omezit dělení povrchů.

Blender uvádí mezi doporučenými parametry 32 GB RAM a 8 GB VRAM. Pro rozsáhlou scénu se řiď změřenou špičkou. Paměť dvou grafických karet se při běžném renderování automaticky nesčítá.

## Jak porovnat cenu a čas

Skóre Blender Open Data vyjadřuje odhad počtu zpracovaných vzorků za minutu napříč testovacími scénami. Porovnávej stejnou verzi benchmarku. Výsledek nevypovídá přímo o plynulosti modelování.

U animace o 600 snímcích znamená úspora 12 sekund na každém snímku dvě hodiny za celý render. Právě takový přepočet na vlastní zakázky pomůže rozhodnout, jestli se dražší karta využije.
