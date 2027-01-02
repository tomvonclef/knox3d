# What the brick walls hide at the 11th Street stairs

From the lawn beside the [curved stairs](../references/university/cumberland-and-west.md#11th-street-pedestrian-bridge), the viewer used to draw Market Square and First Presbyterian Church behind the brickwork. The bridge still has the same 18,986 source triangles. The viewer can now skip distant meshes hidden by more than one section of wall.

## How the viewer decides

The bridge marks the two long faces of each brick wall in `userData.solidWalls`. Each rectangle stops 3 cm short of the ends, the higher footing and the lower edge of the stone cap. The railings and the gaps between walls supply no cover.

Set `userData.combineWalls` only on opaque walls that block the view from either side. The viewer projects upright panels up to 120 m ahead and checks the entire padded box of each distant mesh against the overlapping spans. Even a narrow gap keeps the mesh in view. It also keeps meshes that cross the frame edge and any that could cast a visible shadow. Tilted panels use the individual wall test.

## Camera checks

The first comparison used [47d3349](https://github.com/tomvonclef/knox3d/commit/47d3349413606e5ab1459f204ed9e7670370c180), parked cars and High quality at 400 × 300. The counts include the shadow map and distant scenery.

| View | Draw calls before → after | Triangles before → after | Changed pixels |
| --- | ---: | ---: | ---: |
| Stair wall at noon | 474 → 278 | 5,295,419 → 3,366,541 | 0 |
| Late afternoon | 512 → 324 | 5,696,695 → 3,863,184 | 0 |
| Night | 450 → 246 | 4,860,415 → 2,764,073 | 1 |
| Closer to the stairs | 473 → 305 | 5,282,377 → 3,630,246 | 0 |
| Farther from the stairs | 477 → 288 | 5,272,117 → 3,421,150 | 3 |
| Looking up from the lawn | 266 → 249 | 3,264,349 → 3,005,304 | 0 |
| South sidewalk | 159 → 159 | 1,888,489 → 1,888,489 | 0 |

Of 14 image pairs, 11 matched exactly. Five pixels across the other three pairs differed by one level out of 255 per affected color channel. The other views included shifts of 60 cm to either side, the reverse direction, the stairs from above, an overview, JFG and the art museum.

After [First Presbyterian Graveyard](https://github.com/tomvonclef/knox3d/commit/6f31c37cc7099064e3c4987c5b989e2e52b5c29f) joined the model, the noon close-up at 960 × 720 took 475 draws and 5,320,703 triangles with the bridge check off. With it on, the same view took 278 draws and 3,366,541 triangles. Every pixel matched.

To repeat the stair checks, run this command on both revisions and compare decoded pixels at each camera. Use separate output folders.

```sh
node tools/photo.mjs out/eleventh_ 400x300 \
  "-477.6,25.5,369,-473,25,364@0@57" \
  "-477.6,25.5,369,-473,25,364@1.15@57" \
  "-477.6,25.5,369,-473,25,364@3@57" \
  "-475.8,25.3,367,-473,25,364@0@57" \
  "-479.4,25.7,371,-473,25,364@0@57" \
  "-473.35,24.84,369.6,-474.1,25.1,364@0@58" \
  "-393.03,14.58,397.29,-442.3,20.73,391.42@0@54.9@-4.72"
```
