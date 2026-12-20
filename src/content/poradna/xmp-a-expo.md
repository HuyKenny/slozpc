---
title: "XMP a EXPO v BIOSu. Proč RAM neběží na uvedené rychlosti"
description: "Co znamenají profily XMP a EXPO, jak ověřit podporu desky a co dělat po zapnutí profilu, když počítač nenastartuje nebo hry začnou padat."
published: "2026-12-20"
updated: "2026-12-20"
image:
  src: /images/poradna/kolik-vram-potrebujes-1200.webp
  alt: "Paměťové čipy DRAM na zelené desce s plošnými spoji"
  author: "Adriano Ponte Abreu"
  authorUrl: https://www.pexels.com/@adriano-ponte-abreu-2162631677
  source: Pexels
  pageUrl: https://www.pexels.com/photo/close-up-of-sk-hynix-dram-chips-on-circuit-board-38361204/
sources:
  - title: "Intel, profily Extreme Memory Profile"
    url: "https://www.intel.com/content/www/us/en/gaming/extreme-memory-profile-xmp.html"
  - title: "AMD, technologie EXPO"
    url: "https://www.amd.com/en/products/processors/technologies/expo.html"
  - title: "AMD, seznam ověřených pamětí"
    url: "https://www.amd.com/en/products/processors/ryzen-compatible-memory.html"
  - title: "Kingston, časování paměti a latence"
    url: "https://www.kingston.com/en/blog/gaming/cas-latency-cl-ram-timing-explained"
related: [jak-zapojit-ram, jak-aktualizovat-bios, jak-otestovat-novy-pocitac]
---

Koupíš sadu DDR5 s označením 6000 MT/s, ale po prvním startu vidíš nižší hodnotu. Deska může používat základní nastavení pamětí. Vyšší rychlost bývá uložená v profilu spolu s časováním a napětím. Nejdřív si ale ověř, zda vůbec porovnáváš stejné jednotky.

## Proč může nástroj ukazovat polovinu

Paměti DDR přenášejí data dvakrát za takt. Hodnota DRAM Frequency kolem 3000 MHz proto může odpovídat rychlosti 6000 MT/s. Pokud program už ukazuje hodnotu v MT/s, podruhé ji nenásob.

Při srovnání sad záleží také na časování. Pro samotnou CAS latenci lze použít výpočet **2 000 × CL ÷ rychlost v MT/s**. U DDR5-6000 CL30 dostaneš 10 ns, u CL36 při stejné rychlosti 12 ns. Celková odezva počítače zahrnuje i další prodlevy.

## Který profil vybrat

Intel XMP a AMD EXPO popisují přednastavené režimy přetaktování pamětí. Některé sady nabízejí oba. Ověř přesné číslo sestavy modulů, podporu v návodu desky a doporučený počet osazených slotů. Dvě samostatná balení mohou mít horší stabilitu než jediná ověřená sada.

Přetaktování může ovlivnit stabilitu i podmínky záruky. Pokud má počítač potíže už v základním nastavení, vyřeš nejdřív ty.

## Jak otestovat změnu

Před úpravou si poznamenej původní nastavení a vyhledej v manuálu desky postup návratu na výchozí hodnoty. V UEFI vyber podporovaný profil, ostatní parametry ponech beze změny. Ulož nastavení a počkej na dokončení inicializace pamětí.

Po startu ověř rychlost, spusť [test RAM](/poradna/jak-otestovat-novy-pocitac/) a vyzkoušej i běžnou práci. Pokud se objeví chyby, vrať profil na Auto a zopakuj kontrolu. Když se do UEFI nedostaneš, postupuj podle návodu přesného modelu desky pro obnovení nastavení.
