# Downtown Knoxville, in 3D

A model of downtown Knoxville, Tennessee, at real scale, built from open data: OpenStreetMap, USGS LiDAR and USDA aerial photography. It covers 2 km by 2 km of buildings, streets, bridges, trees, parked cars and the river, with the hills beyond drawn to the horizon.

Use it in Blender, Unreal Engine, Unity, three.js or a mapping program.

## What's here

| Folder | What it holds | Who it's for |
|---|---|---|
| `scenes/` | Textured 3D scenes as glTF 2.0 (`.glb`), one file per 256 m block | Blender, game engines, anything that reads glTF |
| `gis/` | Buildings, roads and trees as GeoJSON, and the terrain as a heightmap | QGIS and other mapping tools, or generating your own city |
| `src/`, `public/data/` | The full model as a three.js program, with its map data | browser games and web pages |
| `pipeline/` | The scripts that turn the open data into the map data | rebuilding or correcting the map |
| `tools/` | The exporter, converters and checks | making more scenes |

## Scenes

The blocks are still being exported. They'll be added here next.

GitHub's "Download ZIP" leaves `scenes/` out to stay small. Download a block from its own page in the folder, or clone the repository to get them all.

| Program | How | State |
|---|---|---|
| Blender | File, Import, glTF 2.0 | checked in Blender 5.3 |
| three.js | `GLTFLoader` | checked |
| Unreal Engine | import the `.glb`; terrain from `gis/terrain_1009.png` with the scale in `gis/terrain.json` | not tried yet |
| Unity | the glTFast package for the `.glb`; terrain from `gis/terrain_513.r16` with the settings in `gis/terrain.json` | not tried yet |

Import several blocks and they line up by themselves: each one carries its place on the map. A building that crosses an edge is kept whole, in one block only.

**Night:** every scene opens in daylight. Lit windows are in each material's emissive texture, switched off. To light them, set the emissive factor to the material's `nightEmissiveFactor` and its strength to `nightEmissiveStrength`. Both are stored in the material's extras.

### Convert to `.blend` or OpenUSD

```bash
pip install bpy
```

```bash
python tools/convert.py scenes/c2-market-square.glb
```

## See it in a browser

You need [Node](https://nodejs.org).

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints. Drag to move, right-drag to turn, scroll to zoom.

## Export a block

The exporter runs the city in a headless browser, so it needs Playwright once:

```bash
npm install --no-save playwright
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

A block takes about a minute without a graphics card.

| Option | Default | What it sets |
|---|---|---|
| `--density` | 16, or the block's own in `tools/blocks.json` | texture pixels per metre on street fronts; sides, back walls and roofs get fewer |
| `--sheet` | 4096 | size of each texture sheet |
| `--ground` | 4096, or the block's own | size of the ground's texture |

Most of what you see in the browser is painted by shader code as each frame is drawn: bricks, windows, paving, road wear. No other program can read that. The exporter lays every surface out flat on a texture sheet, runs the same code over it once, and saves the result as pictures.

## Use it in a three.js project

```bash
npm install github:tomvonclef/knoxville-model three@0.186
```

```js
import { loadWorld } from 'knoxville-model/world.js';      // heights, buildings, roads and trees as plain arrays; it draws nothing, so it runs in Node too
import { buildCity } from 'knoxville-model/city.js';
import { buildLandmarks } from 'knoxville-model/landmarks.js';
import { View } from 'knoxville-model/view.js';            // renderer, sky, sun, shadows and the picture's finish
```

`src/viewer.js` is a complete example. Serve the files of `public/data` at `data/`, and pass the loaders a function that fetches one.

- **Shop signs:** fronts are blank. `buildCity(W, tex, quality, tick, { signs })` hangs a set you supply; `src/street.js` and `src/market.js` show what it calls.
- **Without the Sunsphere:** `buildLandmarks(W, { sunsphere: false })`.

## Coordinates

One unit is one metre. `x` is east, `y` is up, `z` is south, and the origin is at 35.9626974, -83.9204966. [AGENTS.md](AGENTS.md) has the exact conversion to latitude, longitude and elevation, and the resolution of every map file.

A building has the same ID everywhere: `b0412` in `gis/buildings.geojson` is the node `building_b0412` in a scene.

## How accurate it is

- **Measured everywhere:** outlines, heights, roof shapes, terrain, bridge decks, trees, and what each patch of ground is made of. The LiDAR is from 2016 and the aerial photo from October 2025.
- **Matched to photographs:** the Sunsphere, Market Square, the Henley Street Crossover, the bridges, much of Gay Street and Henley Street, and World's Fair Park.
- **Guessed:** the walls of most other buildings. Their windows and materials are plausible for the building's type and age, not copied from it.

## What's left out of the scenes

- Water, glass panels, cars, and road markings on bridges.
- Simpler versions for distant views, and collision shapes.
- Sharp ground: its texture is 6 to 12 cm to a pixel, so it looks soft from a standing person's height.

## Licences

| Part | Licence |
|---|---|
| `gis/`, `public/data/`, and the building outlines, roads and places in the scenes | from OpenStreetMap, © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Credit them, and share changed versions of the data under the same licence |
| Heights and terrain | USGS 3D Elevation Program, public domain |
| Colours measured from aerial photos | USDA NAIP, public domain |
| Ground and roof textures | the CC0 materials listed in [CREDITS.md](CREDITS.md) |
| The code and the modelling | no licence chosen yet, so all rights are reserved for now |

## Checks

```bash
node tools/check.mjs scenes/c2-market-square.glb out/square_ "109,38.5,-221,70,44,-290" "109,38.5,-221,70,44,-290@night"
```

```bash
python tools/check_blender.py scenes/c2-market-square.glb square.png
```

The first loads a scene with stock three.js and photographs it from the points you give. The second does the same in Blender and prints its size and part counts. `node tools/photo.mjs` photographs the browser version.
