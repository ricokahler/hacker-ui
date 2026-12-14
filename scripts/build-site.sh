#!/bin/sh
# What Netlify runs. Flair at the pinned commit, then HackerUI's site at /,
# Flair's site at /flair/, and both packages as tarballs built from exactly
# this source: /hacker-ui.tgz and /flair/flair.tgz.
set -eu
cd "$(dirname "$0")/.."

sh scripts/setup-flair.sh
pnpm install --frozen-lockfile
pnpm build
pnpm --dir .flair --filter flair-site build

out=site/dist
rm -rf "$out/flair"
cp -R .flair/site/dist "$out/flair"
archive=$(npm pack --silent --pack-destination "$out")
mv "$out/$archive" "$out/hacker-ui.tgz"
cp llms.txt "$out/llms.txt"
sh scripts/check-tarballs.sh "$out"
