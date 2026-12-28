# Visibility around five downtown buildings

The viewer can now skip meshes behind 22 more opaque walls. The five landmark meshes have the same positions, normals, colors and material attributes as [1de68c9](https://github.com/tomvonclef/knox3d/commit/1de68c9c23375a3ecfc61222adb9b2378d3ad47f). Walking surfaces and collision data are unchanged.

| Building | Spans | What limits the coverage |
| --- | ---: | --- |
| Sterchi Lofts | 4 | The solid box ends before the north court, gate and open galleries. |
| Riverview Tower | 6 | The straight walls stop below the first terrace. The curved ends and balconies have no spans. |
| John J. Duncan Federal Building | 2 | Only the straight rear walls qualify. The curved arcade stays open. |
| The Holston | 4 | Each span follows the wall behind the windows and balconies. |
| Farragut Hotel | 6 | Two street fronts, the east end and three separate wing ends leave both light courts open. |

## Browser comparisons

Each pair used parked cars, Low quality and a 480 × 300 viewport in Chromium. The baseline kept all previous visibility checks and omitted the five new sets of spans. The second render enabled them in the same scene. These views favor large nearby walls, so the savings depend on the camera.

| View | Draw calls before → after | Triangles before → after | Changed pixels |
| --- | ---: | ---: | ---: |
| Sterchi north wall | 430 → 184 | 3,291,072 → 1,909,228 | 0 |
| Riverview angled wall | 396 → 184 | 4,158,836 → 2,068,128 | 19 |
| Duncan rear corner | 274 → 175 | 2,949,003 → 2,150,325 | 0 |
| Holston street front | 246 → 135 | 2,497,405 → 1,903,043 | 0 |
| Farragut east approach | 419 → 309 | 4,792,724 → 4,015,229 | 0 |
| Sterchi north court | 296 → 202 | 3,599,823 → 2,570,174 | 0 |

Across 40 pairs, 35 views needed fewer draw calls and five stayed level. The wide river views of Calhoun’s and the City County Building stayed at 374 and 398 calls. Three of the five downtown close-ups in the table started above the 340-call target. All five finished below it.

Thirty pairs matched pixel for pixel. Three differed by at most one level per color channel. In the other seven pairs, 79 pixels differed by more than two levels. All were near the frame edges. Rays through those pixels hit the Riverview, Holston or Farragut walls within 18 m. In a separate check of the scene bounds, the closest skipped meshes along those rays were more than 220 m away. The comparisons showed no missing openings or shadows.

## Repeat the checks

Run `node --test test/downtownVisibility.test.js test/visibility.test.js test/facadeVisibility.test.js test/sterchiCourt.test.js`. The landmark tests cast short rays at the ends and middle of each span at three heights. They also check views through openings and past the first setback.

Use these cameras in table order on the baseline and the updated model.

```sh
Q=low node tools/photo.mjs out/downtown_ 480x300 \
  '42.23,25.41,-648.6,52.54,27.01,-633.84@0@58' \
  '472.79,25.41,124.86,456.23,27.01,117.81@0@58' \
  '82.22,34.18,78.63,65.85,35.78,86.11@0@58' \
  '240.92,37.59,-160.97,233.59,39.19,-177.4@0@58' \
  '334.3,32.69,-229.02,317.87,34.29,-221.69@0@58' \
  '67.5,24.7,-667.3,42.93,21.02,-650.09@0@62'
```

Move the eye 2 m toward and away from each of the first five targets. Check the original positions again in late afternoon and at night. Compare grazing views and both sides of the buildings with wall culling disabled to catch missing objects or shadows.
