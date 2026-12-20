# Optional community service

The main Astro site stays static. Its deploy and budget checks are unchanged. The owner approved this separate service for anonymous public builds and votes on 20 December 2026. No paid plan is required by the implementation. Workers requests and D1 usage count against the account plan. The opt-in price watch stores a local snapshot and uses a static price feed only.

## Deployment

From the repository root, initialize the configured D1 database with `npx wrangler d1 execute slozpc-community --remote --config community/wrangler.jsonc --file community/schema.sql`. Check the target IDs before deploying. Run `npx wrangler deploy --dry-run --config community/wrangler.jsonc` and then `npx wrangler deploy --config community/wrangler.jsonc`. The nightly build only updates the main site. If necessary remove just the community route to disable the API. No other routes need to change.

The Worker reads current product IDs and categories over its SITE service binding. POST endpoints require the exact site origin and trailing slashes. The API accepts no user text, links, names or prices. Catalog membership is validated on publish. Compatibility checks run in the UI when selecting and opening parts. A community entry is not an expert recommendation.

## Limits and privacy

Writes are limited to 15 per minute per connecting IP at the edge. The browser creates a random token on first contribution. Only its digest is stored. One rating per token and build, editable, excluding the publishing token. This is a convenience mechanism, not proof of a unique human. Local storage deletion loses access to removal. Admins can remove a specific entry by ID, cascading to votes. GET returns only the latest 24 entries in 30 days. On publication, older records are pruned and only the latest 250 builds are kept. No cron, email addresses, or external notification service.
