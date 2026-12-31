# Check the map against the evidence

This measures the drawn city against the 2016 survey, five aerials from 2016 to 2025, current OpenStreetMap and two other sets of building outlines. It prints each number beside its value on December 30, 2026 (`667d1e1`), the best that a finished repair has reached and the target of the repair plan.

```sh
npm ci
tools/audit/run.sh . ../knox3d-audit
```

The first run downloads 0.9 GB, needs 5 GB of disk in all and takes 10 to 16 minutes on an M-series Mac. It needs Python 3.11 or later, and Node with Playwright's Chromium. It starts a local web server on port 5641: set `PORT` to use another.

| Setting | What it does |
|---|---|
| third argument, a number | draws new random places instead of the audit's 42. Choose the number before you look at any place. |
| fourth argument: `ground`, `trees`, `buildings`, `decks`, `colors` | holds only that part to its target. The others may not fall behind the best stored value. |
| `AUDIT_INPUTS` | a folder with `dl/` and `meta/` from an earlier run, to skip the download |
| `AUDIT_VENV` | a Python environment to reuse |

The command exits with 1 if a target is missed. On `667d1e1` most are missed, because the repairs hadn't been made yet.

## What you get in the work folder

- `out/score.json`: the table that it prints, with the checksum of every download it used
- `out/spots_*.png`, `out/rules_*.png` and `out/findings_*.png`: each place in the 2025 aerial, in the model from above, and as heights in the survey and the model
- `out/views_*/`: two oblique views of each place
- `out/*.json`: the numbers behind each score, building by building, bridge by bridge and tree by tree

`spots` are the random places. `rules` are 40 places where a repair rule applies but that no finding names, to show that a fix works beyond the known faults. `findings` are the 26 faults in [`baseline/findings.csv`](baseline/findings.csv). Judge every place from the pictures before you read what was found there.

## When a repair is done

```sh
AUDIT_W=../knox3d-audit python3 tools/audit/scripts/60_score.py --accept
```

This raises the stored values in [`baseline/scores.json`](baseline/scores.json) to those of the last run, where they are better. It never lowers one. Commit the file with the repair, so that no later change can undo it unnoticed: the run fails if any fault grows more than 5% beyond its stored value, even if it still meets its target.

The survey, the five aerials and the OpenStreetMap extract of December 22, 2026 must match [`inputs.sha256`](inputs.sha256), or the run stops. Current OpenStreetMap, Microsoft's and FEMA's outlines change with time, so compare their checksums in `out/score.json` before you blame a change on the map.

## Test the audit itself

`node --test test/audit.test.js` runs the tests in `test/` on small made-up maps and downloads nothing. They need Python with `numpy`, `scipy`, `shapely` and `pyproj`: set `AUDIT_VENV` to the environment that `run.sh` made. Without them the test is skipped.

## Limits

- The model was made from the same survey and aerials, so agreeing with them shows that the pipeline works, not that the city still looks like that. Only OpenStreetMap, the other outlines and the later aerials are independent.
- Microsoft's and FEMA's outlines only check the model. Don't trace from them or copy them into the map.
- **Roofs:** the survey is from 2016. "Where the survey saw mostly roof" covers only about a third of the building parts, mainly large, open roofs. The line for all parts also counts those built, changed or hidden by trees, so it can't reach 1.
- **Bridge decks:** widths come from the survey's returns, .7 m apart. On made-up decks they are right within .7 m. The survey files parapets under another class, so .4 m is added on each side, a value set once from 24 bridges in the National Bridge Inventory. The audit itself doesn't read the inventory.
- **Tree canopy:** the crowns count as circles from the tree list. The drawn crowns have gaps and uneven edges, so the picture from above covers less: 60% where the circles covered 68%, before any repair.
- The trees are compared with 2016 heights and 2025 colors, so a tree that has grown counts as slightly too low.

## Trials

`trials/` holds first versions of repairs that aren't in the map yet: two patches for the pipeline (`ground_1_lidar.patch`, `ground_2_city.patch`), the area where they may act (`ground_mask.py`), and fits for houses and stepped roofs. The fit for bridge decks is `scripts/51_deckslab.py fit`. Set `AUDIT_W` to a finished work folder to run them. Delete each one when its repair lands.

## Sources and licenses

The downloads stay in the work folder and none are in the repository. See [the inputs](../../pipeline/INPUTS.md) and [CREDITS.md](../../CREDITS.md#map-data). `baseline/` names streets and buildings from OpenStreetMap and falls under the ODbL.
