# Rooftop comparisons

Compare the [survey and overhead notes](../references/roof-layouts.md) with the viewer at high quality. The original is an archive of 3c1fc9c. The revised run includes the Southern Depot update in bedd532. That separate update can also affect views toward the depot. Use `node tools/photo.mjs out/roofs_ 760x570` followed by any of the cameras below. Values are draw calls and submitted triangles, including scenery beyond the roof.

| View | Camera | Before | After |
|---|---|---:|---:|
| Former City Hall | `-222,139,-315,-222,48,-315.01@.15@49` | 94 / 1,241,734 | 95 / 1,237,787 |
| Former City Hall from southeast | `-188,67,-282,-223,49,-317@.35@47` | 153 / 1,866,350 | 156 / 1,874,070 |
| First Tennessee Plaza | `386,224,35,386,127,34.99@.12@44` | 177 / 2,115,591 | 177 / 2,108,698 |
| First Tennessee Plaza from southeast | `422,150,73,385,130,35@.5@50` | 461 / 4,594,411 | 464 / 4,588,905 |
| Stokely Management Center | `-790,147,697,-790,61,696.99@.15@51` | 85 / 1,003,034 | 85 / 999,114 |
| Stokely from southwest | `-838,76,728,-790,63,697@.32@50` | 732 / 6,349,449 | 734 / 6,341,004 |
| Arnstein Building | `101,128,-192,101,68,-192.01@.3@43` | 134 / 1,939,091 | 136 / 1,937,274 |
| Depot area | `264,90,-937,264,37,-937.01@.25@55` | 110 / 1,627,552 | 114 / 1,626,082 |
| Gay Street | `5,94,-638,5,38,-638.01@.25@48` | 100 / 1,700,174 | 102 / 1,696,781 |
| City Hall entrance | `-230,38.5,-269,-229,48,-296@.1@57` | 148 / 2,182,099 | 151 / 2,189,771 |
| Plaza from Gay Street | `345,34,58,386,100,38@.3@68` | 110 / 1,166,096 | 111 / 1,153,737 |
| Massey Hall | `-1003,143,719,-1003,56,718.99@0@53` | 60 / 683,929 | 62 / 680,456 |
| Hilton Knoxville | `40,165,14,40,83,13.99@.2@44` | 160 / 2,077,812 | 162 / 2,072,892 |
| Henley area | `-113,170,-275,-113,79,-275.01@0@49` | 123 / 1,720,582 | 124 / 1,714,718 |
| Residence Inn | `392,167,-58,392,63,-58.01@.1@53` | 163 / 2,094,514 | 168 / 2,118,755 |
| Clinch area | `142,144,-83,142,78,-83.01@.1@49` | 163 / 2,044,323 | 167 / 2,040,959 |
| Downtown vent rows | `195,95,-12,195,46,-12.01@.2@43` | 134 / 1,958,175 | 136 / 1,956,100 |
| State Street area | `302,100,-169,302,45,-169.01@.2@45` | 135 / 1,726,227 | 137 / 1,726,273 |
| West of the park | `-797,89,-285,-797,31,-285.01@.2@49` | 72 / 956,199 | 75 / 955,559 |
| Old City | `208,125,-593,208,37,-593.01@.2@48` | 117 / 2,079,219 | 118 / 2,076,820 |
| McClung Tower | `-793,162,934,-793,82,933.99@.1@45` | 65 / 726,110 | 67 / 722,386 |

The low quality city with cars loaded has 6,125,339 position entries and 251,029,198 bytes of geometry attributes and indices, down from 6,179,599 and 252,260,098 on bedd532. Count each geometry under `city.scene` once after packing. The rooftop equipment ranges fell from 1,645 to 1,601. The remaining 454 generic roof levels retain procedural fittings. The new rooms share the yard mesh and can extend visible runs of triangles, so a smaller buffer does not guarantee fewer calls or triangles at every camera. In particular, the oblique views across the whole city from Stokely and the Plaza remain expensive.

