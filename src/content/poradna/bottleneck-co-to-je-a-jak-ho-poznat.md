---
title: "Bottleneck v PC: co to je a jak ho poznat v praxi"
description: "Co je bottleneck (úzké hrdlo) v počítači, jak poznat, jestli hru brzdí procesor, nebo grafika, a proč nevěřit kalkulačkám s procenty. Postup měření krok za krokem."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/bottleneck-co-to-je-a-jak-ho-poznat-1200.webp
  alt: "Detail počítače s grafickou kartou a vodním chlazením"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-computer-with-a-fan-and-water-cooling-system-27350790/
sources:
  - title: "Wikipedia – Bottleneck (engineering)"
    url: https://en.wikipedia.org/wiki/Bottleneck_(engineering)
  - title: "Wikipedia – Task Manager (Windows)"
    url: https://en.wikipedia.org/wiki/Task_Manager_(Windows)
  - title: "NVIDIA – technologie DLSS (upscaling přesouvá zátěž z grafiky)"
    url: https://www.nvidia.com/en-us/geforce/technologies/dlss/
related: [jak-vybrat-procesor, jak-vybrat-grafickou-kartu, dlss-fsr-a-generovani-snimku, jak-vymenit-grafickou-kartu]
---

**Bottleneck** (česky úzké hrdlo) je část počítače, která při dané činnosti brzdí ostatní. Rychlé díly pak čekají na pomalejší a celek podá menší výkon, než by dokázal. Slovo se používá hlavně u her: „procesor mi brzdí grafiku“ nebo opačně.

Důležité je, že bottleneck **není vlastnost sestavy, ale kombinace sestavy, hry a nastavení**. Stejný počítač může být v jedné hře brzděný procesorem a v jiné grafikou. Úzké hrdlo se úplně odstranit nedá, vždycky bude něco nejpomalejší.

## Proč nevěřit kalkulačkám s procenty

Na webu najdeš „bottleneck kalkulačky“, které řeknou třeba „procesor brzdí grafiku z 18 %“. Takové číslo nemáš z čeho ověřit. Výsledek závisí na hře, rozlišení, nastavení a ovladačích, kalkulačka ale vychází z obecného odhadu. Proto na SložPC **žádné procento úzkého hrdla neuvádíme**, protože by to bylo vymyšlené číslo. Dá se změřit u tebe doma, a to je přesnější.

## Jak ho poznat: vytížení při hraní

Princip: při hře sleduješ, jak jsou vytížené grafika a procesor.

1. Otevři **Správce úloh** (Ctrl + Shift + Esc) a záložku **Výkon**. Najdeš tu vytížení procesoru i GPU (při více grafikách vyber tu hlavní). Pro podrobnější měření se hodí nástroje jako MSI Afterburner nebo přehled v ovladačích výrobce grafiky.
2. Spusť hru v **nastavení, ve kterém normálně hraješ**, a hraj aspoň pár minut v náročné scéně.
3. Podívej se na čísla.

**Co z čísel plyne:**
- **[GPU](/slovnik/gpu/) je trvale blízko 100 %**, procesor má rezervu: hru brzdí grafika. To je typicky v pořádku, kartu využíváš naplno.
- **GPU je zjevně pod plným vytížením** (například kolem poloviny) a FPS přitom nejsou tak vysoké, jak očekáváš: grafika čeká na něco jiného, nejčastěji na procesor.
- Pozor, celkové vytížení procesoru může ukazovat třeba 30 %, a přesto brzdit. Hra totiž často hodně zatěžuje **jedno vlákno**. V záložce Výkon si zobraz **jednotlivá jádra** a hledej to, které je na hranici.

Důležité: při zjišťování nepoužívej FPS limit ani V-Sync, jinak grafika záměrně nepracuje naplno a výsledek zkreslí.

## Co si z toho odnést

| Situace | Co se děje | Co zkusit |
|---|---|---|
| GPU ~100 %, FPS ti nestačí | brzdí grafika | snížit detaily nebo rozlišení, zapnout upscaling, později silnější karta |
| GPU výrazně pod 100 %, jedno jádro CPU na limitu | brzdí procesor | snížit nastavení, které zatěžuje CPU (počet postav, dohlednost), později nový procesor |
| Obojí má rezervu a FPS jsou nízké | omezení jinde (limit FPS, pomalá paměť, disk) | zkontrolovat FPS limit, V-Sync, volné místo na SSD a RAM |

Upscaling (DLSS, FSR) úzké hrdlo přesouvá: grafika vykresluje menší obraz, takže méně pracuje a hra se více opírá o procesor. Víc v článku [DLSS, FSR a generování snímků](/poradna/dlss-fsr-a-generovani-snimku/).

## Při koupi: vyvážená sestava místo honu za čísly

Nejde o to, aby procesor a grafika měly „stejný výkon“. Jde o to, aby žádný z dílů nebyl výrazně slabší, než potřebuješ pro své hry a monitor. Několik pravidel:

- Pro hraní ve **vyšším rozlišení** (1440p, 4K) rozhoduje víc grafika, procesor zvládá i střední třída.
- V **1080p a při vysokých FPS** (e-sport) se víc projeví procesor.
- Nekupuj nejsilnější grafiku k nejlevnějšímu procesoru ani opačně. Jak procesor vybrat, popisuje článek [Jak vybrat procesor](/poradna/jak-vybrat-procesor/), u grafiky [Jak vybrat grafickou kartu](/poradna/jak-vybrat-grafickou-kartu/).
- V [konfigurátoru](/konfigurator/) se rozpočet dělí mezi procesor a grafiku podle účelu a kompatibilitu hlídá. Co z toho vyjde, je návrh, ne záruka FPS: výkon her ukazujeme jen tam, kde ho máme naměřený v [žebříčku grafik](/nejlepsi-graficke-karty/).

## Shrnutí

1. Bottleneck je vždy vztažený ke hře a nastavení.
2. Procenta z kalkulaček nejsou měření.
3. Změř vytížení GPU a jader procesoru při hře a podle toho se rozhodni, co upgradovat.
