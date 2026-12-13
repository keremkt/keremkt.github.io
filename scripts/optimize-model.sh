#!/usr/bin/env bash
# Usage: scripts/optimize-model.sh <input.gltf|glb> <output name (without .glb)> [texture size=1024]
# Converts to GLB, welds, compresses textures to WebP and caps their size.
set -e
IN="$1"; NAME="$2"; SIZE="${3:-1024}"
npx gltf-transform optimize "$IN" "public/models/$NAME.glb" \
  --compress meshopt --texture-compress webp --texture-size "$SIZE" --simplify false --instance false --join false --flatten false
ls -la "public/models/$NAME.glb"
