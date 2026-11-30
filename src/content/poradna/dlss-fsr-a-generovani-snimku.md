---
title: "DLSS, FSR a generování snímků: co to je a kdy to zapnout"
description: "Co je DLSS a FSR, jak se liší upscaling od generování snímků, kdy zapnout režim Quality a proč nestačí porovnávat FPS s generováním a bez něj."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/dlss-fsr-a-generovani-snimku-1200.webp
  alt: "Herní setup s dvěma monitory a počítačem s RGB osvětlením"
  author: "Atahan Demir"
  authorUrl: https://www.pexels.com/@atahandemir
  source: Pexels
  pageUrl: https://www.pexels.com/photo/vibrant-rgb-gaming-setup-with-dual-monitors-33050962/
sources:
  - title: "NVIDIA – technologie DLSS"
    url: https://www.nvidia.com/en-us/geforce/technologies/dlss/
  - title: "AMD – FidelityFX Super Resolution (FSR)"
    url: https://www.amd.com/en/products/graphics/technologies/fidelityfx/super-resolution.html
  - title: "Wikipedia – Deep learning super sampling"
    url: https://en.wikipedia.org/wiki/Deep_learning_super_sampling
  - title: "ComputerBase – test grafik 2026 (nastavení měření: upscaling v režimu Quality, bez generování snímků)"
    url: https://www.computerbase.de/artikel/grafikkarten/nvidia-geforce-amd-radeon-benchmark-test-2026.97097/
related: [jak-vybrat-grafickou-kartu, kolik-vram-potrebujes, bottleneck-co-to-je-a-jak-ho-poznat, jak-vybrat-herni-pocitac]
---

DLSS a FSR jsou technologie, které mají hrám přidat FPS bez toho, aby se musela koupit výkonnější grafika. Pod jedním názvem se ale skrývá víc různých věcí. Pokud je nerozlišuješ, snadno si pořídíš kartu podle čísel, která ve tvé hře neplatí.

## Dvě základní věci: upscaling a generování snímků

**Upscaling (Super Resolution).** Hra se vykreslí v nižším rozlišení, než má tvůj monitor, a technologie obraz zvětší na cílové rozlišení. Grafika má méně práce, takže dá víc snímků za sekundu. U DLSS obraz zvětšuje neuronová síť, u FSR to dělá algoritmus AMD, v novějších verzích také s využitím strojového učení.

**Generování snímků (Frame Generation).** Technologie vloží mezi dva skutečně vykreslené snímky další, dopočítaný. Obraz je plynulejší, ale vložený snímek hra nevykreslila. NVIDIA nabízí i Multi Frame Generation, která dopočítá víc snímků mezi každé dva skutečné. AMD má vlastní FSR Frame Generation.

Důležitý rozdíl: upscaling zvyšuje i skutečnou rychlost hry, generování snímků hlavně plynulost obrazu. Reakce na ovládání se řídí skutečnými snímky, ne těmi dopočítanými.

## Jak se jmenují jednotlivé funkce

U NVIDIA GeForce RTX se pod značkou DLSS dnes skrývá několik funkcí: Super Resolution (upscaling), Frame Generation a Multi Frame Generation, Ray Reconstruction (čištění obrazu při ray tracingu) a DLAA (vyhlazování hran v nativním rozlišení). Novější verze DLSS, které NVIDIA na své stránce uvádí, přidávají další funkce, dostupnost se ale liší podle generace karty a konkrétní hry. Přesný přehled najdeš na [stránce DLSS u NVIDIA](https://www.nvidia.com/en-us/geforce/technologies/dlss/).

AMD u FSR rozlišuje FSR Upscaling (dřív označovaný jako FSR 4), FSR Frame Generation a další funkce rodiny FSR „Redstone“. Podle AMD fungují starší varianty FSR i na starších Radeonech a na integrované grafice procesorů Ryzen, nejnovější funkce založené na strojovém učení ale cílí na novější Radeony (řady RX 6000, 7000 a 9000 podle tabulky AMD). Podporu pro svou kartu si ověř v [tabulce AMD](https://www.amd.com/en/products/graphics/technologies/fidelityfx/super-resolution.html).

## Režimy kvality

Upscalery nabízejí několik režimů, obvykle s názvy Quality, Balanced a Performance. Čím agresivnější režim, tím nižší rozlišení se uvnitř vykresluje a tím víc FPS, ale obraz je měkčí. Pro začátek se hodí **Quality**: obraz je při hraní na běžné vzdálenosti blízký nativnímu a přínos pro FPS je znát.

## Kdy to zapnout

- **Hra je pod rozlišením, které chceš.** U 1440p a 4K monitorů je upscaling běžný způsob, jak udržet plynulost.
- **Zapínáš ray tracing.** Je výpočetně náročný, a snížení vnitřního rozlišení tak ulehčí grafice.
- **Karta je na hraně.** Upscaling prodlouží život starší grafice, ale nezachrání nedostatek grafické paměti, o tom píšeme v článku [Kolik VRAM potřebuješ](/poradna/kolik-vram-potrebujes/).

Kdy **ne**:
- U rychlých online her, kde záleží na reakci, je lepší dosáhnout vysokých FPS samotným výkonem karty.
- Generování snímků se hodí, když hra už před jeho zapnutím běží rozumně plynule. Pomalou hru neopraví, dopočítané snímky jen zvýší plynulost obrazu.

## Pozor na srovnání FPS

Číslo FPS bez poznámky o nastavení je nepoužitelné. Karta s generováním snímků může ukázat dvojnásobek FPS oproti stejné kartě bez něj, přestože výkon grafiky je stejný. Totéž platí o upscalingu: FSR 3.1 vypadá hůř než novější verze, takže výsledky se v testech nedají poctivě míchat.

U nás proto uvádíme jen **naměřená FPS z jednoho citovaného testu**. V testu ComputerBase, ze kterého čerpáme u novějších grafik, běželo DLSS a FSR v režimu Quality a **bez generování snímků**. Tam, kde starší karta uměla jen FSR 3.1, to máme u hodnoty poznamenané. Postup popisujeme na stránce [Metodika FPS](/metodika-fps/).

## Co z toho plyne při výběru grafiky

1. Nekupuj kartu podle FPS s generováním snímků, ale podle výsledků bez něj.
2. Pokud hraješ na NVIDIA, sleduj, které funkce DLSS karta podporuje. Pokud na AMD, ověř verzi FSR pro svou generaci.
3. Podívej se na [žebříček grafik podle ceny za FPS](/nejlepsi-graficke-karty/), který počítá s měřením bez dopočítaných snímků.

Konkrétní karty a jejich nabídky najdeš v [katalogu grafických karet](/komponenty/graficke-karty/). Jak vybrat kartu k procesoru a zdroji, zkontroluje [konfigurátor](/konfigurator/).
