#!/bin/bash
# Check a Knox3D checkout against the evidence.
#   ./run.sh <knox3d checkout with node_modules> <new or existing work folder> [seed] [phase]
# The first run downloads 0.9 GB. To reuse files that are already here, set AUDIT_INPUTS to a folder that holds dl/ and meta/.
# seed: leave out for the audit's own 42 places, or give any other number for new ones. phase: see scripts/60_score.py.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); export AUDIT_REPO=$(cd "$1" && pwd); mkdir -p "$2"; export AUDIT_W=$(cd "$2" && pwd); SEED=${3:-20261230}; PHASE=${4:-all}; PORT=${PORT:-5641}
S="$HERE/scripts"; VENV=${AUDIT_VENV:-$AUDIT_W/venv}
[ -x "$VENV/bin/python" ] || { python3 -m venv "$VENV"; "$VENV/bin/pip" install -q -r "$HERE/requirements.txt"; }
PY="$VENV/bin/python"; mkdir -p "$AUDIT_W"/{model,out,ortho,meta}
if [ -n "$AUDIT_INPUTS" ]; then for d in dl meta; do [ -L "$AUDIT_W/$d" ] || rmdir "$AUDIT_W/$d" 2>/dev/null || true; [ -e "$AUDIT_W/$d" ] || ln -s "$AUDIT_INPUTS/$d" "$AUDIT_W/$d"; done; fi
step() { local t=$(date +%s); "$@" > "$AUDIT_W/out/last.log" 2>&1 || { echo "failed: $*"; tail -20 "$AUDIT_W/out/last.log"; exit 1; }; echo "$(( $(date +%s)-t )) s  ${1##*/} ${2##*/}"; }
for t in "$HERE"/test/test_*.py; do step $PY "$t"; done
step $PY "$S/00_fetch.py" "$AUDIT_W"
step $PY "$S/inputs.py" "$AUDIT_W" "$AUDIT_W/out/inputs.json"
step node "$S/01_dump_model.mjs" "$AUDIT_REPO" "$AUDIT_W/model"
[ -e "$AUDIT_W/model/points.npy" ] || step $PY "$S/04_points.py" "$AUDIT_W"
step node "$S/01b_landmarks.mjs" "$AUDIT_REPO" "$AUDIT_W" $PORT
rm -f "$AUDIT_W"/ortho/*.png "$AUDIT_W"/ortho/*.i16
step node "$S/02_ortho.mjs" "$AUDIT_REPO" "$AUDIT_W/ortho" $PORT
step $PY "$S/05_mosaic.py" "$AUDIT_W"
if [ "$SEED" = 20261230 ]; then cp "$HERE/baseline/sample.json" "$AUDIT_W/sample.json"; else step $PY "$S/03_sample.py" "$AUDIT_W" "$SEED"; fi
for f in 07_lidar 08_footprints 09_heights 10_trees 12_decks 14_water 16_roofcolor 20_roadground 24_houses 29_wiretrees 30_unmapped 31_flatgables 50_ground 51_deckslab 52_canopy 53_houses; do step $PY "$S/$f.py"; done
step $PY "$S/03b_rules.py" "$SEED"
for k in spots rules findings; do step $PY "$S/61_spot_sheets.py" $k; done
for k in spots rules findings; do step $PY "$S/62_views.py" $k "$AUDIT_W/out/views_$k.json"; step node "$S/19_views.mjs" "$AUDIT_REPO" "$AUDIT_W/out/views_$k" $PORT "$AUDIT_W/out/views_$k.json"; done
$PY "$S/60_score.py" "$PHASE"
