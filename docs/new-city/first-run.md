# First run

Part of [Model a new city](README.md). Before: [Plan and sources](plan-and-sources.md). Next: [The pipeline](pipeline.md).

The shortest way from "I chose a city" to "I see its streets and buildings": plain gray blocks, streets and ground, with no trees, curbs or landmarks.

**This hasn't been tried on another real city.** On January 2, 2027, steps 3 to 6 were run once on a small invented town: a river, a hill, 20 buildings and one bridge, with made-up survey points, map and aerial. They worked with exactly the changes listed here. Steps 1 and 2 were only read in the code. A real city has messier data, so expect more stops.

Work in a copy of the repository. The changes below are for your copy, and Knoxville's map depends on the originals.

## Why you need your own small page

Don't start with Knoxville's viewer. `src/world.js` and `src/city.js` hold hundreds of corrections and landmarks at fixed places, and they don't ask whether they belong to your city. The invented town loaded without any error, and the code had moved 2,124 of its 263,169 ground points, by up to 36 m.

The page in [step 6](#6-look) reads two files, `ground.dat` and `city.dat`, and nothing of Knoxville's.

## The steps

### 1. Choose the frame

Write down the center (easting, northing), the UTM zone's EPSG code, the box in degrees, and the height of your main water surface above sea level. If you have no large water, take a low point in the city. Here that height is called *zero*. [Decide these first](plan-and-sources.md#decide-these-first) explains each choice.

Keep the half-width at 1,024 m for now. It is typed into nearly every script.

### 2. Fetch

Install the packages in [`tools/audit/requirements.txt`](../../tools/audit/requirements.txt). You need four things in a work folder:

| File | What it is |
|---|---|
| `frame.json` | `{"cx": easting, "cy": northing, "H": 1024, "crs": "EPSG:…"}` |
| `osm.xml` | The OpenStreetMap extract, as XML with nodes, ways and relations |
| `laz/*.laz` | All lidar tiles that touch the square plus 216 m on each side, in the frame's own projection and in meters |
| `naip4096.npy`, `naip_raw.npy` | The same array twice: the aerial over the square, 4 bands (red, green, blue, near infrared) × 4096 × 4096, unsigned bytes, north row first |

To let the scripts make them, change `tools/audit/scripts/00_fetch.py` and `pipeline/0_inputs.py` as the [table](#what-is-tied-to-knoxville) says. Then run `python pipeline/0_inputs.py WORK`. It stops at the checksums until [`inputs.sha256`](../../tools/audit/inputs.sha256) lists your own files.

**Check the aerial for black areas.** `00_fetch.py` reads one aerial file per year. Knoxville's square fits in one. Where yours runs past the file's edge, the rest is filled with zeros and **nothing warns you**. Roof colors, water and trees are then wrong there. If the search lists more than one aerial tile over your square for the year, merge them first (`rasterio.merge`). Tiles in another UTM zone must be converted to the frame's before that. Then look at the result. This prints the share of empty pixels, which should be 0 or nearly so:

```
python -c "import numpy as np; print((np.load('WORK/naip4096.npy') == 0).all(0).mean())"
```

Lidar tiles in another projection, or in feet, must be converted first. See [Lidar: check the units](plan-and-sources.md#lidar-check-projection-units-and-date).

### 3. Grid the survey

In `pipeline/1_lidar.py`, change `(z > 230) & (z < 480)` to the lowest and highest heights in your city, in meters above sea level, with room for its tallest building. Change `247.72` to your zero. Then run:

```
python pipeline/1_lidar.py WORK
```

**Check the last line it prints.** With Knoxville's limits the invented town, which lies near sea level, gave `pts 0` and `ground cover 0.0`, wrote its file and ended without an error. You want many points, a `dtm` range that fits your city, and ground cover that isn't far below 1 (0.92 in the invented town). Buildings and water lower it.

### 4. Measure the rim

In `pipeline/1d_rim.py`, set `Y0` to your zero, and delete the line `g[channel] = -2.5`. Make the output folder, then run:

```
python pipeline/1d_rim.py WORK OUT
```

### 5. Fuse

`pipeline/2_city.py` needs the most changes. Search for the text in the first column.

| Find | Do | If you don't |
|---|---|---|
| `TRACE = json.load(` | Add a line after it: `TRACE = {k: [] for k in TRACE}` | Stops at `upper_outlines`, or stamps Knoxville's shapes on your map |
| `riv_pt = (450 + H, 600 + H)` | Put in the `x` and `z` of a point in the middle of your river or lake | **Silent.** All heights are measured from the ground at that spot, and the river is missing |
| `water_ \|= rast([Polygon(`, twice, and `rast([LANDING])` | Delete these three lines | **Silent.** Water and a paved landing at Knoxville's places |
| `B = []`, then `stad = None` | After them add `sphere = Point(0, 0)` and `stad = box(-900, -900, -880, -860)`, with the box on empty ground | Stops. It needs buildings named "Sunsphere" and "Neyland Stadium". |
| `json.load(open(here + '/missing.json'))` | Replace with `[]` | **Silent.** Adds 94 of Knoxville's houses, sheds and gaps in the list |
| `STY = json.load(` | After it add `STY['names'] = STY['newer'] = {}` | **Silent.** Buildings with a matching name get a Knoxville style or height |
| `HAND = [(-360, -198, 40), …]` | `HAND = []` | **Silent.** No fitted roofs near two places |
| `from state_street import corrections`, `stage = corrections(…)`, `surf[stage] = …` | Delete | Stops |
| `XX, ZZ = np.meshgrid(` and the line after it | Delete both | **Silent.** Lowers ground near (313, 438) |
| `fc = np.array(fr.exterior` | Put `fr = fr or stad;` before it | Stops if the stadium has no mapped pitch |
| From `from survey_roofs import` to `coliseum_decks(surf2)` | Delete | Stops, because the measured parts are missing |
| The three loops after `# Passage under the clock`, `# Market Square's east wall` and `# The outline of James White` | Delete | **Silent.** Opens walking cells at fixed places |
| `kao_walk(cost)`, `section_walk(cost)`, `tier_walk(cost)`, `aerial_walk(…)`, `drop_old_aisles(J)` | Delete | Stops, or changes cells at fixed places |

**No river or lake?** Replace everything from `riv_pt =` through the line that begins `river = ndi.gaussian_filter(water_` with this, using your own zero:

```python
lvl = 250.0; river = np.zeros((N, N), bool); naip = np.load(f'{W}/naip4096.npy', mmap_mode='r')
```

Then run:

```
python pipeline/2_city.py WORK OUT
```

Check what it prints:

- `river lvl` is your zero, within a few centimeters. If it differs, correct the zero in steps 3 and 4 and run them again.
- `river px` isn't 0, unless you have no water.
- `buildings`, `roads` and `decks` are close to what you count on the map.
- In the list of the tallest buildings, the names and heights are right.

### 6. Look

Copy your `OUT` files over those in `public/data`. Save this as `first.html` in the root folder, run `npm ci` and `npx vite`, and open `/first.html` at the address it prints. Drag to move, right-drag to turn, scroll to zoom.

```html
<!doctype html><meta charset="utf-8"><title>First look</title>
<style>body{margin:0;overflow:hidden}p{position:fixed;left:8px;bottom:0;font:13px sans-serif}</style>
<p>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></p>
<script type="module">
import * as T from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
// the files in public/data are gzipped; some servers unpack them on the way
const load = async f => { const b = await (await fetch('data/' + f)).arrayBuffer(), u = new Uint8Array(b);
  return u[0] === 31 && u[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
const city = JSON.parse(new TextDecoder().decode(await load('city.dat'))), d = new Int16Array(await load('ground.dat'));
const N = 513, H = 1024, ground = new Float32Array(N * N);        // each row holds differences; a height is v / 100 - 20
for (let j = 0; j < N; j++) for (let i = 0, v = 0; i < N; i++) ground[j * N + i] = (v = v + d[j * N + i] & 65535) / 100 - 20;
const at = (x, z) => { const u = Math.min(Math.max((x + H) / 4, 0), N - 1.001), w = Math.min(Math.max((z + H) / 4, 0), N - 1.001), i = u | 0, j = w | 0, a = u - i, b = w - j, k = j * N + i;
  return (ground[k] * (1 - a) + ground[k + 1] * a) * (1 - b) + (ground[k + N] * (1 - a) + ground[k + N + 1] * a) * b; };
const scene = new T.Scene(), mat = (color, more) => new T.MeshLambertMaterial({ color, side: T.DoubleSide, ...more }); scene.background = new T.Color('#cfdde6');
scene.add(new T.HemisphereLight('#ffffff', '#777777', 2)); const sun = new T.DirectionalLight('#ffffff', 2); sun.position.set(-1, 2, 1); scene.add(sun);
const mesh = (p, m, index) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (index) g.setIndex(index); g.computeVertexNormals(); scene.add(new T.Mesh(g, m)); };
{ const p = [], t = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { p.push(i * 4 - H, ground[j * N + i], j * 4 - H); if (i < N - 1 && j < N - 1) { const k = j * N + i; t.push(k, k + N, k + 1, k + 1, k + N, k + N + 1); } }
  mesh(p, mat('#8a9a78'), t); }
const water = new T.Mesh(new T.PlaneGeometry(2 * H, 2 * H).rotateX(-Math.PI / 2), mat('#5b7f96')); water.position.y = .15; scene.add(water);
const road = [], ribbon = (q, w) => { for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / l * w / 2, z = (b[0] - a[0]) / l * w / 2;
  road.push(a[0] - x, a[1], a[2] - z, a[0] + x, a[1], a[2] + z, b[0] + x, b[1], b[2] + z, a[0] - x, a[1], a[2] - z, b[0] + x, b[1], b[2] + z, b[0] - x, b[1], b[2] - z); } };
for (const [p, w, , , bridge] of city.roads) { if (bridge) continue; const q = [];      // a point every 4 m, just above the ground
  for (let i = 0; i + 3 < p.length; i += 2) { const [x, z, u, v] = p.slice(i, i + 4).map(a => a / 10), n = Math.ceil(Math.hypot(u - x, v - z) / 4) || 1; for (let k = 0; k <= n; k++) { const X = x + (u - x) * k / n, Z = z + (v - z) * k / n; q.push([X, at(X, Z) + .3, Z]); } }
  ribbon(q, w / 10); }
for (const [p, w] of city.decks) { const q = []; for (let i = 0; i < p.length; i += 3) q.push([p[i] / 10, p[i + 2] / 10 + .3, p[i + 1] / 10]); ribbon(q, w / 10); }
mesh(road, mat('#55585c'));
const wall = []; for (const [rings, y0, y1] of city.parts) { if (!rings[0]?.length) continue;
  const R = rings.map(r => Array.from({ length: r.length / 2 }, (_, i) => new T.Vector2(r[2 * i] / 10, r[2 * i + 1] / 10))), a = y0 / 10, b = y1 / 10, all = R.flat();
  for (const r of R) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; wall.push(p.x, a, p.y, q.x, a, q.y, q.x, b, q.y, p.x, a, p.y, q.x, b, q.y, p.x, b, p.y); });
  for (const t of T.ShapeUtils.triangulateShape(R[0], R.slice(1))) for (const i of t) wall.push(all[i].x, b, all[i].y); }
mesh(wall, mat('#d9cfc0', { flatShading: true }));
const r = new T.WebGLRenderer({ antialias: true }), cam = new T.PerspectiveCamera(50, 1, 1, 8000), c = new MapControls(cam, r.domElement); document.body.append(r.domElement); cam.position.set(0, 500, 900);
r.setAnimationLoop(() => { const w = innerWidth, h = innerHeight; if (r.domElement.width !== w * r.getPixelRatio() || r.domElement.height !== h * r.getPixelRatio()) { r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } c.update(); r.render(scene, cam); document.title = 'ready'; });
</script>
```

It also draws Knoxville's own map, without the landmarks, so you can test the page before you have any data.

The page is a first look and no more. Walls are plain, every roof is flat, and streets lie 30 cm above the ground.

| You see | Look at |
|---|---|
| Flat land, no hills | Height limits in step 3, or feet taken for meters |
| Everything floats above the water or lies under it | The zero, or the point in the river |
| Streets run up the wrong slopes, or bridges miss the river | The EPSG code, or the sign of `z`, which grows to the **south**. Map and survey lie in different places. |
| Streets, and few or no buildings | The extract. Large buildings are often relations. |
| A street climbing a mound at a bridge | [Ground under bridges](streets-and-ground.md#ground-under-bridges) |
| Lanes on a slope beside a wall | [Walls and banks](streets-and-ground.md#walls-and-banks-beside-a-street) |

Now drive the main streets in this plain model, before you add anything. It is the cheapest moment to repair the ground.

## After the first look

Add one step at a time, in the order of [the pipeline table](pipeline.md#order-of-work).

- `1c_lean.py`, a second `2_city.py` and `2a_trees.py` also ran on the invented town. Without any trees in the survey, `2a_trees.py` stops.
- `2b_land.py` needs `2a_trees.py` first. It stopped on the invented town, which had no mapped sidewalks for it to learn paving from. It also uses two Knoxville outlines from `osm.py`, `LANDING` and `SUMMIT`.
- `2f_ground.py` needs `2b_land.py`, and takes its hand-drawn shapes from `traced.json`. Replace that list with `[]` first. It wasn't tried.

**Knoxville's full viewer needs much more.** `loadWorld()` reads twelve files and stops if one is missing: `city`, `ground`, `surf`, `nav`, `trees`, `stadium`, `far`, `farb`, `farbr`, `extra`, `cars` and `rim`, all `.dat`. Drawing also needs `kerb`, `land`, `land-overlay`, `kind`, `tone`, `shade`, `far`, `mat_c` and `mat_n`, all `.webp`. Take the corrections out of `src/world.js` and the landmark builders out of `src/city.js` and `src/landmarks.js` before you use it for your city. Or grow your own page, and borrow single files for facades, trees and light (*advice*).

## What is tied to Knoxville

Read in the code on January 2, 2027. "Silent" means that nothing warns you.

| File | Tied to Knoxville | Elsewhere | Change |
|---|---|---|---|
| `tools/audit/scripts/00_fetch.py` | Center, box, map date, the survey's project path and six tile names, aerial paths by state, year and pixel size, Microsoft's `QuadKey` | Errors, or files for the wrong place. **Silent** where the square runs past the one aerial file: that part is black. | All of them. Find tiles with [the search](plan-and-sources.md#find-the-tiles-for-a-place), and merge the aerial tiles of one year. |
| `tools/audit/inputs.sha256` | Checksums of Knoxville's files | `0_inputs.py` stops | Write your own after the first download |
| `pipeline/0_inputs.py` | `frame.json`, its own copy of the box, the map file's name, the aerial's year, 0.3 m pixels and EPSG code | **Silent** if you changed only `00_fetch.py` | The same values as there |
| `pipeline/1_lidar.py` | Heights 230 to 480 m, the river at 247.72 m, classes 2, 6 and 17 | **Silent.** Points vanish | Step 3 |
| `pipeline/1d_rim.py` | `Y0`, a channel outline in the south | **Silent** | Step 4 |
| `pipeline/2_city.py` | Two required names, a point in the river, and the lists in step 5. Also the sun's direction in the 2025 aerial (`az, el` and `AZ, EL`), and boxes that decide what counts as `downtown` or a `house` | Stops, or **silent** | Step 5. Set the sun from your aerial's date and time, because shadows correct roof colors and give heights to new buildings. |
| `traced.json`, `missing.json`, `seeds.json`, `styles.json`, `false_trees.json`, `aerial_roofs.json`, `parking_*.json` in `pipeline/` | Hand corrections by position or name | Stops, or **silent** | Empty lists, then your own |
| `pipeline/parking.py` | Long lists of parked cars by position, in the code itself. `2e_cars.py` applies them, and only after the first look. | **Silent.** Entries that match nothing do nothing | Empty the lists |
| `pipeline/osm.py` | The outlines `LANDING` and `SUMMIT` | **Silent** | Take them out where they're used |
| `2h`, `2i`, `2j`, `2k`, `2m` in `pipeline/` | Lists of widths, crossings, driveways, covers and trees by position | Stops (`No such driveway`), or **silent** | Empty the lists |
| `pipeline/2l_ballpark.mjs` | One stadium | Would put it in your city | Leave it out |
| `pipeline/3_surround.py` | `Y0`, `EPSG:26917` in the imagery address, four fixed river levels | **Silent** | Your values. Delete the four levels. |
| `src/world.js` | Dozens of ground and roof corrections by position, and `W.nMapped`, the number of trees found at first | **Silent** | Take them out |
| `src/city.js`, `src/landmarks.js` | Every landmark. Some generic buildings are changed by their `seed`, a number from 0 to 996 that your buildings have too. | **Silent.** Landmarks stand in your streets, and some of your buildings get another's roof or vanish | Take them out |
| `src/walk.js`, `gis/` | Generated for Knoxville | **Silent.** Invisible walls and decks | Generate them again |
| `tools/blocks.json`, `tools/city/blocks.mjs` | The names and boxes of exported blocks | Empty or missing blocks | Draw your own list over your map |
| `test/*.json`, most landmark tests | Known faults and measured places | Tests fail | Empty lists. Keep the general tests in [Checks](checks.md#automated-tests-that-paid-off). |
| `CREDITS.md`, `index.html`, `credits.html` | Sources and artists | Wrong credits | Your sources |

## Three code changes that would help most

*Advice*, and none of it is done yet. Together they would turn most rows of the table into one folder per city.

1. **One settings file per city.** Frame, box, zero, height limits, a point in the river, sun direction, dates and tile addresses. Every script and `src/world.js` read it, and none types a number again. Today the river's height alone stands in three scripts.
2. **Corrections and landmarks in a folder of their own,** which may be empty. A new city then starts with empty lists instead of edits in the code.
3. **Loud failures.** A correction that matches nothing stops the build. So do a survey with almost no points left after the height filter and a river of 0 pixels. A missing optional file, such as the stadium or parked cars, counts as empty.

If you model a second city, make the first change before anything else.
