# From open data to the map

These scripts turn OpenStreetMap, USGS LiDAR and USDA aerial photos into `public/data`. No picture from a photo ends up in the model; the photos are only measured.

They need Python with numpy, scipy, Pillow, shapely, pyproj, rasterio, affine, laspy, lazrs, scikit-image and scikit-learn, and a work folder with room for the downloads. `lazrs` lets `laspy` open the compressed survey tiles. [`tools/audit/requirements.txt`](../tools/audit/requirements.txt) lists the versions in use.

Run them in this order, once the sources are fetched and gridded: `1d_rim.py`, `2_city.py`, `1c_lean.py`, `2_city.py` again, `2a_trees.py`, `2b_land.py`, `2f_ground.py`, `2h_widths.py`, `2i_crossings.py`, `2j_driveways.py`, `2l_ballpark.mjs`, `2d_tone.py`, `2e_cars.py`, `2m_tree_fill.py`, `2k_covers.mjs`, `2c_mats.py`, `3_surround.py`.

## What each one does

- `0_*`, `1_*` fetch and grid the sources.
- `1b_missing.py` traces buildings that OpenStreetMap lacks, from the spots in `seeds.json`; run it by hand only when those change, and carry over each entry's `n` in `missing.json`. A building's `n` seeds its look and its place in the list is its number, so an entry you take out must leave its place free (kind `free`).
- `2_city.py` fuses OpenStreetMap, USDA aerial photos and USGS LiDAR into terrain, buildings, bridges and routes. It carries each bridge on to its abutment where the map stops it short, digs out the ground under bridges (which the LiDAR counts as solid), as wide as the survey shows the decks of roads and footbridges, and runs each street through there at its own level, carries the level at the foot of each wall in under its building so the 4 m ground mesh doesn't poke out through it, and brings the foot of an upper story down to the lowest roof under its edge so that no wall hangs in the air. At 124 points of `ground.dat`, mostly near (400, 20), it now raises the ground by more than 1 m. The shipped map leaves those as they were, and a full rebuild would bring them in.
- `1d_rim.py` measures the ground and the bridges in a ring 192 m wide just outside the square, so that the city's edge joins the coarse land beyond without a step. `2_city.py` reads its heights to carry each bridge that leaves the square on to its far end, and to find the true ground under a bridge on the last row.
- `2a_trees.py` finds every tree on the aerial photo, taught by the LiDAR, with its height, spread and color.
- `2m_tree_fill.py` corrects tree heights taken from a wire, hides false detections and plants the woods that `2a_trees.py` left bare, all in `trees.dat`. It leaves out ground that was cleared after the survey. `false_trees.json` holds the decisions on 438 detections, with the reason for its three groups. The script hides the first group and plants nothing in their place. To bring one back, move its row to another group and run the script again. It reads the results of the [map audit](../tools/audit/README.md), so run the audit first. `2m_tree_places.mjs` tells it where trees were planted, moved or cleared by hand. Run `2k_covers.mjs` and `tools/gis.mjs` after it.
- `2b_land.py` decides what each patch of ground is made of, telling dry October grass from old asphalt with a classifier taught by the ground OpenStreetMap already names (hidden ground round small houses is taken for yard, and a steep bank is never paved), and finds the things lying on it: tracks, boats, pools, fountains, courts, playgrounds, tables. `2c_mats.py` packs the scanned materials. `3_surround.py` does the land beyond the map.
- `traced.json` holds what the open map draws wrongly and was put right by hand from the LiDAR and the aerial: footways whose height was read off the roof above them, buildings cut into wings or meters out of place, crosswalks that aren't there, medians, planting beds and paving, the flats off Hall of Fame Drive (block by block), and the ramps on the roofs of parking garages (which `2_city.py` writes into `city.dat` as sloping pieces of a part's roof).
  - `fill` is ground beside a building that the flight's gaps had turned into a pit, and `b` in a wing of `parts` is the height it starts at when it stands on another.
  - `slabs` are decks wider than a road, such as the bus station's platform: an outline and heights in the deck's own axes, stamped over the ground as something to walk on, with the ground beneath let down to the streets below.
  - A building cut into more pieces than it had says how many to `keep` in their old places; the rest go to the end of the list, so that no other building is renumbered.
  - `2_city.py` reads `traced.json`, and `2f_ground.py` stamps its ground shapes over what `2b_land.py` learned, drawn at 12 cm so that a path a meter wide survives in half-meter pixels. It then measures every curb from the outline of the streets itself, for `kerb.webp`: worked out from half-meter pixels, curbs came out wavy at eye level.
