# Optional community service

The main Astro site stays static. Its deploy and budget checks are unchanged. The owner approved this separate service for anonymous public builds and votes on 20 December 2026. No paid plan is required by the implementation. Workers requests and D1 usage count against the account plan. The opt-in price watch stores a local snapshot and uses a static price feed only.

## Deployment

From the repository root, initialize the configured D1 database with `npx wrangler d1 execute slozpc-community --remote --config community/wrangler.jsonc --file community/schema.sql`. Check the target IDs before deploying. Run `npx wrangler deploy --dry-run --config community/wrangler.jsonc` and then `npx wrangler deploy --config community/wrangler.jsonc`. The nightly build only updates the main site. Keep the detail guard active whenever an Astro deployment contains community pages. To retire the service, first publish a static build with an empty community snapshot, then remove the two community routes.

The Worker reads current product IDs and categories over its SITE service binding. POST endpoints require the exact site origin and trailing slashes. The API accepts no user text, links, names or prices. Catalog membership is validated on publish. Compatibility checks run in the UI when selecting and opening parts. A community entry is not an expert recommendation.

## Limits and privacy

Writes are limited to 15 per minute per connecting IP at the edge. The browser creates a random token on first contribution. Only its digest is stored. One rating per token and build, editable, excluding the publishing token. This is a convenience mechanism, not proof of a unique human. Local storage deletion loses access to removal. Admins can remove a specific entry by ID, cascading to votes. GET returns only the latest 24 entries in 30 days. On publication, older records are pruned and only the latest 250 builds are kept. No cron, email addresses, or external notification service.

## Optional search visibility

The author must explicitly opt in with a separate checkbox. Existing submissions stay out by default. The nightly production import reads up to 24 opted-in builds at /api/komunita/vyber/ with at least three votes and a mean score of at least four. A failed fetch yields an empty snapshot. The build rechecks catalog availability and compatibility, excludes duplicates of recommended builds and publishes qualifying pages in the sitemap. It never uses names or descriptions supplied by visitors.

The route /komunita/sestavy/* verifies consent, current votes and age in D1 before forwarding the static page through the SITE binding. Removed, expired or downvoted builds immediately return HTTP 410 with noindex. Listings and sitemap links refresh with the next build. Apply the idempotent schema before deploying the Worker. Deleting a build cascades to its consent record.
