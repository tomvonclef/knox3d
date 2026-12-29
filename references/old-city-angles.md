# Twelve views of Jackson, Central and Williams

The owner’s December 28, 2026 photographs extend the [original seven views](old-city.md#december-28-entrances). The local report uses upright copies at 1,200 pixels on the long side for the original seven and 1,024 for the five additions. Photo observations are expressed on the 1,200 pixel render grid. No reference image is distributed.

## What the other angles show

- **IMG_8348 and 8350** look across Williams toward the garage and down the alley. The nearer pole is estimated by intersecting rays about 32° apart. Its base is near (−32.61, −939.84). The secondary pole, attachment across the street, spans, sag and hardware are estimates. Both images show a double yellow line. The alley gate has open pickets and unequal leaves. Its walking barrier stays closed. The dark return covers the existing building at part 973, which still appears too tall. The adjacent steps and interior ramp remain uncertain.
- **IMG_8375** shows four separate pink-framed bays including two doors, a heart bracket, a lamppost and three pairs of upper sashes. The wide IMG_8376 places them beside the courtyard. Use the shop sign and arch sill to check the two views. The depth of the side return, holiday displays, rear rail curves, branches and roof hardware are estimates.
- **IMG_8404** sees the pub’s Jackson wall across the street. The second black circular window projects to about 21.05 m along the wall in 8377 and 21.34 m in 8404. The model uses 21.39 m, well beyond the old 16.62 m opening. The first is at 9.79 m and the arched service recess at 19.17 m. The figures are original simplified drawings. Cars obscure the lower wall.
- **IMG_8406** sees the two tactile fields on different sides of the curb return. Extend the sidewalk around the planter at local (−7.82, 12.98) and turn the ramp toward Central. Intersect the rays through (493, 730) and (347, 715) in the 1,024 × 768 copy with the road to estimate the two iron covers. The night spill, spiral wraps and shop lighting are visual estimates. The opposite buildings are still compressed in this pose.

Earlier public cross-checks include Warren LeMay’s 2022 [crossing arms](https://www.flickr.com/photos/warrenlemay/52489637427/) and [wall return](https://www.flickr.com/photos/warrenlemay/52490594220/) (CC BY-SA 2.0) and Col919’s [Jackson Avenue](https://commons.wikimedia.org/wiki/File:Jackson_Avenue.jpg) (CC BY-SA 4.0). Use them for context on the older layout. The measured image points and December details come from the owner’s photographs.

## Camera trials

Use [twelve.json](../checks/camera-registration/twelve.json) with the [joint fit instructions](../docs/photo-comparison.md) and the model at e54fad3. The original seven start at the previous joint comparison poses. The new views start at preliminary fits. There are 59 shared tracks and 30 paired image checks. The weight-250 trial flagged seven weak tracks. Keep the image files and depth captures local.

```sh
bundle=checks/camera-registration/twelve.json
python3 tools/fit_multiview.py "$bundle" > /tmp/no-edges.json
for weight in 25 80 250
do
  python3 tools/fit_multiview.py "$bundle" --frames private --edge-weight "$weight" > "/tmp/trial-$weight.json"
done
```

[Selected cameras](../checks/camera-registration/recommended.json) are per-view choices. Interpolate in the solver’s pose and log-focal coordinates. Use weight 250 for 8348, 8351, 8375 and 8404, weight 80 for 8350, and 40% of the move toward 80 for 8376. Use half the move toward 250 for 8378, 8379 and 8419. For 8377 take the midpoint of the trials without edges and at weight 250. Keep 8405 fixed. In 8378 forcing the distant sills to agree moved entrance marks by up to 33 pixels. Keep the foreground fit.

The starting fit for 8406 put the eye at y = 23.78 m. Refit with a prior of 24.64 m, roll 0° and vertical field 30.30°. Use points 0, 1, 5, 6, 7, 9 and 10 in the new match file. The selected eye is at y = 24.60 m. Checks used in that refit or to select trials are diagnostic. The 54 reference marks stay at their old world coordinates even when the model changes.

| View | Starting edges % | Camera change only % | Final edges % | Landmark RMS before → after, px | Draw calls before → after | Submitted triangles before → after |
|---|---:|---:|---:|---:|---:|---:|
| 8351 | 56.67 | 59.28 | 57.36 | 5.06 → 5.71 | 272 → 272 | 3547179 → 3543355 |
| 8376 | 52.23 | 52.52 | 51.63 | 3.78 → 4.00 | 349 → 350 | 5354629 → 5371179 |
| 8377 | 51.02 | 52.09 | 53.31 | 5.80 → 5.11 | 367 → 367 | 5186519 → 5203155 |
| 8378 | 44.50 | 44.69 | 44.53 | 2.42 → 2.46 | 241 → 241 | 3427486 → 3442042 |
| 8379 | 33.63 | 33.66 | 36.49 | 3.80 → 4.00 | 161 → 161 | 3144157 → 3151177 |
| 8405 | 37.66 | 37.66 | 38.13 | 7.04 → 7.04 | 140 → 141 | 2729201 → 2794758 |
| 8419 | 53.59 | 57.01 | 57.49 | 7.06 → 6.39 | 225 → 225 | 3050382 → 3046786 |
| 8404 | 12.80 | 13.14 | 22.16 | 30.54 → 30.07 | 198 → 198 | 2400250 → 2412174 |
| 8406 | 10.05 | 18.37 | 27.54 | 61.61 → 58.74 | 220 → 220 | 2905221 → 2923617 |
| 8375 | 20.43 | 22.05 | 29.20 | 15.26 → 12.03 | 177 → 182 | 2936975 → 2943661 |
| 8348 | 39.90 | 42.23 | 43.97 | 3.49 → 4.03 | 426 → 426 | 5682496 → 5678660 |
| 8350 | 16.83 | 19.64 | 26.11 | 7.59 → 8.02 | 296 → 296 | 3888861 → 3885277 |

Landmark RMS at width 1,280 changed from 5.17 to 5.08 px for the original 34 checks and from 19.84 to 18.92 px for all 54. The median over all marks rose from 4.58 to 5.13 px. Paired image RMS fell from 14.18 to 13.13 px. Edge rates compare both ways at 1,200 pixels on the long side with the standard tile scorer. The camera and model gains differ, particularly at the garage. The wide courtyard lost 0.60 percentage points overall.

The last two columns use the same selected camera on each model, high detail and cars, with the viewer’s capture path and matching overcast or night presets. Wall culling on and off produced identical pixels at all twelve final poses. The new openings retain opaque backings or use existing open spans. The separate walk build was unchanged.

| Packed mesh | Triangles before → after | Buffer bytes before → after |
|---|---:|---:|
| Central west | 58537 → 62433 | 3758158 → 4344268 |
| Courtyard | 206684 → 210084 | 16615836 → 16940972 |
| Central east | 10319 → 12239 | 940662 → 1052022 |
| Crossing | 89974 → 90134 | 9182120 → 9189760 |
| Regas and Williams walk | 136716 → 134940 | 14694204 → 14211080 |

The west mesh passed the 16-bit index limit. The packing checks retained the added detail. The wire runs and open gate fit within the former Regas triangle count.
