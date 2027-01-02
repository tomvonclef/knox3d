# Checks

Verification workflows for inspecting the browser model, exported glTF scenes and Blender renders. For targeted inspection logs, see [`checks/area-checks.md`](../checks/area-checks.md), [`checks/jackson-ramps.md`](../checks/jackson-ramps.md) and [`checks/sunsphere.md`](../checks/sunsphere.md).

## The test suite

GitHub runs the whole suite for every pull request to `main`, drafts included, and again after each push. [The workflow](../.github/workflows/tests.yml) splits it into four parts, and the check named All tests passes only if every part does. Its summary says how many tests passed, failed and were skipped.

- **While you work,** run only the test files for what you changed: `node --test test/lanes.test.js test/piers.test.js`. Leave the whole suite to GitHub, so that agents on one computer don't wait for each other. Run it yourself, with `node --test`, only if GitHub can't.
- **See the result** with `gh pr checks <number> --watch`. If a test fails, `gh run view <run> --log-failed` shows why.
- **What it tests** is your branch merged into `main` as `main` was when you pushed. If `main` has changed since, merge it into your branch and push. A pull request that conflicts with `main` gets no run until you resolve the conflict.
- **Skipped tests:** GitHub skips the four Python tests of [the map audit](../tools/audit/README.md#test-the-audit-itself), as `node --test` does wherever their Python packages are missing. Run them yourself after changing the audit or `pipeline/patch_data.py`.
- **Not in the suite:** checks that need a browser or a graphics card, such as `tools/bake-check.mjs`, `tools/photo.mjs` and `tools/holes.mjs --look`. Run those yourself.
- The workflow uses only GitHub's standard runners, which are free for public repositories, and stores no artifacts. Keep it that way.

## Random inspections

See the [Claxton, Immaculate Conception and Radius comparison](../checks/claxton-immaculate-radius.md) for the fixed survey areas, height differences and export checks.

Use `node tools/spot.mjs` for a street view in both directions or `node tools/spot.mjs --photo` for a random camera from [the reference views](../references/README.md). Each prints a ready-to-run `tools/photo.mjs` command. Neither changes the [inspection history](../checks/locations.json). After comparing the model with available data, record the location, viewpoint, source, discrepancy and any corrections there. See [Spot checks](modeling-workflow.md#spot-checks) for the fields.

Add `--inspect` to either command to inspect that pick in the viewer. The printed `node tools/inspect.mjs …` command repeats the same location. The tool sends the public map coordinates to Wikimedia Commons and Panoramax to find photos. It saves nearby results, archive searches and dated aerial links to `references.json`. A failed lookup is recorded so you can follow the links separately. Check the license and open the original before drawing conclusions.

- Compare the PNG pairs in `out/check-…` and read `visibility.json`. Each view is rendered normally and again with wall occlusion disabled. The cameras include 60 cm steps either side and a view from above. A connected change of 12 pixels or a total of 60 pixels above the channel tolerance triggers review. Also look for objects dropping out between cameras. Both renders share the same level of detail and frustum.
- Read `geometry.json` for nonfinite and collapsed triangles in the surrounding 128 m square. Generated wall edges are checked against the terrain triangles. Review unsupported gaps above 8 cm and walls with under 1.8 m visible height. A buried floor is informational. Inspect custom landmarks and transitions to paths and stairs visually, including the downhill side.
- Use `Q=high` for a second pass at higher detail. The default is `low`. These samples cannot establish coverage of every object or viewing angle.

Save a clickable offline map with `node tools/spot.mjs --map > history.html`. Run `node tools/spot.mjs --coverage` to see the 16 by 16 grid, starting at A1 in the northwest. Each square spans 128 m. A check records a sample in that square, without claiming the whole square has been verified. The sampler favors the least visited 512 m districts that have eligible views, then picks a random unvisited square and a camera. It skips views within 70 m of a prior subject or camera, even across grid edges.

Recent checks include the Main Street entrance to the City-County Building, the café patio at Four Market Square and the two painted courts west of Hall of Fame Drive. To see the courts in isolation, use `node tools/export.mjs ball-courts 464,-576,624,-416 --ground 4096 --out out`.

The [2025 aerial comparison](../checks/aerial-roofs.md) lists the roofs, decks and demolished buildings corrected across the map, and those left alone.

`node tools/roofs.mjs` compares the color drawn on each flat landmark roof with the color that `city.dat` holds from the October 2025 aerial, and lists the ones that are too light or too dark. Add `--all` to print every roof. Before you change one, compare the 2021 and 2023 aerials too: the 2025 frame was taken with a low sun and tints shadows brown. `test/roofs.test.js` keeps the reasons for the roofs that differ on purpose.

## The whole map against the evidence

`tools/audit/run.sh` measures the ground, trees, buildings, bridges and roof colors against the 2016 survey, five aerials and current OpenStreetMap. It prints today's numbers beside those of December 30, 2026, the best so far and the repair targets, and fails if a finished repair has been undone. Run it before and after a change to the pipeline or the map data: see [its README](../tools/audit/README.md). `node --test test/audit.test.js` tests the audit's own measurements and `pipeline/patch_data.py`.

## Mesh normals

Run `node --test test/meshNormals.test.js test/kendrick.test.js` to check the station, scenery and Kendrick Place. Test the source geometry before baking. The exporter can supply a fallback normal that hides a problem in the master.

For a citywide check, load the viewer with parked cars at low, medium and high quality. Traverse both `V.scene` and `city.far`, including hidden meshes, and check each distinct geometry’s normal attribute for zero or nonfinite vectors. For a suspect vertex, check the incident triangles in the builder’s own coordinates. A transform followed by rounding can make collinear points look like a very thin triangle. Preserve faces with area and fix their normals or triangulation at the source.

These views show the stepped gable at Southern Station and the center of the World’s Fair Park fountain.

```sh
node tools/photo.mjs out/normals_ 800x600 "42,39,-874,29,38,-866@0@45" "-365,38,-62,-365,12,-63@0@55"
```

## Holes in the ground

Two checks look for places where someone on foot sees what lies under the city. Each finds what the other misses.

- **Gaps between triangles.** `node tools/holes.mjs` builds the whole city without a browser and looks for sides that only one triangle of the ground has. At each one it follows sight lines outward, whether the ground steps there or just ends. A side behind a retaining wall or under a building doesn't count. `test/holes.test.js` runs the same check, so new gaps fail the tests. It takes about 30 seconds and also covers the seam at the edge of the map and the shores of the creeks and ponds. The same file checks that the ground's shader draws every triangle, which the check relies on.
- **The finished picture.** `node tools/holes.mjs --look` looks at the city from eye height every 8 m, in three directions, and measures the depth of each picture. A point that lies under the ground was seen through a hole. Inside a shore, that means under the water. On a busy Apple M3 the whole map took 36 minutes, or 29 as two halves side by side, so it isn’t part of the tests. To split it, start each half with its own `PORT`: `PORT=6701 node tools/holes.mjs --look -1024,-1024,1024,0` and `PORT=6702 node tools/holes.mjs --look -1024,0,1024,1024`, half a minute apart. Run it after changing what a shader leaves out. Name a box to check one place: `node tools/holes.mjs --look 0,-700,96,-600`. Without a Mac's graphics card, always do that.

`test/holes.json` is for holes that `--look` knows and lets pass, by x, y and z. It is empty, so any hole makes it fail. Don't add any.

Neither check sees a hole that opens only from the air, ground that is closed but sinks too low, or gaps that only the converted blocks have. `--look` also skips eyes under a bridge or roof, and a small opening can fall between two eyes.

## Mounds and pits in streets

`test/steepStreets.test.js` fails when a street on the ground climbs or drops more than 28% over 8 m at a new place. The survey counts parts of bridge decks as ground, so a street can run into a mound under a bridge. The test lists the places that may be steep. It also checks two ways up to a bridge that the survey counts as deck: digging those out leaves a dip before the bridge.

`test/streetBeds.test.js` checks the stretches in `src/streetBeds.js` every 2 m, in the middle and at both edges. It fails when the ground is more than 40 cm off the surveyed pavement, or when a street that starts beside one of them has moved. It also checks that East Church Avenue has ground behind its bridge and that a walker crosses there without sinking.

`test/henleyTunnels.test.js` checks the two tunnels at Henley Street: ramps and streets at their surveyed heights, drawn ground that matches `groundAt` on both sides of each wall, no gap inside a mouth, and fences that close them. `tools/holes.js` skips the mouths themselves, and `--look` counts a tunnel's floor as the ground there. `test/roadCurve.test.js` checks the rounding of lane lines and the barrier on Neyland Drive.

## Posts in traffic lanes

`node tools/lanes.mjs` lists the lamps, signals, signs, meters, benches, poles and trees that stand in a traffic lane, on the ground or on a bridge. `--new` lists only those that `test/lanes.json` lacks, and `test/lanes.test.js` fails until there are none. The file groups the rest by reason, and the reasons that start with "Known fault" are still to be fixed. After fixing some, `--write` takes them out. [Posts in traffic lanes](../references/stripes.md#posts-in-traffic-lanes) has the sources.

## Bridge piers in the way

`node tools/piers.mjs` lists the bridge piers that stand in a street, on a railroad track or on a service road. It builds the whole city and cuts it 1.5 m above the ground under every bridge, so it also sees piers that a landmark draws itself. `test/piers.test.js` fails when one reaches more than 30 cm past a curb or a service road's edge, or within 1.8 m of the middle of a track, and `test/piers.json` lacks it, and when a listed one is gone. The cut can also catch tall lamps under a ramp. Check their bases with `test/lanes.test.js` and remove any resolved entries from `test/piers.json`. Neither looks at sidewalks or footpaths, which the road data leaves out.

The plain piers that `src/city.js` puts under bridges keep clear by themselves: `src/piers.js` moves one to the nearest free point of its bridge, at most three points along. Their places are estimates unless `references/` names a source.

## Railroad ties

`node tools/rails.mjs` measures the tracks on the shapes that exports keep: how much of each lies on ties, where its rails run through pavement, and where the map has a track that is gone. It also lists any tie that lies on a street or a paved drive, and any that covers a rail. Then it gives the length of track that leans across or has bumps. Add `--all` for every stretch of every track. `test/rails.test.js` fails on a tie in the pavement, or on more than 4.5 m of rails without ties elsewhere. It also fails when the ties stand higher or lower than about 5 cm above the ground, when one covers a rail, or when the rails step at the bridge over Second Creek or at the edge of the boathouse lot. Another test fails when rails lean more than 20% across, have bumps over 20 cm, are buried, or stand off the ground anywhere but in the last meters before a bridge. Others fail when a bed moves a street’s edge by more than 35 cm, makes a bank steeper than 63 degrees (71 beside a bridge), or has a shrub on it.

The gaps it still lists, 1.5 to 4 m each and about 50 m in all, are at the ends of tracks, at pavement edges and at the joint beside the depot siding. The railroad bridges carry their own ties and aren't measured.

## Export checks

See [the surface map measurements](../checks/surface-maps.md) before adding textures to the streamed city.

The exporter replaces each GLB only after the upload finishes. A failed save names the block and makes the command exit with a nonzero status. Check the log before using an existing file, which may be from an earlier run.

With blocks a4, b1, b3, b4, c1, c2, d2 and d4 present, use Blender to check the amphitheater, Sterchi Lofts and its signs, the church, the hotel and the roof elevations.

```bash
blender -b --factory-startup --python-exit-code 1 -P tools/check_landmarks.py
```

The b1 and c2 checks cast individual rays into the named meshes at the church cross and ridge, the lounge roof, pool water and glazed entrance fascia. These are model heights in metres. See [Summit Hill](../references/summit-hill.md) and [Radius](../references/gay-street.md#embassy-suites-pool-deck) for the survey dates and estimated details.

The b3 check samples the ridge of the glass spine. The b4 checks sample the Convention Center halls, lower service roof, south drop-off canopies and dome. To check both ends of G10 and the North Gay row, [export a6 and b0](../checks/roof-tiers.md#blender) and append `-- --tiers out/tiers` to the Blender command. Use `node --test test/roofTiers.test.js` to check the bridge, old eaves, portico clearance, lettering, awning colours and visibility rules separately. In Blender the b0 check also casts eight westward rays through the sign and fabric at 517.

The d2 and d4 roof check samples a 4 m square at 1 m intervals. The 2016 USGS median elevations above the river are 40.4 m at the Andrew Johnson terrace (428, 176) and 45.0 m at First Presbyterian Church (404, −166).

To check the four-block World's Fair Park export, look across the lake at the amphitheater and up at the crossover from Henley Street:

```bash
node tools/check.mjs out/park/a4-worlds-fair-lake.glb out/lake_ "-276,18,224,-309,18,158,48" "-262,16.6,146,-308,21,160,45"
node tools/check.mjs out/park/b3-sunsphere.glb out/henley_ "-124,26.11,46,-139,30.5,23,48" "-124,26.11,46,-139,30.5,23,48@night"
```

To check a block from `scenes/` in three.js and Blender, run both commands below:

```bash
node tools/check.mjs scenes/c2-market-square.glb out/square_ "109,38.5,-221,70,44,-290" "109,38.5,-221,70,44,-290@night"
python tools/check_blender.py scenes/c2-market-square.glb square.png
```

The first loads a scene with stock three.js and photographs it from the points you give. The second does the same in Blender and prints its size and part counts. `node tools/photo.mjs` photographs the browser version. For example, this view shows the shops opposite Krutch Park:

```bash
node tools/photo.mjs out/krutch_ 960x640 "233.433,38.400,-187.923,243.581,40.721,-205.157@.1@49.191@-2.19"
```

Both `tools/check.mjs` and `tools/photo.mjs` still save the pictures when the page logs an error or a warning, then print the messages and exit with a nonzero status. They print the expected arguments if any are missing.

After the eye and target coordinates, the optional values give time of day, vertical field of view in degrees and camera roll in degrees about the local Z axis. More cameras are listed in [the comparison notes](../references/README.md), by area.

## Light and color in exports

```bash
node tools/bake-check.mjs c0 d3
node tools/bake-check.mjs all --gpu --json out/bake.json
```

This bakes the blocks and compares each named landmark with the city that the viewer draws, at 4,096 spots on its surface. It fails if a landmark's own light at night is missing from the block, in the wrong place, or of the wrong strength or color. `--json` saves a row for each landmark: `day` is how far its colors are off, in levels of 255 (3 to 6 is usual, from JPEG and shared patches), `city` and `block` are its mean light at night, and `off` is the mean difference, from whichever of red, green and blue is furthest off. `tint` is how far the light's red, green and blue drift apart, in levels of 255 on screen, over the part that is lit (`lit`). `sun` is what it glows with by day.

`--gpu` draws on a Mac's graphics card. The check leaves out street lamps, which exports leave to whoever lights the scene, meshes with instances, transparent effects, and the faint light on paintings that `wallArt` gets as a number. It reads the exported GLB, so it doesn't cover compression or streaming. `test/city.test.js` covers the night light of plain colors in the converted city. `test/bakedLight.test.js` needs no browser: it fails if the bake tints or dims a surface's light, if faint lamplight on a pale wall loses its color between the bake and the converted city, or if Neyland's floodlight differs between the viewer and `stadium.wgsl`.

[Back to the README](../README.md)
