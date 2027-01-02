# Old City camera registration

For the latest poses see [the twelve-view comparison](../references/old-city-angles.md) and [selected cameras](camera-registration/recommended.json). The seven-view experiment below remains reproducible with its original marks.

The [December 28 views](../references/old-city/jackson-and-central.md#december-28-entrances) contain both surveying problems and model errors. To separate them, keep the model at `10576af` and compare camera changes on the same 115 observations. The coordinates below are estimates from the owner's upright comparison images and model ray hits. Obvious wrong-surface hits were excluded. All photographs and rendered comparisons stay private.

## Repeat the landmark test

```sh
marks=checks/camera-registration/8378.json
node tools/fit-camera.mjs "$marks" > /tmp/pub-fit.json
previous=$(node -p "require('./$marks').previousCamera")
node tools/fit-camera.mjs --score "$marks" "$previous" > /tmp/pub-previous.json
node -e 'const r = require("/tmp/pub-fit.json"); console.table(r.candidates.map(({mode,score,shiftMeters,verticalFov})=>({mode,score,shiftMeters,verticalFov})))'
```

Each file uses the earlier rough pose as `camera`. The previous report's camera is metadata for scoring separately. The [automatic solver](../docs/photo-comparison/fitting-a-camera.md#decide-which-camera-parameters-the-landmarks-support) predicts each omitted feature from the remaining fit features. The 34 check observations play no part in that selection. Compare the RMS of their projected offsets at width 1,280. Line samples measure perpendicular distance only.

| View | Fit / check | Rough | Auto | Mode selected | Previous report |
|---|---:|---:|---:|---|---:|
| [8351 Williams](camera-registration/8351.json) | 13 / 5 | 4.95 | 4.95 | Start | 5.06 |
| [8376 Across Central](camera-registration/8376.json) | 11 / 6 | 6.43 | 3.45 | Pose | 4.52 |
| [8377 Intersection](camera-registration/8377.json) | 10 / 5 | 7.04 | 3.41 | Pose | 5.80 |
| [8378 Pub doors](camera-registration/8378.json) | 16 / 6 | 3.69 | 3.70 | Rotation | 2.42 |
| [8379 Courtyard](camera-registration/8379.json) | 12 / 3 | 13.55 | 7.90 | Rotation | 3.80 |
| [8405 Night](camera-registration/8405.json) | 9 / 4 | 9.88 | 6.11 | Pose and lens | 7.04 |
| [8419 Garage](camera-registration/8419.json) | 10 / 5 | 11.25 | 7.10 | Pose | 7.06 |
| **Pooled RMS** | **81 / 34** | **8.18** | **5.21** | | **5.27** |

The automatic fits improve five rough starts. Compared with the previous report the pooled difference is small, the median grows from 3.29 to 4.05 px and fewer image edges agree in all seven frames. Keep both starting poses for diagnosis.

For 8378 an unrestricted pose and lens fit moved the eye 3.80 m. The fit RMS fell from 56.67 to 17.62 px, yet the check RMS jumped from 3.69 to 8.28 px. Withholding the warehouse as one feature exposed the conflict. At the previous pose the largest fit error is 146.7 px. Verify the window correspondences, depth and geometry before moving the pub or camera to match the warehouse.

## Repeat the fine adjustment

Start from each previous report camera with the [depth and edge procedure](../docs/photo-comparison/fitting-a-camera.md#fine-adjustment-using-depth-and-real-image-edges). These measurements used full-frame JPEG captures at quality 96 under the private report's overcast and night lighting. Default weather, compression and different model revisions can change edge scores. Compare only like-for-like renders. Edge percentages count matches in both directions over the entire frame. The table shows selected trials, including rejected ones.

| View | Trial | Check RMS | Edge agreement before → after | Decision |
|---|---|---:|---:|---|
| 8351 | Free lens | 5.16 | 58.65 → 59.90% | Keep previous. Worst check increased. |
| 8376 | Fixed lens with landmarks | 3.78 | 54.01 → 55.06% | Use trial for further comparisons. Median and worst check also fell. |
| 8377 | Fixed lens with landmarks | 3.95 | 51.84 → 50.92% | Keep previous. Reserved tiles also lost support. |
| 8378 | Fixed lens | 2.73 | 47.37 → 47.93% | Keep previous. Door checks worsened. |
| 8379 | Fixed lens | 4.09 | 47.36 → 47.56% | Keep previous. Sill and post checks worsened overall. |
| 8405 | Free lens | 7.57 | 37.49 → 37.90% | Keep previous. Check the porthole separately from lamp glow. |
| 8419 | Free lens | 6.66 | 53.70 → 57.20% | Keep previous. Median error grew from 1.11 to 3.83 px while the distant ramp improved. |

For a new 8376 comparison use the following camera on **both** model versions. Its eye moved 6.2 cm. The worst of six checks fell from 8.60 to 6.59 px. Preserve the previous camera for historical comparisons.

```sh
node tools/photo.mjs /tmp/central- 1200x900 '204.796444875,24.923458652,-885.330949399,191.193140426,29.576139470,-865.764842466@4@57.488683600@0.445401919'
```

The checks informed the final comparison choices and some features informed earlier modeling. None of these cameras meets the [independent calibration test](../docs/modeling-workflow.md#matching-a-place-to-a-photograph). Small pixel distances alone cannot establish where the photographer stood.

## Joint camera and landmark test

Repeat this test with [the multi-view guide](../docs/photo-comparison/fitting-a-camera.md#solve-overlapping-photographs-together) and [coordinate manifest](camera-registration/multiview.json). The December 29 run used model `70ecaef`, the 8376 camera recommended above and the previous report cameras for the other six views. Keep these as the starting set.

The owner's seven December 28 photographs yield 97 observations of 43 shared features. Five images are linked around Jackson and Central, two through the Williams garage. The two areas have no shared rays. Use the recorded lens equivalents above and 80 manually marked upright segments. The 25 soft XYZ anchors are estimates from the model. Their 5–55 cm scales describe allowed movement, not survey precision. Pixel pairs are in the 1,200 × 900 or 900 × 1,200 comparison copies. Exclude the reader in 8351 and roof vent in 8379 because corresponding features serve as checks in another frame. Exclude the suspended bulbs in 8405 because their depths are uncertain.

The solver uses 34 withheld model observations and 20 additional pairs of manual photo marks for evaluation. The pair errors measure distance to the reciprocal epipolar lines without using model coordinates. All errors are pixels at width 1,280. The comparison uses the original, unmoved model coordinates even when the bundle estimates new positions for the shared landmarks.

| Solution | Model check RMS | Median | Worst | Pair median | Pair RMS |
|---|---:|---:|---:|---:|---:|
| Starting cameras | 5.17 | 3.37 | 15.64 | 5.82 | 14.64 |
| Separate fits with lines and lens priors | 5.36 | 3.71 | 11.44 | 6.37 | 13.15 |
| Joint geometry | 7.07 | 4.62 | 19.19 | 3.27 | 16.89 |
| Joint geometry with edges | 5.52 | 3.87 | 13.22 | 5.07 | 16.96 |

Removing the upright constraints gave 7.06 px model check RMS. Locking the lenses to the starting FOV gave 7.52 px. The joint solution relies heavily on the assumed world positions of nearby landmarks. Nine pub tracks still have less than 3° ray separation. The two fence checks have uncertain identities where posts overlap in the wide view. Keep both in the scores. The rear rail end alone went from 49.95 to 59.46 px in the geometric fit.

### Fresh renders

The table compares strong edge agreement in percent. The last column counts tiles where adding edges to the joint fit beat the **starting camera**. All 112 regions were scored. Three had fewer than 100 peaks. The comparison lighting and JPEG quality 96 were held constant for all poses. The edge solver used the decoded starting JPEG and the corresponding uncompressed viewer depth. Default weather and lossless color captures can produce different values.

| View | Start | Joint | Joint with edges | Tiles improved |
|---|---:|---:|---:|---:|
| 8351 Williams | 58.65 | 58.57 | 59.96 | 11 / 15 |
| 8376 Across Central | 55.06 | 49.99 | 55.28 | 5 / 14 |
| 8377 Intersection | 51.84 | 50.72 | 52.82 | 12 / 16 |
| 8378 Pub doors | 47.37 | 42.27 | 46.40 | 10 / 16 |
| 8379 Courtyard | 47.36 | 46.61 | 47.52 | 9 / 16 |
| 8405 Night | 37.49 | 32.80 | 37.06 | 7 / 16 |
| 8419 Garage | 53.70 | 46.56 | 56.12 | 11 / 16 |

For 8377 a third exploratory render with `--edge-weight 30` yielded 52.10% edge agreement. Check RMS fell from 5.80 to 5.14 px and the worst check from 10.51 to 7.21 px. C2 gained 5.79 percentage points at the entrance, while D3 lost 2.00 at the crossing. Seven tiles improved. Use this trial only to inspect the tradeoff.

```sh
node tools/photo.mjs /tmp/central-intersection- 1200x900 '207.790374782,24.577265450,-874.013343706,201.362001516,29.500538524,-838.946490938@0.05@31.935857560@-1.331227345'
```

For 8378 the geometric fit moves the eye 1.46 m. The warehouse row fits better while every entrance check gets worse. At the garage the default edge trial improves the distant ramp crest and worsens the four remaining checks. Retain the earlier cameras until independently measured controls resolve these conflicts. The estimated shared points are diagnostic only.
