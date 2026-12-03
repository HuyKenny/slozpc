#!/usr/bin/env bash
# Feed relay for sources that refuse GitHub Actions IPs (AffiliatePort API answers 403 to cloud runners).
# The owner's machine downloads the feed and uploads it ENCRYPTED (STATE_KEY) next to the import state; the import
# falls back to it when the direct download fails. The public repo never contains the feed or its URL.
#   FEED_URL=… FEED_KEY=… scripts/feed-relay.sh push <shop-id>   # owner's machine (cron)
#   FEED_KEY=… scripts/feed-relay.sh pull                      # CI, after state.sh pull
set -euo pipefail
cd "$(dirname "$0")/.."
# Own key for the relays (FEED_KEY), so the feeds do not depend on the state key; falls back to STATE_KEY for old copies.
RELAY_KEY=${FEED_KEY:-${STATE_KEY:-}}
: "${RELAY_KEY:?FEED_KEY (or STATE_KEY) missing}"
export RELAY_KEY
R=${GH_REPO:-HuyKenny/slozpc}
case "${1:-}" in
  push)
    id=${2:?shop id}
    : "${FEED_URL:?FEED_URL missing}"
    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    curl -fsS --max-time 1500 -A 'SlozPC-import/1.0 (+https://slozpc.cz/zdroje-dat/)' -o "$tmp/feed.xml" "$FEED_URL"
    size=$(stat -c %s "$tmp/feed.xml")
    head -c 400 "$tmp/feed.xml" | grep -q '<rss\|<SHOP' || { echo "feed-relay: $id is not a feed"; exit 1; }
    [ "$size" -gt 100000 ] || { echo "feed-relay: $id too small ($size B)"; exit 1; }
    gzip -9 -c "$tmp/feed.xml" | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:RELAY_KEY -out "$tmp/feed-$id.enc"
    gh release upload state "$tmp/feed-$id.enc" --clobber -R "$R"
    echo "feed-relay: $id uploaded ($size B)" ;;
  pull)
    mkdir -p data/state/feeds
    # Only relays younger than 3 days: an old copy would show stale prices.
    gh release view state -R "$R" --json assets -q '.assets[] | select(.name | startswith("feed-")) | "\(.name) \(.updatedAt)"' 2>/dev/null | while read -r name updated; do
      age=$(( ($(date +%s) - $(date -d "$updated" +%s)) / 3600 ))
      if [ "$age" -gt 72 ]; then echo "feed-relay: $name is ${age} h old — ignored"; continue; fi
      id=${name#feed-}; id=${id%.enc}
      gh release download state -R "$R" -p "$name" -D /tmp --clobber
      openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:RELAY_KEY -in "/tmp/$name" | gunzip > "data/state/feeds/$id.xml"
      echo "feed-relay: $id restored (${age} h old)"
    done ;;
  *) echo "usage: $0 push <shop-id> | pull"; exit 2 ;;
esac
