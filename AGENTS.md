# Working on Knox3D

## Before starting any task

Knox3D is under active development. Other contributors may have updated `main` since the last session. Before reviewing the model, editing files or generating exports, run `git fetch origin main` and `git status --short --branch` in the checkout you will use.

Start from the latest `origin/main`. On a clean `main`, run `git merge --ff-only origin/main`. If the checkout has local work, preserve it and use a fresh worktree based on `origin/main` when needed. Verify that `git merge-base --is-ancestor origin/main HEAD` succeeds before proceeding.

## Working together in the cloud

Codex, Claude Code and Gemini (Google Antigravity) each use a separate cloud workspace. Use GitHub to coordinate because uncommitted work is visible only in its own workspace.

1. Check open GitHub issues and pull requests for overlap. Claim the task in an issue before editing. Record the agent, branch and affected files. Update the issue when the scope changes or you hand off work.
2. Branch from the latest `origin/main`. Use `codex/<task>` for Codex, `claude/<task>` for Claude Code and `gemini/<task>` for Gemini. Push only to your own feature branch. Never push directly to `main` or change another agent's branch.
3. If work overlaps, agree in the issue on file ownership, shared interfaces and merge order before editing the shared parts. For model changes, include the map area and generated data such as `city.dat` and `nav.dat`.
4. Run the relevant project checks. Open a pull request against `main`, link the issue and report the results. Before merging, sync with the latest `origin/main`, preserve all contributors' changes, rerun affected checks and wait for review and any required CI checks.

## Master model and application detail

- Preserve the highest source-supported detail in the master. Model visible recesses, moldings, stairs, handrails and ground connections in three dimensions. Keep the original measurements, colors and image provenance. Distinguish estimates from observed features.
- Apply game-specific triangle, texture and draw-call budgets in the consuming application or an opt-in export preset. Derive reduced meshes from the master and keep the originals available. Keep application-specific reductions reversible.
- Compare reduced views with the full-detail model at the same camera. Test approach and retreat through each detail transition for disappearing objects, holes, altered silhouettes and changes to ground contact. Check walking surfaces and collisions independently.

## Publish after model updates

