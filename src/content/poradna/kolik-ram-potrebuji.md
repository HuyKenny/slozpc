---
title: "Kolik RAM potřebuji do počítače"
description: "Kolik RAM potřebuji do počítače: doporučená kapacita operační paměti podle použití (hry, práce, střih), proč kupovat dva moduly a na co si dát pozor u desky."
published: "2026-11-28"
updated: "2026-11-28"
image:
  src: /images/poradna/kolik-ram-potrebuji-1200.webp
  alt: "Hromada modulů operační paměti"
  author: "Konstantinos Kanavouras"
  authorUrl: https://www.pexels.com/@konstantinos-kanavouras-183272527
  source: Pexels
  pageUrl: https://www.pexels.com/photo/stack-of-used-ram-modules-and-memory-chips-40933989/
sources:
  - title: "Microsoft – systémové požadavky Windows 11"
    url: https://www.microsoft.com/en-us/windows/windows-11-specifications
  - title: "JEDEC – standardy pamětí DDR4 a DDR5"
    url: https://www.jedec.org/
related: [ddr4-vs-ddr5, jak-sestavit-pocitac]
---

Operační paměť (RAM) drží data programů, které právě běží. Když dojde, systém odkládá data na disk a počítač se zpomalí.

## Minimum a praxe

Windows 11 podle Microsoftu vyžadují alespoň **4 GB** RAM. To je ale minimum pro spuštění systému, ne pro pohodlnou práci. Naše doporučení pro novou sestavu:

| Použití | Doporučená kapacita |
| --- | --- |
| Kancelář, studium, prohlížeč | 16 GB |
| Hraní | 16–32 GB |
| Programování, virtuální stroje | 32 GB a víc |
| Střih videa, 3D | 32–64 GB |

Doporučení vychází z běžných nároků současných programů; konkrétní software může potřebovat víc. Stejné hodnoty používá náš pravidlový [návrh sestavy](/sestavy/#wiz-h).

## Dva moduly místo jednoho

Stolní procesory mají dvoukanálový řadič pamětí. Se **dvěma stejnými moduly** (např. 2 × 16 GB) využiješ oba kanály. Nejjistější je koupit sadu (kit) dvou modulů — moduly jsou otestované spolu.

## Co zkontrolovat u desky

- **Typ paměti** — DDR4, nebo DDR5 (viz [DDR4 vs. DDR5](/poradna/ddr4-vs-ddr5/)).
- **Počet slotů** — Mini-ITX desky mají obvykle dva, větší čtyři.
- **Maximální kapacitu** — uvádí ji výrobce desky.

Pokud plánuješ paměť později rozšířit, zvol desku se čtyřmi sloty a obsaď zatím dva.
