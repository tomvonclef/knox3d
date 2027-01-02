# Correcting a model against street photographs

These techniques helped most in the [Old City entrance study](../references/old-city/jackson-and-central.md#december-28-entrances). Use them alongside the [modeling workflow](modeling-workflow.md). The three most useful checks were holding the camera fixed, examining a second angle and enlarging the same small rectangle in both images.

## Keep this guide current

Update this guide whenever you discover a new technique or find a better way to do something. Add new techniques, revise or replace existing advice, and remove techniques that have become less effective. Explain when each technique helps and how to check the result.

## Establish the view before changing the building

1. Start with the original orientation, aspect ratio, lens equivalent and GPS uncertainty. Keep the reported position separate from the fitted eye. A phone fix can land several meters away. Check the eye height against the actual walking surface.
2. Choose recognizable points across the frame and at several depths. Start with measured parapet corners and roof edges. Add jambs, sills and equipment for local diagnosis. Use the apparent extremum of a round eave from that eye. The point on the rim that forms its silhouette changes with the camera.
3. Project the points into the full, uncropped frame. [Refine the eye, aim and roll](photo-comparison/fitting-a-camera.md#refine-a-camera-from-matched-points). Start with a known vertical field of view and refine it too if the lens is uncertain and the points span several depths. Keep the solution physically plausible and reserve independent controls for validation.
4. Measure the straight-line distance between each projected and observed point in pixels. Multiply by `1280 / imageWidth` to compare different resolutions. Record both the median and the worst point. At Old City, a median of 14.4 px concealed a 47.5 px discrepancy on one night parapet. The [calibration test](modeling-workflow.md#matching-a-place-to-a-photograph) still applies. Controls used in a fit and estimated details cannot establish independent accuracy.

When returning to a view, copy its exact camera string, viewport, quality and time into every revision. If a new pose looks more convincing, keep the previous one and test the candidate separately. A camera change can move an error from the entrance to the background.

### Check against the phone's sensors

An iPhone photograph records its GPS position, compass heading and gravity. They are independent of every building, so they catch a camera that settled in the wrong place. None is fine enough to refine one: at 1,024 pixels wide, 1° of tilt with the 24 mm lens moves the picture by 12 pixels.

The final cameras of 28 photographs from December 28, 2026 differ from the sensors by this much:

| Sensor | Median difference | Worst | When to distrust it |
|---|---|---|---|
| GPS position | 2.7 m | 15 m | Use the stated error. It covered the difference in 23 of 28 |
| Compass heading | 3°, after removing quarter turns | 11° | 11 of 28 headings were a quarter turn off, so test the fit at 90° either way |
| Gravity, phone held still: pitch, roll | 0.4°, 0.4° | 1.8°, 1.6° | The vector should be within 1% of 1 g long, as in 13 of the 28 |
| Gravity, phone moving: pitch, roll | 1.1°, 1.8° | 6.3°, 5.0° | Always, once the length is over 2% off, as in 9 of the 28 |

Gravity is worth one look per photograph. Here it exposed one bad solution: the roll of IMG_8361 was 1.4° off, and came within 0.2° once the yard was solved again. It also disagreed by 3 to 6° with six other cameras, and in all six the vector was 1 to 12% away from 1 g. Those cameras stand on their matched points.

The vector is tag 8 of the Apple maker note, three signed fractions *x*, *y* and *z*. Pitch is `asin(z / length)`. In the sign of the roll field in `tools/photo.mjs`, roll is `atan2(y, -x)` for a photograph held sideways with orientation 1, and `atan2(-x, -y)` for an upright one. Copies that lost their metadata lose this too, so read the original file.

## Match the light and the season first

Under the wrong light, half of the differences between a photograph and a render aren’t in the model. Before listing any, set the season and the sky with the last fields of the camera string in `tools/photo.mjs`: `...@roll@overcast@exposure@season`. Most winter photographs here need `@1@1@winter`. Then bring the exposure to the photograph’s by comparing the average brightness of the ground and the walls, leaving out the sky. After that, average the same small patch in both images. The ratio of the two colors in linear light tells how far a material is off, and patches of the ground and of white paint show the white balance.

## Solve the camera

Before you fit or correct a camera, read this too:

| File | Covers |
|---|---|
| [Fitting a camera](photo-comparison/fitting-a-camera.md) | `tools/fit-camera.mjs`: marking points, deciding whether to use the result, depth and edge refinement, and solving overlapping photographs together |

## Read the errors in the image

Drag a divider along a recognizable edge, then fade the photo over the model. Check the corners and foreground before judging the center. The following patterns suggest where to investigate first.

| Observation | Check |
|---|---|
| Most edges slide together | Aim, camera position and any crop or rotation applied to the photo |
| Edges diverge toward the sides | Field of view, aspect ratio and lens correction |
| Foreground and distant objects move differently | Eye position, especially height, and each object's depth |
| One facade lines up but the next one turns away | Corner angle, length of the return and setback |
| An opening stays dark after lowering its front wall | Backing walls, adjoining meshes and occlusion spans |
| A detail matches head-on but floats in the reverse view | Grade, local axes, attachments and the actual support surface |

Work from the outline inward. Check roof breaks, floor levels, openings, trim, fittings, paint and light. Track each discrepancy with its frame, evidence, proposed change and a view that could disprove it. Re-render the affected frames and close the item only after examining the result. Record unresolved estimates separately from passing vehicles, people and weather.

## Use a second view to catch convincing mistakes

- **At ground level**, cast a ray through the photographed contact point. Intersect the modeled walking surface or an estimated horizontal plane and check the result against `W.walkAt`. A shallow ray is sensitive to a few centimeters of height error. Inspect the curb from overhead and from the opposite sidewalk. At Jackson the first tactile pad looked plausible in the telephoto frame but landed in the street. The overhead view also revealed the direction its long edge should face.
- **At a roof**, inspect the underside, ridge and supports. The pub fascia hid a narrow gap between the roof sheets. Downward rays at three points along the ridge now check that both slopes meet. See [the entrance tests](../test/oldCityEntrances.test.js).
- **At an opening**, follow the full sightline. On Williams a second layer of alley masonry blocked the sky above the low parapet. Check above and below the cap, then through a grille gap and directly into a slat. Verify the walking barrier separately. See [the Regas tests](../test/regas.test.js).
- **On a small sign**, compare the outer plate and mounting hardware against the wider photo before judging the artwork. In a tight crop, check the gaps between the limbs, the stride and the head separately. A continuous filled outline avoids the swollen joints that overlapping strokes gave the Jackson pedestrian. Inspect it again at street scale. On a curved lamp post, project the plate center and the globe separately. If the plate aligns but the spacing to the lamp is wrong, check the arm’s angle around the post in both views before moving the whole assembly.
- **Where two openings meet**, draw a section using both street frames. Derive both recesses from the same partition and probe each face from its own side. A believable setback in one frame can cut across a ramp in the next.
- **At night**, compare the same geometry in daylight first. Match the fixtures, cable sag and illuminated surfaces independently. A bright bulb alone leaves the soffit and paving dark. Local coordinates keep the light and surface variation attached to the building.

### Measure a correction in the rendered pixels

- Work on one photo at a time, then load the combined model in every overlapping frame. Assign each shared object to one person. Keep a separate baseline render and record each visible feature as three pixel pairs for photo, baseline and revised model. Reread them after integrating other views. A fit on old world coordinates cannot measure a moved railing.
- **At a curb**, fit the gutter and the sidewalk separately. Shallow rays magnify height error. Project both the top and bottom of the curb face before relocating the crossing. Intersect the edges of the painted strips with the actual curb profile. The renderer’s depth offset can draw paint over a warning panel even when the paint geometry lies below it. Render the whole intersection from directly above, then isolate each corner. A stripe across another arm or a triangular hole can be invisible from the photographed approach. Split adjoining strips at the same diagonal points, including their terrain heights. Sample just inside the edges of every triangle against the walk. Inspect both ends at eye level, then recheck the matching photo tiles. Moving a lamp off a ramp can put its shaft in front of the opposite sidewalk even if the shade still fits. Compare downward hits against the walking surface including the slope break at an apron. Sample short profiles across the curb and record both the top edge and the asphalt contact. When comparing to a flat road texture, match its seam to the asphalt contact only.
- **For double yellow lines**, sample red minus blue across both stripes. Average a narrow strip along the road to suppress texture noise. Track both peaks and their midpoint at several distances along the road. Back-project the midpoint onto the road and fit the sideways offset in meters along the street. Check the two peaks separately so a centered pair still has the right spacing.
- **Beneath a planter or post**, compare each actual foot to the topmost opaque surface below it. Probe the center and perimeter, then check whether the points fall inside the sidewalk mesh. At Boyd’s the survey grid returned valid ground heights beyond the old sidewalk boundary, hiding a missing strip of paving. Test the rendered contact from a second camera. Retain the observed curb levels when fitting the grade at the door.
- **At a joint between slabs**, back-project several points on each visible line onto the walk. Fit the shared direction first and preserve unequal spacing where the photo shows it. A curve may require many mesh segments between actual joints. Keep subdivisions independent of visible cuts. Check the line through the entire view, including where two pavement builders meet.
- **For overlapping fences**, mark the caps and feet as pairs. Project the feet to the landing and check the height implied by each cap. Progressively shorter projected posts at similar physical heights reveal a separate run in depth. Verify which rails pass behind the other posts and through the gaps. Check the walking route around the end.
- **At an oblique stair**, mark both ends of each exposed brick edge and the foot of the lowest riser. Distinguish the cap on the upper landing from a separate tread. Intersect the endpoint rays with trial horizontal planes and compare the recovered front lines. Fitting every row to one constant run gave Jackson an extra step and shortened the approach. Inspect both ends in adjoining grid tiles, then use downward rays to compare the actual treads with the walking strips.

- **At a recessed stair**, project the top lip and the bottom riser independently, then trace the two ends of each tread. In the Central view the tread fronts were close but the exposed ends were wrong. The walls on either side continued to the lowest riser. Confirm the section from above and test the clear path between the two guards.
- **At a fixture**, transform the camera ray into the object’s frame and intersect its mounting plane. A 15 cm setback shifted an edge-on mullion by about half a meter along the pub wall. Check depth against the other angle before editing the width. For two views of an isolated cable fitting, use the midpoint of the closest points on the two sightlines as a starting estimate. Reject near-parallel rays or large gaps between them.
- **On a round façade**, intersect rays with the glazing cylinder and plot the azimuths. Check for regular angular steps. At the night courtyard those steps revealed 32 facets and a seam on axis. If the foreground blocks the subject, try an eye constrained to the actual walking area and recheck the field of view, foreground and background together.
- **For small features**, measure the centroid of the bright patch in an isolated lamp box. For a curb lip use the strongest luminance drop across a narrow group of columns. Confirm the chosen edge visually at full resolution. Keep the selection fixed across both renders and note any changed or hidden landmarks.

## Check all sixteen tiles

Divide each matched pair into four rows A–D and four columns 1–4. Use identical integer bounds from the upright frame for both layers. Keep the full camera projection and the same aspect ratio for each crop. In the 1200 × 900 views each tile is 300 × 225. In the portraits it is 225 × 300. Inspect each pair individually, including sky and pavement. Keep a short observation per tile. Name the actual edge or surface and give its expected position where measurable. Express projected points in the original image coordinates.

Render again and revisit each pair. For a quick way to find regressions, compare the strong edges of both revisions to the same photograph. Smooth grayscale at σ 1.55 px, extract local peaks of the Sobel gradient above 8 gray levels per pixel and represent a peak by (x, y, 3 cos 2θ, 3 sin 2θ) where θ is the gradient angle. Count peaks within distance 4 of a peak in the other set, pooling both directions. Find neighbors over the full frame so a tile border cannot delete a match. Suppress rates for sparse tiles. Inspect low or falling agreement visually. Repeated bricks, sky, traffic, foliage, highlights and different shadows can all mislead this check.

If a fine surface texture turns into bands, inspect the same patch from above and near ground level. Center noise coordinates on a nearby world point before scaling to millimeters. Large inputs to the hash in `common.js` can lose precision. On Central the asphalt appeared striped even though the mesh was continuous. Fade detail as the footprint of a pixel approaches the size of the pattern.

Check long lines again across the joins and in the other cameras. On Central the paving cuts continued across the mesh subdivisions, and on Williams the height of the lamp could be checked against the balcony in the tile above the post.

## Match lettering at reading distance

Inspect the sides of the inscription from a grazing view. A visible return or a cast shadow can indicate a board. Mortar joints that continue through the field and border support paint on brick. The owner confirmed that both long inscriptions at Boyd’s are painted on brick. Compare both edges with nearby courses and the cornice in two views. Test the vanishing direction before treating a slope in a single projection as a physical tilt. At Boyd’s the one-view fit put one end of the name 145 mm higher. Keeping both ends at the same world height restores the relationship to the trim. Carry the wall’s local pattern coordinates into the painted area, then probe the face with rays just inside and outside its perimeter to rule out an offset or doubled faces.

Measure the painted or built edges, border inset, cap height, baseline and spaces on each wall. An inscription on a receding wall needs its own local frame. Inspect a common crop at the original aspect ratio and compare a few distinctive letters before adjusting the whole line.

For the pub, the open A, curved M and hooked T made the generic serif visibly wrong. [The pen paths](../src/pubLettering.js) encode widths, curves and stroke weight. [The facade](../src/centralWest.js) places the two inscriptions and round panel in one texture. Check the last letter against nearby lamps and poles at both focal lengths. Test the paths without a system font. Check the lettering both at full sign size and in its street view. Inspect the outline as well as the texture. In IMG_8378 the guitar head extends outside the roundel. Moving only the UV stretched the neck. Project the rim and UV in the same units and test that their radial scales agree. For a sloped awning, keep the board and the artwork on the same transform. Retain real names and marks in the master and keep any game substitutions downstream. Keep original photographs and downloaded artwork outside the repository.

Look for parallax in window displays. The painted tree on Central belongs on the glass. The decorated tree on Jackson has depth behind it. Clear parts of the paint layer must let the geometry show through.

### Read a projecting sign from two directions

Locate the bracket and the center of the face separately in both views. With unit face normal `n` and direction to the eye `v`, a small vertical blade viewed near level has apparent width approximately `f × width × abs(dot(n,v)) / depth` in pixels. At grazing angles the thickness contributes to the silhouette too. Refine by projecting all four corners, including the return. Store one transform for the solid and the printed face. Shoot a short ray back from each corner of the print to check that it is supported.

Check lettering at the actual rendered pixel size before enlarging the crop. An alpha cutoff can erase small letters as the texture shrinks. On an opaque blade, give the lettering the same background and surface response as the blade so filtering preserves partial coverage. On painted windows, keep the clear spaces cut out so the glass shows through. Check a second eye position to distinguish paint that stays on the window from reflections that move with the viewer.

## Check depth and light independently

- At a corner where the background shows through, cast two rays a pixel or two apart. One should hit the intended edge at the expected depth. The other should clear it. This caught a high beam at the Williams garage even though the center of the soffit aligned. For a small lamp, end a test ray just short of the socket to detect a branch hiding it.
- Compare planes at different distances. When a telephoto foreground fits but the backdrop shifts, identify the same bays in wider views and backproject each ray onto the known wall plane. If the inferred offsets disagree or triangulation puts the point behind a camera, check correspondences, focal length and relative camera positions before translating the wall. Save the residual in each view.
- For night lighting, keep the registered frame. Smooth both grayscale copies at σ = 4 px on a 1,200 px long edge and compare mean absolute differences over each tile. Report brightness separately from oriented edge matches. Examine the lamp, the surface it illuminates and the surrounding shadow as separate samples. Note any sky or exposure change because it also affects the score.
- Inspect the first hit and face normal where a reflection is missing. A two-sided horizontal slab can have a downward normal. Check the surface height and orientation together before using the absolute vertical normal. When a sheltered ramp stays pale after shading the concrete, inspect the reflected sky separately and attenuate it by depth under the roof. Verify that the local night lights still reach the slab.

## Repeat and verify

Run the same commands in an archived baseline and the working checkout with separate output folders. These examples use the refined pub and garage views with the viewer’s default weather.

```sh
node tools/photo.mjs /tmp/knox-pub- 1200x900 '206.8683414,24.4250852,-873.2778659,203.5960181,25.196237,-841.6625188@0.05@12.34016@-0.9134168'
node tools/photo.mjs /tmp/knox-garage- 900x1200 '-28.1640379,30.2140177,-930.5478717,-35.1486783,32.6945573,-925.2103463@2.93@70.2670362@-0.626393'
node --test test/oldCityEntrances.test.js test/regas.test.js test/crossings.test.js
```

Compare draw calls, triangles and packed buffer sizes. Inspect off-camera runs and duplicate faces. Toggle [wall culling](architecture/light-and-visibility.md#visibility-and-occlusion-culling) and compare any changed pixels against the baseline. Regenerate the walking file when barriers move. Check the approach, retreat and ground contact independently of the rendered image.

For a private HTML report, keep the old model, previous pass, new render and source photo in the same frame. Apply the same crop to both layers and the marker overlay. Test the divider at 0%, 50% and 100%, on desktop and phone. Compare the embedded camera strings and photo bytes against the previous report, then verify each new image against its render. Label historical control errors with the revision that produced them.
