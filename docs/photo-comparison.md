# Correcting a model against street photographs

These techniques helped most in the [Old City entrance study](../references/old-city.md#december-28-entrances). Use them alongside the [modeling workflow](modeling-workflow.md). The three most useful checks were holding the camera fixed, examining a second angle and enlarging the same small rectangle in both images.

## Keep this guide current

Update this guide whenever you discover a new technique or find a better way to do something. Add new techniques, revise or replace existing advice, and remove techniques that have become less effective. Explain when each technique helps and how to check the result.

## Establish the view before changing the building

1. Start with the original orientation, aspect ratio, lens equivalent and GPS uncertainty. Keep the reported position separate from the fitted eye. A phone fix can land several meters away. Check the eye height against the actual walking surface.
2. Choose recognizable points across the frame and at several depths. Start with measured parapet corners and roof edges. Add jambs, sills and equipment for local diagnosis. Use the apparent extremum of a round eave from that eye. The point on the rim that forms its silhouette changes with the camera.
3. Project the points into the full, uncropped frame. [Refine the eye, aim and roll](#refine-a-camera-from-matched-points). Start with a known vertical field of view and refine it too if the lens is uncertain and the points span several depths. Keep the solution physically plausible and reserve independent controls for validation.
4. Measure the straight-line distance between each projected and observed point in pixels. Multiply by `1280 / imageWidth` to compare different resolutions. Record both the median and the worst point. At Old City, a median of 14.4 px concealed a 47.5 px discrepancy on one night parapet. The [calibration test](modeling-workflow.md#matching-a-place-to-a-photograph) still applies. Controls used in a fit and estimated details cannot establish independent accuracy.

When returning to a view, copy its exact camera string, viewport, quality and time into every revision. If a new pose looks more convincing, keep the previous one and test the candidate separately. A camera change can move an error from the entrance to the background.

### Check against the phone's sensors

An iPhone photograph records its GPS position, compass heading and gravity. They are independent of every building, so they catch a camera that settled in the wrong place. None is fine enough to refine one: at 1,024 pixels wide, 1° of tilt with the 24 mm lens moves the picture by 12 pixels.

The final cameras of 21 photographs from December 28, 2026 differ from the sensors by this much:

| Sensor | Median difference | Worst | When to distrust it |
|---|---|---|---|
| GPS position | 3.4 m | 15 m | Use the stated error. It covered the difference in 19 of 21 |
| Compass heading | 3°, after removing quarter turns | 11° | 10 of 21 headings were a quarter turn off, so test the fit at 90° either way |
| Gravity, phone held still: pitch, roll | 0.3°, 0.4° | 1.2°, 1.6° | The vector should be within 1% of 1 g long, as in 9 of the 21 |
| Gravity, phone moving: pitch, roll | 1.1°, 1.8° | 2.5°, 3.9° | Always, once the length is over 2% off, as in 7 of the 21 |

Gravity is worth one look per photograph. Here it exposed one bad solution: the roll of IMG_8361 was 1.4° off, and came within 0.2° once the yard was solved again. It also disagreed by 3 to 4° with three other cameras, and in all three the vector was 2 to 12% away from 1 g. Those cameras stand on their matched points.

The vector is tag 8 of the Apple maker note, three signed fractions *x*, *y* and *z*. Pitch is `asin(z / length)`. In the sign of the roll field in `tools/photo.mjs`, roll is `atan2(y, -x)` for a photograph held sideways with orientation 1, and `atan2(-x, -y)` for an upright one. Copies that lost their metadata lose this too, so read the original file.

## Match the light and the season first

Under the wrong light, half of the differences between a photograph and a render aren’t in the model. Before listing any, set the season and the sky with the last fields of the camera string in `tools/photo.mjs`: `...@roll@overcast@exposure@season`. Most winter photographs here need `@1@1@winter`. Then bring the exposure to the photograph’s by comparing the average brightness of the ground and the walls, leaving out the sky. After that, average the same small patch in both images. The ratio of the two colors in linear light tells how far a material is off, and patches of the ground and of white paint show the white balance.

## Refine a camera from matched points

Use [fit-camera.mjs](../tools/fit-camera.mjs) when you can recognize the same landmarks in a photograph and a nearby render. A pixel identifies a ray. To recover translation in meters, the script intersects the render ray with the model once and holds that 3D point fixed. A 2D warp can align one flat wall while leaving the eye in the wrong place.

### Try the Old City example

Run from the repository root with the [Playwright and Chromium](exporting.md#export-a-block) installed. Copy [the example](../checks/camera-fit.json) to a private folder for your own matches. The script reads coordinates only.

```sh
node tools/fit-camera.mjs checks/camera-fit.json > /tmp/knox-fit.json
node -e 'const r = require("/tmp/knox-fit.json"); console.log(r.fit, r.check, r.warnings)'
node tools/photo.mjs /tmp/knox-fitted- 1200x900 "$(node -p 'require("/tmp/knox-fit.json").camera')"
```

This is a **synthetic recovery test**. We projected the pub and warehouse hits into a second camera at `207.53,24.31,-873.25,203.58,25.25,-841.96@0.05@12.34016@-0.15` and rounded to whole pixels. With 12 fit points the five held-out errors fell from a median of 20.49 to 0.37 px and a maximum of 37.32 to 0.67 px at width 1280. These numbers measure recovery of a known camera. The [fit to the real photograph](../references/old-city.md#december-28-entrances) has separate uncertainties. Changes to the mesh can change which surfaces the example hits.

### Mark the two frames

- Set `camera` to the starting `tools/photo.mjs` string and `size` to the **render** dimensions in pixels. Use the same model revision and quality (`Q=high` by default). Set `photoSize` if the photograph has different dimensions. Re-render the result at the photo dimensions. The lens model assumes square pixels and a centered principal point. Apply the file’s orientation tag and mark the full upright frame before cropping, stretching or correcting perspective. Use a lens-corrected image for wide-angle distortion.
- Each entry in `points` pairs `"render": [u,v]` with `"photo": [u,v]`, measured from the top left, rightward and downward, in each image's own pixels. Use original image coordinates even when zoomed. Spread points over both axes and include a foreground corner and a distant roof. Avoid moving objects, silhouette tangencies and details you intend to remodel.
- Don't assume a freestanding object is square to the street. A fit in Krutch Park missed the monument by 67 pixels until the pedestal's turn was solved along with the camera. Afterward it was within 9.
- Prefer `"world": [x,y,z]` in Knox3D meters for surveyed points. It takes precedence over `render`. With all world points the script runs in Node without Chromium. Otherwise inspect the returned `mesh`, `distance` in meters and `world` for each ray. A click just outside a corner can hit a warehouse behind it. Glass, alpha cutouts and shader effects can also mislead a mesh intersection. Replace suspect hits with known coordinates or choose clearer features.
- Use `"check": true` for landmarks withheld from fitting. The solver needs at least four other points, six with `"fitFov": true` at the top level. Use more for real photos. Give uncertain fit points a smaller positive `weight` than the default 1. For repeat runs, copy verified `world` values back into the matches so the same controls survive changes to the model.
- At silhouettes inspect `depthEdge`. The picker also probes the four adjacent pixels and flags a missing surface or a range jump larger than both 25 cm and 3%. Set `"expectedMesh": "gable"` (use the actual mesh name) or `"distanceRange": [25,40]` in meters to reject a wrong first hit. A single batched mesh can contain multiple buildings. These are checks on render clicks only.
- Set `"group": "west-curb"` on **every** sample of that feature. Keep a whole feature either in the fit or in the checks. Ungrouped marks each form their own feature. Ten clicks on one curb should carry about the weight of a single distinct feature.
- On a straight edge the along-edge position is ambiguous. Give a point on the photographed line and the line's **normal** in photo pixel axes. Use `"normal": [1,0]` for a vertical jamb, `[0,1]` for a horizontal sill, or `[-dy,dx]` for a run along (dx,dy). The solver uses only the component perpendicular to that line, including for checks and offsets. Keep both axes for corners. Many parallel lines still leave motion along them unconstrained.

### How the refinement works

This is a local perspective-n-point (PnP) refinement. For photo width `W`, height `H` and vertical field of view θ, the focal length in pixels is `f = H / (2 tan(θ/2))`. Transform each world point into camera coordinates `(X,Y,-D)` with positive depth `D`. Its predicted pixel is `(W/2 + f X/D, H/2 − f Y/D)`. Subtract the observed photo pixel and scale by `1280/W` to get the residual vector `r`.

[The solver](../tools/cameraFit.js) estimates how each residual changes with eye XYZ, yaw, pitch, roll and optionally log focal length. It uses analytic derivatives of perspective projection and camera rotation for the Jacobian `J` and a damped least-squares step (Levenberg–Marquardt). After scaling the columns, solve `(Jᵀ A J + λI) Δ = −Jᵀ A r`. For a group of N marks the diagonal weight per coordinate is `weight / (N sqrt(1 + (‖r‖/3)²))`. This soft L1 loss limits the pull of a bad click. A step that lowers the loss reduces damping. A failed step increases damping and retries. The output preserves time of day and the original eye-to-target distance.

### Decide whether to use the result

1. Compare `fit` and `check` separately. Both report unweighted RMS, median and worst error at width 1280. For each point, `offsetPx` gives projected minus observed in **native photo pixels**. A positive first component means the model lands to the right. Check every large residual against both frames, even if the robust fit barely moved.
2. Inspect `warnings`, the recovered eye height and the new render. Points on one plane give weak evidence for how the view changes away from that plane. A narrow spread of depths lets a longer lens compensate for backing away. Try a second plausible starting view with the same frozen points, or fix the lens and add nearby controls. If the eyes disagree or independent errors grow, keep investigating. Convergence alone only says that the local optimizer stopped improving.
3. Apply the [calibration test](modeling-workflow.md#matching-a-place-to-a-photograph) using at least eight independent measured roof corners, each within 3 px at width 1280. The script cannot verify the provenance of a point. Save the accepted camera and use it unchanged for both model revisions.

### Decide which camera parameters the landmarks support

Run `node tools/fit-camera.mjs --auto checks/camera-registration/8378.json`. This also works with `"auto": true` in a matches file. Use at least four fit groups and enough points to solve after removing the largest group.

1. Test the starting view, aim and roll only, then pose including eye translation. With `fitFov` also test pose plus focal length. For each model, withhold each fit group in turn and predict it from the others. Choose the lowest mean of the omitted groups' mean pixel errors. An unstable or rank-deficient fit is excluded. The separate `check` marks never enter this choice. Without auto selection the default remains a direct pose fit, with optional focal length.
2. Read `candidates` and `folds`. Inspect the eye shift relative to the full fit when each group disappears and the spread in vertical FOV. A large shift on removing a distant roof means the position depends heavily on that roof. The `competitive` flag means the gap is within one estimated standard error of the paired group differences. Treat that as a sensitivity check because the training sets overlap.
3. If measured eye or lens information is available, use e.g. `"prior": {"eyeSigma":[0.5,0.15,0.5],"logFocalSigma":0.02}`. These example scales allow more motion along the street than vertically, and about 2% change in focal length. Each supplied parameter adds a quadratic penalty `(3 × change / sigma)²` around the starting value. Omit unknown priors. Recheck with no prior. Rank is checked before applying the penalties.
4. Keep the original rays and hits. Score a different proposal with `node tools/fit-camera.mjs --score matches.json "$trial"`. This projects the same 3D controls without optimizing or picking new surfaces from the trial. After a model change, identify rebuilt corners again to assess the geometry separately.

The [seven frozen Old City examples](../checks/camera-registration.md) include the pub telephoto where fitting everything moved the eye several meters. Wrong background geometry or one mismatched row of windows can pull a camera away from an otherwise well-aligned doorway.

### Fine adjustment using depth and real image edges

Use this **only when the images are already close**, with many edges a few pixels apart. Install NumPy, SciPy and Pillow for [refine_edges.py](../tools/refine_edges.py). Keep photographs and output private. Use the same viewport, camera, time, quality and weather in both renders. This example starts at the previously used Central camera and uses the original upright, uncropped photo.

```sh
marks=checks/camera-registration/8376.json
camera=$(node -p "require('./$marks').previousCamera")
node tools/photo.mjs --depth /tmp/central- 1200x900 "$camera"
python3 tools/refine_edges.py /tmp/central-0 private/8376.jpg --landmarks "$marks" > /tmp/trial.json
trial=$(node -p 'require("/tmp/trial.json").camera')
node tools/fit-camera.mjs --score "$marks" "$camera" > /tmp/baseline-score.json
node tools/fit-camera.mjs --score "$marks" "$trial" > /tmp/trial-score.json
node tools/photo.mjs /tmp/trial- 1200x900 "$trial"
python3 tools/refine_edges.py /tmp/central-0 private/8376.jpg --verify /tmp/trial-0.png
```

- The indexed PNG has a `.camera.json` companion and a top-down `.depth` file of little-endian float32 **inverse axial depth** in reciprocal meters. A zero means no local depth. The photo is oriented and resized to the matching frame. Use native render resolution. Avoid image warps and crops.
- Back-project each strong render edge at its own depth (2–125 m). Match nearby photo edges with similar orientation, ignoring contrast polarity. At each step update correspondences and minimize displacement along photo edge normals. A Gaussian weight suppresses distant matches. A quadratic penalty limits motion. Keep the focal length fixed first. Try `--fit-fov` separately if appropriate.
- Optional `--landmarks` accepts frozen world matches or `fit-camera.mjs` output at capture resolution. It adds grouped, robust point and line constraints with a combined starting weight of one quarter of the edge weight. Check marks are excluded. Compare against an edges-only run. Misplaced features can bias either estimate.
- Tiles A2, B4, C1 and D3 supply no render samples to the update. Their one-way `checkSupport` uses projected original edges and cannot predict new occlusions. Inspect the fresh render with `--verify` for the **bidirectional** whole-frame score described below. Watch for improvements due to brick patterns, lighting or vegetation. Check landmark RMS, median, maximum, near and distant structure separately. Keep the previous view if the evidence conflicts. Selecting on checks consumes their independence. Reserve new surveyed points before claiming calibration.
- Test the solvers with `node --test test/cameraFit.test.js` and `python3 -m unittest discover -s test -p test_refine_edges.py`. The depth test uses a known 10 cm translation at three distances.

### Solve overlapping photographs together

Use [fit_multiview.py](../tools/fit_multiview.py) to **test** whether the images support a common 3D explanation. See [the seven-view experiment](../checks/camera-registration.md#joint-camera-and-landmark-test). These commands require NumPy and SciPy. Image checks also use Pillow.

```sh
bundle=checks/camera-registration/multiview.json
python3 tools/fit_multiview.py "$bundle" > /tmp/joint.json
python3 tools/fit_multiview.py "$bundle" --independent > /tmp/separate.json
python3 tools/fit_multiview.py "$bundle" --fixed-lens > /tmp/fixed.json
python3 tools/fit_multiview.py "$bundle" --no-verticals > /tmp/no-lines.json
```

1. **Get the orientation from lines.** In each upright view mark long plumb edges at several horizontal positions as `verticals` in [x1,y1,x2,y2] pixels. The projection of world up is a homogeneous vanishing point. Measure each segment's cross-track displacement from its predicted direction through the midpoint. This remains finite for a level camera. It constrains pitch and roll. Yaw still needs landmarks or known horizontal directions. Avoid leaning poles and sloping walls.
2. **Use the lens metadata.** Put the EXIF 35 mm equivalent in `mm`. Nominal focal pixels equal `mm × hypot(width,height) / hypot(36,24)`. The solver uses a 3% log focal prior because rounded equivalents, lens corrections and crops introduce uncertainty. It also regularizes around the starting eye (35, 15, 35 cm), angles (about 2°, 2°, 1.1°) and focal length (2%). Those are tuning choices. Use `--fixed-lens` to keep each starting FOV unchanged.
3. **Mark physical correspondences.** Each view points to a frozen `matches` file relative to the bundle. Supply `start` or use its `previousCamera`. A track maps view IDs to pixel pairs or zero-based indices into that file's points. A referenced point is consumed once. Use `omit` for unreliable anchors or marks held back in another photo. Give related tracks a shared `group`. Use the same physical joint or corner, especially on a curved facade. Opposite sides of a round building can show similar doors. A pair of different-looking doorway arrangements can also share a visible post.
4. **Triangulate before fitting.** For a unit sightline d and camera center C the normal projector is `P = I − ddᵀ`. Solve the stacked least-squares equations `P X = P C`. The script reports this first intersection. Rays within 3° of parallel or antiparallel, or intersections behind a camera, require an estimated `anchor` in model meters with a positive `sigma` in meters. Without one the track is rejected. The 3° screen is a warning threshold. Even larger angles can give unreliable depths. A third view well to the side is more useful than another zoom from the same position.
5. **Keep world scale tied down.** Supply fixed model points at different depths and known coordinates for each connected set. The solver minimizes robust reprojection errors while varying camera poses, focal lengths and shared XYZ points. Fixed controls and physical priors keep the solution tied to the map. Unconnected sets cannot constrain one another. The estimated points are diagnostic. Inspect their intersection angles, errors and changes with and without the priors before editing geometry.
6. **Test unseen features.** Reserve separate `checks` with two pixel pairs each. The baseline and one observation ray form a plane through both eyes. Its intersection with the other image is the epipolar line. Measure the perpendicular error both ways and average at width 1280. An error along that line is invisible to this test. Also inspect `frozen` errors against the original unmoved model, the median, RMS and worst pair. A small median can hide a badly aligned foreground fence. Selecting a trial with these checks consumes their independence.

For nearby poses use `--frames private` to include model depth and oriented render edges while still fitting the shared landmarks. For each ID put the upright image in `private/ID.photo.jpg` and capture the exact starting camera and resolution with `node tools/photo.mjs --depth private/ID 1200x900 "$start"` (900x1200 for portraits). Keep the indexed `ID0.png`, `ID0.depth` and `ID0.camera.json` together. The equivalent unindexed filenames also work. The edge step uses eight correspondence updates, each time reducing weighted local equations by QR before the joint solve. The default edge weight is 100 per view. Try a smaller weight if the render suppresses movement supported by the photographs. Repeat the entire solve when changing a weight.

Save three renders per view when the camera and the model both change. Capture the old model at its starting and selected poses, then the new model at the selected pose. Check the pose strings, dimensions and lighting for equality in the last pair. This separates camera gains from model losses. In [the twelve-view test](../references/old-city-angles.md), IMG_8351 gained 2.61 points from the camera and lost 1.92 from the subsequent edits.

When a view along a street gives an implausible eye height, intersect the near curb ray with the graded walk, constrain the camera height relative to local ground and repeat the fit with a short list of landmarks spanning depth. Project the far storefronts separately. If changing the pose to fit a distant facade displaces a well-constrained entrance, inspect the facade from another angle. Report any marks used for trial selection as diagnostics. For planters, compare the rendered paving to walking height at the center and around the entire base, including the downhill edge.

Re-render the selected trial. Measure the full frame and **each tile** with `python3 tools/fit_multiview.py --tiles private/ID.photo.jpg private/ID0.png private/trial0.png`. Each tile's peaks can match across its boundaries. Rates with fewer than 100 peaks are suppressed. Compare losses at doors and curbs with gains on distant buildings. Retain the previous camera if the improvement depends on moving the very feature being checked.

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

Compare draw calls, triangles and packed buffer sizes. Inspect off-camera runs and duplicate faces. Toggle [wall culling](architecture.md#visibility-and-occlusion-culling) and compare any changed pixels against the baseline. Regenerate the walking file when barriers move. Check the approach, retreat and ground contact independently of the rendered image.

For a private HTML report, keep the old model, previous pass, new render and source photo in the same frame. Apply the same crop to both layers and the marker overlay. Test the divider at 0%, 50% and 100%, on desktop and phone. Compare the embedded camera strings and photo bytes against the previous report, then verify each new image against its render. Label historical control errors with the revision that produced them.
