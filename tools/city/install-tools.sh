#!/usr/bin/env bash
# Installs the three programs that convert the city: MegameshCLI, built to simplify buildings
# carefully (street-detail.patch), Khronos's ktx, and naga, which translates shaders.
# Linux x64 only. Writes convert, ktx/ and naga/ into the folder named first. Needs cargo.
# Use the exact meshoptimizer and cgltf commits from its Dependencies.cmake.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1"
cd "$1"
src=$(mktemp -d "$PWD/build-XXXXXXXX")
trap 'rm -rf "$src"' EXIT
fetch_source() {
  local name=${1##*/} file="$src/${1##*/}.tar.gz"
  curl -fsSL --retry 3 -o "$file" "https://codeload.github.com/$1/tar.gz/$2"
  echo "$3  $file" | sha256sum -c -
  mkdir "$src/$name"
  tar xzf "$file" --strip-components=1 -C "$src/$name"
}
fetch_source CedricGuillemet/MegameshCLI e9c425fc6d642f619dae7be47e6e088def1f9c7d \
  796f5b75ec9b98de7809b38144a6f033bd6780ef91b996f3158ab45c8ccc7b4b
fetch_source zeux/meshoptimizer f843aae0b3070306bd2aeef43ffcf09509fee526 \
  280a271ec3f7b098ce17463f85e100917eb21a15696d10c5142887722d520ce1
fetch_source jkuhlmann/cgltf 85cd62382dfea638278962690cf515023f33ed00 \
  793aba47e4bbe7a1a4c5822313e0b187c07cdb0a610d1ff65dcbd0619e90a65b
patch --batch --fuzz=0 -d "$src" -p1 < "$here/street-detail.patch"
cmake -S "$src/MegameshCLI" -B "$src/build" -DCMAKE_BUILD_TYPE=Release \
  -DFETCHCONTENT_SOURCE_DIR_MESHOPTIMIZER="$src/meshoptimizer" \
  -DFETCHCONTENT_SOURCE_DIR_CGLTF="$src/cgltf"
cmake --build "$src/build" --target mesh-lod-tool --parallel 4
"$src/build/mesh-lod-tool" --version
mv -f "$src/build/mesh-lod-tool" convert

# Khronos's own encoder for the texture sheets. Official Linux x64 release.
ktx=KTX-Software-4.4.0-Linux-x86_64
curl -fsSL --retry 3 -o "$src/ktx.tar.bz2" \
  "https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.0/$ktx.tar.bz2"
echo "942f7dd615a9330f54544dc4857a44a91c85d461376b11ec43065c8f49b1e048  $src/ktx.tar.bz2" | sha256sum -c -
mkdir "$src/ktx"
tar xjf "$src/ktx.tar.bz2" --strip-components=1 -C "$src/ktx" "$ktx/bin" "$ktx/lib"
"$src/ktx/bin/ktx" --version
rm -rf ktx
mv "$src/ktx" ktx

# The shader translator of the wgpu project, built from crates.io with the versions in its own lockfile
cargo install naga-cli --locked --version 31.0.1 --root "$src/naga" --target-dir "$src/naga-build"
"$src/naga/bin/naga" --version
rm -rf naga
mv "$src/naga" naga
