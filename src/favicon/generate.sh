#!/usr/bin/env sh
# generates the favicons and home screen icons in static/ from favicon.svg (needs ImageMagick 7, `magick`), run from
# anywhere after changing favicon.svg: src/favicon/generate.sh
# - favicon-32.png: browser tabs (linked in templates/base.html)
# - favicon.ico: 16, 32 and 48px in one file, requested by default by some browsers and tools at /favicon.ico
# - apple-touch-icon.png: 180px, iPhone/iPad home screen, a full square (iOS rounds the corners itself, transparent
#   corners would show black)
# - icon-192.png, icon-512.png: the rounded icon (static/manifest.json, places that don't cut a shape)
# - icon-maskable-512.png: Android home screen (static/manifest.json), a full square with the logo a bit smaller, inside
#   the safe zone (the central circle, 80% of the width) so the launcher can cut any shape (circle, rounded square)
set -e
cd "$(dirname "$0")"
static=../static
tmp=$(mktemp -d)
trap 'rm -r "$tmp"' EXIT

# rendered large then scaled down: smoother edges
render() { magick -background none -density 1200 "$1" -resize 512x512 "$2"; }

render favicon.svg "$tmp/favicon.png"
magick "$tmp/favicon.png" -resize 32x32 "$static/favicon-32.png"
magick "$tmp/favicon.png" -define icon:auto-resize=48,32,16 "$static/favicon.ico"
magick "$tmp/favicon.png" -resize 192x192 "$static/icon-192.png"
cp "$tmp/favicon.png" "$static/icon-512.png"

# full square (no rounded corners)
sed 's/rx="96"/rx="0"/' favicon.svg > "$tmp/square.svg"
render "$tmp/square.svg" "$tmp/square.png"
magick "$tmp/square.png" -resize 180x180 "$static/apple-touch-icon.png"

# full square, logo inside the safe zone (scaled 0.6 instead of 0.66, centered)
sed 's/translate(76 76) scale(0.66)/translate(88.8 88.8) scale(0.6)/' "$tmp/square.svg" > "$tmp/maskable.svg"
render "$tmp/maskable.svg" "$static/icon-maskable-512.png"

echo "icons generated in $static"
