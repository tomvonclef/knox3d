# Riverfront visibility

The viewer uses seven existing opaque boxes to hide distant meshes. Each box supplies its own dimensions to the visibility test. The position, normal, color and material buffers of all three meshes matched [cd42498](https://github.com/tomvonclef/knox3d/commit/cd424983a9070bbe92b127abcbc38a482fb5634e) byte for byte.

- At Calhoun’s, the two enclosed sections and the opaque backing of the dining room leave the west deck, balcony and gaps between piers open.
- At the City County Building, the garage backing sits behind the concrete screen. The office block ends below the river terrace.
- At Neyland Stadium, only the two sideline towers block views. The bowl, arches and open steelwork supply no spans.

## Low quality at 480 × 300

Each pair used the same Chromium session, parked cars, camera and lighting. The first render omitted the 28 new spans and kept all existing visibility checks. The second included the new spans.

| Camera | Draw calls before → after | Triangles before → after | Changed pixels |
| --- | ---: | ---: | ---: |
| Calhoun’s from the river | 466 → 374 | 3,805,776 → 3,439,294 | 13 |
| Calhoun’s by the piers | 569 → 280 | 4,469,320 → 2,657,957 | 0 |
| City County river terrace | 450 → 398 | 3,786,213 → 3,491,348 | 0 |
| City County garage | 519 → 139 | 4,453,578 → 1,411,090 | 0 |
| Neyland west sidewalk | 481 → 178 | 4,705,635 → 1,586,861 | 20 |
| Neyland east sidewalk | 139 → 113 | 1,454,785 → 1,345,152 | 71 |
| Neyland field facing east | 454 → 310 | 4,344,808 → 2,996,449 | 0 |

Of 41 pairs, 35 needed fewer draws and six stayed level. The river views of Calhoun’s and the City County terrace still exceed the 340-call street target. The sample favors nearby buildings that fill the frame. It cannot predict citywide frame rates.

Twenty-three pairs matched exactly. Ten differed by at most one level per color channel. The remaining eight had a total of 154 pixels that differed by more than two levels. These were specks at the frame edges on Neyland brick and City County concrete. Rays through each of those pixels hit the solid wall within 30 m. The closest skipped bounding box along those rays in a separate scene check was over 160 m away. No opening or shadow disappeared in the comparisons.

## Repeat the checks

Run `node --test test/riverfrontVisibility.test.js test/visibility.test.js test/facadeVisibility.test.js`. Compare the following views against the baseline, in table order.

```sh
Q=low node tools/photo.mjs out/riverfront_ 480x300 \
  '446.11,8.5,474.25,419,7.8,412@0@33' \
  '420,2.5,430,415,2.7,411@0@60' \
  '312.6,16.95,423.3,328,27.12,337.37@0@46.473' \
  '330.69,8.53,346.44,324.09,10.53,331.87@0@58' \
  '-514.21,26.58,925.37,-501.21,30.58,909.02@0@58' \
  '-315.08,12.25,808.86,-338.01,16.25,810.91@0@58' \
  '-431.2,16,843.3,-352,42,787@0@58'
```

For the two river views and the west sidewalk, move the eye 60 cm to each side, then 3 m toward and away from the target. Check late afternoon and night at the original position. Look away from the wall as a control. Repeat with the scene’s visibility callbacks disabled to check for missing objects and shadows.
