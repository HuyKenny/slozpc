---
title: "Životnost SSD. Co znamená TBW a jak zkontrolovat stav"
description: "Přepočítej celkový zápis dat na denní průměr, přečti stav SSD v nástroji výrobce a zjisti, které varovné příznaky vyžadují rychlou zálohu."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-zjistit-komponenty-v-pc-1200.webp
  alt: "Ruce s měřicím přístrojem nad základní deskou"
  author: "Mikhail Nilov"
  authorUrl: https://www.pexels.com/@mikhail-nilov
  source: Pexels
  pageUrl: https://www.pexels.com/photo/a-person-holding-a-motherboard-9242893/
sources:
  - title: "Kingston, rozdíl mezi TBW a DWPD"
    url: "https://www.kingston.com/en/blog/servers-and-data-centers/understanding-ssd-endurance-tbw-dwpd"
  - title: "Kingston SSD Manager, zdravotní stav a provozní údaje"
    url: "https://www.kingston.com/en/support/technical/ssdmanager"
related: [klonovani-disku-na-ssd, jak-velky-ssd-disk, ssd-vs-hdd]
---

TBW udává objem dat, který výrobce pro daný SSD specifikuje v terabajtech zápisu. Překročení této hodnoty samo neurčuje okamžik poruchy. Disk může fungovat déle, ale také může selhat dříve z jiné příčiny. Stav záloh proto posuzuj odděleně od ukazatele opotřebení.

## Kolik zapisuješ za jeden den

V nástroji výrobce vyhledej údaj o datech zapsaných hostitelským počítačem, často označený jako Host Writes. Poznamenej si jednotky a datum. Odečti hodnotu znovu třeba po dvou týdnech, během kterých počítač používáš obvyklým způsobem.

Modelový příklad pro pracovní disk při střihu videa.

* Při prvním odečtu vidíš 18,2 TB, po 14 dnech 18,9 TB.
* Rozdíl 0,7 TB odpovídá přibližně 700 GB, tedy 50 GB za den.
* Při stejném tempu bys za rok zapsal zhruba 18,25 TB.

Pokud vybíráš mezi dvěma kapacitami stejné modelové řady, otevři specifikaci každé zvlášť. Hodnota TBW se může lišit. U záruky ověř délku i podmínky týkající se objemu zápisů.

## Co sledovat kromě procent zdraví

Zkontroluj celkový stav, kritická varování a hlášené chyby médií. U procentního údaje si přečti, zda program ukazuje zbývající životnost, nebo už spotřebovanou část. Stejné číslo může mít opačný význam. Externí box navíc nemusí předat počítači všechny údaje.

## Disk občas mizí nebo hlásí chyby

Pokud jsou data stále dostupná a disk reaguje normálně, zazálohuj před další diagnostikou nejdůležitější soubory. Při opakovaných výpadcích a nenahraditelných datech další zápisy i zátěžové testy vynech a zvaž odbornou obnovu.

U zdravého disku, kterému už jen dochází místo, můžeš přenos na větší model naplánovat podle [návodu na klonování](/poradna/klonovani-disku-na-ssd/).
