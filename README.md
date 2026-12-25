# Knox3D

Knox3D models downtown Knoxville, Tennessee, at real scale using open data from OpenStreetMap, USGS LiDAR surveys and USDA aerial photography. It covers 2 km by 2 km of buildings, streets, bridges, trees, parked cars and the river, with the hills beyond drawn to the horizon.

Use it in Blender, Unreal Engine, Unity, three.js or a mapping program.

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

| Block | What's in it | Triangles | MB |
|---|---|---|---|
| [`a1-northwest-edge`](scenes/a1-northwest-edge.glb) | Streets at the north-west edge | 127,164 | 12 |
| [`b1-tva-towers`](scenes/b1-tva-towers.glb) | TVA towers, Summit Towers, Immaculate Conception Church | 76,105 | 8 |
| [`c1-summit-hill`](scenes/c1-summit-hill.glb) | Sterchi Lofts, the Knox County Schools tower | 154,279 | 21 |
| [`d1-old-city`](scenes/d1-old-city.glb) | The edge of the Old City, Marble Alley Lofts | 69,750 | 6 |
| [`a2-l-and-n-station`](scenes/a2-l-and-n-station.glb) | L&N Station and its depot, World's Fair Park's north lawn | 70,231 | 5 |
| [`b2-henley-street`](scenes/b2-henley-street.glb) | Henley Street, Duncan School of Law | 90,943 | 11 |
| [`c2-market-square`](scenes/c2-market-square.glb) | Market Square, Krutch Park, the Holston and Arnstein buildings | 378,304 | 48 |
| [`d2-tennessee-theatre`](scenes/d2-tennessee-theatre.glb) | Tennessee Theatre, Farragut Hotel, First Presbyterian Church | 250,734 | 33 |
| [`a3-art-museum`](scenes/a3-art-museum.glb) | Knoxville Museum of Art, the Candy Factory | 117,954 | 8 |
| [`b3-sunsphere`](scenes/b3-sunsphere.glb) | The Sunsphere, the Tennessean, the Henley Street Crossover | 274,156 | 25 |
| [`c3-locust-and-walnut`](scenes/c3-locust-and-walnut.glb) | Hilton, Duncan Federal Building, East Tennessee History Center | 133,193 | 16 |
| [`d3-gay-street`](scenes/d3-gay-street.glb) | Riverview Tower, First Tennessee Plaza, Bijou Theatre | 94,016 | 12 |
| [`a4-worlds-fair-lake`](scenes/a4-worlds-fair-lake.glb) | Tennessee Amphitheater, the 11th Street garage | 108,762 | 10 |
| [`b4-convention-center`](scenes/b4-convention-center.glb) | Convention Center, Church Street United Methodist Church | 67,964 | 6 |
| [`c4-post-office`](scenes/c4-post-office.glb) | Post office, Medical Arts Building | 99,575 | 11 |
| [`d4-courthouse`](scenes/d4-courthouse.glb) | Knox County Courthouse, Andrew Johnson Hotel, City County Building, Blount Mansion | 165,359 | 22 |

`c2` has twice the texture detail of the others.

A4, C1, D2 and D4 have been refreshed from the detailed model. A4 includes the lake and the amphitheater’s fabric roof, C1 includes all of Sterchi Lofts and its signs across the north edge, D2 includes the church and halls on State Street, and D4 shows the Andrew Johnson Building’s recessed west front and terrace.

The other twelve blocks were originally exported at `656ab38`. The Sunsphere in B3 has since gained window frames, a wider roof and a recessed service deck. The viewer adds streaks and grime in a shader. Later source updates include the TVA towers, bus station, First Tennessee Plaza, Convention Center, L&N Station, Riverview Tower, stadium, river crossings, Basler Boathouse and Tickle Engineering. Use `node tools/export.mjs c2 c3` to refresh Market Square, the General Building and Krutch Park.

The upper walk from Clinch Avenue connects directly to the entrance bridge. Games can use `onTicketApproach(x,y,z)` from `sunsphereEntry.js` to let the model’s rails and ticket doors replace coarse tower collisions there. The live model includes the [Sunsphere Welcome Center](checks/sunsphere.md), its solar canopy and the lower maintenance gallery above the paved park court. The south steps lead to a landing and a second flight that curves toward the Convention Center. Export B3 again to include the new entrance. Applications with a separate tower can request the stationary approach with `buildLandmarks(W, { sunsphere: false, entry: true })` and hide `entry` when the tower moves.

