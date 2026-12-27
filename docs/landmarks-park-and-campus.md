# Park, campus and riverfront landmarks

Per-file implementation notes for World's Fair Park, the Convention Center, the University of Tennessee campus, the riverfront and the east side. See [Code architecture](architecture.md) for shared systems and [Downtown and Old City landmarks](landmarks-downtown.md) for the downtown core.

## World's Fair Park and Convention Center

- `src/conventionRoofs.js` adds the stepped roofs to part 203. Leave the exposed service court at 31.70 m. The old 38.90 m boxes would fill it and bury the dome. Use `conventionDomeGeometry` for both the drum and the spherical cap. The lower drop-off canopies share their posts and headroom with `src/roofSites.js`. Refresh `src/walk.js` after moving the posts. Compare the [lake and overhead views](../references/roof-tiers.md#knoxville-convention-center).

- `src/sunsphere.js` builds the Sunsphere; `src/landmarks.js`, `src/park.js`, `src/civic.js`, `src/stadium.js` and `src/market.js` build the other set pieces.
- Keep the Sunsphere steel on its fixed survey datum. The third-level entrance in `src/sunsphereEntry.js` has its own walk and rails above the lower promenade. Keep the lower gallery, service rooms and solar canopy in `src/sunsphereBase.js` tied to that entry. Check the gold lettering from the east with the amphitheater on the left. Keep the step edges and landings shared by `court` and `courtWalk` in `src/park.js`. Recheck both heights and regenerate `src/walk.js` after changing the approach.
- Check the Clinch terrace in both directions from the brick corner to the entrance. Keep the walking surface, rails and ticket approach in Knox3D so games share the same boundaries.
- The Sunsphere's glass is level rows of four-sided panes, never triangles. The window frames stop at the wide metal cap. Keep the angular divisions in `src/sunsphere.js` in step with the weathering in `src/common.js` (patterns 29 and 30). Check the recessed roof from above as well as the silhouette from the park.
- `src/clinch.js` builds the Clinch Avenue Viaduct over World's Fair Park. Keep the road surface on the map deck in `src/city.js`. `clinchDeck` adjusts its bounds and selects the spans that receive custom parapets. Regenerate the walk data after changing `clinchWalk(W)`. Lamp kind 9 is a bulb placed by landmark geometry. When a measured lamp replaces generic twins, the next post stores the number skipped in its sixth field to preserve the banner choices. The local `shore` coordinates follow the map data. `CLINCH_REFLECTION` shares the two lake piers and paint colors with the viaduct; check the browser from the Clinch reflecting pool camera in [`references/worlds-fair-park.md`](../references/worlds-fair-park.md). In `src/city.js`, pond coordinates have north-positive Y before rotation.
- `src/artMuseum.js` builds the Knoxville Museum of Art, including the recessed entrance and the two garden pergolas. Use `artMuseumWalk()` for the forecourt and garden paths, terrace closure and walls. The six matching tree detections in `src/trees.js` come from the pergolas.
- `src/candy.js` shares the Candy Factory outline between the shell in `src/facade.js` and the detailed east side in `src/civic.js`. Keep the short returns blank behind the glazing.
- `src/crossover.js` builds the Henley Street Crossover with its canopies, and the hotel, tower and conference center at its ends.
- `src/convention.js` builds the Convention Center's glass spine and its front on Henley Street. Each of the six bands includes its last longitudinal rail. Only the first band needs a starting rail. Drawing both edges of every band duplicates 40 triangles at the five folds. Keep the front wall of the hall in `city.dat` 45 cm behind this one. From inside the outline, as at (-130, 150), one-sided walls look like a black, kinked canopy: check that a camera is outdoors before you call something a fault.
- `src/methodist.js` builds Church Street United Methodist on Henley, including the signal arms, stairways and tapered median. Keep the surveyed bases of the lanterns aligned with `METHODIST_LAMPS` and regenerate `src/walk.js` after changing the steps or median. The north wing postdates the laser survey.

## University of Tennessee and Neyland Stadium

- `src/ayresHall.js`, `src/austinPeay.js`, `src/southCollege.js` and `src/alumni.js` replace the Hill and Middle Drive shells. Keep the posts in `src/campusLamps.js` paired with their light sources.
- For Alumni Memorial, use view 7 for the proportions of the five entrances and view 12 for the depth of the stone and ironwork. The entrance faces north; its leftmost door in the photograph is east.
- For South College, check views 139 and 141 for the wall anchors and 145 for the two curb returns. Keep the tactile strip flush and the entrance clear between the two middle parking posts. The walkway generators use the same survey stations as the stair meshes. `src/alumniGround.js` and five South College samples in `src/world.js` keep terrain below the low landings. Regenerate the walk and GIS rasters after grade changes.
- For Hesler, compare both approaches in view 8 and the stone surround in view 16. Keep the bend beside the stairs in the brick, coping, rail, apron and walking fences. Check the approach from above as well as from the road. Keep full-width paving sections joined across the flare, angle the apron parallel to the curb, and check the full width against the terrain. The shared landmark material adds emission directly. Check the lantern in daylight and at night.
- `src/cumberland.js` measures stations east from James Agee along Cumberland toward Circle Drive. Positive offsets face campus. Keep the asphalt widening and road paint limits in `src/land.js` aligned with those stations. Mast heights are absolute, in meters.
- `src/stadium.js` uses field coordinates for the bowl and the open steelwork. `src/neyland.js` draws the boards and lettering. `src/neylandRamp.js` shares the ramp dimensions between the mesh, the lower lot in `src/world.js` and the walking surfaces. Keep the lot at ground level in `W.walkAt` and use the decks in `src/walk.js` for the ramp above. Regenerate the walk data and GIS heights together after changing the grade.
- `src/tailgates.js` places extra tents, apart from the aerial detections in `src/scenery.js`. Keep the seeded candidates stable by drawing the angle before testing clearances. Check both ends of the stadium ramp and the river corner of Tickle Engineering.
- `src/boathouse.js` replaces both the riverside boathouse and its foundation. `src/tickle.js` draws two faces over the existing engineering building. When adjusting the two track ends at Second Creek in `src/scenery.js`, check both rail heights against `src/railbridge.js` and the adjacent pedestrian deck.
- `tickleWalk()` supplies the walk around the raised lawn and the ledge and wall below it. The small trees around that walk use a separate measured tile in `src/trees.js`. If the survey fit changes, regenerate both `src/walk.js` and the GIS terrain and record any changed cells in [`pipeline/README.md`](../pipeline/README.md).

## Riverfront and east side

- `src/bridge.js` places the piers, arches and lamps along the mapped Henley and Gay Street decks. `src/railbridge.js` builds the railroad trusses. `src/flotilla.js` supplies the game-day boats and hulls for the berths in `src/scenery.js`.
- On Henley Street Bridge the masts are part of the parapet mesh so they remain visible from across the river. Keep their night lights in `lampPlan` and their positions in `HENLEY_LAMPS`. The west quay at Volunteer Landing uses local coordinates in `src/civic.js`; regenerate the walking fences if its edge moves.
- `src/basketball.js` builds the Women's Basketball Hall of Fame, its north stair and hoop, its south terrace and its lettering. Its `hallWalk()` and the `amphitheaterWalk()` function in `src/places.js` provide the extra walks and rails for `pipeline/2g_walk.mjs`. After changing the seating or the Hall of Fame steps, check the ground corrections in `src/world.js` and regenerate the GIS exports.
- `src/fort.js` draws the eight buildings inside James White's Fort palisade. Preserve the open east gate and the yard cells in `pipeline/2_city.py`. For local paving use the overlay instructions in [`pipeline/README.md`](../pipeline/README.md).
- `src/hillflats.js` builds the brick flats off Hall of Fame Drive and the open stairs between them, from the parts of wall style 10 in `city.dat`, and the wall and front door of the community building below them.
- `src/ballCourts.js` shares the survey axes between the ground paint in `src/land.js` and the four hoops. `src/courtGround.js` caps the terrain at the surveyed crossfall. Regenerate both heightmaps with `node tools/gis.mjs` after changing it.
- Share the Atchley house mesh through `atchleyHouse(g)` in `src/atchley.js`. Apply the site offset and yaw once. Keep the Atchley roof, walking outline and surface grids together in `src/atchleyPlan.js`. The roof returns are unclassified. Check for duplicates if a new footprint import adds the building near (989, 880).

## Surveyed roof profiles

Keep the eaves, crossing runs and flat returns in `src/roofProfiles.json` in sync with the base parts in `pipeline/survey_roofs.py`. The roof at the south bank yard includes the monitor walls, so `src/city.js` skips the corresponding generic mesh. Check the north recess and three east terraces at Min Kao from above and the three window projections from the street. Keep the Council Place link below both adjoining sheds. Leave the low strip west of the Student Union ridge uncovered. Run `node --test test/roofProfiles.test.js` after a bake.

The `well` entry for Min Kao cuts an open mechanical well through every roof plane and through the cap in `src/kaoWalls.js`. `src/roofProfiles.js` draws its floor, deck, grille, ribbed units and fan banks from those numbers, and `survey_roofs.py` samples the same ones. Keep the grille open: about half the returns pass through it. Compare from (-392, 130, 425) looking down.

Keep Min Kao's equipment on its own mesh. The yard is split by triangle for culling, which drops the per-unit ranges. The block exporter and Explorer read those ranges from the finished mesh to separate the equipment from the roof.

Min Kao's round corner is in `src/kaoDrum.js`: the five-story drum, its roof terrace with umbrellas, and the glass stair tower with its open crown. Its circles, tops and part heights are repeated in `KAO_CORNER` in `pipeline/survey_roofs.py`, so change both. `src/city.js` skips the two generic parts, which stay in `city.dat` for heights, walking and GIS. The umbrellas pass for parked cars in the aerial. Keep their seven entries in `EDGES` in `pipeline/parking.py`. Compare from above and from the Cumberland Avenue corner, and run `node --test test/kaoDrum.test.js`.

The brick walls are in `src/kaoWalls.js`, in the roof frame of `src/roofProfiles.json`. It draws the main block, auditorium, four terraces, the link to the Dougherty building, window stacks, Middle Way entrance and skybridge. `kaoWing` names the six generic parts it replaces. They stay in `city.dat`, so keep the outline there and in `MAIN`, `HALL`, `TERRACES` and `LINK` the same. The link is repeated as `KAO_LINK` in `pipeline/survey_roofs.py`.

The sign, lantern piers, entrance steps, walls, paved terrace and planting are in `src/kaoGrounds.js`. The terrain grid is too coarse for the steps and the terrace wall, so `src/kaoGround.js` lowers it below them and corrects the walking and top surface heights to match. The terrace and low roofs are listed there too, for the surface grid, the drawing and the barriers. `tools/gis.mjs` swaps the detected crowns on the site for `KAO_TREES`. Keep the three walk cells below the skybridge open in `kao_walk`. Its paving, lawn and beds are the last ten rows of `ground` in `pipeline/traced.json`. After moving a wall, stair or terrace, run `node pipeline/2g_walk.mjs` and `node tools/gis.mjs`, then `node --test test/kaoGrounds.test.js`. Compare the sign from (-364, 392) and the bank from Cumberland Avenue.

## Neyland Parking Garage G10

`src/g10.js` builds the structure above and below the sloping top deck, including the longitudinal split and the west pedestrian bridge. Evaluate both elevations at the slot. Interpolating across it would tilt the entire river aisle. The west approach falls from the street to the bridge. Give it two short walking segments so that its slope can reverse at the joint. The apron, bridge and two rails use the same endpoints as `g10Walk()`. Keep the landing clear of parked cars. The generic wall pass in `src/garages.js` must skip G10 too. Keep the original southern continuation free of generated rooftop equipment. The change of footprint would otherwise populate it with new units.

The [G10 survey and cameras](../references/roof-tiers.md#neyland-parking-garage-g10) cover both ends. The anchor keeps the southern turn in a6. `coversG10` removes the duplicate distant box after the seeded choices so its neighbours keep their original colours and materials.

## Claxton Hall

`src/claxton.js` builds `claxton_hall` as a named landmark in block x6. The lower gable wing, dormers, cross gable, low side roof, link, taller wings, chamfered entrance bay and rear well use the local frame in `src/roofSections.json`. `section` in `src/roofSections.js` follows the transverse profile along either axis. Keep the four `roofUnit` ranges on this mesh so converters can separate them from the tiled slopes and the membrane strips.

At Claxton, `connectedTrim` joins continuous ridges and eaves and leaves out the gable edges where adjoining sections meet. Duplicate trim can disappear during Blender import, so compare the imported triangle count with the GLB as well as checking the silhouette.

The [court and dormer comparisons](../references/university.md#claxton-hall-and-the-education-wings) include repeatable camera positions. `src/tailgates.js` keeps the entrance approach clear and accounts for the two places where the new plan changes a random draw. See the [incremental bake](../pipeline/README.md#claxton-immaculate-conception-and-the-radius-pool-deck) for ground contact, GIS and parking checks.

For a standalone Blender scene outside the sixteen downtown blocks, run `node tools/export.mjs claxton-hall -759,803,-660,903 --density 20 --ground 2048 --out out/claxton`.

## Walters and Green Magnet

Keep the [survey frames](../references/school-terrace.md) in `src/schoolRoofs.js` aligned with the generic walls. In `src/city.js`, suppress the two Walters plant proxies and procedural equipment on both schools. The levels refer to the membrane. Preserve both surveyed slopes and the play yard notch at Green Magnet. Export y5 and f1 with the school parts and roof meshes together.

Walters has 19 replaceable casings. Each `roofUnit` range includes its own folded cap. Keep the parapet, curbs and the pair of long ducts in the permanent roof geometry. Check the ranges in `test/schoolTerrace.test.js` before regenerating Explorer scenery.

### Calhoun’s on the River

Keep the named d5 mesh in `src/calhouns.js` aligned with the [survey and camera notes](../references/riverfront.md#calhouns-on-the-river-b0175-volunteer-landing). Skip both generic parts in `src/city.js` and retain their collision rings. Check the riverbank adjustment in `src/world.js` against the pier line from the water. Regenerate the lower deck and railings with `node pipeline/2g_walk.mjs` after edits. The balcony is above the enclosed dining room and has no public approach in the model.
