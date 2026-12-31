# Check the map against the evidence

This measures the drawn city against the 2016 survey, five aerials from 2016 to 2025, current OpenStreetMap, two other sets of building outlines and the national bridge inventory. It prints each number beside its value on December 30, 2026 (`667d1e1`) and the target of the repair plan.

```sh
npm ci
tools/audit/run.sh . ../knox3d-audit
```

The first run downloads 0.9 GB, needs 5 GB of disk in all and takes 10 to 16 minutes on an M-series Mac. It needs Python 3.11 or later, and Node with Playwright's Chromium. It starts a local web server on port 5641: set `PORT` to use another.

| Setting | What it does |
|---|---|
| third argument, a number | draws new random places instead of the audit's 42. Choose the number before you look at any place. |
| fourth argument: `ground`, `trees`, `buildings`, `decks`, `colors` | holds only that part to its target. The others may not get worse. |
| `AUDIT_INPUTS` | a folder with `dl/` and `meta/` from an earlier run, to skip the download |
| `AUDIT_VENV` | a Python environment to reuse |

The command exits with 1 if a target is missed. On `667d1e1` most are missed, because the repairs hadn't been made yet.

## What you get in the work folder

- `out/score.json`: the table that it prints
- `out/spots_*.png`, `out/rules_*.png` and `out/findings_*.png`: each place in the 2025 aerial, in the model from above, and as heights in the survey and the model
- `out/views_*/`: two oblique views of each place
- `out/*.json`: the numbers behind each score, building by building, bridge by bridge and tree by tree

`spots` are the random places. `rules` are 40 places where a repair rule applies but that no finding names, to show that a fix works beyond the known faults. `findings` are the 26 faults in [`baseline/findings.csv`](baseline/findings.csv). Judge every place from the pictures before you read what was found there.

## Limits

- The model was made from the same survey and aerials, so agreeing with them shows that the pipeline works, not that the city still looks like that. Only OpenStreetMap, the other outlines and the later aerials are independent.
- Microsoft's and FEMA's outlines only check the model. Don't trace from them or copy them into the map.
- The trees are compared with 2016 heights and 2025 colors, so a tree that has grown counts as slightly too low.

## Trials

`trials/` holds first versions of repairs that aren't in the map yet: two patches for the pipeline (`ground_1_lidar.patch`, `ground_2_city.patch`), the area where they may act (`ground_mask.py`), and fits for houses, stepped roofs and bridge decks. Set `AUDIT_W` to a finished work folder to run them. Delete each one when its repair lands.

## Sources and licenses

The downloads stay in the work folder and none are in the repository. See [the inputs](../../pipeline/INPUTS.md) and [CREDITS.md](../../CREDITS.md#map-data). `baseline/` names streets and buildings from OpenStreetMap and falls under the ODbL.