The seven replaced upper parts no longer emit facade occluders. No new screen or rounded wall serves as an occluder. Compare low quality at 480 × 360 with the scene’s wall callback enabled and disabled at both entrances, the three oblique cameras, the Hilton, Henley and Clinch overhead cameras and the four additional views below. The largest difference over the twelve pairs was one level in an eight-bit channel. Trees hide part of the street view at Stokely.

```text
-247,54,-355,-217,50,-313@.7@58
-751,66,717,-780,64,698@.3@46
-813,29.5,716,-795,54,700@.2@68
-189,36,-344,-211,51,-330@.3@62
```

Run `node --test test/roof-units.test.js` for part selection, face area, duplicate faces, footprint bounds and individual cooling unit shadows. The layout pass also checked the projected convex hull of each of the 91 fittings against its roof and other fittings at the same height. No fitted units overhung or intersected one another. No walking surface, collision boundary or map grid changed.

Export a sample with `node tools/export.mjs stokely -842,646,-738,750 --density 8 --ground 1024 --out out`. In the Stokely frame cast downward at (−20, 2.55), (21.5, 2.55) and (2.8, −13.58). The architectural details reach 66.40, 66.43 and 65.52 m. The roof at (0, 0) is 60.50 m. Both (±4.85, −13.5) and (0, −15.1) hit the separate `roof_units` mesh above the north room.

## Hilton follow-up

