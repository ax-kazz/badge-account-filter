#!/usr/bin/env bash
# src/ を .xpi にまとめる。使い方: scripts/build.sh
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c 'import json;print(json.load(open("src/manifest.json"))["version"])')
mkdir -p dist
out="dist/badge-account-filter-${version}.xpi"
rm -f "$out"
(cd src && zip -r -X "../$out" . -x '.*' >/dev/null)
echo "$out"
