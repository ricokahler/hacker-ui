#!/bin/sh
# Fails unless both tarballs in the built site hold what an install needs.
set -eu
out=${1:-site/dist}

has() {
  tar -tzf "$1" | grep -qx "package/$2" || { echo "check-tarballs: $1 has no $2" >&2; exit 1; }
}

for file in package.json llms.txt dist/index.js dist/index.d.ts dist/recipe.js dist/react/index.js dist/react/index.d.ts; do
  has "$out/hacker-ui.tgz" "$file"
done
for file in package.json compiler.wasm dist/index.js dist/static.js dist/vite.js; do
  has "$out/flair/flair.tgz" "$file"
done
echo "check-tarballs: hacker-ui.tgz $(wc -c <"$out/hacker-ui.tgz") B, flair.tgz $(wc -c <"$out/flair/flair.tgz") B"
