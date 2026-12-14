#!/bin/sh
# Flair 1.0 is not on npm yet, so HackerUI depends on a build of it from
# source, pinned to one commit so every checkout sees the same Flair. Bump
# the commit to take a newer Flair. The same checkout builds Flair's site,
# which Netlify serves at /flair/.
set -eu

commit=e2ef7bde31e50cc90dde64890e4dd6fb5487ed18

cd "$(dirname "$0")/.."
[ -d .flair/.git ] || git clone --quiet https://github.com/ricokahler/flair .flair
git -C .flair cat-file -e "$commit^{commit}" 2>/dev/null || git -C .flair fetch --quiet origin
git -C .flair checkout --quiet --detach "$commit"
# Exactly the pinned source. The two folders kept only make the next build fast.
git -C .flair clean -fdxq -e target -e node_modules

# The compiler is Rust built for WebAssembly. A build machine may have rustup
# but no toolchain yet. Where rustup cannot add the target (a read-only
# toolchain), the target's standard library is unpacked into a sysroot of
# its own next to the host's, and RUSTFLAGS points rustc at it.
rustc --version >/dev/null 2>&1 || rustup default stable
if ! rustup target add wasm32-unknown-unknown 2>/dev/null && [ -z "${RUSTFLAGS:-}" ]; then
  version=$(rustc --version | cut -d' ' -f2)
  host=$(rustc -vV | sed -n 's/^host: //p')
  sysroot="${TMPDIR:-/tmp}/hacker-ui-sysroot-$version"
  if [ ! -d "$sysroot/lib/rustlib/wasm32-unknown-unknown" ]; then
    mkdir -p "$sysroot/lib/rustlib"
    curl -sSfL "https://static.rust-lang.org/dist/rust-std-$version-wasm32-unknown-unknown.tar.xz" |
      tar -xJ -C "$sysroot" --strip-components=2 "rust-std-$version-wasm32-unknown-unknown/rust-std-wasm32-unknown-unknown/lib"
    ln -sfn "$(rustc --print sysroot)/lib/rustlib/$host" "$sysroot/lib/rustlib/$host"
  fi
  export RUSTFLAGS="--sysroot=$sysroot"
fi
.flair/scripts/build-wasm.sh

pnpm --dir .flair --filter 'flair-site...' install --frozen-lockfile
pnpm --dir .flair --filter flair build
echo "flair $(git -C .flair rev-parse --short HEAD)"
