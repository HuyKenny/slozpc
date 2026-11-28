# Data sources

| Source | Access | What we take | Refresh |
|---|---|---|---|
| Smarty.cz | eHub publisher programme (approved), Heureka XML feed | new items in PC component and peripheral categories: name, price, availability (DELIVERY_DATE), EAN, manufacturer, image URL, PARAM specs | daily |
| Allegro.cz | CJ Affiliate (joined), GraphQL product API | offers matched by EAN: price, condition, availability, official click URL | rotating, offers ≤ 7 days |
| NVIDIA / AMD / Intel | official product pages | GPU board power + recommended PSU (`data/specs/gpu-chips.json`, URL per value; GT 710/730 via Wayback copies of NVIDIA's own pages) | manual |

Not used: product descriptions (copyright, size), used/bazaar items, refurbished PCs (Počítače24 feed has no components), marketplace offers without EAN.

Ready for more sources: the model is source-independent; a new Heureka/Google XML feed needs an entry in `data/shops.json` + its URL in `FEEDS_JSON`. Joining new networks/programmes needs the owner's consent.

Images are hot-linked from the shops' CDNs (size variants on doc.smarty.cz), not copied.