For **World’s Fair Park**, run `node tools/export.mjs a3 b3 a4 b4 --cars --out out/park`. These four blocks include the lake, the Sunsphere, the Tennessee Amphitheater and the Henley Street Crossover. Import them together at their original coordinates. New exports also show the Candy Factory’s recessed glass front, parked cars with `--cars` and lane markings on Clinch Avenue. Re-export A3, B3 and B4 with A4 for continuous water and the crossover’s glass and screens.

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

## How accurate it is

- **Measured everywhere:** outlines, heights, roof shapes, terrain, bridge decks, trees, and what each patch of ground is made of. The LiDAR is from 2016 and the aerial photo from October 2025.
- **In the web viewer** a wall can hide much of the city behind it. This is particularly useful beside the JFG factory and Jackson Ateliers. The viewer checks the full bounds of each stationary object against the camera view and solid walls. For an offscreen object to cast a visible shadow, it must overlap the shadow map and the volume swept out from the camera view toward the sun. The viewer checks both, allowing room for the shadow filter. The GLB exporter still receives the full scene.
- **Matched to photographs:** the Sunsphere, Market Square, the Henley Street Crossover, the bridges, much of Gay Street and Henley Street, the front of First Presbyterian Church, World's Fair Park, two of the parking garages (State Street and First Tennessee Plaza), and the Southern Railway station with its freight buildings and the flour mill beyond.
- **At L&N Station** the roof heights, gables, gallery and terrace follow the survey and street photographs. The ironwork and stone details are simplified. One parked car has moved 1.17 m to clear the gallery.
- **Across from Krutch Park** the Regal Riviera has a two-sided blade and a lighted 8. The signs for Aveda Institute, The Spice & Tea Exchange, Knox Box Karaoke and DiCarlo’s Pizza follow the street view from April 2025. At 618 S Gay the Arcade Building has a limestone front, copper panels and the signs for Knoxville Office Suites and The Smoky Mountain Angler.
- **At Gay and Clinch** the model includes the Burwell, the Tennessee Theatre entrance and box office, the Farragut Hotel and the Holston. The upper façades and projecting signs are based on the survey and street photographs. Further south, First Horizon sits above the glass roofs of First Tennessee Plaza. Riverview Tower has four setbacks, rounded ends, a curved Truist sign and a CGI sign on the west balcony. The lower floors repeat the spacing measured above. Recess depths, rear windows, trim and lighting are approximate.
- **At the Women's Basketball Hall of Fame** the ball sits over the glass stair at the north end. The survey gives a center of `(846.31, 42.01, -70.01)` and radius of 4.28 m. The lettering on the ball follows the 2010 photograph. The south entrance carries the museum's name and motto. Interior details and some of the back walls are estimated.
- **At Neyland Stadium** the south video board carries the stadium name on both sides and “Home of the Vols” on the river side. The newer north board and its terrace follow the 2026 aerial view. The model shows a Checker Neyland crowd with an illustrative score. Player graphics, supports under the stands, terrace details and the lot under the south ramp are approximations. The ramp has its own walk surface above the parking lot. The model rejects parking spots with too little overhead clearance. That changes which cars and tents appear in the procedurally populated lots.
- **On the UT riverfront** the Wayne G. Basler Boathouse has a standing-seam roof, a round window in each gable, three levels of glass and a ROWING sign facing the tracks. The track heights meet the measured Second Creek span. Tickle Engineering has a brick end with three pairs of windows per floor and four glazed bays overlooking the river. The round lawn at the south entrance has a concrete walk, five small trees in the planting bed and two retaining walls. The lower floors partly hidden by trees, the boathouse balconies and the landward sides are estimates.
- **Around the stadium** the extra game-day tents need a level site with space for all four posts. Placement checks include the road edge, walls, tree trunks, the aerial parking detections and nearby tents. The tents are illustrative. Near Tickle and the boathouse, 33 apparent vehicles turned out to be features such as walls, tree shadows and paving. The viewer excludes these and places two cars parallel to the tracks.
- **At the City County Building** the office floors project beyond the columns, with horizontal bands of blue glazing and the building name on the river side. The curved lobby has concrete panels above recessed windows. At 400 Main Street, the brick crossing leads to a vaulted entrance with the building name above the columns and over the doors. The stairs beside it lead up to a level walk over West Hill Avenue. The lower glazed corridor is closed to the walker. The west lawn has five individually placed trees, with summer foliage even in views based on April pictures. The two runs of the lawn wall follow the surveyed crest at 31.59 m. The ground grid smooths the drop at the corner, leaving up to a metre less concrete exposed than in the April 2025 view.
- **At Gay and Hill** the Andrew Johnson Building has a recessed center, paired windows, a glazed atrium and a row of five arched openings above the entrance. The name on the frieze and the Knox County Probation plaque follow the April 2025 street view.
- **At the Knoxville Museum of Art** the entrance sits between marble walls with banners based on the 2019 view. Their illustrations are original abstractions. On the park side, the large windows, terrace and garden pergolas follow the survey.
- **At Hill and State** Blount Mansion has its white picket fence, garden and separate outbuildings. Across the street the Craighead-Jackson House has brick end walls, a rear porch and a basement stair. The State Street shutters and door have shorter top panels and bevelled edges. Five bays of iron railing run beside the Hill Avenue walk. The blue downtown wayfinding sign follows the April 2025 photograph.
- **On Main Street** the United States Post Office and Court House has a recessed colonnade, two entrance portals and two open light wells. The inscription follows the 2025 photographs, including the space in “COURT HOUSE.” The eagles and other stone reliefs are simplified.
- **At North Gay and Jackson** the painted stairs wrap around a square pier beside Jackson Terminal. The [inspection notes](checks/jackson-ramps.md#painted-stair-entrance) cover the reconstructed mural, upper sidewalk and parking.
- **On the Clinch Avenue Viaduct** the colored arches span the park drive, reflecting pool and promenade. The parapets, piers and lamps follow the 2016 survey and September 2022 photographs. The lettering includes the Knoxville Convention Center marker. The bird mural is omitted.
- **At the Bijou Theatre** the bulb sign and fan crowns light the Lamar House at night. The marquee shows the Melvins concert on June 23, 2022. The Bistro windows, the Cumberland Avenue signal and the north fire escape are visible from the street.
- **On West 5th Avenue** cross the rail corridor between concrete parapets. Two raised sidewalks flank the crowned roadway. The angled joints, asphalt transition and striped median lead west toward Marion Street.
- **At Atchley and Carmichael** near the southeast edge, look for three dormers above a low porch. The roof follows the 2016 lidar. The siding, windows and porch supports are estimates.
- **In the Old City** the JFG Coffee sign stands on its steel frame above West Jackson Avenue. From Gay Street, look down on the covered hoppers with parallel roof walks and the tank cars with paired hatches. Look across the rail yard for the painted JFG advertisement and the faded lettering on Jackson Ateliers.
- **At the East Tennessee History Center** the Old Customs House wraps a light well. Walk past the Burn Memorial to the entrance on Gay Street and look for the incised name, 601 address and blue street plates. The two brick buildings toward Church Avenue have stepped metal roofs, with a solar array on the Market Street side. The memorial figures and posters are simplified.
- **On Main Street** First Baptist Church faces the Post Office. Two flights lead past the service boards to the six-column portico. Look up through the open belfry to the spire and cross. The two parking signs closer to Locust Street use the April 2025 design.
- **At Bank of America** the Main Street steps lead to the open lobby under seven curved ribbons of glass. On Gay Street, look up for the green E on the Embassy Suites blade. The hotel steps back above Krutch Park and has a pool on its rooftop terrace.
- **Where Gay meets Summit Hill** the Arts District banner marks the entrance to the Cradle of Country Music Park. The curved seats face a turquoise canopy. Look north to the painted wall of Sterchi Lofts. On West Jackson Avenue, compare the five warehouse fronts with their loading docks facing the railroad.
- **At the Howard H. Baker Jr. U.S. Courthouse** look for the Main and Walnut street signs and yellow hydrant at the corner. The open iron gates on Main frame the clock tower. The path passes the rotunda and runs under the clock to Cumberland Avenue.
- **At Church Street United Methodist Church** a stone tower and a lantern rise above the steep lawn on Henley. The two street photographs show the difference between the 2009 south entrance and the north approach in 2025. Look for the service board and the signal arm above the crossing.
- **On the old courthouse lawn** the two cannons flank the steps under the clock tower. Look for the historical markers from Main Street. On Gay Street, a stone arch rises behind the corner fence. The bronze figure and Sevier obelisk stand farther in.
- **At St. John’s Cathedral** look up from Cumberland at the seven petals of the rose window. A pair of quatrefoils flanks the lowest petal above the columns. On Walnut, look past the two pairs of stone shafts to the recessed red doors under the lantern. The wings enclose a small court.
- **On Locust and Walnut** the curved steps at 710 Locust lead to the John J. Duncan Federal Building. Follow Walnut to Clinch for the Knoxville YWCA, with the entrance under a small pediment and a blue direction sign at the back corner.
- **At Jackson and Central** the brick crossings meet below the dome of Patrick Sullivan’s saloon. The curved sign reads Lonesome Dove Western Bistro. Look for the five curved lamps, stepped green doorway and glass-block transoms on the west side of South Central. Walk south under the iron balcony past the projecting signs or follow West Jackson past the paired arches and the fading American Clothing Co. lettering.
- **West Jackson** has the caged streetlamps, paired tree beds and payment signs at the public lot. A check of all 27 parking garage meshes also removed 13,716 repeated triangles in the lighting over split decks. The Market Square garage looked identical at street level in four day and night comparisons.
- **Walnut and Church** has a projecting brick office building with continuous window bands, Yassin’s corner signs and a walkable entrance. At 612 South Gay the bank has an arched portal and deep central recess below the two cornices. Its entrance follows the 2015 view, before the later scaffolding.
- **On Market Square** the masonry of Café 4 stands 3.2 m behind the old model’s awning line. Look for FOUR MARKET SQUARE over the transoms and Knoxville Fellows on the blade. The new shopfronts have glass, lights and open paths between their patio rails. Two rows of lamps flank the planting beds by the stage and the interactive fountain.
- **At Gay and Union** the Miller’s Building has six arches facing Gay and eight on Union. Follow the blue awnings to Bliss or cross to the Kennedy, Hotel Cleo and the double-faced street clock. At the Fidelity Building, look for 502 above the bronze doors and an extra level emerging as Union drops toward State Street.
- **At Union and Walnut** the Daylight Building has a shaded arcade facing Union and three exposed floors on the downhill side. Follow the stone courses down Walnut to the red twin hose connection below the last display window. Look for Union Ave Books and Smiley Aesthetics under the lights. Around the corner on Gay, the old Kress store has a red 5–10–25 Cent Store sign below a terracotta crown.
- **The Hill and Middle Drive** have Ayres Hall’s clock tower, two long flights of stairs, the carved entrance at Austin Peay, the garden walk at South College and the five arched doors of Alumni Memorial. The east arch frames a single door. Look above the lanterns for three lobes cut into each of the fifteen window heads. At the parking end of South College, follow the paired tactile plates through the curved curb opening. Look up for the fluted iron tie plates and the single ring of bricks over each top-floor window. Cross Circle Drive at the yellow curb. Across town at **James White’s Fort**, enter from the east parking area and walk between the log buildings, the well and the covered passage.
- **Campus details** include alternating long and short bricks at Alumni Memorial, darker courses on The Hill and the stone caps at Ayres Hall. Parking and wayfinding arrows are drawn as shapes so they stay visible on devices with limited fonts.
- **On Market Street** the three arches at 625 lead up to the First Century Bank rooftop sign. The General Building has a single south door with sidelights, a display window and a recessed north vestibule. Spiral stonework, radial fanlights and four scrollwork lanterns frame the openings. The block includes the Roddie Edmonds marker near the History Center and the loading zone by the south entrance. Walk north to Krutch Park to cross two footbridges beside the pond and the planted banks.
- **On West Jackson Avenue** look between the ticket boards into the public lot. Two rows of angled stalls meet the driveway at different angles. Three paired lights rise over the cars and four wooden planters stand along the low wall.
- **On East Summit Hill Drive** the raised median bends around turn lanes at Willow Avenue and Town View Drive. West of Willow, look through the two aisles beneath the open canopy. The clipped roof corners and high rim follow the survey.
- **Along Cumberland Avenue** the turn lanes shift across the road at James Agee Street. White borders frame four brick crossings, with a separate striped crossing at the Circle Drive exit. Two overhead signals follow the lidar survey.
- **On the river** the bridge piers and lamps follow survey distances along the existing mapped decks. Those centerlines can differ from the survey by several metres, especially near the banks. On Henley, look through the openings in the concrete parapets and down to the maintenance ladder on the west face of the north channel pier. The Volunteer Landing lamps have paired shades and tapered pennants. The turn lanes at the north end of Gay Street Bridge follow the October 2025 aerial photograph. The number, designs and positions of the game-day boats are illustrative. From the water off Neyland Stadium the model follows the treeline beyond the detailed map. Aerial shoreline checks keep the channel open where the survey runs out. Submerged heights serve the rendering and give no indication of navigable depths.
- **In World's Fair Park** the amphitheater roof follows the surveyed canopy. The stage, seating and the part of the bowl hidden from the survey are estimates. The lake reflects the stage and banks. In the browser, look down from the east terrace to see the blue, green and yellow spans of the Clinch Avenue Viaduct reflected in the pool. The reflections use the surveyed pier positions and an approximate arch height.
- **Mostly measured, one photograph:** the bus station on Church Avenue. The platform, the white canopies and the roofs are measured on the LiDAR. The hall's street front comes from one distant photo. The canopies' masts, the supports under the platform, the back walls and the benches are guessed.
- **Above Market Square** the west tower carries the blue TVA sign visible in April 2025. The east tower has the orange UT initials photographed in June. The 2016 survey resolves the east sign cabinet, outlines and roof structures. The tower windows and joints follow the measured views. The glass at the base is estimated.
- **Mostly measured, three photographs:** First Tennessee Plaza and the yellow building on State Street. The tower's outline, the slopes of its two glass roofs and the building's gables are measured on the LiDAR. The slots, the rows of panes, the metal band and the windows in the yellow building's back come from photographs. The glazing at street level, the yellow building's sides and State Street front, and the wall under the plaza's edge are guessed.
- **Matched to the aerial photo only:** the flats off Hall of Fame Drive. Blocks, stairs, roofs, paths and lots are measured; doors, windows and the stairs' insides are guessed. The community building beside them is younger than the LiDAR, so its heights and the wall behind it are estimated from their shadows.
- **Measured without a photograph:** the other parking garages downtown. Floors, ramps, towers and blank panels are read off the LiDAR and the aerial photo, and the brick of the one on Walnut Street comes from its planning case. Colours and small details are guessed.
- **From a planning document only:** the flats at Central Street and Depot Avenue, approved in 2026. Their windows are guessed.
- **Guessed:** the walls of most other buildings. Their windows and materials are plausible for the building's type and age, not copied from it.

## How a photograph is measured

A photo says what a building looks like but not how big anything is, and the LiDAR is the other way round: it knows every roof to about 10 centimetres and sees almost nothing of the walls. Together they give both.

The corners of a roof are at known places on the map, so a program can work out where the photographer stood, which way the camera pointed and how far it was zoomed, by finding the one camera that puts all those corners where the photo has them. From then on every pixel is a line of sight. Follow the line through a windowsill to the wall it's in, and you have the sill's height in metres. In the station's photo from the Gay Street viaduct, the corners land, on average, less than 2 pixels from where they should.

When a photograph has GPS coordinates, convert them with [the map frame](AGENTS.md#map-coordinates) first. An old GPS fix, a nearby building or the wrong deck can put the camera several metres away. For example, the Gay Street Bridge view from Volunteer Landing in [the comparison notes](CREDITS.md#reference-views) uses the piers to check the recorded position.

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

Use `node tools/spot.mjs` for a street view in both directions or `node tools/spot.mjs --photo` for a random camera from [the reference views](CREDITS.md#reference-views). Each prints a ready-to-run `tools/photo.mjs` command. Neither changes the [inspection history](checks/locations.json). After comparing the model with available data, record the location, viewpoint, source, discrepancy and any corrections there. See [Spot checks](AGENTS.md#spot-checks) for the fields.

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

After the eye and target coordinates, the optional values give time of day, vertical field of view in degrees and camera roll in degrees about the local Z axis. More cameras are listed in [the comparison notes](CREDITS.md#repeating-the-comparisons).
