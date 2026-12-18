#!/bin/sh
# Writes the site's runtime config (/srv/env.js) from the container's environment, which App Deployer sets from the
# deployment's Environment values, then starts Caddy. A missing or odd value stops the container, so the deploy fails
# with this message in its log instead of shipping a broken site.
set -eu

KEYS="FIREBASE_API_KEY FIREBASE_AUTH_DOMAIN FIREBASE_PROJECT_ID FIREBASE_STORAGE_BUCKET FIREBASE_MESSAGING_SENDER_ID FIREBASE_APP_ID"
OUT="${ENV_JS:-/srv/env.js}"

body=""
for k in $KEYS; do
  eval "v=\${$k:-}"
  if [ -z "$v" ]; then
    echo "$k isn't set. Add it to this deployment's Environment in App Deployer." >&2
    exit 1
  fi
  case "$v" in
    *[!A-Za-z0-9._:/-]*) echo "$k has characters a Firebase value doesn't have." >&2; exit 1 ;;
  esac
  body="$body  $k: \"$v\",
"
done
printf 'window.__ENV = {\n%s}\n' "$body" > "$OUT"
echo "Wrote $OUT"

[ "$#" -gt 0 ] || set -- caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
exec "$@"
