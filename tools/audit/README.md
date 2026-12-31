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

`run.sh` first runs the tests in `test/`, on small made-up maps. To run only these, without any download:

```sh
AUDIT_VENV=../knox3d-audit/venv node --test test/audit.test.js
```

They need Python with `numpy`, `scipy`, `shapely`, `pyproj` and `Pillow`, so a plain `npm test` skips them where those are missing, as on GitHub.

## Limits

- The model was made from the same survey and aerials, so agreeing with them shows that the pipeline works, not that the city still looks like that. Only OpenStreetMap, the other outlines and the later aerials are independent.
- Microsoft's and FEMA's outlines only check the model. Don't trace from them or copy them into the map.
- **Roofs:** the survey is from 2016. "Where the survey saw mostly roof" covers only about a third of the building parts, mainly large, open roofs. The line for all parts also counts those built, changed or hidden by trees, so it can't reach 1.
- **Bridge decks:** widths come from the survey's returns, .7 m apart. On made-up decks they are right within .7 m. The survey files parapets under another class, so .4 m is added on each side: see [below](#the-width-of-parapets).
- **Tree canopy:** the crowns count as circles from the tree list. The drawn crowns have gaps and uneven edges, so the picture from above covers less: 60% where the circles covered 68%, before any repair.
- **Trees as high as a wire or roof above them:** a wire's returns form a line and a crown's spread out, which [`overhead.py`](scripts/overhead.py) measures. Of 74 trees with a gap under their highest returns on December 30, 2026, it finds 38: 35 at wires, two at a roof that is gone and one at a building's edge. Ten are real tall crowns, and 26 have heights that `2a_trees.py` estimated because the tree had grown since the survey. The first version of this measure counted 73, crowns and estimates included. Under the first wire, `crown_under` also takes off a second one, or one or two stray returns, so that neither sets the height of the tree.
- Crowns count at the width that the viewer draws. Until the woods were filled, the list gave the surveyed width even where the drawn one was limited, so the starting values for canopy and bare patches moved by one step (68.2% to 68.3%, 87 to 88).
- **Trees over 5 m with nothing there in 2016 or 2025:** the 16 left were placed or measured by someone, and most have grown or been planted since the survey. [`baseline/unseen.json`](baseline/unseen.json) lists each with its source. Two are doubtful, (−31.6, −876.6) and (−18.1, −869), and (90.2, −972.6) is a real tree some 6 m from its place. The plan asked for 5 or fewer, written before anyone had looked up where these trees came from. Reaching it would mean removing trees that have a source, so the target is now 16. Lower it when one of the three is corrected.
- `test/treeCover.test.js` runs with the normal tests and fails if a tree without evidence isn't on that list. It needs no download: `baseline/seen.gz` has a bit for each square meter that was tall in 2016 or is green in 2025. It asks for either under 20% of the crown, where this measure takes the two one by one, so it finds 13 of the 16. If the survey or the aerial changes, copy `out/seen.gz` over it.
- **Cleared ground isn't canopy.** The reference canopy is what was tall in 2016 and is green in 2025. Grass, brush and artificial turf are green too, so ground cleared in between used to count as canopy.
  - **When this changed:** on December 31, 2026, after the measure had failed. Trees had been planted on such ground, and taking them out put three measures behind their targets: 82.6% of the canopy, 87.8% in woods and 21 bare patches, against 83%, 90% and 12. The targets stayed. Without cleared ground the numbers were 83.9%, 95.4% and 7. The table prints both versions, and neither may fall behind its best value.
  - **When the area grew:** on the same day, by 14%, more than the 5% that the run allows. A strip 6 to 12 m wide along the new fence east of downtown had been missed, and 12 trees stood on it. Its stretch from x 680 to 820 is now left out. Its two ends are cleared too, but partly in shade or green in 2023, so they still count as canopy. No tree is planted on them, nor on a cleared spot at (834, −530), so the bare patches rose from 7 to 10. The stored values were changed to match: the numbers are now 83.6%, 94.6% and 10, and `main` had 69.4%, 70.5% and 73 before the woods were filled. With cleared ground counted, they are 82.1%, 87.2% and 26.
  - **What is left out:** 35 patches, 11,473 m² in all, of which 6,911 m² had counted as canopy. [`baseline/cleared.png`](baseline/cleared.png) is the map: a pixel is 1 m, and the top left corner is (−1024, −1024). [`baseline/cleared.json`](baseline/cleared.json) lists each patch with its middle, its size and what the aerials show there. The run fails if the area left out grows by more than 5%.
  - **Why it is a list:** `pipeline/2m_tree_fill.py` finds cleared ground with a rule. If the measure used that rule too, a mistake in it would hide itself. The patches come from the rule, except the strip along the fence, but each was checked by eye in the five aerials (the strip in those of 2021, 2023 and 2025). One was wrong, the edge of a living crown at (854, −611), and still counts as canopy. So do some 600 smaller patches that nobody checked, 582 m² of canopy.
- The trees are compared with 2016 heights and 2025 colors, so a tree that has grown counts as slightly too low.

## The width of parapets

The deck widths depend on this allowance, so here is where it comes from. The survey files a bridge's slab as class 17, but its parapets as unclassified. [`baseline/deck_widths.csv`](baseline/deck_widths.csv) holds every bridge in the map that could be matched to one entry in the National Bridge Inventory: 24, from 9.8 to 29.9 m wide. A 25th, James White Parkway over the interstate, is left out because its entry counts both roadways as one deck.

| Added on each side | Survey minus inventory, median | Middle half | Range | Mean error |
|---|---|---|---|---|
| nothing | −.8 m | −1.0 to −.6 | −2.2 to .6 | .94 m |
| .3 or .4 m | −.25 m | −.45 to 0 | −1.5 to 1.4 | .47 m |
| .5 or .6 m | .2 m | .1 to .4 | −1.2 to 1.8 | .51 m |

- **On bridges that weren't used:** I left out 4 of the 24 at a time, chose the allowance from the other 20 and measured the 4, with 500 random splits into six groups. The mean error on those left out is .5 m, and 90% are within 1.2 to 1.4 m, about the same as for the bridges used. The other 20 always chose .3 to .6 m.
- **What the data can't tell:** the grid has .25 m cells, so .3 and .4 m give the same decks, as do .5 and .6 m. .4 m is also the usual width of a concrete parapet. The remaining spread is up to 1.5 m for one bridge. So judge the decks as a group, and check a single deck in the aerial before changing it.
- **What it changes in the scores:** the overlap is .835 with nothing added, .832 with .4 m and .827 with .5 m. The share within 1 m of the surveyed width is 33, 35 and 32%. The share shifted by more than 1 m stays at 47%.

The inventory was read once for this, on December 31, 2026. The audit doesn't download it.

## Trials

`trials/` holds first versions of repairs that aren't in the map yet: two patches for the pipeline (`ground_1_lidar.patch`, `ground_2_city.patch`), the area where they may act (`ground_mask.py`), and fits for houses and stepped roofs. The fit for bridge decks is `scripts/51_deckslab.py fit`. Set `AUDIT_W` to a finished work folder to run them. Delete each one when its repair lands.

## Sources and licenses

The downloads stay in the work folder and none are in the repository. See [the inputs](../../pipeline/INPUTS.md) and [CREDITS.md](../../CREDITS.md#map-data). `baseline/` names streets and buildings from OpenStreetMap and falls under the ODbL.
