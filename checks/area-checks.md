# Area check notes

Targeted verification procedures and survey comparisons moved from the main README. See [Checks](../docs/checks.md) for general inspection and export checks.

## Hesler entrance

Compare the day and night views with:

```bash
node tools/photo.mjs out/hesler- 720x540 "-551.66,43.9,633.75,-565.53,44.48,647.53@.42@31" "-551.66,43.9,633.75,-565.53,44.48,647.53@3@31"
```

Check the asymmetric flare and the angled joint with the Circle Drive sidewalk from above with:

```bash
node tools/photo.mjs out/hesler-approach- 720x540 "-553.3,55.8,619.4,-562.15,42,634.72@.32@62"
```

## North stadium ramp, Vision and Dabney–Buehler

The runtime scene and the exported scenes use the sections in `src/surveyProfiles.js`. These override the simplified building parts in the baked map. Raw footprints still describe the earlier massing.

- At Neyland, look south from (−455, 76, 665). The north ramp has two opposing grades near 6.4%, open sides and turning platforms below the stadium canopy. The four levels, lower turns, support spacing and guards are approximations. No access from the street or new navigation link is assumed.
- At Vision on East Hill Avenue, look southeast from (890, 86, −242). The two inclined sections meet a shelf near 50 m and rise to a 74.4 m plateau. The end towers reach about 80 m. Rib and sill spacing and the southeast taper are estimates.
- At Dabney–Buehler, look south from (−460, 126, 410). The north connector rises about 5 m before dropping to a 31.1 m inset between the wings. The game surface follows this roof. The inset has no new pedestrian access.

Heights are meters above the model datum. Run `node --test test/surveyProfiles.test.js` to check the mesh sections and the inset surface. Keep the part selectors in `src/city.js` in sync with the footprints when rebuilding the map.

## State Street and Cooper Street

The Cooper Street lot west of Broadway is open at ground level. Riverview Tower's State Street base reaches 31.7 m above the model datum. The Tennessee Theatre stage house projects about 6.6 m over State Street. Its roof is at 61.3 m and the underside is estimated at 36.9 m, roughly 5.5 m above the roadway. Use `walkAt` under the projection and `surfAt` for its roof. The helpers in `src/stateStreet.js` identify the overhead part and the passage below it.

