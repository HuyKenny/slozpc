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

## Phase B decision (20. 12.): EAN-keyed shop feed instead of manufacturer scraping
BScom's feed description is a one-line technical sentence with an EAN ("4× SATA III, 2× M.2", "hloubka 144 mm", "max. výška chladiče 165 mm"). Read literally by `textSpecs.ts`, validated against values we already hold from Smarty before use: PSU length 52/53 agree, SATA 246/247, M.2 234/249, case cooler limit 168/182, case GPU limit 172/182, SSD read 79/83. Disagreements keep the primary value and are logged.
Live result (build 50557110729): SSD read speed 65 → 93 %, PSU length 45 → 70 %. Boards M.2/SATA, case max PSU length and cooler height did not move: the missing ones are mostly Alza-only products that BScom does not list.

## Phase B (manufacturers): investigated 20. 12., not implemented
- Blocked for robots (HTTP 403 / bot challenge, not bypassed): Gigabyte, MSI, ASRock (Incapsula), Alza product pages, Noctua (429).
- Reachable with a plain fetch: ASUS (CZ sitemap, `/techspec/` pages with dimensions, power connector, slots), FSP (sitemap, spec table with D×W×H), Seasonic, Gainward.
- But no exact key links our products to those pages: Smarty has no MPN, Alza's MPN are order codes (`90YV…`, `PPA…`) that appear neither in the page URL nor in the page text. Matching by name is a guess; a strict test (series + wattage equals FSP page slug) matched only 9 of 38 FSP PSUs, ASUS slugs (`dual-rtx5070-o12g`) do not follow the shop titles at all.
- A chipset → CPU-generation table would fill board generations, but shop lists for the same chipset already differ (B650 listed with 7000 only or 7000/8000/9000; one Z890 with „12. generace“), and the rule's wording is „obchod uvádí“, so a platform table would change its meaning. Not done.
- Result: the remaining gaps (GPU/PSU length, cooler height, board M.2/SATA, generations) stay `Údaj není k dispozici`. Reliable ways forward: a source with EAN-keyed specs (a data feed/API from a shop or distributor that publishes dimensions), or manual sourced tables for the few high-volume models. Both need a decision from Kenny.
