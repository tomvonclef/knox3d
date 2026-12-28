# Landmark visibility at street level

At South College, a building across town can sit behind two neighboring wall sections without fitting behind either section alone. The viewer can now combine the opaque spans already marked on landmarks. It keeps the original test for individual walls, including walls that run past the camera.

## What stays visible

- The combined test uses upright, two-sided walls up to 120 m ahead. Generated city facades keep their original winding. A one-sided face cannot hide a building when seen from behind.
- The spans must overlap across the entire padded box of the distant mesh. Each span must cover the full height of the box and sit closer than its nearest corner. An opening between buildings breaks the cover.
- Meshes that cross the frame edge stay out of the combined test. The viewer still draws hidden objects that can cast visible shadows.
- The wall coordinates come from the existing models. The change adds no geometry, textures or levels of detail and leaves the walking surfaces alone.

## What changed in the viewer

The comparison used parked cars, Low quality and 480 × 300 pixels. Both versions ran in the same Chromium session with the same camera, lighting and scene. The baseline used the visibility code from [2a6d4c1](https://github.com/tomvonclef/knox3d/commit/2a6d4c1).

| View | Draw calls before → after | Triangles before → after | Changed pixels |
| --- | ---: | ---: | ---: |
| Alumni Memorial | 347 → 231 | 3,748,187 → 2,388,122 | 0 |
| South College parking approach | 355 → 315 | 3,701,527 → 3,203,772 | 8 |
| The Hill near Ayres Hall | 344 → 277 | 3,631,131 → 2,863,057 | 46 |
| East Tennessee History Center | 193 → 155 | 2,471,005 → 2,234,413 | 0 |
| Market and Church | 186 → 156 | 2,249,129 → 1,963,349 | 0 |
| Kendrick Place gate | 185 → 175 | 2,652,531 → 2,530,111 | 0 |
| Cumberland Avenue eastbound | 409 → 409 | 3,899,702 → 3,899,702 | 0 |
| Cumberland Avenue westbound | 98 → 98 | 1,086,514 → 1,086,514 | 0 |

The 36 pairs included views selected for likely savings, street and overhead controls, and both directions of travel near Alumni Memorial. Draw calls fell in 28 pairs and stayed the same in eight. Twenty-six pairs matched exactly. Across the other ten pairs, 166 pixels differed by at most two levels per color channel out of 255. This sample favors places with several nearby walls. It does not predict an average frame rate across the city.

At Alumni Memorial, both 60 cm side steps, the 2 m approach and retreat, late afternoon and night all matched pixel for pixel. On Cumberland Avenue, disabling the separate generated facade test raised the eastbound count from 409 to 700. That view still exceeds the 340-call target.

On High at 480 × 320, using [761bd7c](https://github.com/tomvonclef/knox3d/commit/761bd7c69f60cf5da610d722016979b5d92f864f), Alumni Memorial dropped from 377 to 266 calls and from 4,106,918 to 2,795,775 triangles. Every pixel matched. South College dropped from 386 to 349 calls, still above target. Five pixels differed by one level.

## Repeat the comparison

Run the following on both revisions, using separate output folders. Compare decoded pixels at matching cameras. The views follow the order of the table. For timing, alternate versions at a fixed camera after warming up the renderer. Measure the visibility callbacks separately from the time to draw and read back a frame.

```sh
Q=low node tools/photo.mjs out/landmark_ 480x300 \
  "-569.18,20.67,757.41,-559.99,20.67,744.92@0@58" \
  "-454.03,45.89,619.75,-432.39,57.97,569.18@.42@48.2831@-1.5824" \
  "-525.72,46.43,594.03,-507.8,46.43,571.14@0@58" \
  "206.84,37.04,-93.3,204.82,37.04,-97.88@0@58" \
  "248.09,36.55,-64.32,239.48,36.55,-71.45@0@58" \
  "-79.99,34.6,-145.65,-95.64,38,-138.52@.33@69" \
  "-683.45,29.13,478.88,-661.04,29.73,470.29@0@58" \
  "-683.45,29.13,478.88,-705.86,29.73,487.46@0@58"
```