- `1c_lean.py` straightens the aerial photo, in which tall things lean east. It needs a first run of `2_city.py`; everything after it reads the straightened photo.
- The `upper_outlines` entries in `traced.json` restore recesses lost when the fitter encloses a height level in a rectangle. Each selects a single story by an interior point and its base in meters above the river. Keep the matching `facade.js` skip point at the average of the new corners so the Andrew Johnson Building has just one tower.
- A roof on posts starts at its eaves in `city.dat`, so a person can walk under it.
- `roofs.py` fits a gable, cross gable, hip or skirt to each building's LiDAR, and `2_city.py` gives it the color seen in the photo. The river's edge comes from the photo's infrared band.
- `2d_tone.py` measures how light or dark each stretch of paving is. `2e_cars.py` finds the parked cars, the rows of stalls they stand in and the orange tailgate tents. It keeps every orange find, tent or not, because each takes a random draw in the viewer. It leaves alone the lawns and beds in `traced.json`. A car counts only in a lot, along the curb of a street or in a wide open yard: elsewhere it is a planter, a railing or a strip of white sidewalk.
- `2h_widths.py` sets the measured width of streets that have none in OpenStreetMap and adds the turn and merge lanes that it leaves out. Then it moves their curbs in `kerb.webp` and paints the pavement on `mini.webp`. It works on `public/data` directly and needs no work folder.
- `2i_crossings.py` gives each crossing in `city.dat` its markings and walking direction. It takes the OpenStreetMap extract as its argument: `python3 2i_crossings.py <workdir>/osm.xml`.
- `2k_covers.mjs` places tree pits, gratings and utility covers in the walks and writes `covers` in `city.dat`. `SEEN` holds those read from photographs, `EVERY` and `CELLARS` the spacing of the rest. Run it with Node after changing trees, walks, driveways or crossings, and again after `2e_cars.py`, because covers keep clear of parked cars.
- `2j_driveways.py` finds where service roads cross the curb and writes each opening to `drives` in `city.dat`. `CLOSED`, `APRON` and `MOUTH` hold the corrections read from the aerials. The [Hilton garage](../references/roof-layouts/downtown.md#clinch-avenue-garage) adds an apron where no service road reaches Clinch. The west lot on Clark and the road through Volunteer Landing are entered the same way. It works on `public/data` directly. When `2h_widths.py` moves a curb, the openings move with it. Update their points in `APRON` and `MOUTH`, or the script stops with `No such driveway`.
- `2l_ballpark.mjs` puts Covenant Health Park into the map with Node. The site is newer than the survey, so it lowers the ground to the field in `ground.dat` and `rim.dat`, opens First Creek beside it, gives the site's 36 building numbers the outlines in `src/ballparkPlan.js`, and redoes `surf.dat`, `nav.dat` and `mini.webp` there, and takes the box for Yardley Flats out of `farb.dat`. Run it again after `3_surround.py`, which writes that box. It works on `public/data` directly and gives the same files however often it runs. `--cells` lists the walk cells it changes. Run `2g_walk.mjs` and `node tools/gis.mjs` after it.
- `2g_walk.mjs` writes `src/walk.js` from the model itself: the footbridges, stairs, rails and fences that the map data leaves out, for a walker to stand on or bump into. This includes the Hall of Fame terrace and stairs and the paths beside the Tennessee Amphitheater. The local terrain corrections for these two places are applied in `src/world.js` when the grid is loaded. Run `node tools/gis.mjs` if those heights change.

## Tennessee River below Neyland Stadium

The ground survey ends in the channel. Interpolating through the gap raises the bed above the model's 0.15 m water surface. In `1d_rim.py` the 8 m grid uses a submerged floor inside the October 2025 aerial waterline. In `3_surround.py` four elevations on the 64 m grid place its crossings of the same banks near the join. Compare the skyline camera in [the riverfront notes](../references/riverfront.md#cameras) after regenerating either file.

## Neyland Stadium south ramp and City County Building lawn

Run `node pipeline/2g_walk.mjs` to generate the four strips for the inclined span and its landing, 23 rail segments and both runs of the lawn wall. The south ramp rises 11.74 m over 79.83 m in plan and spans 11.5 m across. Ground returns to either side give the slope of the lot beneath. Applying the correction during load keeps `ground.dat`, `nav.dat` and the routing costs unchanged. Run `node tools/gis.mjs` to include the 98 lowered terrain vertices in the heightmaps.

For crowd routing, the lower lot changes 83 cell heights in `W.navH`. Coordinates below give cell centers in map meters. Take every 4 m from the first x through the last at that z. On the ramp use the separate decks in `src/walk.js`.

| z | First x | Last x |
|---:|---:|---:|
| 942 | -358 | -358 |
| 946 | -362 | -350 |
| 950 | -366 | -346 |
| 954 | -366 | -350 |
| 958 | -370 | -354 |
| 962 | -374 | -358 |
| 966 | -378 | -362 |
| 970 | -378 | -366 |
| 974 | -382 | -370 |
| 978 | -386 | -370 |
| 982 | -390 | -374 |
| 986 | -394 | -378 |
| 990 | -398 | -382 |
| 994 | -402 | -386 |
| 998 | -406 | -390 |
| 1002 | -406 | -394 |
| 1006 | -410 | -398 |
| 1010 | -414 | -402 |
| 1014 | -410 | -406 |

## 11th Street pedestrian bridge

OpenStreetMap way 190311538 runs about 5 m west of the bridge. The 7 m sampling window in `2_city.py` picked up mostly pavement, placing the middle of the deck at 14.9 m. The 2016 survey puts the entire deck at 26.7 m. When the city loads, `straightenBridge()` in `src/eleventhPlan.js` finds the old deck by its width and first point and replaces its centerline. Check that match after a new bake with `node --test test/eleventhBridge.test.js`.

`eleventhLevels()` updates the top surface and 14 terrain vertices around the landings. Each 4 m routing cell samples the diagonal between its northeast and southwest vertices. Recalculate only the 26 walkable cells whose diagonals touch those vertices. The street stays open below the bridge. The deck, stairs and ramp have separate walking surfaces in `src/walk.js`. The source files `city.dat`, `surf.dat`, `ground.dat` and `nav.dat` remain unchanged.

## City County Building entrance and walk over West Hill Avenue

The generic footbridge from the map rose to 38.3 m at the tower. `countyBridge()` identifies it so that `porticoWalk()` can supply the surveyed level route, the switchback stair and the entrance instead. The mapped building outlines, terrain and routing grid remain intact. Regenerate `src/walk.js` with `node pipeline/2g_walk.mjs` after changing `src/mainSteps.js` or `src/portico.js`. The local axes start at map x = 298.75, z = 185.9, rotated 0.424 radians around y. The walk runs along positive local z. Check the side passage and roadway underneath as well as the parapets upstairs.

The six entries for Main Street and the courthouse in `parking.py` cover paving and shadows. The parking row south of the courthouse remains in place.

## Tickle Engineering and the boathouse

`2e_cars.py` calls `correct_parking` in `parking.py` after fitting rows. The two corrections are recorded in decimeters with the vehicle axis in degrees. The `omit` pairs identify false detections by their map positions in decimeters. Leave them in the candidate sequence so the random draws for the other cars and tents remain stable. The viewer applies the exclusions after choosing models, paints and tents. `FALSE_TENTS` lists the orange things that are not tents. The 2025 aerial controls those pairs, so compare them again when the input photograph changes.

The circular lawn above the driveway has its own walk, ledge and exposed wall in `src/tickle.js`. Run `node pipeline/2g_walk.mjs` and `node tools/gis.mjs` after changing the heights. `src/world.js` lowers eleven terrain vertices beneath the wall and uses the ground mesh for eleven navigation cells where the drop would otherwise look like a bridge. The cell heights in `W.navH` follow the updated cell centers. Routing costs and `nav.dat` stay the same.

| z | Cell centers along x in meters |
|---:|---|
| 798 | -230 |
| 802 | -230 |
| 806 | -234, -230 |
| 810 | -234 |
| 814 | -238, -234 |
| 818 | -250, -246, -242, -238 |

## Baker courthouse passage

The 2016 surface raster sees the roof over the arch. Keep the roof there. The exception in `2_city.py` sets nine cost cells to 13 for paving, joining the walk from (246, 70) to (258, 98) in model meters. No height sample changes. `bakerWalk(W)` in `src/baker.js` supplies four short decks under the clock, with the sides inset from the arch. Check both approaches after running `node pipeline/2g_walk.mjs`. The nine parking candidates and one tent on the sidewalk and plaza stay in the source arrays, with their locations in `parking.py` so they can be skipped without rearranging other vehicles.

## Updating the grounds on The Hill and at James White’s Fort

A fresh run of `2b_land.py` followed by `2f_ground.py` applies every ground polygon in `traced.json`. It writes the complete land image and a transparent 1 × 1 `land-overlay.webp` to clear any earlier patch. The browser and the block exporter both load the result through `src/land.js`.

To reproduce the smaller update over the files in commit `291f244`, cut `ground` after the fort's rows, remove any `land-overlay.webp` and start with that revision’s `city.dat`, `land.webp`, `kind.webp` and `kerb.webp` under `PUBLIC_DATA`. Use the original `frame.json` and the map extract `osm.xml` in `WORKDIR`. Run this version of the ground script.

```bash
python3 pipeline/2f_ground.py WORKDIR PUBLIC_DATA --overlay 20
```

Those 20 rows, ahead of the ten for Min Kao, include 12 patches by Austin Peay and eight at the fort. Their overlay holds 40 tiles. The base land image stays intact. Only Circle Drive changes the curb mask.

The ten rows after them are the grounds of the Min Kao building. They were stamped over the shipped files with `--overlay 10`, giving 93 tiles. The script keeps the patches already in `land-overlay.webp`, so for a further edit append rows to `ground`, start from the shipped files and count only the new rows. To revise an earlier edit, start from the files as they were before it. `osm.xml` only needs to cover the area of the new rows.

The row before the next five is the Gay Street sidewalk beside the court north of Sterchi Lofts. The learned map took the shaded court for a lawn, and the smoothing carried it up to 2.5 m onto the paving. It was stamped with `--overlay 1` and changes no curb.

The five rows ahead of the last 86 are asphalt where railroad tracks run through drives and lots, which had ballast painted across them: under the Broadway viaduct, on the service drive at World’s Fair Park Drive, at the riverside lot, at Basler Boathouse and along Jones Street. They were stamped with `--overlay 5`, which moved 21 pixels of the curb map. `src/railDrives.js` holds the lines they follow.

The last 86 rows correct walks found while walking the model at eye height: strips of asphalt and lawn downtown, on Jackson, Central and Depot that belong to the sidewalk, and the promenade, beds and court at World’s Fair Park. They were stamped with `--overlay 86`. To revise them, start from the files in commit `4c1ea7b`. See [Walked at eye height](../references/sidewalks.md#walked-at-eye-height).

`2n_shrubs.mjs` writes `src/pavedShrubs.js`, the bank shrubs around World’s Fair Park that `shrubs()` in `src/park.js` leaves out because the ground maps show paving there. Run `node pipeline/2n_shrubs.mjs` after changing those maps or the ground there. `test/pavedShrubs.test.js` fails when a shrub stands on paving.

At the fort, `2_city.py` restores 30 passable cells in the yard. The eight buildings and sharpened palisade have separate collision boundaries in `src/fort.js`. Keep the route from the parking area clear. Three grade corrections below Alumni Memorial and five by South College feed the runtime terrain. Regenerate the stair and fence data with `node pipeline/2g_walk.mjs`, then the terrain grids and tree elevations with `node tools/gis.mjs`.

## Krutch Park crossings

`src/krutchGround.js` lowers the four terrain samples at x = 172 m from z = −180 to −168 m. They keep the channel below the southern crossing. Six more samples in and beside the stream go below the water. It also sets the samples behind and beside the parking lot's wall to the level of the lot. The bank behind that wall is drawn by `src/krutchBanks.js`. Regenerate the walk mesh data with `node pipeline/2g_walk.mjs` and both terrain grids and ground elevations in the GIS directory with `node tools/gis.mjs`. The bridge decks and barriers are in `src/walk.js`. The base navigation costs and heights remain unchanged. The three rows of `ground` in `traced.json` ahead of the last are the mulch bed east of the lower pond and the walk on each side of the lower footbridge, which the bed would otherwise close. They were stamped on the shipped files with `2f_ground.py WORKDIR PUBLIC_DATA --overlay 3` and change no curb. The pond outlines already in `city.dat` continue to supply the three main water levels.

### Crossed roof profiles

After the earlier survey corrections, `roof_profiles` in `survey_roofs.py` adjusts parts 124, 218, 219 and 278 and appends four low terrace pieces. Run it once on fresh data. The renderer and two-metre surface grid share `src/roofProfiles.json`. Its frames are x, z and yaw in radians. Each run stores a crosswise flag, lateral centre, half span, start, end, eave and ridge. Heights use the model datum. The higher intersecting plane wins. The GIS export retains part tops. These profiles leave the ground and navigation grids unchanged.

### Min Kao's round corner

`kao_corner` in `survey_roofs.py` runs after the roof profiles. It adds the drum and the glass tower, which the map outline leaves out, to `city.dat` and `surf.dat`. `kao_walk` closes the five walk cells centered inside the drum: (−386, 406), (−382, 406), (−378, 406), (−382, 410) and (−378, 410). `parking.py` omits seven false cars: five umbrellas on the terrace and two marks on the planted wedge beside it.

### Claxton, Immaculate Conception and the Radius pool deck

`landmark_sections.py` runs after the Min Kao corrections. A section in `src/roofSections.json` has an axis, a start, an end and a sequence of lateral coordinate and height pairs. The frame is x, z and yaw. The cross section of a run along v uses u as its lateral coordinate. A run along u uses v. The survey datum, local coordinates and camera comparisons are in the [Claxton](../references/university/cumberland-and-west.md#claxton-hall-and-the-education-wings), [church](../references/summit-hill.md) and [hotel](../references/gay-street.md#embassy-suites-pool-deck) notes.

`correct_sections` divides the two original footprints into connected wings and adds the elevated lounge. The original part numbers 14 and 397 stay with the main wings. The remaining parts go at the end so other building IDs stay fixed. The exported GIS records one eave and an optional ridge rise per part. The mesh retains the slope breaks, dormers, apse, cross and equipment.

At the 2 m grid centres the highest overlapping section wins. A dormer ridge counts when it crosses a cell over the pitched wing. This keeps the low terrace clear. The cross is assigned to the cell containing the tower centre. The old entrance fringes are restored from the terrain triangles. On the hotel only the lounge, entrance fascia and cabana are stamped over the older data. The shaft, main deck and open service court keep their earlier survey heights.

`node pipeline/2g_walk.mjs` also saves the three stair flights and landings from `immaculateWalk()` and two strips of deck from `embassyWalk()`. At Radius, the 2 m grid records the canopy above the seats. The separate walking surface keeps people on the terrace beneath it and stops short of the service court. Barriers follow the glazing, posts and shower screen.

On the original `dd69336` data this changes 545, 213 and 96 surface cells respectively. The 4 m cost grid closes nine cells at Claxton and five under the church. Four cells by the low gable and two in the church forecourt open. The height channel of `nav.dat` and the whole of `ground.dat` stay unchanged. Eight false parking detections go into the omission list. The original car array and the order of seeded draws stay intact.

To reproduce just this correction from the preceding bake, run the following from the project root with the Python pipeline dependencies. The input must still have the original unsplit buildings. The script rejects an already subdivided city. Use the full pipeline for new surveys.

```bash
mkdir -p out/section-base
git archive dd69336 public/data | tar -x -C out/section-base
python pipeline/landmark_sections.py out/section-base/public/data out/section-data
for name in city surf nav cars
do
  git show "709aff7:public/data/$name.dat" | cmp "out/section-data/$name.dat" -
done

node --test test/landmarkSections.test.js
```

### Roofs, decks and demolished buildings from the 2025 aerial

`aerial_roofs.py` runs after `correct_tiers`. Each of the 127 rows in `aerial_roofs.json` gives a part's number, seed and former eave and rise, then the pieces that replace it. The script stops if they don't match. The first piece keeps the number and 28 others go to the end, from 1295. Number 1294 is an empty place for the Hilton's return wing, which `src/hiltonPlan.js` adds when the map loads. `why` gives the evidence: `survey` rows were fitted to the 2016 returns, and `aerial` ones follow the October 2025 photograph. Heights of buildings newer than the survey come from their shadows (`aerial and shadow`). Eight rows marked `gone` leave an empty outline.

`coliseum_decks` then stamps the Coliseum's ramps, footbridges and raised walk on the surface. `aerial_walk` closes the walking cells that a new outline covers by more than 42% and opens those that no outline covers any longer. Together they change 17,273 surface cells, close 115 walking cells and open 353. The ground and the walking heights stay as they were.

`drop_old_aisles` takes out the two lanes in `OLD_AISLES`, which were aisles of the parking lot under the new block on West Vine Avenue, along with their three curb cuts. It renumbers the roads in `bays`, `lines` and `drives` to match. `2h_widths.py` and `2j_driveways.py` find the same numbers and cuts, so running them afterward changes nothing.

To reproduce the three files:

```bash
mkdir -p out/aerial-base
git archive c8a8e62 public/data | tar -x -C out/aerial-base
python3 pipeline/aerial_roofs.py out/aerial-base/public/data out/aerial-data
for name in surf nav
do
  cmp "out/aerial-data/$name.dat" "public/data/$name.dat"
done
python3 - <<'PY'
import gzip, json
new, now = [json.loads(gzip.open(f'{p}/city.dat').read()) for p in ('out/aerial-data', 'public/data')]
print('city.dat differs in', [k for k in now if new[k] != now[k]])
PY
node pipeline/2g_walk.mjs
node tools/gis.mjs
node --test test/aerialRoofs.test.js test/coliseumRamps.test.js
```

`city.dat` should differ in `covers`, `drives`, the two Carmichael widths in `roads` and 13 `parts`: 445, 452, 453, 472, 574, 741, 742, 878, 1034, 1111, 1146, 1151 and 1156. Their rows are newer than the shipped files, and `loadWorld()` gives those parts the same outlines and heights. For the same reason `cmp` reports `surf.dat` and `nav.dat`. `loadWorld()` sets the roof heights in the surface as well. In `nav.dat` 37 walking cells at the edges of these buildings keep their old state.

Seven rows of `ground` in `traced.json`, ahead of Krutch Park’s three, give the cleared lots and the Coliseum plaza their paving, dirt and lawn. They were stamped on the shipped files with `2f_ground.py WORKDIR PUBLIC_DATA --overlay 7`, after the new `city.dat`. `dirt` is a new kind of ground there. Where bare earth lies in a lawn, use `worn` instead, which thins out into the grass. The tree, car and cover steps were not run again.

A new outline must not repeat a corner or double back along an edge, and a hole must not touch its outer edge. Draw a courtyard that is open on one side as a notch. The tests check this.

Before adding a row, check that street furniture and cars keep their places: see `src/aerialSeeds.js` in [the architecture notes](../docs/architecture.md).

### G10, North Gay and the Convention Center

Run `correct_tiers(parts, surf2, g4)` after `correct_sections` in `2_city.py`. The bake and the renderer share [roofTiers.json](../src/roofTiers.json). The previous data is the output at `709aff7`, including the survey sections above. The incremental script checks the original part numbers, seeds and top levels before doing any work. Use a clean bake for changed survey inputs.

- G10 replaces parts 8–10 and keeps the arena connector in part 1278. The upper storey on each ramp is represented by an envelope in GIS. Sample the crossfall and both independent lips for the surface. At the west footbridge, interpolate the road crossfall into the level joint. Five surface cells fall on the apron, all of which change after rounding to centimetres. The walk table has two segments down to the joint and one up to the garage.
- The lower adjoining buildings stay in 969. The high south bay occupies 970. Append the other bays in contact order, then the two projecting roofs. Only the showroom belongs to 517. The west wall steps in by 1.5 m on part 1285. Keep that corner in the GIS outline beyond the terrain boundary. Six 2 m surface cells sample the slopes of the broad housing above the showroom. The narrower copings stay in the detailed mesh.
- At the Convention Center, keep 204 and 1211. Trim the last leg of 203. Replace 205–207 and append the lower wing, open drop-off roofs, projecting north bay, east room and cooling screen. The original generic roof and added dome no longer stack.
- Restore pavement using the existing ground triangles where a removed eave left a roof-height fringe. Clip the 2 m and 4 m windows at both grid edges. The south canopy extends past z = 272. The 6,256 changed surface cells comprise 1,591 at G10, 620 at North Gay and 4,045 at the Convention Center. Navigation closes 19 cells and opens ten under the portico. Its height channel stays byte-identical. The car list stays intact. `W.parkingArtifact` excludes the one detection across the west bridge approach after the seeded choices. The G10 north rail and Broadway wall each have a detection that the old eave used to exclude. Keep those out before the shuffle in `src/city.js` to preserve the other parked cars and game-day tents.

Reproduce the three data files from the previous revision and check the downstream outputs from the project root.

```bash
mkdir -p out/tier-base
git archive 709aff7 public/data | tar -x -C out/tier-base
python pipeline/roof_tiers.py out/tier-base/public/data out/tier-data
for name in city surf nav
do
  cmp "out/tier-data/$name.dat" "public/data/$name.dat"
done
node pipeline/2g_walk.mjs
git diff --exit-code -- src/walk.js
node tools/gis.mjs --out out/tier-gis
cmp out/tier-gis/buildings.geojson gis/buildings.geojson
node --test test/landmarkSections.test.js test/roofTiers.test.js
```

The [reference photographs](../references/roof-tiers.md) and [checks](../checks/roof-tiers.md) explain the measurements, the estimates and the limits of the comparison.

### Painted letters at 517 North Gay

`python pipeline/claytons.py` draws the sign for [the showroom at 517](../references/roof-tiers.md#lettering-and-awning-at-517). It uses the original curves and seeded paint loss. It reads no photos, fonts or survey files. Run it from the repository root after changing those outlines. This step is independent of the city, walking and roof data. The checked-in output was made with Shapely 2.2.0 and GEOS 3.14.1. The coverage operations need Shapely 2.1 or later and GEOS 3.12 or later.

`src/claytons.json` holds one entry for each word. Each finish contains polygons with one exterior ring followed by any holes. Rings are alternating x and y values in millimetres, measured along the street front and up from the 37 m model datum. The `board` polygons supply the back and cut edges. The other polygons cover the front once, including the black offset and the ivory line. The generator checks their shared boundaries before writing. The [mesh builder](../src/claytons.js) triangulates in integer coordinates, then converts to metres.

Run `node --test test/roofTiers.test.js test/city.test.js` after rebuilding. Follow the [showroom checks](../checks/roof-tiers.md#the-showroom-front-at-517) for the master, Blender and the converted block.
