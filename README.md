# Knox3D

Knox3D models downtown Knoxville, Tennessee, at real scale using open data from OpenStreetMap, USGS LiDAR surveys and USDA aerial photography. It covers 2 km by 2 km of buildings, streets, bridges, trees, parked cars and the river, with the hills beyond drawn to the horizon.

Use it in Blender, Unreal Engine, Unity, three.js or a mapping program.

[Scenes](#scenes) · [Web viewer](#see-it-in-a-browser) · [How accurate it is](ACCURACY.md)

![The gold glass of the Sunsphere against the downtown Knoxville skyline in late afternoon](images/sunsphere.webp)

*The Sunsphere at World's Fair Park, rendered in the browser. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).*

The master model preserves the best detail supported by the source material. Games and other applications can derive lighter versions for their own rendering budgets. Keep those choices in the application or a separate export preset so the full model remains available.

## What's here

| Folder | What it holds | Who it's for |
|---|---|---|
| `scenes/` | Textured 3D scenes as glTF 2.0 (`.glb`), one file per 256 m block | Blender, game engines, anything that reads glTF |
| `gis/` | Buildings, roads and trees as GeoJSON, and the terrain as a heightmap | QGIS and other mapping tools, or generating your own city |
| `src/`, `public/data/` | The full model as a three.js program, with its map data | browser games and web pages |
| `pipeline/` | The scripts that turn the open data into the map data | rebuilding or correcting the map |
| `tools/` | The exporter, converters and checks | making more scenes |

## Scenes

A **GLB** is a single binary glTF file. Each `.glb` here contains the shapes, materials and textures for one 256 m square of the city.

Sixteen blocks cover the middle of downtown, 1 km by 1 km, from World's Fair Park in the west (`a`) to Gay Street in the east (`d`), and from Summit Hill in the north (`1`) to the courthouse in the south (`4`).

![Aerial view of the paths through Krutch Park and the buildings along Gay Street](images/krutch-park.webp)

*Krutch Park and Gay Street, rendered in Blender from blocks `c2`, `d2`, `c3` and `d3`.*

| Block | What's in it | Triangles | MB |
|---|---|---|---|
| [`a1-northwest-edge`](scenes/a1-northwest-edge.glb) | Streets at the north-west edge | 131,042 | 16 |
| [`b1-tva-towers`](scenes/b1-tva-towers.glb) | TVA towers, Summit Towers, Immaculate Conception Church | 84,165 | 10 |
| [`c1-summit-hill`](scenes/c1-summit-hill.glb) | Sterchi Lofts, the Knox County Schools tower | 160,325 | 21 |
| [`d1-old-city`](scenes/d1-old-city.glb) | The edge of the Old City, Marble Alley Lofts | 77,633 | 8 |
| [`a2-l-and-n-station`](scenes/a2-l-and-n-station.glb) | L&N Station and its depot, World's Fair Park's north lawn | 106,261 | 9 |
| [`b2-henley-street`](scenes/b2-henley-street.glb) | Henley Street, Duncan School of Law | 114,631 | 15 |
| [`c2-market-square`](scenes/c2-market-square.glb) | Market Square, Krutch Park, the Holston and Arnstein buildings | 493,114 | 73 |
| [`d2-tennessee-theatre`](scenes/d2-tennessee-theatre.glb) | Tennessee Theatre, Farragut Hotel, First Presbyterian Church | 257,794 | 34 |
| [`a3-art-museum`](scenes/a3-art-museum.glb) | Knoxville Museum of Art, the Candy Factory | 188,704 | 18 |
| [`b3-sunsphere`](scenes/b3-sunsphere.glb) | The Sunsphere, the Tennessean, the Henley Street Crossover | 314,872 | 38 |
| [`c3-locust-and-walnut`](scenes/c3-locust-and-walnut.glb) | Hilton, Duncan Federal Building, East Tennessee History Center | 264,866 | 35 |
| [`d3-gay-street`](scenes/d3-gay-street.glb) | Riverview Tower, First Tennessee Plaza, Bijou Theatre | 214,584 | 30 |
| [`a4-worlds-fair-lake`](scenes/a4-worlds-fair-lake.glb) | Tennessee Amphitheater, the 11th Street garage | 123,254 | 11 |
| [`b4-convention-center`](scenes/b4-convention-center.glb) | Convention Center, Church Street United Methodist Church | 102,932 | 11 |
| [`c4-post-office`](scenes/c4-post-office.glb) | Post office, Medical Arts Building | 176,422 | 21 |
| [`d4-courthouse`](scenes/d4-courthouse.glb) | Knox County Courthouse, Andrew Johnson Hotel, City County Building, Blount Mansion | 172,930 | 22 |

`c2` has twice the texture detail of the others.

All sixteen files were exported together on 25 December 2026, so they share the current trees, building fronts and landmarks. The viewer adds streaks and grime in a shader, which the files leave out. After changing the model, refresh the blocks you touched, for example `node tools/export.mjs c2 c3` for Market Square, the General Building and Krutch Park.

The upper walk from Clinch Avenue connects directly to the entrance bridge. Games can use `onTicketApproach(x,y,z)` from `sunsphereEntry.js` to let the model’s rails and ticket doors replace coarse tower collisions there. The live model includes the [Sunsphere Welcome Center](checks/sunsphere.md), its solar canopy and the lower maintenance gallery above the paved park court. The south steps lead to a landing and a second flight that curves toward the Convention Center. Applications with a separate tower can request the stationary approach with `buildLandmarks(W, { sunsphere: false, entry: true })` and hide `entry` when the tower moves.

For **World’s Fair Park**, run `node tools/export.mjs a3 b3 a4 b4 --cars --out out/park`. These four blocks include the lake, the Sunsphere, the Tennessee Amphitheater and the Henley Street Crossover. Import them together at their original coordinates. The `--cars` option adds the parked cars that the files in `scenes/` leave out.

The Hill lies south of the sixteen downtown blocks. To export all four campus buildings in one file, use `node tools/export.mjs the-hill -664,500,-408,756 --density 12 --ground 2048`. This creates a separate 256 m square suitable for the same checks as the downtown blocks. At this density the brickwork looks smoother up close than in the browser.

GitHub's "Download ZIP" leaves `scenes/` out to stay small. Download a block from its own page in the folder, or clone the repository to get them all.

| Program | How | State |
|---|---|---|
| Blender | File, Import, glTF 2.0 | checked in Blender 5.3 |
| three.js | `GLTFLoader` | checked |
| Unreal Engine | import the `.glb`; terrain from `gis/terrain_1009.png` with the scale in `gis/terrain.json` | not tried yet |
| Unity | the glTFast package for the `.glb`; terrain from `gis/terrain_513.r16` with the settings in `gis/terrain.json` | not tried yet |

Import several blocks and they line up by themselves: each one carries its place on the map. A building that crosses an edge is kept whole, in one block only. A projecting sign attached to a named building stays with it, including both faces when the sign crosses an edge. Long bridges are split between the blocks they cross.

**Night:** every scene opens in daylight. Lit windows are in each material's emissive texture, switched off. To light them, set the emissive factor to the material's `nightEmissiveFactor` and its strength to `nightEmissiveStrength`. Both are stored in the material's extras.

### Convert to `.blend` or OpenUSD

```bash
pip install bpy
```

```bash
python tools/convert.py scenes/c2-market-square.glb
```

## See it in a browser

<p>
  <img src="images/market-square-day.webp" width="49%" alt="Sunlit brick storefronts and patio umbrellas on the east side of Market Square">
  <img src="images/market-square-dusk.webp" width="49%" alt="Street lamps and shop windows lighting the same storefronts in Market Square at dusk">
</p>

*Market Square in daylight and at dusk.*

You need [Node](https://nodejs.org).

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints. Drag to move, right-drag to turn, scroll to zoom. Append `?focus=534.03,-487.4` to open above the basketball courts. Any X,Z point in the detailed area works.

The viewer skips static objects when opaque building fronts cover their full projected bounds. A gap between buildings keeps the object visible. Objects that can still cast a visible shadow stay in the scene. This changes rendering only. Exported meshes retain their detail.

After `npm run build`, run `node tools/spot.mjs --map --viewer > dist/history.html` to add an [inspection map](#random-inspections) with links to the interactive model. Serve `dist` over HTTP and open `/history.html`.

## Export a block

The exporter runs the city in a headless browser, so it needs Playwright once:

```bash
npm install
```

```bash
npx playwright install chromium
```

Then export blocks by their ID in `tools/blocks.json`, or any square by its west, north, east and south edges in map metres:

```bash
node tools/export.mjs c2 b3
```

```bash
node tools/export.mjs my-block 0,-384,256,-128 --density 16
```

For Neyland Stadium, include both ends of the bowl and its south ramp in the same block. The field and seats each get a continuous texture so the white lines and crowd pattern carry over to glTF.

```bash
node tools/export.mjs stadium -576,704,-256,1024 --out out
```

Allow several minutes per block without a graphics card. Exporting several blocks in one command lets the browser finish each block before starting the next.

| Option | Default | What it sets |
|---|---|---|
| `--density` | 16, or the block's own in `tools/blocks.json` | texture pixels per metre on street fronts. Most sides, back walls and roofs get fewer. The fine arches on the old courthouse use up to three times the setting, with the boost capped at 24 pixels per metre. |
| `--sheet` | 4096 | size of each texture sheet |
| `--ground` | 4096, or the block's own | size of the ground's texture |
| `--cars` | off | include parked cars. Each body style shares geometry, with a separate node per vehicle. Allow roughly 4,900 drawn triangles per car. |

Most of what you see in the browser is painted by shader code as each frame is drawn: bricks, windows, paving, road wear. No other program can read that. The exporter lays every surface out flat on a texture sheet, runs the same code over it once, and saves the result as pictures.

The exporter bakes lane markings onto the matching bridge deck. Normal maps include explicit tangent frames. The exporter recovers missing normals on thin trim from the winding of each triangle before merging vertices. With `--cars` each vehicle belongs to the block containing its centre after parking adjustments. Paint is rounded to five bits per colour channel and windows use dark reflective glass.

New exports include separate `lake`, `pond_*` and `river` meshes wherever the block contains these water surfaces. The ripples line up across blocks. The water is still and reflects the lighting you supply. For a section of the Tennessee River, use `node tools/export.mjs riverfront -256,768,0,1024 --density 8 --ground 2048`.

The Henley Street Crossover’s glass canopy and perforated screens use double-sided materials with alpha blending. Signs with cutout letters, such as the JFG rooftop sign, keep their transparent backgrounds.

## Stream the city in Babylon Lite

[Releases](https://github.com/tomvonclef/knox3d/releases) hold 33 blocks converted for [Babylon Lite](https://www.npmjs.com/package/@babylonjs/lite)'s mesh LoD: the sixteen in `scenes/`, three to the north, seven around James White's Fort, the Women's Basketball Hall of Fame, both river bridges, Volunteer Landing and Neyland Stadium, and seven for the university campus. [`city.yml`](.github/workflows/city.yml) makes a release after each push to `main` that changes the model or the tools. It is tagged `city-` and the full commit. Prereleases are trials from other branches. A game's build fetches the city that matches its version of this package:

```js
import { downloadCity, latestCity } from 'knox3d/downloadCity.js';
await downloadCity(commit, 'public/mesh', { full: true }); // about 340 MB, or 215 MB without full
```

- `latestCity()` returns the commit of the newest release from `main`. Use the same commit for the package, so that walls and walking surfaces match.
- `manifest.json` lists each block's parts. `file` is its shapes. `albedo` is a WebP of plain colours, or with `sheet` a compressed texture of that size, whose layout and file names are in `src/blockTextures.js`. `full` is the size of the larger copy for laptops. `night` is the size of a picture of the windows and signs that shine after dark, and `nightStrength` how many times brighter than its colours they are. `total` and `pinned` are bytes of GPU memory, for everything and for what always stays loaded.
- Parts with `landmark: 'sunsphere'` are the Sunsphere alone, so a game whose Sunsphere moves can leave them out.
- Parts with `water: true` are the lake, ponds and river, for a game to make shiny.
- Parts with `roofUnits: true` are the rooftop cooling equipment, in plain colours, so a game where it breaks can put its own there. The exported blocks hold it as `roof_units`.
- Trees, signs, parked cars and see-through surfaces aren't included.

To make it yourself on Linux x64, with Node 24, CMake, a C++ compiler and `npx playwright install chromium`:

```bash
npm run city -- b3
```

That exports the block and converts it into `out/city/blocks/`. `all` does every block, and `npm run city:pack` then makes the archives in `out/city/release/`. It refuses blocks from different commits. `tools/city/blocks.mjs` lists the blocks.

## Use it in a three.js project

```bash
npm install github:tomvonclef/knox3d three@0.186
```

```js
import { loadWorld } from 'knox3d/world.js';      // heights, buildings, roads and trees as plain arrays, also available in Node
import { buildCity } from 'knox3d/city.js';
import { buildLandmarks } from 'knox3d/landmarks.js';
import { View } from 'knox3d/view.js';            // renderer, sky, sun, shadows and the picture's finish
```

`src/viewer.js` is a complete example. Serve the files of `public/data` at `data/`, and pass the loaders a function that fetches one.

- **Shop signs** are blank on generic fronts. `buildCity(W, tex, quality, tick, { signs })` hangs a set you supply. See `src/street.js` and `src/market.js`. The individually modeled buildings along Gay have their own lettering from 2025 photographs. Both sides of the Tennessee Theatre marquee carry permanent venue wording in place of a changing show schedule.
- **Rooftop cooling equipment** stays in the existing meshes. Each entry in `geometry.userData.roofUnits` identifies one unit by `start` and `count` in vertices. On tiled roofs, update its `shadowStart` and `shadowCount` range too. Landmarks use their visible geometry for shadows.
- **Car impacts** accept a contact height as the last argument to `cars.crush(x, z, radius, onHit, y)`. Omit it for the original horizontal radius check.
- **Without the Sunsphere:** `buildLandmarks(W, { sunsphere: false })`.

For a navigation map in the browser, pass a loaded image or bitmap of `data/mini.webp` to `surveyMap(base)` from `knox3d/surveyMap.js`. Cache the returned 1024 × 1024 canvas. It shows the Atchley house, East Summit median and canopy supports, West Jackson parking rows and four Cumberland crossings. A pixel spans two metres. Map a city point to `[(x + 1024) / 2, (z + 1024) / 2]`.

## Coordinates

One unit is one metre. `x` is east, `y` is up, `z` is south, and the origin is at 35.9626974, -83.9204966. [AGENTS.md](AGENTS.md) has the exact conversion to latitude, longitude and elevation, and the resolution of every map file.

Generated buildings use their GIS ID in the scene. For example, `b0412` in `gis/buildings.geojson` becomes `building_b0412`. Detailed landmarks have their own mesh names, including `sterchi_lofts`, `first_presbyterian_church` and `andrew_johnson_building`. The GeoJSON `walls` field describes a generated façade style. Churches and several other buildings share the stone masonry style.

The terrain exports in `gis/` follow `loadWorld()`. It lowers 39 grid points under the covered amphitheater seats and four under the Hall of Fame steps so the 4 m terrain stays below those surfaces. One tree below the terrace changes ground elevation by 0.1 m in `gis/trees.geojson`. The original `ground.dat` grid and `nav.dat` stay unchanged. The additional walkable surfaces and barriers are in `src/walk.js`.

## How a photograph is measured

A photo says what a building looks like but not how big anything is, and the LiDAR is the other way round: it knows every roof to about 10 centimetres and sees almost nothing of the walls. Together they give both.

The corners of a roof are at known places on the map, so a program can work out where the photographer stood, which way the camera pointed and how far it was zoomed, by finding the one camera that puts all those corners where the photo has them. From then on every pixel is a line of sight. Follow the line through a windowsill to the wall it's in, and you have the sill's height in metres. In the station's photo from the Gay Street viaduct, the corners land, on average, less than 2 pixels from where they should.

When a photograph has GPS coordinates, convert them with [the map frame](AGENTS.md#map-coordinates) first. An old GPS fix, a nearby building or the wrong deck can put the camera several metres away. For example, the Gay Street Bridge view from Volunteer Landing in [the riverfront notes](references/riverfront.md#cameras) uses the piers to check the recorded position.

The same camera then photographs the model, so photo and model can be laid side by side and the differences fixed, worst first. No part of a photo goes into the model.

## What's left out of the scenes

- Animated water and fountain spray. Parked cars are optional on new exports.
- Simpler versions for distant views, and collision shapes.
- Sharp ground: its texture is 6 to 12 cm to a pixel, so it looks soft from a standing person's height.

## Licences

| Part | Licence |
|---|---|
| The code and the 3D modelling | [CC0 1.0](LICENSES/CC0-1.0.txt): use them for anything, no credit needed |
| `gis/`, `public/data/`, and the building and water outlines, roads and places in exported scenes | from OpenStreetMap, © OpenStreetMap contributors, [ODbL 1.0](LICENSES/ODbL-1.0.txt). Credit them, and share changed versions of the data under the same licence |
| Heights and terrain | USGS 3D Elevation Program, public domain |
| Colours measured from aerial photos | USDA NAIP, public domain |
| Ground and roof textures | the CC0 materials listed in [CREDITS.md](CREDITS.md) |

In short: credit OpenStreetMap, share changes to its data under the same licence, and do what you like with the rest. [LICENSE.md](LICENSE.md) has the details.

## Checks

### Random inspections

For the Hesler entrance, compare the day and night views with `node tools/photo.mjs out/hesler- 720x540 "-551.66,43.9,633.75,-565.53,44.48,647.53@.42@31" "-551.66,43.9,633.75,-565.53,44.48,647.53@3@31"`.

Check the asymmetric flare and the angled joint with the Circle Drive sidewalk from above with `node tools/photo.mjs out/hesler-approach- 720x540 "-553.3,55.8,619.4,-562.15,42,634.72@.32@62"`.

Use `node tools/spot.mjs` for a street view in both directions or `node tools/spot.mjs --photo` for a random camera from [the reference views](references/README.md). Each prints a ready-to-run `tools/photo.mjs` command. Neither changes the [inspection history](checks/locations.json). After comparing the model with available data, record the location, viewpoint, source, discrepancy and any corrections there. See [Spot checks](AGENTS.md#spot-checks) for the fields.

Add `--inspect` to either command to inspect that pick in the viewer. The printed `node tools/inspect.mjs …` command repeats the same location. The tool sends the public map coordinates to Wikimedia Commons and Panoramax to find photos. It saves nearby results, archive searches and dated aerial links to `references.json`. A failed lookup is recorded so you can follow the links separately. Check the licence and open the original before drawing conclusions.

- Compare the PNG pairs in `out/check-…` and read `visibility.json`. Each view is rendered normally and again with wall occlusion disabled. The cameras include 60 cm steps either side and a view from above. A connected change of 12 pixels or a total of 60 pixels above the channel tolerance triggers review. Also look for objects dropping out between cameras. Both renders share the same level of detail and frustum.
- Read `geometry.json` for nonfinite and collapsed triangles in the surrounding 128 m square. Generated wall edges are checked against the terrain triangles. Review unsupported gaps above 8 cm and walls with under 1.8 m visible height. A buried floor is informational. Inspect custom landmarks and transitions to paths and stairs visually, including the downhill side.
- Use `Q=high` for a second pass at higher detail. The default is Low. These samples cannot establish coverage of every object or viewing angle.

Save a clickable offline map with `node tools/spot.mjs --map > history.html`. Run `node tools/spot.mjs --coverage` to see the 16 by 16 grid, starting at A1 in the northwest. Each square spans 128 m. A check records a sample in that square, without claiming the whole square has been verified. The sampler favours the least visited 512 m districts that have eligible views, then picks a random unvisited square and a camera. It skips views within 70 m of a prior subject or camera, even across grid edges.

Recent checks include the Main Street entrance to the City-County Building, the cafe patio at Four Market Square and the two painted courts west of Hall of Fame Drive. To see the courts in isolation use `node tools/export.mjs ball-courts 464,-576,624,-416 --ground 4096 --out out`.

### Export checks

With all four refreshed blocks present, run the following to check the amphitheater, Sterchi Lofts and its signs, and the roof elevations in Blender.

```bash
blender -b --factory-startup --python-exit-code 1 -P tools/check_landmarks.py
```

The roof check samples a 4 m square at 1 m intervals. The 2016 USGS median elevations above the river are 40.4 m at the Andrew Johnson terrace (428, 176) and 45.0 m at First Presbyterian Church (404, −166).

Run the tests with `node --test`. To check the four-block park export above, look across the lake at the amphitheater and up at the crossover from Henley Street.

```bash
node tools/check.mjs out/park/a4-worlds-fair-lake.glb out/lake_ "-276,18,224,-309,18,158,48" "-262,16.6,146,-308,21,160,45"
node tools/check.mjs out/park/b3-sunsphere.glb out/henley_ "-124,26.11,46,-139,30.5,23,48" "-124,26.11,46,-139,30.5,23,48@night"
```

To check a block from `scenes/` in three.js and Blender, run both commands below.

```bash
node tools/check.mjs scenes/c2-market-square.glb out/square_ "109,38.5,-221,70,44,-290" "109,38.5,-221,70,44,-290@night"
```

```bash
python tools/check_blender.py scenes/c2-market-square.glb square.png
```

The first loads a scene with stock three.js and photographs it from the points you give. The second does the same in Blender and prints its size and part counts. `node tools/photo.mjs` photographs the browser version. For example, this view shows the shops opposite Krutch Park.

```bash
node tools/photo.mjs out/krutch_ 960x640 "233.433,38.400,-187.923,243.581,40.721,-205.157@.1@49.191@-2.19"
```

After the eye and target coordinates, the optional values give time of day, vertical field of view in degrees and camera roll in degrees about the local Z axis. More cameras are listed in [the comparison notes](references/README.md), by area.

### North stadium ramp, Vision and Dabney–Buehler

The runtime scene and the exported scenes use the sections in `src/surveyProfiles.js`.
These override the simplified building parts in the baked map. Raw footprints
still describe the earlier massing.

- At Neyland, look south from (−455, 76, 665). The north ramp has two opposing
  grades near 6.4%, open sides and turning platforms below the stadium canopy.
  The four levels, lower turns, support spacing and guards are approximations.
  No access from the street or new navigation link is assumed.
- At Vision on East Hill Avenue, look southeast from (890, 86, −242).
  The two inclined sections meet a shelf near 50 m and rise to a 74.4 m
  plateau. The end towers reach about 80 m. Rib and sill spacing and the
  southeast taper are estimates.
- At Dabney–Buehler, look south from (−460, 126, 410). The north connector
  rises about 5 m before dropping to a 31.1 m inset between the wings.
  The game surface follows this roof. The inset has no new pedestrian access.

Heights are metres above the model datum. Run
`node --test test/surveyProfiles.test.js` to check the mesh sections and
the inset surface. Keep the part selectors in `src/city.js` in sync with
the footprints when rebuilding the map.

### State Street and Cooper Street

The Cooper Street lot west of Broadway is open at ground level. Riverview Tower's State Street base reaches 31.7 m above the model datum. The Tennessee Theatre stage house projects about 6.6 m over State Street. Its roof is at 61.3 m and the underside is estimated at 36.9 m, roughly 5.5 m above the roadway. Use `walkAt` under the projection and `surfAt` for its roof. The helpers in `src/stateStreet.js` identify the overhead part and the passage below it.

The 2016 survey resolves three horizontal bands on the base and three vents on the stage roof. Pier spacing, colours and hidden surfaces are approximate. The references for [State Street](references/gay-street.md#state-street) and [Cooper Street](references/old-city.md#cooper-street) document the checks. The baked building, surface and navigation data and GIS footprints were patched locally. The city pipeline applies the same footprint corrections before regenerating the land layers. Run `node --test test/stateStreet.test.js` to check the lot, street and tower.

### Civic Auditorium, Volunteer Hall and Exhibition Hall roofs

The Civic Auditorium and Coliseum now has a transverse arch above flat side roofs. The 46 m span covers the narrow middle of the building. Eighteen shallow curved bays rise to about 40.35 m above the model datum. The framing above the stage is schematic. The map surface follows the solid roof below those narrow beams. GIS footprints show the flat base and stage sections. Use the rendered model for the curved shell.

The east courtyard of Volunteer Hall is a paved deck at 46.3 m with lower roofs along the south and east sides. The upper wall follows the setback behind them. The east bay of the World’s Fair Exhibition Hall reaches 36.8 m above the datum, above the adjacent 31.7 m roof. These roof elevations do not change street navigation.

The city bake calls `pipeline/survey_roofs.py` before writing the surface and parts. Run `node --test test/civicRoof.test.js` for profile and clearance checks and `node tools/gis.mjs` to regenerate the footprints. See the aerial references for the [Civic Auditorium](references/east-side.md#civic-auditorium-and-coliseum), [Volunteer Hall](references/university.md#volunteer-hall) and [Exhibition Hall](references/worlds-fair-park.md#exhibition-hall).

Against the same flagged 1 m cells from revision `4e9c8e1`, the sum of absolute height differences times cell area fell from 7,412 to 716 m³ at the Civic complex (880 cells), 2,511 to 93 m³ at Volunteer Hall (271 cells) and 1,379 to 20 m³ at the Exhibition Hall (223 cells). The comparison uses the mean of the 2014 and 2016 survey tops where they agreed within 2 m. It measures the original problem areas only. A top surface cannot measure enclosed volume under overhangs or open framing.

### Volunteer Hall and World’s Fair Exhibition Hall

`pipeline/survey_roofs.py` sets the street recesses, lower end terraces and roof enclosures around Volunteer Hall’s elevated courts. At Exhibition Hall it separates the inclined west roof from the main roof and adjusts the white raised bay. The shared surface grid follows these levels. The GIS export records building footprints and flat part heights, with the inclined roof represented by its low edge.

`src/hallDetail.js` adds the court paving, planting wells, circular centre feature, benches, bay windows and gables. It also builds the Exhibition Hall canopy, park entrance glazing, columns, vents, seams and equipment groups, including roof trim on adjacent structures. Colours, concealed elevations, window spacing, planting, furniture and individual mechanical units are estimates. The circular feature’s function is unknown. Fine details are visual geometry. They do not add separate walking surfaces or door access.

To check the overhead views, centre north-up orthographic cameras on (−847, 377) and (−231, −12) with widths of 130 and 120 metres. For the wider reference images use (−864, 377) at 182 metres and (−245, −45) at 222 metres. Compare against the NAIP references for [Volunteer Hall](references/university.md#volunteer-hall) and [Exhibition Hall](references/worlds-fair-park.md#exhibition-hall), allowing for roof displacement in the aerial photos. Run `node --test test/hallDetail.test.js` to check the terraces, court, roof slope, street approaches and geometry.

During the detail pass, a one-metre grid check against the mean of the 2014 and 2016 survey tops reduced mean absolute height differences from about 2.9 to 2.1 m around Volunteer Hall and from 2.0 to 0.7 m around Exhibition Hall. The comparison uses cells where the two surveys agree within 2 m (10,104 and 10,088 cells respectively). The windows include surrounding ground. This checks the general roof massing, not the dimensions of individual façade details. The largest residuals include roof edges and recesses.

For street checks use `tools/photo.mjs` with views `"-827,37,427,-845,56,415@0@76"` and `"-292,18.3,-21,-280,20,-7@0@69"`. Check that the caps sit behind the gables and no generated storefront awning crosses the park entrance.
