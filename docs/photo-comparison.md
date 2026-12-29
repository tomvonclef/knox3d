# Correcting a model against street photographs

These techniques helped most in the [Old City entrance study](../references/old-city.md#december-28-entrances). Use them alongside the [modeling workflow](modeling-workflow.md). The three most useful checks were holding the camera fixed, examining a second angle and enlarging the same small rectangle in both images.

## Keep this guide current

Update this guide whenever you discover a new technique or find a better way to do something. Add new techniques, revise or replace existing advice, and remove techniques that have become less effective. Explain when each technique helps and how to check the result.

## Establish the view before changing the building

1. Start with the original orientation, aspect ratio, lens equivalent and GPS uncertainty. Keep the reported position separate from the fitted eye. A phone fix can land several meters away. Check the eye height against the actual walking surface.
2. Choose recognizable points across the frame and at several depths. Start with measured parapet corners and roof edges. Add jambs, sills and equipment for local diagnosis. Use the apparent extremum of a round eave from that eye. The point on the rim that forms its silhouette changes with the camera.
3. Project the points into the full, uncropped frame. Fit the eye, aim, roll and vertical field of view together. A robust loss such as soft L1 limits the influence of one misidentified point. Keep the solution physically plausible and reserve independent controls for validation.
4. Measure the straight-line distance between each projected and observed point in pixels. Multiply by `1280 / imageWidth` to compare different resolutions. Record both the median and the worst point. At Old City, a median of 14.4 px concealed a 47.5 px discrepancy on one night parapet. The [calibration test](modeling-workflow.md#matching-a-place-to-a-photograph) still applies. Controls used in a fit and estimated details cannot establish independent accuracy.

When returning to a view, copy its exact camera string, viewport, quality and time into every revision. If a new pose looks more convincing, keep the previous one and test the candidate separately. A camera change can move an error from the entrance to the background.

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
- **At night**, compare the same geometry in daylight first. Match the fixtures, cable sag and illuminated surfaces independently. A bright bulb alone leaves the soffit and paving dark. Local coordinates keep the light and surface variation attached to the building.

## Match lettering at reading distance

Measure the board ends, border inset, cap height, baseline and spaces on each wall. A board on a receding wall needs its own local frame. Inspect a common crop at the original aspect ratio and compare a few distinctive letters before adjusting the whole line.

For the pub, the open A, curved M and hooked T made the generic serif visibly wrong. [The pen paths](../src/pubLettering.js) encode widths, curves and stroke weight. [The facade](../src/centralWest.js) places the two inscriptions and round panel in one texture. Check the last letter against nearby lamps and poles at both focal lengths. Test the paths without a system font. Keep original photographs and downloaded artwork outside the repository.

Look for parallax in window displays. The painted tree on Central belongs on the glass. The decorated tree on Jackson has depth behind it. Clear parts of the paint layer must let the geometry show through.

## Repeat and verify

Run the same commands in an archived baseline and the working checkout with separate output folders. These examples use the fitted pub and garage views.

```sh
node tools/photo.mjs /tmp/knox-pub- 1200x900 '207.18333,24.41921,-873.55880,203.64742,25.18474,-841.97171@0.05@12.34016@-0.51075'
node tools/photo.mjs /tmp/knox-garage- 900x1200 '-28.26876,30.40576,-930.50466,-35.26467,32.72377,-925.10915@2.93@71.20304@-0.44633'
node --test test/oldCityEntrances.test.js test/regas.test.js test/crossings.test.js
```

Compare draw calls, triangles and packed buffer sizes. Inspect off-camera runs and duplicate faces. Toggle [wall culling](architecture.md#visibility-and-occlusion-culling) and compare any changed pixels against the baseline. Regenerate the walking file when barriers move. Check the approach, retreat and ground contact independently of the rendered image.

For a private HTML report, keep the old model, previous pass, new render and source photo in the same frame. Apply the same crop to both layers and the marker overlay. Test the divider at 0%, 50% and 100%, on desktop and phone. Compare the embedded camera strings and photo bytes against the previous report, then verify each new image against its render. Label historical control errors with the revision that produced them.
