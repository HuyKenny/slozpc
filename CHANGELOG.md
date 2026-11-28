# Changelog

## 0.6.0 — 2026-11-28 — design v3 „Heureka“
- E-shop look: grey page with white panels, info bar, large search, „Moje sestava“ cart with count and price, Komponenty mega menu, dark footer with benefits.
- Homepage: search hero with popular searches, category tiles with counts and lowest prices, tool banners, carousels from real offers (largest price difference between shops, cheapest card per GPU chip, most offers).
- Category list rows like a price comparison (key specs, badges, „od X Kč v N obchodech“, Porovnat ceny), list/grid toggle, sort tabs.
- Product page: sticky price box („Do obchodu za X Kč“), section tabs, offers table.
- FPS card: game tiles with Steam header images (27 games, verified app ids).

## 0.5.0 — 2026-11-28 — advanced filters
- `src/lib/catalog/filters.ts` + `FilterPanel`: multi-select facets with live counts, ranges with dual slider, yes/no, price, brands, shops, availability, several shops, active filter chips, more sorts (price per GB, shortest card, fastest read…); state in the URL hash.
- Category pages: „Jen kompatibilní s mou sestavou“ (candidateStatus against the visitor's build), mobile filter dialog with result count.
- Configurator part lists: „Další filtry“ with the category's parameters.
- Picker: a missing graphics card/cooler is a warning, not a conflict (F/KF processors were hidden when starting with the CPU).

## 0.4.0 — 2026-11-28 — free configurator, FPS, build vs. buy
- Free configurator /konfigurator/volny/ (slots in any order, inline compatible lists, running summary, start over + undo); mode switch Průvodce / Volně / Tabulka. Product list extracted to `PartList` (shared with the Picker dialog).
- Guide summary: „Poskládat znovu“ — a different proposal for the same request (skips the current CPU×GPU pair) or start from scratch.
- Measured game FPS (data/games/fps.json): 14 cards × 12 games from two ComputerBase.de reviews (Ryzen 7 9800X3D, DLSS/FSR Quality), verbatim, matched by chip AND memory size; methodology page /metodika-fps/; CI check `scripts/check-fps-data.ts`.
- Build vs. buy: prebuilt desktop PCs from the Smarty feed and new partner HPmarket.cz (AffiliatePort offer 1992, role `prebuilt`) compared by GPU chip, processor class (name only) and memory; card with saving in Kč and Windows licence note.

## 0.3.0 — 2026-11-28 — design v2 „Svěží“
- Step-by-step build guide at /konfigurator/ (purpose + budget → proposal → 8 steps with why/what to look at, cheaper/better alternatives with parameter differences, budget bar, summary with where to buy); expert table moved to /konfigurator/expert/.
- Heureka-style category grid + filter sidebar, product page with price range, offer rows with shop logos and cheaper/better variant.
- Assembly guide /navod/jak-slozit-pc/ (12 steps, Canva illustrations).
- New visual identity: green + sunny yellow, Plus Jakarta Sans, rounded cards, pill buttons; logo (CPU + check) from a Canva concept; 16 category icons, 9 purpose illustrations, 12 assembly illustrations from Canva; shop logos.
- Recommender: frugal builds for office/study/server; default budget per purpose.

## 0.2.0 — 2026-11-28
- Smarty.cz links via AffiliatePort (3.9 % instead of 0.1 % for components in eHub).
- New shops BScom.cz (~2 800 matched offers) and Shopcom.cz (~360) from eHub Google feeds, with published shipping.
- Recommender: CPU × GPU search, board + RAM chosen together, balance rule; Wi-Fi parsing fixed.

## 0.1.0 — 2026-11-28
- First version: catalog of ~3 600 products (Smarty.cz feed) with ~930 Allegro.cz offers via CJ.
- Configurator with 20 deterministic compatibility rules, power estimate, purchase optimisation, save/share/CSV/print.
- Category pages with client filters, product pages with offers, specs, price history, compatible parts and alternatives.
- Recommended builds and "Navrhni mi počítač" rule engine; PSU and electricity calculators; compare view.
- Guides (4 articles), methodology, legal and data-source pages; sitemaps, JSON-LD, robots.
- ZERO-COST GUARD (runtime + static checks), CI with fixtures, nightly build workflow.
