# Data sources

| Source | Access | What we take | Refresh |
|---|---|---|---|
| Smarty.cz | shop's Heureka XML feed (data) + **AffiliatePort offer 776** (links; 3.9 % CPS vs. 0.1 % on components in our eHub group, checked 2026-11-28) | specs shop: new items in PC component and peripheral categories: name, price, availability (DELIVERY_DATE), EAN, manufacturer, image URL, PARAM specs | daily |
| BScom.cz | eHub (approved), Google XML feed (~290k items, ~900 MB) | offers matched to catalog products by EAN (~2 800), cheapest CZ shipping from `g:shipping` | daily |
| Shopcom.cz | eHub (approved), Google XML feed | offers matched by EAN (~360), cheapest CZ shipping | daily |
| Allegro.cz | CJ Affiliate (joined), GraphQL product API | offers matched by EAN: price, condition, availability, official click URL | rotating, offers ≤ 7 days |
| NVIDIA / AMD / Intel | official product pages | GPU board power + recommended PSU (`data/specs/gpu-chips.json`, URL per value; GT 710/730 via Wayback copies of NVIDIA's own pages) | manual |

Considered and not used: Počítače24.cz (eHub, only refurbished PCs/notebooks, no components), inComputer.cz (eHub application declined), the AffiliatePort Smarty feed (Google format without PARAM specs; and the AffiliatePort API refuses datacenter IPs). Not used: product descriptions (copyright, size), used/bazaar items, refurbished PCs (Počítače24 feed has no components), marketplace offers without EAN.

Ready for more sources: the model is source-independent; a new Heureka/Google XML feed needs an entry in `data/shops.json` + its URL in `FEEDS_JSON`. Joining new networks/programmes needs the owner's consent.

Images are hot-linked from the shops' CDNs (size variants on doc.smarty.cz), not copied.
