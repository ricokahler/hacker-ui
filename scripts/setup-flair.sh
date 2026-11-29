#!/bin/sh
# Flair 1.0 is not on npm yet, so HackerUI builds against its reference
# runtime from source, pinned to one commit so every checkout sees the same
# Flair. Bump the commit to take a newer Flair.
set -eu

commit=c1bb7f48a2e62558da3206f9490c6979b50ebd46

cd "$(dirname "$0")/.."
[ -d .flair/.git ] || git clone --quiet https://github.com/ricokahler/flair .flair
git -C .flair cat-file -e "$commit^{commit}" 2>/dev/null || git -C .flair fetch --quiet origin
git -C .flair checkout --quiet --detach "$commit"
# Exactly the pinned source: no files left from an earlier build.
git -C .flair clean -fdxq
echo "flair $(git -C .flair rev-parse --short HEAD)"
