# Fitting a camera

Part of [Correcting a model against street photographs](../photo-comparison.md).

## Refine a camera from matched points

Use [fit-camera.mjs](../../tools/fit-camera.mjs) when you can recognize the same landmarks in a photograph and a nearby render. A pixel identifies a ray. To recover translation in meters, the script intersects the render ray with the model once and holds that 3D point fixed. A 2D warp can align one flat wall while leaving the eye in the wrong place.

### Try the Old City example

Run from the repository root with the [Playwright and Chromium](../exporting.md#export-a-block) installed. Copy [the example](../../checks/camera-fit.json) to a private folder for your own matches. The script reads coordinates only.

```sh
node tools/fit-camera.mjs checks/camera-fit.json > /tmp/knox-fit.json
node -e 'const r = require("/tmp/knox-fit.json"); console.log(r.fit, r.check, r.warnings)'
node tools/photo.mjs /tmp/knox-fitted- 1200x900 "$(node -p 'require("/tmp/knox-fit.json").camera')"
```

This is a **synthetic recovery test**. We projected the pub and warehouse hits into a second camera at `207.53,24.31,-873.25,203.58,25.25,-841.96@0.05@12.34016@-0.15` and rounded to whole pixels. With 12 fit points the five held-out errors fell from a median of 20.49 to 0.37 px and a maximum of 37.32 to 0.67 px at width 1280. These numbers measure recovery of a known camera. The [fit to the real photograph](../../references/old-city/jackson-and-central.md#december-28-entrances) has separate uncertainties. Changes to the mesh can change which surfaces the example hits.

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

[The solver](../../tools/cameraFit.js) estimates how each residual changes with eye XYZ, yaw, pitch, roll and optionally log focal length. It uses analytic derivatives of perspective projection and camera rotation for the Jacobian `J` and a damped least-squares step (Levenberg–Marquardt). After scaling the columns, solve `(Jᵀ A J + λI) Δ = −Jᵀ A r`. For a group of N marks the diagonal weight per coordinate is `weight / (N sqrt(1 + (‖r‖/3)²))`. This soft L1 loss limits the pull of a bad click. A step that lowers the loss reduces damping. A failed step increases damping and retries. The output preserves time of day and the original eye-to-target distance.

### Decide whether to use the result

1. Compare `fit` and `check` separately. Both report unweighted RMS, median and worst error at width 1280. For each point, `offsetPx` gives projected minus observed in **native photo pixels**. A positive first component means the model lands to the right. Check every large residual against both frames, even if the robust fit barely moved.
2. Inspect `warnings`, the recovered eye height and the new render. Points on one plane give weak evidence for how the view changes away from that plane. A narrow spread of depths lets a longer lens compensate for backing away. Try a second plausible starting view with the same frozen points, or fix the lens and add nearby controls. If the eyes disagree or independent errors grow, keep investigating. Convergence alone only says that the local optimizer stopped improving.
3. Apply the [calibration test](../modeling-workflow.md#matching-a-place-to-a-photograph) using at least eight independent measured roof corners, each within 3 px at width 1280. The script cannot verify the provenance of a point. Save the accepted camera and use it unchanged for both model revisions.

### Decide which camera parameters the landmarks support

Run `node tools/fit-camera.mjs --auto checks/camera-registration/8378.json`. This also works with `"auto": true` in a matches file. Use at least four fit groups and enough points to solve after removing the largest group.

1. Test the starting view, aim and roll only, then pose including eye translation. With `fitFov` also test pose plus focal length. For each model, withhold each fit group in turn and predict it from the others. Choose the lowest mean of the omitted groups' mean pixel errors. An unstable or rank-deficient fit is excluded. The separate `check` marks never enter this choice. Without auto selection the default remains a direct pose fit, with optional focal length.
2. Read `candidates` and `folds`. Inspect the eye shift relative to the full fit when each group disappears and the spread in vertical FOV. A large shift on removing a distant roof means the position depends heavily on that roof. The `competitive` flag means the gap is within one estimated standard error of the paired group differences. Treat that as a sensitivity check because the training sets overlap.
3. If measured eye or lens information is available, use e.g. `"prior": {"eyeSigma":[0.5,0.15,0.5],"logFocalSigma":0.02}`. These example scales allow more motion along the street than vertically, and about 2% change in focal length. Each supplied parameter adds a quadratic penalty `(3 × change / sigma)²` around the starting value. Omit unknown priors. Recheck with no prior. Rank is checked before applying the penalties.
4. Keep the original rays and hits. Score a different proposal with `node tools/fit-camera.mjs --score matches.json "$trial"`. This projects the same 3D controls without optimizing or picking new surfaces from the trial. After a model change, identify rebuilt corners again to assess the geometry separately.

The [seven frozen Old City examples](../../checks/camera-registration.md) include the pub telephoto where fitting everything moved the eye several meters. Wrong background geometry or one mismatched row of windows can pull a camera away from an otherwise well-aligned doorway.

### Fine adjustment using depth and real image edges

Use this **only when the images are already close**, with many edges a few pixels apart. Install NumPy, SciPy and Pillow for [refine_edges.py](../../tools/refine_edges.py). Keep photographs and output private. Use the same viewport, camera, time, quality and weather in both renders. This example starts at the previously used Central camera and uses the original upright, uncropped photo.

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

Use [fit_multiview.py](../../tools/fit_multiview.py) to **test** whether the images support a common 3D explanation. See [the seven-view experiment](../../checks/camera-registration.md#joint-camera-and-landmark-test). These commands require NumPy and SciPy. Image checks also use Pillow.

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

Save three renders per view when the camera and the model both change. Capture the old model at its starting and selected poses, then the new model at the selected pose. Check the pose strings, dimensions and lighting for equality in the last pair. This separates camera gains from model losses. In [the twelve-view test](../../references/old-city-angles.md), IMG_8351 gained 2.61 points from the camera and lost 1.92 from the subsequent edits.

When a view along a street gives an implausible eye height, intersect the near curb ray with the graded walk, constrain the camera height relative to local ground and repeat the fit with a short list of landmarks spanning depth. Project the far storefronts separately. If changing the pose to fit a distant facade displaces a well-constrained entrance, inspect the facade from another angle. Report any marks used for trial selection as diagnostics. For planters, compare the rendered paving to walking height at the center and around the entire base, including the downhill edge.

Re-render the selected trial. Measure the full frame and **each tile** with `python3 tools/fit_multiview.py --tiles private/ID.photo.jpg private/ID0.png private/trial0.png`. Each tile's peaks can match across its boundaries. Rates with fewer than 100 peaks are suppressed. Compare losses at doors and curbs with gains on distant buildings. Retain the previous camera if the improvement depends on moving the very feature being checked.
