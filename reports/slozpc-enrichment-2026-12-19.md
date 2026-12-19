# SložPC: doplnění parametrů z feedů (fáze A), 19.–20. 12. 2026

Source: literal text of the Alza feed for products with the same EAN (`enrich.ts`, `alzaSpecs.ts`). Primary source (Smarty parameters) always wins; nothing estimated.

## Coverage on the live catalogue (% of products carrying the parameter), before → after
| Category | Parameter | Before | After |
|---|---|---|---|
| GPU | PCIe generation | 51 | 76 |
| GPU | power connector | 49 | 72 |
| PSU | efficiency tier | 42 | 75 |
| PSU | modularity | 43 | 65 |
| Case | preinstalled fans | 58 | 74 |
| SSD | sequential read | 51 | 65 |
| Board | max memory | 63 | 70 |
| AIO | sockets | 56 | 73 |
| Cooler | cooling capacity (TDP) | 72 | 76 |
| CPU | iGPU | 55 | 58 |

Unchanged (not stated unambiguously in feed text): GPU length 52 %, PSU length 45 %, PSU 8pin/16pin 43/31 %, cooler height 58 %, board M.2/SATA 63 %, CPU generations 49 %, case max PSU length 54 %, radiators 58 %.

## Differences from the primary source (primary kept, logged as `[catalog] enrich diff …`)
141 keys across matched products differ. Mostly harmless: socket/format lists in another order or a different breadth (47 + 34), `1x 16pin` vs `1x 16pin (2x8pin)`. Real disagreements to be aware of (primary kept): PSU wattage 11×, case max GPU length 10×, chipset 7× (e.g. A620A vs A620), storage format 8×, case fans 3×, PCIe 2×, CPU socket 1×. They hint at variant mix-ups between shops for the same EAN and could be reviewed later.

## Remaining gaps by brand (candidates for phase B, manufacturer data)
GPU length: Gigabyte 34, ASUS 17, Gainward 9, Sapphire 9, Palit 8. PSU length: FSP 38, Evolveo 14, ASRock 14, Seasonic 11. Cooler height: Akasa 13, Xilence 12, Cooler Master 8, Arctic 7. Board M.2: ASRock 56, ASUS 33, Gigabyte 26. Case max PSU: Montech 29, Cooler Master 20, Hyte 17.

## Not done
Phase B (manufacturer pages) not started: each brand needs its own adapter, robots.txt/terms review and, for several sites, a browser-class fetch. Only ASUS publishes a robots.txt with a generic rule; MSI and Gigabyte returned none to a plain request.
