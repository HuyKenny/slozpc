# CJ Affiliate integration

## Identity (verified 2026-11-28)
- **101944984 = website ID (PID)** of slozpc.cz. Verified with `link-search?website-id=101944984`: CJ returned links of the form `click-101944984-…`; an ID from another account returns HTTP 400.
- It belongs to the shared CJ company (CID in secret `CJ_CID`), same as vian/vterinka/repasovanyiphone. Used only in `linkCode(pid:)`.

## Advertisers
Joined and useful: **Allegro.cz (6464420)** — the only joined CJ advertiser with Czech PC components (GTIN on branded items, no MPN, no shipping cost, many marketplace duplicates). Alza.cz, CZC, Datart, Smarty, Mironet, TS Bohemia, Electroworld, Planeo, Kasa are not Czech CJ programmes. AUKRO (mostly used items) and LG CZ (monitors) are joined but not used yet. Joining programmes happens only in the CJ web interface, by the owner.

## API usage
- Endpoint `POST https://ads.api.cj.com/query`, header `Authorization: Bearer <personal access token>`.
- Query: `shoppingProducts(companyId, partnerIds:["6464420"], currency:"CZK", gtin:"<14 digits>", limit:25){ … linkCode(pid:"101944984"){clickUrl} }`. `gtin` takes one value; keyword search is too loose for Allegro (millions of offers), so we look up the EANs of catalog products.
- **Sequential only** (CJ answers 403 to parallel requests), ≥ 450 ms apart, budgeted (`MAX_DAILY_CJ_REQUESTS`), rotated by oldest check so each part is refreshed every few days; offers older than 7 days are hidden.
- Responses are validated with Zod (`src/lib/affiliate/cj/validation.ts`); tracking URLs must be on CJ click hosts.
- Matching: same EAN + no variant conflict + price within 0.5–2× of the reference, otherwise the review queue.

## Files
`src/lib/affiliate/cj/{client,types,products,advertisers,links,normalizer,validation}.ts`, `scripts/imports/allegro.ts`.

## Credentials
Locally `~/ai/credentials/.slozpc-credentials.env` (`CJ_API_KEY`, `CJ_CID`, `CJ_PID`); in CI environment secrets of the same names. `CJ_PERSONAL_ACCESS_TOKEN`/`CJ_COMPANY_ID`/`CJ_WEBSITE_ID` are accepted as aliases.

## First run (2026-11-28)
1 413 GTIN lookups → 931 products with an Allegro offer, 51 sent to review (mostly price outside 0.5–2×).