- Merge validated changes through pull requests into `main` in Knox3D, BikeKnox and patch.gg whenever there is no blocker. Fetch the current remote branch first, respect required reviews and checks, and verify the resulting remote commit. Use a fast-forward for local updates when possible.
- After each Knox3D model update, update both BikeKnox and Sunsphere Siege to the validated model commit and redeploy both. Verify the live builds and report any deployment failure.
- For `tomvonclef/bikeknox`, run the model updater, build and check the ride on desktop and mobile, then run `npm run deploy` and verify the published GitHub Pages assets. A push to main alone leaves Pages unchanged.
- Update `tomvonclef/patch.gg/sunsphere-siege` and refresh the existing public [Sunsphere Siege ChatGPT Site](https://sunsphere-siege.tellastorius.chatgpt.site) using Sites. Preserve its audience, site-specific files and local vendor package name. Compare the vendored source and data to the selected model revision, test and build, publish and confirm the deployment succeeded.

## Working practices

- Update the docs with every commit: check that `README.md`, `CREDITS.md`, `references/` and this file still match what the commit changes, and put the fixes in the same commit.
- After changing the city's look, photograph it (`tools/photo.mjs`) and compare it with a reference photo. After changing `tools/`, export a block and check it (README, "Checks").
- Reference photographs are only looked at. None goes in the repository. Use openly licensed photos, not Google Maps or Street View, whose terms forbid tracing, measuring or modeling from them.
- The code and modeling are CC0, and the map data is ODbL ([LICENSE.md](LICENSE.md)). Add only work that is your own, CC0 or public domain, and credit it in `CREDITS.md`. That file is only for attribution: who made what, and under which license. Links to reference photographs, cameras, measurements and estimates go in [`references/`](references/README.md), in the file for that part of the city. If a new file holds data from OpenStreetMap, list it in `LICENSE.md`.
- Generic storefronts stay blank for the caller's signs. On individually modeled landmarks, reproduce lettering verified in dated photographs when requested. Draw it in code. Keep the photographs and downloaded artwork out of the model.
- Check the Clinch terrace in both directions from the brick corner to the entrance. Keep the walking surface, rails and ticket approach in Knox3D so games share the same boundaries.
- Keep the Sunsphere steel on its fixed survey datum. The third-level entrance in `src/sunsphereEntry.js` has its own walk and rails above the lower promenade. Keep the lower gallery, service rooms and solar canopy in `src/sunsphereBase.js` tied to that entry. Check the gold lettering from the east with the amphitheater on the left. Keep the step edges and landings shared by `court` and `courtWalk` in `src/park.js`. Recheck both heights and regenerate `src/walk.js` after changing the approach.
- The Sunsphere's glass is level rows of four-sided panes, never triangles. The window frames stop at the wide metal cap. Keep the angular divisions in `src/sunsphere.js` in step with the weathering in `src/common.js` (patterns 29 and 30). Check the recessed roof from above as well as the silhouette from the park.
- After moving a footbridge, stair, fence or patio, run `node pipeline/2g_walk.mjs`, which rewrites `src/walk.js`.
- Keep navigation overlays in `src/surveyMap.js` in city meters. Reuse the site outlines and paint callbacks. Check them against the base map at two meters per pixel and run `node --test test/surveyMap.test.js`.
- Share the house mesh through `atchleyHouse(g)` in `src/atchley.js`. Apply the site offset and yaw once. Keep the Atchley roof, walking outline and surface grids together in `src/atchleyPlan.js`. The roof returns are unclassified. Check for duplicates if a new footprint import adds the building near (989, 880).
- For Alumni Memorial, use view 7 for the proportions of the five entrances and view 12 for the depth of the stone and ironwork. The entrance faces north. Its leftmost door in the photograph is east.
- West 5th Avenue uses the 27 deck stations ordered from east to west. Keep the sidewalk, barrier and lighting calculations in `src/fifth.js` in step with that survey profile. Use deck tint −2 for the road surface and keep the regular parking overlay off this span.
- On Henley Street Bridge the masts are part of the parapet mesh so they remain visible from across the river. Keep their night lights in `lampPlan` and their positions in `HENLEY_LAMPS`. The west quay at Volunteer Landing uses local coordinates in `civic.js`. Regenerate the walking fences if its edge moves.
- For Hesler, compare both approaches in view 8 and the stone surround in view 16. Keep the bend beside the stairs in the brick, coping, rail, apron and walking fences. Check the approach from above as well as from the road. Keep full-width paving sections joined across the flare, angle the apron parallel to the curb, and check the full width against the terrain. The shared landmark material adds emission directly. Check the lantern in daylight and at night.

## Spot checks

- Use `--inspect` on each new random pick. Inspect both the normal and reference images for disappearing objects. Investigate grade and triangle flags, then check the contact between each building and the ground from the side and downhill. Look at entrances, adjoining pavement and the exposed foundation. A hidden story on a slope is common. Preserve it when the visible seams agree with the evidence.
- Always search for reference photos. Check the results in `references.json`, then search by building name, old names, intersecting streets and nearby landmarks in Commons and local archives. Check licenses, dates and sight lines. Compare the highest resolution open originals with matching cameras. When views are blocked, record that and cross-check with dated aerials and LiDAR.
- During modeling, occasionally run `node tools/spot.mjs` for a random street or `node tools/spot.mjs --photo` for a calibrated reference. Run the printed camera command. Check both directions on a street and add an overhead view. Look for independent public imagery or survey measurements, noting when you are rechecking the model’s own source. Reconstruct visible features from the highest resolution original data available. Use measured lines, color boundaries and shapes to preserve detail at close range. Record obscured areas and avoid substituting unrelated patterns.
- Review `node tools/spot.mjs --coverage` (or save a clickable map with `node tools/spot.mjs --map > history.html`) and `checks/locations.json`. Log only completed checks. Keep the date, place, inspected X/Z pair (`at`), camera X/Z pair (`eye`), camera string, reverse camera where applicable, source and finding. Where the camera aims short of a distant subject, use the subject’s actual location for `at`. If a street check also examines a nearby site, store the extra X/Z pair in `detail` for proximity filtering. Include residual problems. Append verification to the same entry when returning to a known problem.
- The sampler prefers less visited 512 m districts and skips checked 128 m squares and points within 70 m of a previous camera or subject. The grid covers the full detailed 2,048 m square. Its letters and numbers differ from the 256 m scene names.

## How the code is laid out

- For Market Square culling, the solid spans in `market.js` end inside each shop’s jambs. Check the alleys and the south view from (121, -248) after changing the fronts.
- `candy.js` shares the Candy Factory outline between the shell in `facade.js` and the detailed east side in `civic.js`. Keep the short returns blank behind the glazing. `ballCourts.js` shares the survey axes between the ground paint in `land.js` and the four hoops. `courtGround.js` caps the terrain at the surveyed crossfall. Regenerate both heightmaps with `node tools/gis.mjs` after changing it.
- In `tools/bake.js`, clip elevated ribbons to deck triangles with `deckPaint.js` and pass the atlas axes to `weldBaked` in `tangents.js`. Check bridge paint from above. Validate Southern Station trim for zero normals after changes to the tangent frames. `--cars` uses `parked.js` to settle the city-wide parking layout before assigning each center to one block.
- `facade.js` decides which walls face a street and paints every wall; its `KNOWN` table holds the buildings matched to reference photographs.
- The TVA towers are style 2, window type 1, glass 3 (`tva` in `facade.js`): six panes to a slot, six bays to 52 m, and floors counted down from the coping, 4.12 m each. The two lettered roof signs are in `boards` in `civic.js`. The west tower has the TVA sign above its parapet. The June 2025 view shows UT on the east cabinet. The L&N forecourt rails in this file and the Gay Street Bridge curbs in `bridge.js` feed the walk generator.
- `decks.js` works out the bridge decks: where two join they narrow to meet, no railing crosses a road, and none stands where the ground is as high as the deck.
- `crossover.js` builds the Henley Street Crossover with its canopies, and the hotel, tower and conference center at its ends.
- `courtblock.js` builds the flats at Church and Henley, which are younger than the LiDAR, and the old state supreme court beside them.
- `gaystreet.js` builds the east side of Gay Street across from Krutch Park, the pylons on the park's edge and its pump house. The two-sided Riviera blade and the shop signs use that same street frame. `arcade.js` builds 618 S Gay. In `street.js`, the twin lamps use a station along Gay and a side of the street to identify each post.
- `church.js` builds First Presbyterian Church on State Street and its halls. `back()` is the block above the parkway: its east windows are read off a 2014 skyline photo, its other windows are guesses.
- `freight.js` identifies cars by distance along and across the Gay Street view. In `scenery.js`, keep the seeded car type and tint draws ahead of any local substitution or omission. Recheck the clear track and the edge of the ballast in `land.js` from the 2018 railway camera.
- `depot.js` builds the Southern Railway's station, platform roof, freight office and freight shed, the coaches parked beside them, and the front and silos of the old flour mill on Central Street.
- `garages.js` builds the walls, stair towers and dim insides of the parking garages. Its list has a row of measures for each one, set out along the downtown grid; one without a row gets a mix picked by its place. `city.js` draws their decks, which can come in pieces with ramps between them (`ramps` in `traced.json`, the ninth item of a part in `city.dat`).
- `busstation.js` builds the bus station on Church Avenue in its own axes: the platform and the planted walk over the parkway, the membrane roofs, the hall. The deck heights stand twice, there and under `slabs` in `traced.json`, which gives them to `nav.dat` and lowers the ground under them: change both. Its paving is part of the bridge decks' mesh in `city.js`. Lamps and street furniture along a road under the platform would land on top of it, so `street.js` asks `onStation` first.
- `world.js` levels the ground under James White Parkway at the north edge to the LiDAR beside the decks. The walk grid, the top surface and the parked cars there follow it. Run `node tools/gis.mjs` after changing it.
- `convention.js` builds the Convention Center's glass spine and its front on Henley Street. The hall behind it is parts of `city.dat`, set in `traced.json` so that their front wall stays 45 cm behind this one. From inside the outline, as at (-130, 150), one-sided walls look like a black, kinked canopy: check that a camera is outdoors before you call something a fault.
- `plaza.js` builds what stands at First Tennessee Plaza's foot and on its roof, the stepped Riverview Tower, the yellow building, the hoarding and the car park's wall behind it. First Tennessee Plaza's glass is `facade.js` on three pieces in `traced.json`, one on another: its rows of panes are counted down from the roof (`gt` 1 and 3 there, 1.848 m a row in both files), so that the joint between the pieces never shows. `over` in a `KNOWN` row tells pieces with the same middle apart by their height.
- `hillflats.js` builds the brick flats off Hall of Fame Drive and the open stairs between them, from the parts of wall style 10 in `city.dat`, and the wall and front door of the community building below them.
- Wrap a custom rooftop AC unit in `G.roofUnit(() => { ... })` so games can find its vertices. Keep shared supports and ducts outside the range. In `roofs.js`, mark the corresponding tiled prototypes and give each one a shadow stamp.
- `walk.js` lists the footbridge decks and fences that the baked data leaves out, for walking on and bumping into; `node pipeline/2g_walk.mjs` writes it.
- `land.js` draws the ground from the maps in `public/data`: real edges between road, lot, sidewalk and lawn (`kerb.webp` holds the distance to the road's edge, `land.webp` those to lots and lawns), scanned materials, slab joints, tar, patches, lane paint and parking stalls. `scenery.js` builds the objects, `cars.js` the parked cars (bodies lofted in `carbody.js`, each in a common car paint picked by how light the car is in the aerial photo, or by its color where the photo shows one; `part` shortens and slides any two that would run into each other), `outskirts.js` everything past the edge of the map.
- `world.js` reads the map data and answers for heights. `view.js` holds the renderer, sky, sun, shadows and picture finish. `common.js` holds the mesh builder and the shared surface shaders.
- Give a new building or set piece a `.name` when you add its mesh. The exporter uses it for the node, and keeps anything named and under 260 m whole in one block. Parent each sign face to its named building or sign group so it follows the owner into that block. If a landmark straddles the outer edge of the exported map, set `mesh.userData.exportAnchor` to an interior `[x, z]` point in the desired block, as for Sterchi Lofts in c1.
- `basketball.js` builds the Women's Basketball Hall of Fame, its north stair and hoop, its south terrace and its lettering. Its `hallWalk()` and the `amphitheaterWalk()` function in `places.js` provide the extra walks and rails for `pipeline/2g_walk.mjs`. After changing the seating or the Hall of Fame steps, check the ground corrections in `world.js` and regenerate the GIS exports.
- `burwell.js`, `theatre.js`, `farragut.js` and `holston.js` share the street grid at Gay and Clinch. The theatre blade sits on the Burwell's south pier. Its two faces have opposite normals so both are readable. `signs.js` paints the lettering for these buildings on canvases that the block exporter can keep.
- `jacksonLot.js` uses the Jackson warehouse frame. Keep the stall mask and the vehicle corrections in `pipeline/parking.py` together. Check both rows, all three lamp bases and the entrance with `node --test test/jacksonLot.test.js`.
- East Summit clients can use `belowForecourt(x, z, y, margin)` for a roof raster with coarse edges. Keep the support barriers active underneath and regenerate `src/walk.js` with `node pipeline/2g_walk.mjs` when moving them.
- `eastSummit.js` uses two local frames. Median stations increase east from Willow Avenue, while the forecourt follows the long roof edge. Keep the splitter clear of the right turn and the three support cells closed in `openForecourt`. The open canopy replaces the solid facade at part 767.
- `cumberland.js` measures stations east from James Agee along Cumberland toward Circle Drive. Positive offsets face campus. Keep the asphalt widening and road paint limits in `land.js` aligned with those stations. Mast heights are absolute, in meters.
- `bridge.js` places the piers, arches and lamps along the mapped Henley and Gay Street decks. `railbridge.js` builds the railroad trusses. `flotilla.js` supplies the game-day boats and hulls for the berths in `scenery.js`.
- In `trees.js`, `grow` builds a near and a far form of each tree. Every fourth spray in a broad crown is large, dark and close to the middle, which closes the crown without many triangles. The far form has one plain trunk. Colors follow the summer photographs: about one in ten of the crowns the October aerial caught turning keeps its autumn color. Make color changes after the existing random draws, and compare both forms from the same camera.
- `trees.js` extends the Neyland Drive tree line onto the outer terrain. Use `W.outAt` for the trunks beyond the detailed map. Keep the waterline in `pipeline/1d_rim.py` and `pipeline/3_surround.py` aligned at z = 1216 m.
- `sunsphere.js` builds the Sunsphere; `landmarks.js`, `park.js`, `civic.js`, `stadium.js` and `market.js` the other set pieces.
- `stadium.js` uses field coordinates for the bowl and the open steelwork. `neyland.js` draws the boards and lettering. `neylandRamp.js` shares the ramp dimensions between the mesh, the lower lot in `world.js` and the walking surfaces. Keep the lot at ground level in `W.walkAt` and use the decks in `walk.js` for the ramp above. Regenerate the walk data and GIS heights together after changing the grade.
- `tools/bake.js` uses `material.userData.bakeTop` for the seating and turf at Neyland. Only use it when a vertical line hits the surface once. The field's UVs preserve its local coordinates in meters after the exporter applies the world transform. Check the checkerboards in both the browser and an exported GLB.
- `courtyard.js` builds the City County Building, the curved lobby and the two runs of the lawn wall. The city keeps its mapped outlines. The render uses `omit` on the lobby and `skip` on the tower and podium in `facade.js`. The five trees by the wall are in `trees.js`.
- `portico.js` builds the Main Street entrance and the two levels across West Hill Avenue. The `omit` values for the lobby in `facade.js` are pairs of inclusive vertex indices. List the highest pair first. Keep `countyBridge()` in both the renderer and walk generator so the old sloping deck stays out of both. The steps in `mainSteps.js` meet the upper landing. Check the approach, both levels at the tower and the clearance over West Hill after moving either end.
- `boathouse.js` replaces both the riverside boathouse and its foundation. `tickle.js` draws two faces over the existing engineering building. When adjusting the two track ends at Second Creek in `scenery.js`, check both rail heights against `railbridge.js` and the adjacent pedestrian deck.
- `tickleWalk()` supplies the walk around the raised lawn and the ledge and wall below it. The small trees around that walk use a separate measured tile in `trees.js`. `world.js` keeps the vertical drops out of the bridge interpolation. If the survey fit changes, regenerate both `walk.js` and the GIS terrain and record any changed cells in `pipeline/README.md`.
- `pipeline/parking.py` corrects five vehicle positions and supplies the `omit` list in `cars.dat`. `W.parkingArtifact(x, z)` takes map meters. Use it after assigning cars and tents so a rejected detection cannot change the seeded choices for other spots.
- `tailgates.js` places extra tents, apart from the aerial detections in `scenery.js`. Keep the seeded candidates stable by drawing the angle before testing clearances. Check both ends of the stadium ramp and the river corner of Tickle Engineering.
- `andrewJohnson.js` replaces the four parts of the Andrew Johnson Building with the recessed west front, north atrium, tower and roof terraces. The name and office plaque are on the south end of the Gay Street frontage. The 2010 microwave dishes are absent from the 2025 roof.
- `artMuseum.js` builds the Knoxville Museum of Art, including the recessed entrance and the two garden pergolas. Use `artMuseumWalk()` for the forecourt and garden paths, terrace closure and walls. The six matching tree detections in `trees.js` come from the pergolas.
- `blount.js` uses distinct ridge directions for Blount Mansion and the Craighead-Jackson House. `blountWalk(W)` supplies the garden pickets, the cutout for the basement stair in the rear porch, and approach steps. Keep the shorter upper fields in `jacksonPanels` specific to the pale shutters and door. The visible guard and walk barriers share the six posts in `hillRail`. The blue wayfinding board attaches to the existing pole on State Street.
- In `city.js`, record `facadeWalls` only for the full opaque exterior quads of untransformed city tiles. Preserve the winding. `facadeVisibility.js` uses overlapping projected spans and rejects back faces, gaps and near-clipped quads. Compare both directions on Cumberland at C12 with the facade test disabled when modifying it. Keep the wall fade off for views using this test.
- The viewer uses `visibility.js` to skip static meshes completely hidden by large opaque walls. Give the building mesh `userData.solidWalls` rows of `[x, z, x, z, bottom, top]` in its own frame, using only continuous opaque spans. Check both sides and grazing views, and compare with the callbacks disabled to catch missing shadows.
  - The shadow check extends the camera frustum toward the sun. Keep the two-meter margin for the normal bias and shadow filter, including for grazing sun angles. When one end is behind the near plane, only the remaining full-height span can hide anything. Keep at least 20 cm of clearance.
  - Benchmarks: for a grazing view by JFG (`118,24.48,-754,129,24.28,-741@.1@60`) at 480 × 320, the two visibility checks together reduced draws from 403 to 237 with identical pixels. At low quality with parked cars, the museum entrance view (732 × 441) fell from 372 to 252 draws with identical pixels. For a doorway check (`-451.34,29,26.02,-439,30.2,20.5@0@50`), draws fell from 374 to 170 with matching pixels at 1280 × 854 (at 630 × 420, 23 pixels changed where the distant Church and Henley flats showed through the marble at the right edge).
- `postOffice.js` replaces four parts of the United States Post Office and Court House. Use `postOfficeWalk(W)` for the two stair approaches, sloping lawn, west gate and landings. The geometry and `POST_OFFICE_LAMPS` share mast and lantern coordinates.
- `clinch.js` builds the Clinch Avenue Viaduct over World’s Fair Park. Keep the road surface on the map deck in `city.js`. `clinchDeck` adjusts its bounds and selects the spans that receive custom parapets. Regenerate the walk data after changing `clinchWalk(W)`. Lamp kind 9 is a bulb placed by landmark geometry. When a measured lamp replaces generic twins, the next post stores the number skipped in its sixth field to preserve the banner choices. The local `shore` coordinates follow the map data. `land.js` reserves bit 512 for suppressing parking bays on the drive and deck. Keep the bridge flag (256) intact.
- `bijou.js` builds the Lamar House facing Gay Street, the auditorium, stage house and fire escape. Its x axis runs south along Gay and z goes west up Cumberland. `bijouWalk(W)` provides the railings. Keep the signal, marquee and lamp locations aligned with the widened sidewalk in `curbs.js`. The same measurements feed the pavement shader, road paint and `roadIndex` for street furniture.
- `jfg.js` draws the JFG factory and Jackson Ateliers on either side of State Street. The track-facing roof letters follow the angle of the survey returns on the steel frame. The ad on the building across Jackson is an overlay. Keep its host wall.
- `historyCenter.js` builds the Customs House, light well, Gay Street entrance, Burn Memorial, courtyard fixtures and signals. `gaySouth.js` models both stepped buildings and the planter on Church Avenue. Regenerate the walk data after moving their steps and walls. `roadIndex().mappedEdge` preserves the sequence of generated posts around the city. Use `edge` to check clearances after applying surveyed sidewalks.
- `firstBaptist.js` builds the church and its Main Street lawn. The two flights, intermediate paths and railings come from `firstBaptistWalk(W)`. Keep the six `MAIN_LAMPS` coordinates in sync with the two light arms, gate globes and bronze lamps.
- `bankOfAmerica.js` builds the curved Main Street office block with its open lobby and the retaining walls from `bankOfAmericaWalk(W)`. `embassy.js` builds the hotel on Gay Street with the double-sided blade, rooftop pool and canopy. Keep the canopy piers clear of the globe lamps.
- `sterchi.js` builds Sterchi Lofts, the Cradle of Country Music Park and the Summit Hill crossing. `sterchiWalk(W)` adds the seats, piers and posts. Align the Arts District banner with the lamp in `street.js`. `railwarehouses.js` uses the same axes as JFG. Its `railWarehouseWalk()` adds the shop steps, loading platforms, ramp, mechanical units and barriers. Keep the west wall clear for the JFG lettering.
- `baker.js` builds the federal courthouse around the clock in `civic.js`. The passage through the clock base is 5.64 m wide. `bakerWalk(W)` supplies decks, fences, open gates and bollards. The nine cost cells in `pipeline/2_city.py` must connect the two ends. Keep the roof in the surface raster. Material 24 in `common.js` draws basket weave in local XZ.
- `methodist.js` builds Church Street United Methodist on Henley, including the signal arms, stairways and tapered median. Keep the surveyed bases of the lanterns aligned with `METHODIST_LAMPS` and regenerate `walk.js` after changing the steps or median. The north wing postdates the laser survey.
- `courtLawnWalk(W)` in `civic.js` supplies the approaches to the Old Knox County Courthouse. The Main Street wall runs from the foot of the stairs to the corner pavilion. Keep `COURT_LAMP` and the parking sign on separate posts. The slatted bench stands on the sidewalk side of the wall. `trees.js` uses denser leaf clusters for the four large trees here.
- `stJohns.js` models four parts of the cathedral on Walnut. Both the rose window and the belfry portal use `pointed`. Verify the openings from both reference cameras and with `node --test test/stJohns.test.js`. `stJohnsWalk(W)` defines its ramps, landings and rails. Keep the relocated street trees and grates together in `plants.js`. Replace generic trees and furniture after placement so the random sequence elsewhere stays fixed.
- `duncanSteps.js` lowers ten ground vertices below the curved stair in `duncan.js`. Regenerate the GIS heightmaps if these change. `duncanWalk()` and `ywcaWalk(W)` supply treads and railings for the two blocks. The YMCA label on the YWCA corner sign is a destination.
- `jacksonCrossing.js` shares the four map records for the brick strips, stop bars and replacement signs. Keep the approach posts in `street.js` aligned with those crossings. `southCentral.js` dresses the mapped walls on the east side. `centralWest.js`, `centralCorner.js` and `centralRow.js` build the west side. The five near crooks in the South Central west view belong to `centralRow.js`. Keep their bulb centers in `lampPlan` and preserve both random draws for each retired procedural crook. Update the two walk functions when moving the balcony, tables, sheds or storefronts.
- The old courthouse uses style 0 and the first special ground-floor pattern in `facade.js`. When changing the packed style fields, update the matching arch resolution check in `tools/bake.js`. Verify both wings from the Main Street camera after exporting d4.
- `railwarehouses.js` places the two boards and the pay station by the east driveway. After moving these barriers, regenerate the walk file. The row of pruned trees and the two crooks in `trees.js` and `street.js` sit on the same extension in `curbs.js`. Garage lights run the length of a wall once per visible floor, including levels that first appear on the downhill section.
- Use `walnutWalk(W)` for the sloped lobby approaches on Walnut. `mechanicsWalk()` closes the gap alongside the measured south wall of the bank, which extends beyond its mapped outline. Keep the lamp in `walnut.js` aligned with its entry in `street.js`.
- `marketSquare.js` draws signs, dining-room windows and awnings on the measured fronts in `market.js`. Keep patio rails, entrances and the three Union walk cells in `pipeline/2_city.py` aligned. Rebuild walks after moving tree beds in `plants.js`. The two rows of lamps in `marketGrove.js` share their heights with the night lights. `marketOak.js` distinguishes the photographed trunk from its crown center.
- `fidelity.js`, `millers.js`, `gayUnion.js` and `bliss.js` share a survey frame at Gay and Union. Keep the seven cabinets and the one-way arrows in `unionSignals.js` aligned with the sidewalk rectangles in `curbs.js` and the lamp pairs in `street.js`. After moving the street clock or the Woodruff’s railings, run the walk generator.
- `daylight.js` sets the shopfront behind the mapped awning and supplies two lights to `street.js`. Rebuild the walk file after changing its patio, columns or wall ends. Check the downhill stonework from `17,37.2,-199,1.1,36.65,-201@.42@27`. Keep `land.js` parking lines out of the construction area to the north. The closed Kress parapet in `kress.js` steps up above the three central windows.
- `ayresHall.js`, `austinPeay.js`, `southCollege.js` and `alumni.js` replace the Hill and Middle Drive shells. Keep the posts in `campusLamps.js` paired with their light sources. For South College check views 139 and 141 for the wall anchors and 145 for the two curb returns. Keep the tactile strip flush and the entrance clear between the two middle parking posts. The walkway generators use the same survey stations as the stair meshes. `alumniGround.js` and five South College samples in `world.js` keep terrain below the low landings. Regenerate the walk and GIS rasters after grade changes. `fort.js` draws the eight buildings inside the palisade. Preserve the open east gate and the yard cells in `pipeline/2_city.py`. For local paving use the overlay instructions in `pipeline/README.md`.
- Use `signArrow` from `signs.js` for traffic and wayfinding arrows. Keep the current fill color and supply canvas coordinates. Brick patterns 26–28 in `common.js` are shared with the block exporter. Keep the small-face thresholds in `tools/bake.js` in sync with any new courses.
- `generalBuilding.js` replaces map parts 697 and 698 at 625 Market Street. Keep the four opaque spans behind the recessed doors on the tower mesh alone. The visibility check rejects nonfinite and collapsed walls. Use the Market bases in `curbs.js` and keep the single globes, including the one by the marker, aligned with `generalLamps`. The History Center shares the finial and globe in `fixtures.js`. `krutch.js` shares its 63 deck strips and eight barriers with `krutchWalk`. Regenerate walk geometry and terrain after changes to `krutchGround.js`. The mapped ponds still supply the main water surfaces.
- `CLINCH_REFLECTION` in `clinch.js` shares the two lake piers and paint colors with the viaduct. Check the browser from the Clinch reflecting pool camera in `references/worlds-fair-park.md`. In `city.js` pond coordinates have north-positive Y before rotation. Reject submerged bank shrubs only after their random draws in `trees.js`.
- `tools/water.js` clips pond triangles to each block and cuts the river out of the exported terrain at the viewer’s water level. Keep ripple coordinates in map meters before shifting the mesh to the block center. Check both the a3/a4 and a4/b4 seams. `tools/canopies.js` uses the crossing’s local frame for the screen texture. Keep the transparent sheets parented to the opaque crossover so they export together.
- `tools/city/` converts exported blocks for games that stream them (README, "Stream the city in Babylon Lite"). `src/blockTextures.js` holds the texture layout for both the converter and the games. BikeKnox and Sunsphere Explorer fetch the result with `src/downloadCity.js`, so keep the manifest's fields working for both. After changing the converter, build b3 and check that the Sunsphere still comes out as its own last parts.
- `viewer.js` is the browser version. `tools/` opens the same page with `?view=` to photograph and export it.
- `pipeline/README.md` covers how the map data is made. After running `2_city.py`, run `node tools/gis.mjs` too, and check that no building changed its number: the scenes carry the same ones.

## Matching a place to a photograph

Start from the original file's EXIF latitude and longitude where available. Check the GPS timestamp and use the conversion below. GPS altitude can differ from the height datum of the model. Compare the resulting position with the ground, the relevant deck and clear lines of sight. Refine it using fixed features. Keep the GPS position and the fitted camera separate in the record.

1. **Measure on the LiDAR first**: outline, eaves, ridges, parapets. Work in a frame turned to the building, `u` along its front and `v` across, and read raw points; the 1 m grids blur every edge. For anything built since 2016, use the aerial photo.
2. **Solve the photo's camera** (README, "How a photograph is measured") from eight or more roof corners. Accept it when each lands within 3 pixels in a photo 1280 wide. One corner that won't fit usually means the building changed between the LiDAR flight and the photo: leave it out and look for what changed.
3. **Photograph the model from that camera** with `tools/photo.mjs` (optional roll in degrees after the field of view), before and after, and lay photo, before and after side by side. Take "before" from `git archive HEAD` unpacked in a scratch folder, with its own Vite `cacheDir`. Fix the most glaring difference, and repeat until what's left is weather, season or passing cars.
4. **Look from places the photo doesn't show**: from above, and at 1.7 m from two or three sides.
5. **Compare the cost.** `tools/photo.mjs` prints draw calls and triangles. A street view stays under 340 calls and 5 million triangles.

What goes wrong most often:

- **Colors come out lighter and stronger in the sun than their hex.** Start a third darker and grayer than the photo.
- **Red brick is the exception.** `fired` in `common.js` already turns its hex into a real brick's color, about 40% lighter and more orange, so give it the hex you read off the photo. Walls use it through `facade.js`, hand-built fronts through pattern 16. `facade.js` holds a copy in JavaScript for trim: change both together.
- **Compare at the photo's time of day.** A photo from the east at dawn shows sunlit walls that stand in shade in our midday, and no wall color can make up for that. The exposure, the lift in the shadows by day and the color of the sky's light are in `view.js`, the sun's in `LOOK` in `common.js`. After changing any of them, look at midday, late sun, dusk, night and sunrise.
- **Wall tops, piers and brackets poke through a sloping roof**, which shows only from above. Stop them 10 cm under its plane.
- **Two faces in one plane flicker.** Keep them 2 cm apart.
- **A `KNOWN` row finds its building by the average of the outline's corners**, not by the center of its area.
- **`nav.dat` follows the map's outline**, not the wings traced under `parts` in `traced.json`. Where the traced wings are the whole building, give the entry `"fit":1` and they become its outline. Where the walls stand well inside the outline, such as under wide eaves, trace it under `outlines`. Commit the new `nav.dat` with `city.dat`, and list the cells that changed for whoever routes crowds over it.
- **Rerunning `2e_cars.py` moves cars all over the city.** Copy only the block you meant to change into the committed `cars.dat`. Do the same with `2f_ground.py` and its images.
- **OpenStreetMap can be ahead of every photo.** `building=construction` is modeled as if finished, with a guessed height. Take stories and materials from the city's planning case.

## Map coordinates

One unit is one meter. `x` runs east, `z` runs **south**, `y` runs up. The detailed map is the square from -1024 to 1024 on both axes.

### Exact conversion

The map's frame is UTM zone 17N on NAD83 (`EPSG:26917`), moved so that easting 236623, northing 3983755 is the origin:

```
x = easting - 236623
z = 3983755 - northing
y = elevation - 247.72      (metres, NAVD88; y = 0 is the river's surface)
```

```python
from pyproj import Transformer
to_utm = Transformer.from_crs(4326, 26917, always_xy=True)   # takes longitude first
e, n = to_utm.transform(lon, lat); x, z = e - 236623, 3983755 - n
```

The pipeline keeps this origin in `frame.json` in its work folder. `pipeline/osm.py` applies it to every OpenStreetMap node.

### Without pyproj

Good to 0.13 m anywhere on the map:

```
a = lat - 35.9627,  b = lon + 83.9205
x = -0.30 +  3324.35 a + 90206.6 b
z = -0.33 - 110959.0 a +  2702.6 b
```

```
lat = 35.9627  - 9.0043e-6 (z + 0.33) + 2.6977e-7 (x + 0.30)
lon = -83.9205 + 3.3183e-7 (z + 0.33) + 1.10757e-5 (x + 0.30)
```

Check a conversion against the Sunsphere: 35.96172, -83.92329 is x -255.2, z 100.9.

### Directions

`-z` is grid north, which sits 1.72° west of true north here. For a photo's compass bearing, use `grid = true + 1.72`. Then, with `grid` in radians:

- direction: `dx = sin(grid)`, `dz = -cos(grid)`

Downtown's streets are turned off the grid, so take a street's or building's angle from `city.dat`, never from the axes.

### Heights and grids

Ask `src/world.js` for heights instead of reading the data files:

- `W.groundAt(x, z)`: bare ground
- `W.surfAt(x, z)`: the top of whatever is there, roofs and bridge decks included
- `W.walkAt(x, z)`: where a person walks. On a bridge open to walkers, that is the deck. Anywhere closed to them (`W.cost0` is 0 there, such as buildings and the Henley Street Bridge) it is the ground underneath, so use `surfAt` for those decks

Row 0, column 0 of every grid and map image is the north-west corner, `(-1024, -1024)`. To find a pixel, use `column = (x + 1024) / size` and `row = (z + 1024) / size`:

| File in `public/data` | Meters per cell |
|---|---|
| `kerb.webp`, `land.webp` | 0.5 |
| `kind.webp`, `tone.webp` | 1 |
| `mini.webp`, `shade.webp`, `surf.dat` | 2 |
| `ground.dat` (values sit on the cell corners, 513 a side), `nav.dat` | 4 |

`far.webp`, `far.dat`, `farb.dat` and `farbr.dat` cover the land outside the square and have their own scales: see `pipeline/3_surround.py`. `rim.dat` is the ground from 1,024 to 1,216 m out: 305 × 305 heights, 8 m apart, `v / 100 - 20`, from `pipeline/1d_rim.py`. For a height that may lie outside the square call `W.outAt(x, z)`: it equals `groundAt` inside and meets it at the edge. `groundAt` holds on to the edge's own height.