Compare 46cdc5e with the [Hilton survey](../references/roof-layouts/downtown.md#hilton-knoxville) at high quality, 800 × 600, with cars. The earlier comparison above predates the terrace and shaft correction.

| View | Camera | Before calls / triangles | After calls / triangles |
|---|---|---:|---:|
| Tower | `40,165,14,40,83,13.99@.2@44` | 162 / 2,072,472 | 168 / 2,138,116 |
| Garage and terrace | `38,160,-8,38,43,-8.01@.2@54` | 172 / 2,194,290 | 175 / 2,302,610 |
| Shaft | `87,94,21,61,85,6@.2@42` | 241 / 2,984,847 | 242 / 3,010,247 |
| Upper rooms | `43,98,38,36,85,15@.25@52` | 296 / 3,868,337 | 298 / 3,903,831 |
| North approach | `78,115,-65,43,54,4@.24@54` | 250 / 2,852,306 | 252 / 2,886,026 |

The garage and terrace view submitted 2,201,644 triangles with the new roofs and empty stalls. The parked vehicles account for most of the increase. Unique geometry attribute and index buffers under `city.scene` and `land.g` at low quality went from 559,947,080 to 559,869,984 bytes. Individual AC ranges went from 2,132 to 2,121. The layout test checks nonzero area and duplicate faces, raycasts through both recessed roofs and checks garage clearance.

With wall culling on and off at 480 × 360, ten pairs differed by at most one eight-bit channel level. Include the tower, garage, shaft and upper room cameras above and these six views. The curved drive follows short wall segments. Only continuous opaque faces contribute occlusion spans.

- `73,32,18,62,80,7@.2@59`
- `26,33,40,40,79,16@.31@63`
- `0,36,13,20,38,3@.23@63`
- `89,36,-31,68,37,-18@.26@65`
- `17,63,-16,27,42,-10@.22@59`
- `41,185,3,41,42,2.99@.21@46`

The loaded grids change 1,564 surface samples and twelve walking costs. Eleven cells reopen and one closes. Check the clear yard at (66, −30), the west drive at (6, 2) and the lower return at (68, 8). The pool is on a closed roof. Ground routes stay below it.

## Hilton west drive

Compare the west approach with 4eb2494 at 740 × 740, high quality, with cars. Run `node --test test/hiltonDrive.test.js` for the individual canopy bays, walking heights, collision posts, parking clearance, recessed garage and tower, nonzero triangles, repeated faces and opaque visibility spans.

The first pass left paired end caps on straight runs of canopy trim. The adjoining rails now have open ends at the supports. At low quality the combined city and landmark geometry buffers increased from 559,869,984 to 560,544,660 bytes. Only continuous surfaces contribute visibility spans. The garage openings use the recessed walls. Restoring the opaque spans reduced the first camera from 361 calls and 3,661,787 triangles to 310 and 3,469,435 before the parking adjustment.

With the same building geometry, twelve wall-culling pairs at 480 × 360 showed no missing surfaces or shadows. Two cameras had differences over three channel levels at the frame edges, three pixels on the right looking from (7, 35, 8) and seven on the left from (−4, 32.5, 14). Include the view back along the covered walk from `24,34,9,25,34,13@.12@76`. At this stage the walk had twenty narrow ground strips and twenty post barriers.

| View | Camera | Before calls / triangles | After calls / triangles |
|---|---|---:|---:|
| West drive | `-4,32.5,16,17,43,14@.2@86` | 320 / 3,575,196 | 310 / 3,484,541 |
| Curved wall | `1,33,12,15,36,6@.2@59` | 297 / 3,439,127 | 279 / 3,269,179 |
| Door approach | `7,35,8,25,36,8@.3@76` | 321 / 4,220,442 | 331 / 4,270,993 |

## West entrance beneath the Hilton

Compare with 83ae0fe at 740 × 740, high quality, with cars. The entrance now sits 4.6 m behind the windows. Look across the ceiling from `24.8,34,12.7,15,36,13@.31@90` to check that the vertical frames stop above the beam. The first pass showed intersections on its underside. The final pass also removes hidden light caps and splits opaque spans around the opening.

| View | Camera | Before calls / triangles | First pass | Final |
|---|---|---:|---:|---:|
| From the west | `-6,32.55,15.5,17,44,11@.33@92` | 327 / 3,915,823 | 333 / 3,909,687 | 330 / 3,908,985 |
| Door approach | `7,35,8,25,36,8@.3@76` | 331 / 4,270,993 | 355 / 4,447,446 | 348 / 4,426,126 |
| Curved wall | `1,33,12,15,36,6@.2@59` | 279 / 3,269,179 | 290 / 3,285,693 | 283 / 3,284,103 |
| Pier and canopy | `12.1,35.7,6.3,23,36.8,15@.4@76` | 204 / 2,370,657 | 246 / 2,751,898 | 233 / 2,713,438 |
| Along the walk | `24.9,34.2,8.15,24.5,36,15@.25@88` | 317 / 3,594,903 | 292 / 3,426,406 | 282 / 3,325,772 |

The walk has 22 ground strips, 20 posts and five barrier segments along the walls and stepped pier. Three ground cells reopen below the unchanged roof. Check the walk at (18, 18), (22, 14) and (26, 14) and the closed building at (22, 18). The Hilton tests check these heights, the collision lines, the ceiling, the doorway and the opaque spans.

Low-quality city and landmark geometry grows from 11,519,403 vertices and 560,544,660 bytes to 11,520,239 vertices and 560,593,076 bytes. The deeper opening exposes more of the city from the pier. Compare wall culling on and off at 480 × 360 from the five cameras above, the two west approaches at (8, 35.5, 4) and (−4, 32.5, 14), the drive at (7, 34.5, 10), and both directions inside the recess at (22.8, 33.9, 15.7) and (24.8, 34, 12.7).

## Hilton garage on Clinch

Compare the [ramp survey](../references/roof-layouts/downtown.md#clinch-avenue-garage) with the model at high quality, 820 × 570, with cars. The original views use e627f2e. The first and final passes include the intervening Regas Square change in d420915. The first pass left gaps beside the entrance, openings at pavement height in the service yard and some covered faces on columns. Close the wall returns before checking from either direction.

| View | Camera | Before calls / triangles | First pass | Final |
|---|---|---:|---:|---:|
| Overhead | `24,147,-32,24,39,-32.01@.22@43` | 161 / 2,144,066 | 161 / 2,142,440 | 161 / 2,145,654 |
| Locust Street | `-16,31.6,6,-5,35,-11@.25@73` | 355 / 5,087,145 | 307 / 4,572,458 | 311 / 4,690,892 |
| Clinch corner | `-30,31.4,-34,5,35,-32@.25@74` | 357 / 4,179,419 | 344 / 4,143,847 | 350 / 4,193,789 |
| Clinch Avenue | `5,32.45,-65,20,35,-41@.24@77` | 226 / 2,789,659 | 227 / 2,806,549 | 227 / 2,809,649 |
| Walnut Street | `71,34,-68,52,36,-48@.3@75` | 247 / 3,373,667 | 256 / 3,433,145 | 278 / 3,579,577 |
| Covered walk | `7,32.1,4,-6,36,-7@.25@68` | 243 / 3,249,091 | 231 / 3,194,604 | 231 / 3,198,922 |
| Upper row | `49,74,-24,24,36,-33@.25@56` | 168 / 2,292,697 | 168 / 2,303,055 | 168 / 2,303,267 |
| Above Locust | `-20,55,5,8,39,-30@.2@58` | 387 / 4,847,324 | 388 / 4,852,562 | 388 / 4,855,776 |
| Service yard | `69,34,-28,35,36,-42@.31@58` | 237 / 3,251,258 | 237 / 3,254,350 | 237 / 3,254,504 |

The Clinch corner and dusk views remain above the 340-call street target. Before changing the driveway paint, low-quality city and landmark buffers grew from 11,569,620 vertices and 563,532,912 bytes on d420915 to 11,570,834 vertices and 563,627,076 bytes. Fourteen wall-culling comparisons at 480 × 360 showed no missing structure or shadow. Differences over three channel levels touched three pixels at the left edge above Locust and two at the left edge of the entrance. Include these additional views.

```
-7.74,44.4,-9.06,-14.58,39.6,-24.62@.42@60
64.59,43.3,-40.84,57.75,39.6,-56.4@.6@61
42.89,33.1,-72.81,48.12,33,-60.91@.24@71
18,32.8,-57.5,44,34,-61@2@67
2.43,31.8,11.6,-2.58,35,-4.77@.1@60
```

Run the Hilton drive, roof unit, driveway and cover tests. The ramp profiles change 104 surface samples. The building rings, ground walking costs and navigation heights are unchanged. The Clinch entrance is a visual recess. The garage remains closed to routing. Check that parking paint ends before both lanes from the camera at (42.89, 33.1, −72.81).

Regenerating covers against both the original and revised driveways isolates one displaced cover at (42.92, −66.08). Keep only that removal and the added driveway at (45, −68.7) in the decoded city file. The other cover differences also occur on the unmodified checkout.

## Hodges and Haslam

Compare [the campus survey](../references/university/cumberland-and-west.md#hodges-library-and-haslam-business-building) with an archive of 8eadde1. Run `node tools/photo.mjs out/campus_ 660x660` with these views. Counts include surrounding blocks.

| View | Camera | Before | After |
|---|---|---:|---:|
| Hodges overhead | `-874,248.5,822,-874,65,821.99@.2@45` | 69 / 718,621 | 71 / 716,050 |
| Haslam overhead | `-760,195.4,750,-760,53,749.99@.2@45` | 94 / 982,093 | 97 / 979,999 |
| Hodges southeast | `-770,137,903,-874,60,820@.2@52` | 90 / 1,017,767 | 92 / 1,014,590 |
| Haslam southeast | `-682,110,796,-760,51,750@.2@50` | 115 / 1,192,221 | 118 / 1,190,127 |

Also check the south terraces at `-842,64,913,-861,58,829@.2@55` and west atrium at `-828,80,739,-760,48,750@.2@52`. At 480 × 360, toggling wall culling changed no color channel by more than 2 of 255 across all six views. The low quality city and land buffers, counting each geometry once, fell from 563,628,228 to 563,017,884 bytes. Run `node --test test/campusRoofs.test.js` for terrace and ridge heights, walking samples, equipment ranges and duplicate faces.

For a height check, take the highest 2016 return in each occupied metre square at least 1.5 m inside parts 22 and 19. Compare it with the highest static, non-instanced city or land triangle at the cell center, sampling both versions at low quality. On Hodges, 1,396 of 6,668 samples differed by more than 2 m before and 531 after. On Haslam the count fell from 1,063 of 2,715 to 557. This measures agreement with the fitting data. At an edge the cell maximum can pick up a higher terrace than the center, and the comparison includes returns from trees and equipment.
