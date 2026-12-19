# Compatibility engine

Deterministic rules in `src/lib/compatibility/rules.ts`; no AI. Each rule compares concrete spec values and returns results with a status, a Czech message containing the compared values, advice and the data source.

| Status | Meaning |
|---|---|
| COMPATIBLE | the documented values agree |
| WARNING | possible with a condition (BIOS update, adapter, tight fit, 4×DDR5, mixed kits, SFX in ATX case) |
| INCOMPATIBLE | documented conflict |
| UNKNOWN | a required value is missing — never treated as compatible |

Summary severity: INCOMPATIBLE > UNKNOWN > WARNING > COMPATIBLE.

## Rules
cpu-socket, cpu-generation (BIOS), ram-type-board, ram-type-cpu, ram-slots (+4×DDR5, mixed kits), ram-capacity, board-case, gpu-length (<10 mm spare = warning), cooler-height (<5 mm = warning), aio-radiator, cooler-socket, cooler-tdp, cpu-cooler-missing, display-output (no iGPU and no GPU), psu-gpu-recommended, psu-connectors (16-pin / 8-pin / adapter), psu-length, psu-format, storage-m2, storage-sata.

Not checked (no reliable data): PCIe lane sharing between M.2 and SATA, cooler vs. RAM height clearance, exact BIOS versions, connector positions.

## Power estimate (`power.ts`)
CPU TDP (shop parameter) + GPU board power (official manufacturer value from `data/specs/gpu-chips.json`, with source URL) + allowances (board 50 W, RAM 5 W/module, SSD 7 W, HDD 9 W, fan 3 W, AIO pump 5 W). Recommended PSU = estimate × 1.35 rounded up to 50 W, or the GPU vendor's recommendation if higher. When CPU or GPU power is unknown, no estimate is shown.

## Data
Specs are parsed from Heureka PARAM values in the Smarty feed (`src/lib/catalog/params.ts`); missing values stay undefined. Tests: `tests/unit/compatibility.test.ts`, `params.test.ts`.

## Parameters read from the Alza feed (v1.9.1)
Alza's feed has no parameter fields. `src/lib/catalog/alzaSpecs.ts` reads, literally and only when stated, (a) the socket/chipset from the category path
(`Základní desky | AMD | Socket AM5 | B850`, CPU series nodes that exist on one socket only) and (b) the labelled block at the end of the description
(`ATX Formát`, `DDR5 Typ paměti`, `6 / 12 Počet jader`, `65 W Tepelný výkon`, `NVMe Rozhraní`, case limits) plus socket and board-format sentences.
Descriptions are never stored or shown. Missing values stay unknown (UNKNOWN in the checks). Not read: cooler height (the dimension order is not stated),
anything the text only implies. Platform fact used for the memory type of a board/CPU: AM4 = DDR4 only, AM5 and LGA1851 = DDR5 only (AMD/Intel platform
specifications); LGA1700 supports both, so it comes only from the text.


## Gap filling from other shops (v1.10.0)
A product's specs come from its specs shop (Smarty parameters). Where a parameter is missing, the literal statements in the Alza feed text (same EAN) may fill it (`src/lib/catalog/enrich.ts`, extractors in `alzaSpecs.ts`):
GPU PCIe generation and power connector (label „Rozhraní sběrnice“, „Přídavné napájení“), PSU efficiency tier and modularity, case preinstalled fans, SSD sequential read, cooler height (only from a „výška chladiče“ sentence) and TDP, AIO sockets, CPU TDP / iGPU, board maximum memory.
Rules: the primary source always wins; a key is filled only when every enriching row agrees; a difference from the primary value is counted in the build log (`[catalog] enrich: …`), never merged; values outside a physical range are dropped; nothing is estimated. Lengths of GPUs/PSUs are not read from prose (ambiguous) and wait for a sourced manufacturer table. Measure with `npx tsx scripts/validation/spec-coverage.ts [dir|https://slozpc.cz]`.
