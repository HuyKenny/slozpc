---
title: "PC na streamování přes OBS. Co dělat, když se přenos seká"
description: "Ze statistik OBS poznáš přetíženou grafiku, pomalé kódování i výpadky připojení. Podle výsledku upravíš nastavení nebo vybereš díly na stream."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/internet-na-hrani-a-streamovani-1200.webp
  alt: "Herní a streamovací stůl se dvěma monitory, počítačem, mikrofonem a světly"
  author: "Roberto Nickson"
  authorUrl: https://www.pexels.com/@rpnickson
  source: Pexels
  pageUrl: https://www.pexels.com/photo/black-flat-screen-computer-monitor-on-white-wooden-desk-7238759/
sources:
  - title: "OBS Studio, diagnostika výkonu a nastavení scén"
    url: "https://obsproject.com/kb/encoding-performance-troubleshooting"
  - title: "OBS Studio, podpora hardwarových enkodérů"
    url: "https://obsproject.com/kb/hardware-encoding"
  - title: "OBS Studio, zahozené snímky při přenosu"
    url: "https://obsproject.com/kb/stream-connection-troubleshooting"
related: [internet-na-hrani-a-streamovani, jak-zvysit-fps, pc-na-strih-videa]
---

Hra na tvém monitoru může běžet hladce, zatímco diváci sledují trhaný přenos. Před nákupem procesoru otevři v OBS panel Statistiky. Obsahuje tři podobně znějící údaje, které sledují různé části cesty od hry k divákovi.

## Kde se snímky ztrácejí

* **Zpoždění vykreslování (rendering lag).** OBS nestíhá složit obraz hry, kamery a dalších prvků. Omez FPS přímo ve hře, aby grafice zbyla rezerva. Dočasně odeber animované překryvy a zdroje z prohlížeče.
* **Zpoždění kódování (encoding lag).** Hotový obraz se nestíhá převádět do videa. Zvol rychlejší předvolbu enkodéru nebo sniž výstupní rozlišení. Neměň současně obě hodnoty.
* **Zahozené snímky kvůli síti (dropped frames).** Zkontroluj [stabilitu odesílání dat](/poradna/internet-na-hrani-a-streamovani/), přenosy ostatních zařízení a spojení se serverem služby. Zkus kabel a nižší datový tok.

## Jak otestovat nový profil

Zkopíruj si profil i kolekci scén. Na začátku pokusu vynuluj statistiky a nahraj lokálně stejnou část hry, ideálně včetně rychlé jízdy nebo souboje. Nastav při nahrávání stejný enkodér a parametry jako při vysílání. Sleduj také čitelnost drobného textu při pohybu kamery.

Místní záznam neprověří síť. Druhý pokus proto proveď přes testovací režim streamovací služby, pokud ho nabízí. Předem zkontroluj, která okna a zvukové vstupy jsou vidět a slyšet.

## Kdy vystačí jedna sestava

Na podporovaném hardwaru nabízí OBS například NVENC od NVIDIA, AMF od AMD nebo Quick Sync od Intelu. Ověř podporu kodeku také u cílové služby. Pokud po přechodu z procesorového x264 na hardwarové kódování zmizí vynechané snímky a kvalita vyhovuje, samostatný počítač na vysílání můžeš z rozpočtu vyškrtnout.