The 2016 survey resolves three horizontal bands on the base and three vents on the stage roof. Pier spacing, colors and hidden surfaces are approximate. The references for [State Street](../references/gay-street.md#state-street) and [Cooper Street](../references/old-city.md#cooper-street) document the checks. The baked building, surface and navigation data and GIS footprints were patched locally. The city pipeline applies the same footprint corrections before regenerating the land layers. Run `node --test test/stateStreet.test.js` to check the lot, street and tower.

## Civic Auditorium, Volunteer Hall and Exhibition Hall roofs

The Civic Auditorium and Coliseum has a transverse arch above flat side roofs. The 46 m span covers the narrow middle of the building. Eighteen shallow curved bays rise to about 40.35 m above the model datum. The framing above the stage is schematic. The map surface follows the solid roof below those narrow beams. GIS footprints show the flat base and stage sections. Use the rendered model for the curved shell.

The east courtyard of Volunteer Hall is a paved deck at 46.3 m with lower roofs along the south and east sides. The upper wall follows the setback behind them. The east bay of the World's Fair Exhibition Hall reaches 36.8 m above the datum, above the adjacent 31.7 m roof. These roof elevations do not change street navigation.

The city bake calls `pipeline/survey_roofs.py` before writing the surface and parts. Run `node --test test/civicRoof.test.js` for profile and clearance checks and `node tools/gis.mjs` to regenerate the footprints. See the aerial references for the [Civic Auditorium](../references/east-side.md#civic-auditorium-and-coliseum), [Volunteer Hall](../references/university.md#volunteer-hall) and [Exhibition Hall](../references/worlds-fair-park.md#exhibition-hall).

Against the same flagged 1 m cells from revision `4e9c8e1`, the sum of absolute height differences times cell area fell from 7,412 to 716 m³ at the Civic complex (880 cells), 2,511 to 93 m³ at Volunteer Hall (271 cells) and 1,379 to 20 m³ at the Exhibition Hall (223 cells). The comparison uses the mean of the 2014 and 2016 survey tops where they agreed within 2 m. It measures the original problem areas only. A top surface cannot measure enclosed volume under overhangs or open framing.

## Volunteer Hall and World's Fair Exhibition Hall details

`pipeline/survey_roofs.py` sets the street recesses, lower end terraces and roof enclosures around Volunteer Hall's elevated courts. At Exhibition Hall it separates the inclined west roof from the main roof and adjusts the white raised bay. The shared surface grid follows these levels. The GIS export records building footprints and flat part heights, with the inclined roof represented by its low edge.

`src/hallDetail.js` adds the court paving, planting wells, circular center feature, benches, bay windows and gables. It also builds the Exhibition Hall canopy, park entrance glazing, columns, vents, seams and equipment groups, including roof trim on adjacent structures. Colors, concealed elevations, window spacing, planting, furniture and individual mechanical units are estimates. The circular feature's function is unknown. Fine details are visual geometry. They do not add separate walking surfaces or door access.

To check the overhead views, center north-up orthographic cameras on (−847, 377) and (−231, −12) with widths of 130 and 120 meters. For the wider reference images use (−864, 377) at 182 meters and (−245, −45) at 222 meters. Compare against the NAIP references for [Volunteer Hall](../references/university.md#volunteer-hall) and [Exhibition Hall](../references/worlds-fair-park.md#exhibition-hall), allowing for roof displacement in the aerial photos. Run `node --test test/hallDetail.test.js` to check the terraces, court, roof slope, street approaches and geometry.

During the detail pass, a one-meter grid check against the mean of the 2014 and 2016 survey tops reduced mean absolute height differences from about 2.9 to 2.1 m around Volunteer Hall and from 2.0 to 0.7 m around Exhibition Hall. The comparison uses cells where the two surveys agree within 2 m (10,104 and 10,088 cells respectively). The windows include surrounding ground. This checks the general roof massing, not the dimensions of individual facade details. The largest residuals include roof edges and recesses.

For street checks use `tools/photo.mjs` with views `"-827,37,427,-845,56,415@0@76"` and `"-292,18.3,-21,-280,20,-7@0@69"`. Check that the caps sit behind the gables and no generated storefront awning crosses the park entrance.

## Dabney–Buehler roofs and Volunteer Hall west courtyard

Compare the [campus survey](../references/university.md#volunteer-hall) with an archive of 1ce6686. Run `node tools/photo.mjs out/hill_ 660x660` with the cameras below. The figures cover all draw calls and triangles in each view, including the surrounding blocks.

| View | Camera | Before | After |
|---|---|---:|---:|
| Dabney overhead | `-425,261.3,501,-425,44,500.99@.2@45` | 155 / 1,835,039 | 157 / 1,837,789 |
| East gables | `-332,110,545,-428,44,490@.2@48` | 164 / 1,868,187 | 166 / 1,867,941 |
| South return | `-356,83,602,-402,44,538@.2@55` | 216 / 2,327,034 | 218 / 2,330,244 |
| North inlet | `-460,126,410,-432,43,491@.2@53` | 175 / 1,922,705 | 177 / 1,925,455 |
| Volunteer overhead | `-860,263.5,380,-860,68,379.99@.2@45` | 83 / 1,052,072 | 83 / 1,053,760 |
| West courtyard | `-925,108,426,-903,46,382@.2@52` | 112 / 1,397,289 | 112 / 1,397,842 |

Check the west returns at `-909,109,387,-909,46,386.99@.2@45`, the underside at `-908.57,33.37,395.63,-909.1,45.9,386.6@.2@75` and the fan stacks at `-362,62,539,-385,39,537@.2@53`. With wall culling on and off at 480 × 360, no color channel differed by more than 2/255 across the nine views. The shared low quality city and land buffers grew from 563,017,884 to 563,160,966 bytes. Replacing capped fan cylinders and solid louvres with open rims and folded faces reduced the plant mesh from 3,660 to 2,316 triangles.

The two-metre surface grid changes at 1,171 cells at Dabney and 42 at Volunteer. Ground heights, routing costs and walking heights at cell centers are unchanged. Run `node --test test/dabney.test.js test/surveyProfiles.test.js test/volunteerCourt.test.js`.

For the elevation check, compare the highest USGS return in each occupied metre square with the highest static mesh triangle over its center in the low quality viewer. Exclude point and line objects and instanced scenery. Sample at least 1.5 m inside part 82 at Dabney and use the west courtyard rectangle in the [Volunteer notes](../references/university.md#volunteer-hall). Differences over 2 m dropped from 1,844 to 426 of 4,646 cells at Dabney and from 124 to 7 of 124 at Volunteer. This is agreement with the fitting survey. A cell straddling a wall can sample two different roofs.

## Cumberland campus roofs

Compare the [three aerial crops](../references/university.md#taylor-hoskins-and-mossman) with the model before and after the changes to d3b4338. Run `node tools/photo.mjs out/cumberland_ 660x660` with these cameras. Counts include draw calls and triangles for the full view.

| View | Camera | Before | After |
|---|---|---:|---:|
| Hoskins overhead | `-687,183.6,413,-687,46,412.99@.2@45` | 102 / 1,244,625 | 107 / 1,296,598 |
| Taylor overhead | `-835,200.9,475,-835,44,474.99@.2@45` | 93 / 1,103,324 | 95 / 1,097,472 |
| Mossman overhead | `-616,205.1,378,-616,53,377.99@.2@45` | 106 / 1,298,480 | 110 / 1,351,311 |
| Hoskins southeast | `-631,95,472,-687,45,413@.2@57` | 139 / 1,597,657 | 142 / 1,642,410 |
| Taylor southeast | `-753,105,526,-835,43,475@.2@59` | 100 / 1,299,687 | 103 / 1,295,779 |
| Mossman southeast | `-566,110,450,-616,51,378@.2@57` | 156 / 1,827,636 | 160 / 1,882,723 |
| Hoskins northwest | `-720,94,358,-687,46,413@.2@60` | 214 / 2,300,537 | 216 / 2,300,550 |
| Taylor northwest | `-886,94,421,-835,46,475@.2@61` | 230 / 2,413,004 | 232 / 2,410,232 |
| Mossman northwest | `-668,92,316,-616,47,378@.2@59` | 279 / 2,807,711 | 282 / 2,815,005 |

Use the same height comparison as at Dabney, sampling 1.5 m or more inside each base footprint. At Hoskins (part 34) the median absolute difference fell from 0.78 to 0.07 m and the number above 2 m from 233 to 206 of 2,622 cells. At Taylor (part 45) the median fell from 0.74 to 0.05 m and the number above 2 m from 576 to 181 of 3,170 cells. The largest differences concentrate at step edges. This measures fit to the same survey used for modeling. Omit Mossman because it postdates the survey.

The two-metre surface grid changes in 949 cells at Taylor and 1,758 across Hoskins and Mossman. All walking heights at cell centers, ground samples and routing costs are unchanged. Use `node --test test/campusRoofs.test.js test/cumberlandRoofs.test.js test/taylorRoofs.test.js` to check roof heights, separate equipment ranges and repeated or collapsed faces.

In the low quality viewer, unique geometry buffers under the city and land roots rose from 563,160,966 to 563,327,982 bytes. Vertex counts fell from 11,549,334 to 11,542,923. The equipment meshes remain separate so off-camera banks can be culled.

Compare all nine 480 × 360 low quality views with and without wall culling. The largest channel difference was 1 in 255. The existing facade spans end at the revised wall heads. The stepped roofs, open well and drums add no occlusion spans.

### Mossman equipment

Repeat the three Mossman cameras above at 750 × 750, then inspect [the open yard](../references/university.md#mossman-equipment-and-roof-edges) from `-620,109,378,-620,52,377.99@.2@42`, `-607,71,396,-620,51,378@.2@69` and `-632,65,371,-617,51,378@.2@74`. Check the low front channels at `-594,71,419,-613,46,399@.2@67`. Compare with the first pass in 6f3aee8. The yard overhead stayed at 97 calls and increased from 1,159,105 to 1,169,017 triangles. The seven views each added 9,912 triangles with no additional calls. The largest channel change when toggling wall culling was 1 in 255.

The additional detail changed 397 surface cells and left ground, walking heights and routing costs unchanged. A downward ray sees the narrow west pipe near (−629, 377) and the eave trim at (−587, 377) above the coarser grid. The grid represents the yard floor and lower deck at these points. Check the exported block with bounds `-760,288,-536,512` in the stock viewer.

### Mossman street elevations and plant

Compare [the street photographs and aerials](../references/university.md#mossman-equipment-and-roof-edges) at 920 × 690. The street camera positions approximate the photograph metadata. Check the third-floor setback, projecting gable, three tall bays and the clear glass above the arch. Check four large fans and seven open exhaust stacks from above. These figures compare c8a8e62 with the rebuilt building, in calls / triangles.

| View | Camera | Before | Rebuilt |
| --- | --- | ---: | ---: |
| 13th and Cumberland | `-521.54,21.2,428.61,-611.47,36.2,391.28@0.26@46` | 135 / 1,644,943 | 136 / 1,683,266 |
| Front | `-578.43,24.6,436.45,-604.35,38,413.25@0.26@57` | 131 / 1,655,691 | 137 / 1,766,547 |
| Portal | `-599.43,29,427.45,-604.5,33.6,415.48@0.26@56` | 124 / 1,487,189 | 167 / 1,887,270 |
| Above Cumberland | `-579.78,89,463.66,-612.88,42,385.37@0.26@57` | 210 / 2,374,080 | 212 / 2,412,364 |
| Equipment | `-620.46,87,377.72,-620.47,54,377.71@0.26@54` | 121 / 1,511,968 | 123 / 1,549,936 |

The full scene’s geometry buffers grew from 563,327,982 to 565,434,666 bytes. The portal view now reveals more of the surrounding scene after replacing the generic wall spans. Keep occlusion behind opaque panes and away from the entry recess. At 480 × 360 the initial eleven comparisons with wall culling enabled and disabled differed by at most 2 in 255 per channel.

Run `node --test test/mossman.test.js test/cumberlandRoofs.test.js` for entry depth, walking and collision data, opaque spans, equipment openings and triangle checks. The rebuild changes 998 stored surface samples and lowers four ground vertices. Routing costs and stored navigation heights are unchanged. Check the approach at `-563.17,24.8,419.5,-581.4,29,418.74@0.26@63` and the equipment at `-595.81,67,384.66,-621.38,56,378.1@0.26@48`. For the stock viewer export a block with bounds `-736,264,-496,504`.

After grading the steps, regenerate both terrain files with `node tools/gis.mjs --out /tmp/mossman-gis`. Against c8a8e62, the Unity grid changes at x = −572 and −568, z = 416 and 420. The 1009-pixel Unreal terrain changes at 32 samples after interpolation. Decode the two grids using the range in `gis/terrain.json` and check the samples against the ground vertices and `W.groundAt` respectively, within 0.001 m.

## Old City entrances, December 28, 2026

Use the [seven camera views](../references/old-city.md#december-28-entrances) at 1200 × 900 or 900 × 1200 for the portraits. Compare the brick step edges, entrance recesses and light fixtures. The overhead courtyard and reverse patio views check roof contact, tree trunks and the open route beside the rail. The gate must stop a walker without hiding the ramp.

First pass (cbf4f58). At high quality, `tools/photo.mjs` gave these costs against c8a8e62 at 1200 × 900. The oblique garage check looks down the street and exceeds the street-view budget on both revisions.

| View | Calls before | Calls after | Triangles before | Triangles after |
|---|---:|---:|---:|---:|
| Jackson terrace | 146 | 151 | 2,326,487 | 2,347,565 |
| Boyd’s corner | 249 | 253 | 2,958,009 | 2,966,752 |
| Intersection | 335 | 339 | 4,092,175 | 4,100,918 |
| Garage oblique | 410 | 411 | 5,346,161 | 5,348,896 |

The four pub signs now use one draw. No duplicate triangles by position or collapsed faces were found in the three main meshes. Packed vertex and index buffers grew from 341,128 to 441,128 bytes for the pub and from 12,088,328 to 12,276,640 for Regas. The new courtyard takes 525,024 bytes, excluding the separate crowns and the removal of the old generic facade.

At low quality with an 800 px long edge, disabling wall culling changed no pixels in six views. Across Central the same 23 pixels at the left edge (x 0–7, y 382–384) changed on both revisions. The existing Regas wall spans stop short of the gate. Neither the grille nor the round court supplies an occlusion wall.

### Fitted cameras and second pass

Use the original 4a59b63 camera strings in [December 28 entrances](../references/old-city.md#december-28-entrances) for all three revisions. The first pass above used earlier camera estimates. With the new framing, compare at high quality with the long edge at 1,200 pixels. Each cell gives draw calls / triangles. The two portraits use a 900 × 1,200 viewport. The captures use the photo viewer with the viewport reset between orientations.

| Frame | Original c8a8e62 | First pass cbf4f58 | Second pass |
|---|---:|---:|---:|
| 8379 Jackson terrace | 154 / 2,450,325 | 159 / 2,471,403 | 159 / 2,541,771 |
| 8405 Night terrace | 133 / 2,148,491 | 137 / 2,164,331 | 137 / 2,239,861 |
| 8376 Across Central | 334 / 4,611,400 | 338 / 4,625,173 | 339 / 4,731,569 |
| 8378 Corner doors | 234 / 2,737,195 | 238 / 2,745,554 | 237 / 2,846,458 |
| 8377 Intersection | 348 / 4,346,546 | 352 / 4,355,289 | 351 / 4,456,577 |
| 8351 Williams Street | 271 / 3,489,462 | 272 / 3,492,099 | 271 / 3,494,015 |
| 8419 Garage threshold | 226 / 3,026,279 | 227 / 3,028,894 | 226 / 3,030,832 |

The intersection exceeds 340 calls on all three revisions. Retain the fine detail in the master. Check winter branches and the herringbone apron at an oblique angle, both pub returns from across the street and the view up the ramp through the grille. Regenerate the walk data and check the lower pad, the open approaches, barriers and blocked gate independently.

The courtyard, pub and Regas main meshes respectively have 43,742, 21,687 and 114,798 triangles before and after packing. No duplicate faces by position or collapsed faces were found. Packed attribute and index data take 3,298,732, 1,351,602 and 12,407,088 bytes respectively. These figures exclude separate sign and illustration surfaces.

At low quality with the long edge at 800 pixels, toggling wall culling changed no pixels in the five courtyard and Williams frames. In 8378, 17 pixels changed near the left edge with a maximum channel delta of 7/255. In 8377, seven changed with a maximum of 3/255. The counts, bounds and maximum changes match c8a8e62 for both pub views. No new wall spans cover the gate, recesses or glazing.

### Third pass on the seven fixed views

Compare with 4a59b63 using the same positions, targets, rolls, times, fields of view and portrait frames. In IMG_8378, read both side boards at full size and look for a gap at the gable ridge. In IMG_8377, check that the new transformer cans stay on the existing crossarm post. Inspect the boarding and both approaches from above with `199,80,-857,199,24,-856.99@.05@47`. Check the position of the detectable warning relative to the ramp, especially from the reverse pub view.

| Frame | Calls before → after | Triangles before → after |
|---|---:|---:|
| 8379 Jackson terrace | 159 → 160 | 2,541,771 → 2,656,851 |
| 8405 Night terrace | 137 → 138 | 2,239,861 → 2,350,597 |
| 8376 Across Central | 339 → 343 | 4,731,569 → 4,842,441 |
| 8378 Corner doors | 237 → 238 | 2,846,458 → 2,940,272 |
| 8377 Intersection | 351 → 352 | 4,456,577 → 4,555,689 |
| 8351 Williams Street | 271 → 271 | 3,494,015 → 3,500,491 |
| 8419 Garage threshold | 226 → 226 | 3,030,832 → 3,037,308 |

The two wide views of Central exceed the street-view draw target. Keep the separate foliage, visible paint and window detail in the master. In the 800 × 600 low-quality `tools/photo.mjs` checks, the terrace, night entrance and close pub views went from 141 / 2,228,240, 119 / 1,804,108 and 223 / 2,499,695 to 142 / 2,342,612, 120 / 1,914,136 and 224 / 2,593,489 respectively. The low-quality wall-culling checks reproduced the earlier pixel counts and bounds. Five views stayed identical. The two pub views had the same 17 and seven edge changes as before. No wall span crosses the alley opening.

| Main opaque mesh | Triangles before → after | Packed bytes before → after |
|---|---:|---:|
| Court | 43,742 → 93,942 | 3,298,732 → 7,110,268 |
| Pub | 21,687 → 22,524 | 1,351,602 → 1,485,428 |
| Crossing | 3,918 → 8,002 | 257,300 → 470,460 |
| Regas | 114,798 → 117,746 | 12,407,088 → 12,742,192 |

Packing removed no triangles from these four meshes. The position-only audit found no repeated triangles in each mesh. Inspect the pub window paint separately from the sign and illustrated wall textures. On Williams, sight from the alley across the low cap to the far jamb and below the cap into the parapet. The grille stops walking in both directions. Regenerate the walking file for the revised tree, table and chain positions.

### Fourth pass with refined cameras

Use the [refined poses and lighting](../references/old-city.md#seven-camera-refinements) at high quality, with cars enabled and the long edge at 1,200 px. Compare b239c66 and the revised model from the same camera. The two Central views still exceed the 340-call target. Keep the visible detail in the master.

| Photograph | Calls before → after | Triangles before → after |
| --- | ---: | ---: |
| 8379 | 161 → 160 | 2,679,595 → 2,731,625 |
| 8405 | 138 → 138 | 2,285,533 → 2,356,809 |
| 8376 | 342 → 342 | 4,824,716 → 4,911,864 |
| 8378 | 239 → 239 | 2,955,373 → 3,032,333 |
| 8377 | 350 → 350 | 4,537,217 → 4,620,509 |
| 8351 | 270 → 271 | 3,499,705 → 3,516,337 |
| 8419 | 222 → 223 | 2,984,045 → 3,000,677 |

| Opaque mesh | Triangles before → after | Packed bytes before → after |
| --- | ---: | ---: |
| Court | 93,942 → 120,070 | 7,110,268 → 9,108,396 |
| Pub | 22,524 → 35,809 | 1,485,428 → 2,392,354 |
| Crossing | 8,002 → 9,788 | 470,460 → 554,548 |
| Jackson South | 18,739 → 21,475 | 1,890,782 → 2,176,454 |
| Regas | 117,746 → 126,102 | 12,742,192 → 13,679,144 |

No zero-area or repeated position triangles were found within those meshes. A second check in world coordinates found no exact repeats between the four Jackson meshes. The separate balcony buffer stayed at 496 triangles and 54,560 bytes. Inspect the court from above and behind the two trees. Check the step contact and the route around the rail. Check the open space between the pedestrian’s limbs in IMG_8377, the lamp cage in IMG_8378 and the warehouse arches across the street. At the ramp, test the shared partition from both sides and the gate as a walking barrier. Regenerating the walk file twice gave identical bytes.

Disabling wall culling and comparing decoded JPEGs at the same quality left five frames identical. In IMG_8376, 1,442 pixels changed at x 0–32, y 543–640 (maximum channel difference 58/255). In IMG_8377, 251 pixels changed at x 0–16, y 655–679 (maximum 11/255). The baseline also showed differences at these edges. Inspect the far left pub return and the distant lamp when changing occluders. Compression spreads small changes into neighboring pixels. No new wall spans cover the openings.

With stock lighting and the same three 1,200 × 900 cameras, `tools/photo.mjs` recorded 161 / 2,678,873 → 160 / 2,731,625 for the terrace, 239 / 2,954,651 → 239 / 3,031,185 for the corner and 350 / 4,536,495 → 350 / 4,619,361 for the intersection before the last lantern refinement. The fitted report counts above include that refinement. Keep frame order consistent when comparing totals with parked cars enabled.

### Seven individual view checks

Compare 16d1c70 to the revised geometry with the same lens, pose, light and frame size on each side. Use [the individual view notes](../references/old-city.md#individual-view-checks-after-16d1c70) for IMG_8405. The previous geometry was rendered again at the new night pose to keep the rail out of the foreground. The other six use the fourth pass cameras.

Distances below are Euclidean offsets from hand-marked details in the photos, in comparison pixels (1,200 × 900 or 900 × 1,200). These 134 selected features guided the edits. They are approximate and do not measure independent camera accuracy or error across a whole image. The large initial offset in 8379 compares the top of the short right post with the top of the taller photographed one.

| Photo | Points | Median px before → after | Largest px after | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| 8379 | 11 | 24.0 → 4.5 | 16.0 | 160 → 162 | 2,731,625 → 2,999,909 |
| 8405 | 13 | 14.3 → 6.4 | 15.0 | 141 → 141 | 2,441,015 → 2,603,349 |
| 8376 | 26 | 11.3 → 3.5 | 14.3 | 342 → 343 | 4,911,864 → 5,147,036 |
| 8378 | 22 | 14.3 → 2.9 | 20.2 | 239 → 238 | 3,032,333 → 3,257,332 |
| 8377 | 21 | 23.7 → 5.0 | 27.2 | 350 → 349 | 4,620,509 → 4,848,692 |
| 8351 | 22 | 11.2 → 3.7 | 10.6 | 271 → 271 | 3,516,337 → 3,529,765 |
| 8419 | 19 | 21.4 → 1.1 | 14.0 | 223 → 223 | 3,000,677 → 3,013,591 |

Both wide views still exceed the viewer’s 340-call target. The master retains the branches, molded paving, crossing panels and façade details. Compare application reductions from the same poses.

| Opaque mesh | Triangles before → after | Packed bytes before → after |
| --- | ---: | ---: |
| Court | 120,070 → 151,637 | 9,108,396 → 12,337,580 |
| Pub | 35,809 → 45,802 | 2,392,354 → 2,915,112 |
| Crossing with paving and tree | 9,788 → 82,210 | 554,548 → 8,691,828 |
| Jackson South | 21,475 → 25,623 | 2,176,454 → 2,595,658 |
| Regas including Williams walk | 126,102 → 132,610 | 13,679,144 → 14,324,300 |

No zero-area or repeated triangles within those meshes or exact position repeats between the four Jackson meshes after transforming to world coordinates. Balcony glazing stayed at 496 triangles and 54,560 bytes. With wall culling disabled, four decoded images were identical. IMG_8405 differed by one channel level in 16 pixels. IMG_8376 and IMG_8377 had 1,776 and 251 differing pixels confined to the far left (x ≤ 32 and x ≤ 16 respectively). Inspect the distant return at that edge. The new sidewalks and crossings were unaffected.

Check Jackson from above and from the opposite ramp. The pink paving and white border must stop at the curb, with all three yellow panels on the sloping concrete. Check the stair bottom and both edges of the raised curb along Central. Sample the raised walks in the Jackson frame at 0.17 m intervals over −13 ≤ u < −1 and −10 ≤ v < 17. All 2,816 downward rays with walking height at least 1 mm above grade hit the paving mesh. The maximum difference from the walk height was 29.5 mm including the warning studs. Both crossing strips had 288 upward-facing triangles each. Walk regeneration was byte-stable.

The Jackson block export with marks (182,−878 to 225,−833) had 691 paint triangles. Stock Three.js loaded 240,081 triangles including trees without errors or warnings. Check the angled intersection and the warning panels in overhead and reverse views.

With stock lighting, `Q=low` and 800 × 600 frames, `tools/photo.mjs` recorded 330 / 4,047,347 → 329 / 4,277,036 for 8377, 317 / 4,404,912 → 318 / 4,640,838 for 8376 and 103 / 1,595,667 → 104 / 1,827,434 from above (205,46,−856 looking at 205,22.6,−855.95 with 53° vertical field of view). Use that order with cars enabled.

### Jackson railings and Boyd’s planter feet

Use [the December close-ups](../references/old-city.md#individual-view-checks-after-16d1c70). Keep the lens, roll, eye position and lighting from 3f86d2d. Use IMG_8379 to follow each rail behind the front guard. Check three intersections of the sidewalk joints across the width of the frame. In IMG_8376 follow the left and right retaining walls past the upper riser. The three tread ends should be hidden. Verify the closed Central door leaves through the wire guard. Check the folded panels at the lower edge of the metal from both cameras.

The three planter bases were 210, 184 and 107 mm above the old ground samples. The front sidewalk ended before the planter centers. Check all 12 feet per basket against the sloping mesh. The bars now reach 3 mm into the surface. The pub control joints cross multiple strips and remain independent of the divisions needed to shape the ramps.

Run `node --test test/oldCityEntrances.test.js test/crossings.test.js test/covers.test.js`. After changing the grade, run `node pipeline/2k_covers.mjs` on a copy. Compare decoded data. This correction takes only its cover rows inside 194 < x < 206 and −873 < z < −840 to avoid unrelated regeneration elsewhere. The local delta replaces six estimated rows with two. No measured covers listed in `SEEN` are in this rectangle.

On a 0.15 m grid, 5,561 downward rays over raised pavement in the two Jackson rectangles hit pavement. The largest difference from walking height was 26 mm including the raised studs. Across the concrete at the stair foot the maximum was 6.1 mm, including the inset cuts. The line from (−6.02, 11.05) to (−6.08, 7.6) in the court frame clears the nearest barrier by 0.71 m or more. Check Central separately from (8.94, −1.63) via (6.97, −2.57) and (4.37, −2.78) to (4.63, 0.18). Minimum clearance along this route was 0.77 m.

| Mesh | Packed triangles before → after | Packed bytes before → after |
| --- | ---: | ---: |
| Jackson court | 151,637 → 151,745 | 12,337,580 → 12,382,556 |
| Pub | 45,802 → 45,802 | 2,915,112 → 2,915,112 |
| Crossing and sidewalk | 82,210 → 84,524 | 8,691,828 → 8,877,780 |

The opaque meshes had no zero-area triangles, repeated faces or exact duplicates across the three meshes in world coordinates. Before refreshing the generated cover list, culling on and off produced identical decoded images for 8378 and 8379. Sixteen pixels in 8405 changed by one level. The two wider frames had small differences at the left edge, 1,724 pixels at x ≤ 64 for 8376 and 251 at x ≤ 16 for 8377. The doors, railings, steps and planters stayed visible.

After the local cover refresh, the five high-quality frames used these draw calls and triangles. All cameras are unchanged from 3f86d2d.

| Photo | Calls before → after | Triangles before → after |
| --- | ---: | ---: |
| 8379 | 162 → 162 | 2,999,909 → 3,005,539 |
| 8405 | 141 → 141 | 2,603,349 → 2,606,675 |
| 8376 | 343 → 343 | 5,147,036 → 5,152,676 |
| 8378 | 238 → 238 | 3,257,332 → 3,265,142 |
| 8377 | 349 → 349 | 4,848,692 → 4,856,896 |

From the stock viewer, `Q=low` at 800 × 600, compare 8379, 8376 and the overhead view (195.7,32,−856.3 looking at 195.7,23,−856.4 at 65°) in that order. Calls stayed at 144, 318 and 100. Triangles changed from 2,686,424 to 2,691,250, 4,639,722 to 4,644,558 and 1,915,449 to 1,920,285. At (194.1,32,−876) look down to the north and verify the open stair between the two walls. After merging the Mossman plaza, regenerate the walking file twice and verify that both entrance decks and both sets of rails are present.

### Old City tile review

Use the same seven December 28 cameras as d7bdc67. Compare 16 tile pairs per view with [the tile procedure](../docs/photo-comparison.md#check-all-sixteen-tiles). In the pub close-up follow the Central inscription from B1 to B2 and the Jackson inscription from B3 to B4. A ray across either field must meet just one surface at the same depth as the red brick. Check the post feet in row D, the garage grille across row C and the Williams lamp at the left balcony. Keep all source photos private.

Opaque model buffers before and after this pass, packed with `packTriangles`. No collapsed or repeated triangle in the six checked meshes. The main increase comes from winter branches, ground cover and fixtures. Keep the side shoots open at both ends and share the four inscriptions and panels at the pub in one draw. The posts, thresholds, lamp hardware and sloped roof lights also affect adjacent cameras. Check the wire guards and the route around the chair stack after rebuilding the walking data.

| Mesh | Triangles | Packed bytes |
| --- | ---: | ---: |
| Boyd’s | 45,802 → 58,037 | 2,915,112 → 3,715,014 |
| Courtyard | 151,745 → 212,359 | 12,382,556 → 16,787,832 |
| Jackson and Central | 84,524 → 89,974 | 8,877,780 → 9,184,096 |
| South warehouses | 25,623 → 28,535 | 2,595,658 → 2,798,458 |
| Regas | 132,610 → 135,208 | 14,324,300 → 14,572,628 |
| Paving before batching | 21,142 → 22,384 | 1,491,072 → 1,551,148 |

With the Coliseum aerial update integrated, the following stock `tools/photo.mjs` checks used `Q=low` at 800 × 600 and 600 × 800. The first column of each pair is d7bdc67. This comparison includes changes to other buildings and background objects in 8e0ff78. The Central overhead view looks from (194.1,32,−876) to (194.1,23,−876.1) with a 65° vertical field. The intersection exceeds the 340-call street target. The full-detail Central and intersection views are also expensive. Retain their source geometry for offline comparison.

| View | Calls | Triangles |
| --- | ---: | ---: |
| 8379 | 144 → 144 | 2,691,250 → 2,841,335 |
| 8405 | 121 → 121 | 2,147,844 → 2,280,399 |
| 8376 | 318 → 321 | 4,644,076 → 4,805,650 |
| 8377 | 330 → 346 | 4,262,194 → 4,606,082 |
| 8378 | 224 → 227 | 2,918,981 → 3,070,521 |
| 8351 | 261 → 261 | 3,304,851 → 3,297,107 |
| 8419 | 213 → 213 | 2,800,485 → 2,791,812 |
| Central overhead | 97 → 97 | 1,840,867 → 1,980,917 |

At 5b67a32 the five close views were identical with wall culling on and off. In 8376 three pixels varied by more than 35 channel levels at the left edge. The largest difference in 8377 was 11. After integration, compare the diagonal road seal at the bottom of 8376 for texture aliasing. Both runs of `pipeline/2g_walk.mjs` must agree, with the court and Coliseum decks and rails present. The merged city uses the latest aerial building records and the existing Old City cover list.

The full-detail Central and intersection views still exceed both street targets after the merge. Keep the observed winter branches and foreground fixtures in the master. The five opaque landmark meshes shared no exact triangles in world coordinates at viewer precision. The pavement close-ups exposed two texture issues. Centering the asphalt noise on the local road removed diagonal bands, and filtering one layer of aggregate on the courtyard removed bright speckles. Recheck row C in 8379 and row D in 8376.

### Old City lighting, upper floors and Williams entrance

Compare with 55798ea in the same seven [December cameras](../references/old-city.md#december-28-entrances). The five opaque meshes below had no repeated positional triangles and no triangle dropped during packing. These counts exclude separate sign textures and their transparent meshes.

| Mesh | Triangles | Packed bytes |
| --- | ---: | ---: |
| Boyd’s | 58,037 → 58,537 | 3,715,014 → 3,758,158 |
| Cream corner and balcony | 4,465 → 11,629 | 444,870 → 1,042,590 |
| Courtyard | 212,359 → 206,684 | 16,787,832 → 16,615,836 |
| South warehouses | 28,535 → 29,233 | 2,798,458 → 2,834,574 |
| Regas | 135,208 → 136,716 | 14,572,628 → 14,694,204 |

Stock `tools/photo.mjs` with `Q=low` at 800 × 600 for the landscape group and 600 × 800 for Williams. No additional draw calls. The balcony rings, shutter slats and arch heads add geometry to the intersection view. The full-detail street views still exceed the app targets.

| View | Calls | Triangles |
| --- | ---: | ---: |
| 8379 | 144 → 144 | 2,841,335 → 2,834,187 |
| 8405 | 121 → 121 | 2,280,399 → 2,272,065 |
| 8376 | 321 → 321 | 4,805,650 → 4,804,112 |
| 8377 | 346 → 346 | 4,606,082 → 4,612,907 |
| 8378 | 227 → 227 | 3,070,521 → 3,070,434 |
| 8351 | 261 → 261 | 3,297,107 → 3,300,111 |
| 8419 | 213 → 213 | 2,791,812 → 2,794,472 |

Compare the high quality renders at a 1,200 px long edge with wall culling enabled and disabled. The five close views gave identical decoded images. The largest channel change in 8377 was 11. In 8376 only three pixels changed by over 35, at x = 10–19 on row 623, the same left-edge discrepancy as before. No new opening or shadow disappeared. The soffit and trim add no opaque culling spans. The printed flag is a single two-sided sheet.

The Williams gate test casts rays at (745, 566) and (746, 568). The first hits the pier near y = 33.42 m and the second clears it. In daylight, compare the ramp patch at x = 503–617 and y = 904–937 in 8351. Mean grayscale after smoothing at σ = 4 px changed from 81.7 to 32.7 against 28.8 in the photo. The two night reports differ in sky settings as well as local illumination. Keep these private photo checks separate from the stock cost measurements.
