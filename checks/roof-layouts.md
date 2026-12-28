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
