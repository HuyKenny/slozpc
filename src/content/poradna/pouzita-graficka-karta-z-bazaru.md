---
title: "Použitá grafická karta z bazaru: jak nenaletět"
description: "Jak koupit použitou grafickou kartu z bazaru: kontrola před koupí, ověření modelu a paměti v GPU-Z, test po koupi, záruka u prodejce a soukromé osoby a varovné signály."
published: "2026-11-30"
updated: "2026-11-30"
image:
  src: /images/poradna/pouzita-graficka-karta-z-bazaru-1200.webp
  alt: "Detail grafické karty s kovovým chladičem a ventilátory"
  author: "Sergei Starostin"
  authorUrl: https://www.pexels.com/@sejio402
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-a-graphics-card-6704937/
sources:
  - title: "TechPowerUp – GPU-Z (ověření modelu, čipu a paměti)"
    url: https://www.techpowerup.com/gpuz/
  - title: "Zákon č. 89/2012 Sb., občanský zákoník (záruka u použité věci)"
    url: https://www.zakonyprolidi.cz/cs/2012-89
  - title: "Wikipedia – Graphics processing unit"
    url: https://en.wikipedia.org/wiki/Graphics_processing_unit
related: [jak-vybrat-grafickou-kartu, jak-otestovat-novy-pocitac, jak-vymenit-grafickou-kartu]
---

Použitá grafická karta dokáže ušetřit, ale je to nákup, u kterého se chyby platí. Karta může mít vadu, kterou neuvidíš na první pohled, nebo nemusí být tím modelem, za který se vydává. Tenhle postup ti pomůže rozhodnout, jestli nabídka stojí za to, a nenaletět.

## Nejdřív rozhodni, jestli bazar dává smysl

Zeptej se, kolik skutečně ušetříš. Porovnej cenu použité karty s cenou **nové karty stejné nebo podobné třídy**. U nových karet navíc dostaneš záruku od obchodu. Aktuální nabídky najdeš v [srovnání grafických karet](/komponenty/graficke-karty/) a podle výkonu ve hrách je řadí [žebříček grafik podle ceny za FPS](/nejlepsi-graficke-karty/). Krátkodobé akce na nové karty sbírá komunitní web Zlevnilo.cz v přehledu [grafické karty ve slevě](https://zlevnilo.cz/kategorie/graficke-karty/), kde u každé slevy uvidíš i cenu stejné karty v jiných obchodech. Pokud je rozdíl malý, nová karta je jistější volba.

## Záruka: prodejce, nebo soukromá osoba

Právní situace se liší:

- **Prodejce (podnikatel) a spotřebitel:** záruka v délce dvou let je základ. U použité věci se ale podle občanského zákoníku může doba **zkrátit nejméně na jeden rok**. Zkrácení se musí dohodnout, proto se před koupí zeptej, jakou záruku dostaneš, a nech si ji potvrdit písemně.
- **Soukromá osoba:** záruku jako obchodník neposkytuje. Co slíbí, platí jen, pokud je to **napsané** (v inzerátu, zprávě, ve smlouvě). Věř tomu, co dokážeš doložit, ne ústnímu slibu.

Pokud nabízí záruku jen obchod, který kartu prodává, vyžaduj doklad o koupi a nechej si napsat, kolik záruky zbývá.

## Kontrola před koupí

Zeptej se prodejce a ověř si:

1. **Přesný model a výrobce.** Požádej o fotografie karty ze všech stran a štítku se sériovým číslem. Označení čipu (třeba „RTX 4060“) je jen část údajů, důležitá je i velikost paměti a výrobce karty.
2. **K čemu karta sloužila.** Karta z domácího počítače je obvykle v lepším stavu než karta, která dlouho běžela pod trvalou zátěží, třeba při těžbě kryptoměn. Zeptej se přímo. Prodejce ale nemusí říct pravdu, proto se spoléhej i na kontrolu.
3. **Fotky a stav:** vzhled chladiče, zdeformované žebrování, stopy po opravě nebo po vlhkosti, poškozené konektory PCIe, chybějící šroubky. Prach je v pořádku, zbytky koroze ne.
4. **Doklad o koupi a balení,** pokud existují. Pomáhají ti při reklamaci a potvrzují původ karty.
5. **Osobní předání.** Kartu si před zaplacením nech vyzkoušet na místě. Při zásilce požaduj možnost vrácení.

## Ověření v počítači (GPU-Z)

Nejdůležitější krok. Karta se musí chovat jako ten model, který kupuješ. Nainstaluj zdarma dostupný program **GPU-Z** a porovnej:

- **Název čipu (GPU)** a **velikost paměti** s inzerátem,
- **typ a velikost paměti**,
- **sběrnici** (PCIe) a případné omezení rychlosti,
- **hodiny** a verzi **BIOSu** karty.

Objevují se případy, kdy je karta vydávána za výkonnější model, než je. Pokud se údaje v GPU-Z liší od inzerátu, kartu nekupuj. Jak vypadají údaje na tvém vlastním počítači, ukazuje i článek [Jak zjistit, jaké komponenty mám v PC](/poradna/jak-zjistit-komponenty-v-pc/).

## Test po koupi

Hned po zapojení kartu **otestuj**, ještě v době, kdy ji můžeš vrátit:

1. **Ovladače a rozpoznání:** nainstaluj čerstvé ovladače výrobce ([NVIDIA](https://www.nvidia.com/en-us/drivers/) nebo [AMD](https://www.amd.com/en/support/download/drivers.html)) a zkontroluj, že Windows kartu vidí bez chyby.
2. **Zátěžový test:** spusť náročnou hru nebo zátěžový program asi na čtvrt hodiny. Sleduj teploty, hluk ventilátorů a zda se obraz nerozpadá (barevné body, pruhy, výpadky).
3. **Chování ventilátorů:** při zátěži se musí všechny točit a nesmí drnčet.
4. **Teploty:** příliš vysoké teploty při běžné zátěži mohou znamenat vyschlou teplovodivou pastu nebo zaprášený chladič. Pastu lze vyměnit, ale má vliv na rozhodnutí o ceně.

Obecný postup testování celého počítače je v článku [Jak otestovat nový počítač](/poradna/jak-otestovat-novy-pocitac/).

## Varovné signály

- Cena **výrazně nižší** než u stejných inzerátů.
- Prodejce **odmítá fotky** sériového čísla, osobní předání nebo test.
- Tlak na rychlou platbu předem a odmítnutí bezpečné platby.
- Fotky pocházejí z internetu (stejný obrázek je jinde).
- Údaje v inzerátu se liší od štítku nebo od výstupu GPU-Z.
- Prodej karty „bez krabice a bez dokladu“ spolu s příběhem, který nedává smysl.

## Než kartu zapojíš

Karta musí do skříně a zdroj ji musí utáhnout. Postup montáže popisuje článek [Jak vyměnit grafickou kartu](/poradna/jak-vymenit-grafickou-kartu/), dimenzování zdroje [Jak vybrat zdroj](/poradna/jak-vybrat-zdroj/). Starší karty mívají jiné konektory napájení, než mají novější zdroje. Kontrola kompatibility celé sestavy je v [konfigurátoru](/konfigurator/).

## Shrnutí

1. Porovnej cenu s novou kartou.
2. Zjisti záruku a nech si ji potvrdit písemně.
3. Ověř model a paměť v GPU-Z ještě před zaplacením.
4. Po koupi kartu hned zátěžově otestuj.
5. Při pochybnostech koupi nech být.
