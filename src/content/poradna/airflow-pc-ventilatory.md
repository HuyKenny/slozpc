---
title: "Airflow v PC. Kam dát ventilátory a jak poznat směr"
description: "Podívej se, kudy ve skříni proudí vzduch. Vyber umístění předních, zadních a horních ventilátorů a ověř, zda nový kus pomohl grafice i CPU."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/jak-vybrat-pc-skrin-1200.webp
  alt: "Prázdná černá PC skříň na dřevěném stole"
  author: "Andrey Matveev"
  authorUrl: https://www.pexels.com/@zeleboba
  source: Pexels
  pageUrl: https://www.pexels.com/photo/empty-computer-case-on-wooden-table-34190203/
sources:
  - title: "Noctua, principy proudění vzduchu ve skříni"
    url: "https://www.noctua.at/en/support/faqs/airflow-guide-fundamentals"
  - title: "Noctua, návrhy rozmístění ventilátorů"
    url: "https://www.noctua.at/en/support/faqs/airflow-guide-setup-ideas"
related: [teplota-procesoru, teplota-graficke-karty, vzduchovy-chladic-nebo-aio]
---

U běžné skříně se síťovaným čelem a věžovým chladičem začni přívodem vzduchu zepředu a odtahem vzadu. Pokud má skříň skleněné čelo a perforovaný bok, může být hlavním přívodem právě bok. Vždy nejprve najdi skutečné otvory, kterými může vzduch projít.

## Jak otočit ventilátor

Na rámečku hledej šipky. Jedna může označovat otáčení lopatek, druhá směr proudění napříč rámečkem. Pokud chybí, podívej se do dokumentace. U ventilátorů s obrácenými lopatkami může obvyklé pravidlo podle strany s výztuhami selhat.

Před přesouváním ventilátorů počítač vypni a odpoj. Zkontroluj, zda se kabely nedostanou do lopatek. Před nákupem ověř podporovanou velikost, tloušťku a dostupný prostor vedle grafiky nebo chladiče.

## Máš dva ventilátory a tři volná místa

* **Hřeje hlavně grafika.** Vyzkoušej přední přívod v úrovni grafické karty a zadní odtah. Zkontroluj, zda spodnímu proudu nepřekáží koš na disky.
* **Hřeje procesor.** Ověř, že ventilátor věžového chladiče posílá vzduch k zadnímu odtahu. Pokud fouká proti němu, další ventilátor na stropě příčinu neodstraní.
* **Zvažuješ horní ventilátor.** Začni vzadu nad chladičem. Přední horní odtah by mohl odvést část čerstvého vzduchu dřív, než dorazí k CPU.

## Jak poznat přínos bez měřiče průtoku

Počet ventilátorů sám neurčuje přetlak ve skříni. Záleží na otáčkách, filtrech i odporu mřížek. Změň vždy jedinou pozici a při zavřené bočnici zopakuj stejný úsek hry. Zapiš teplotu CPU, grafiky a hlučnost při sezení u stolu.

Pokud nový [ventilátor](/komponenty/ventilatory/) zlepšil chlazení jen nepatrně, vyzkoušej nižší otáčky. Přínosem může být i stejně chladný počítač s příjemnějším zvukem.
