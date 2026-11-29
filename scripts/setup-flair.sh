#!/bin/sh
# Flair 1.0 is not on npm yet, so HackerUI depends on a build of it from
# source, pinned to one commit so every checkout sees the same Flair. Bump
# the commit to take a newer Flair.
set -eu

commit=0c426e962465b09099e2b5b50eddc91942edaf3f

cd "$(dirname "$0")/.."
[ -d .flair/.git ] || git clone --quiet https://github.com/ricokahler/flair .flair
git -C .flair cat-file -e "$commit^{commit}" 2>/dev/null || git -C .flair fetch --quiet origin
git -C .flair checkout --quiet --detach "$commit"
# Exactly the pinned source. The two folders kept only make the next build fast.
git -C .flair clean -fdxq -e target -e node_modules

# The compiler is Rust built for WebAssembly. A build machine may have rustup
# but no toolchain yet. Where rustup cannot add the target (a read-only
# toolchain), a sysroot in RUSTFLAGS can supply it instead.
rustc --version >/dev/null 2>&1 || rustup default stable
rustup target add wasm32-unknown-unknown || true
.flair/scripts/build-wasm.sh

pnpm --dir .flair --filter flair install --frozen-lockfile
pnpm --dir .flair --filter flair build
echo "flair $(git -C .flair rev-parse --short HEAD)"
