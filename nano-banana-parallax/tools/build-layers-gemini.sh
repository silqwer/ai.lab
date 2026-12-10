#!/usr/bin/env bash
# 제미나이 앱에서 받은 그림(gemini/out-raw/)을 정리하고, 스킬 파이프라인(export-base / clean-rgba / inspect-alpha)에 태워 assets/layers/ 에 넣는다.
# 레포 루트에서 실행: bash nano-banana-parallax/tools/build-layers-gemini.sh
set -euo pipefail
WORK="${WORK:-$(mktemp -d)}"
P=.claude/skills/nano-banana-parallax/scripts/layer_pipeline.mjs
O=nano-banana-parallax/assets/layers
mkdir -p "$O"

node nano-banana-parallax/tools/key-gemini.mjs "$WORK"

for s in 1 2 3 4; do
  node "$P" export-base --src "$WORK/s${s}_scene_raw.png" --out "$O/s${s}-scene-3840.webp"
  for pl in mid near; do
    node "$P" clean-rgba --src "$WORK/s${s}_${pl}_raw.png" --bleed 12,16,14 --out "$O/s${s}-${pl}-3840.webp"
    node "$P" inspect-alpha --src "$O/s${s}-${pl}-3840.webp"
  done
done
