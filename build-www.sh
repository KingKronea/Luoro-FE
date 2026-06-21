#!/usr/bin/env bash
# ============================================================
# build-www.sh — assemble the Capacitor webDir (www/) from the
# static mobile app. Capacitor bundles whatever is in www/ into
# the native app, so we copy ONLY the mobile pages + shared
# scripts + data (not the desktop pages, node_modules, or docs).
#
# Run after editing any mobile page, then `npx cap sync`:
#   npm run sync
# ============================================================
set -e
cd "$(dirname "$0")"

rm -rf www
mkdir -p www

# App entry + mobile pages (the app surface)
cp index.html www/
cp mobile_*.html www/ 2>/dev/null || true
cp Imobiro*Mobile*.html www/ 2>/dev/null || true

# Shared front-end scripts (i18n, ugc-translate, currency, checkout, maps, …)
cp ./*.js www/ 2>/dev/null || true

# Shared mock data (becomes the real API later — see GO_LIVE_BLUEPRINT.md)
[ -d data ] && cp -R data www/data

# Any local static assets (logos, icons, fonts, manifest)
for ext in css png jpg jpeg svg ico webmanifest woff woff2; do
  cp ./*.$ext www/ 2>/dev/null || true
done

echo "www/ built — $(find www -type f | wc -l | tr -d ' ') files."
