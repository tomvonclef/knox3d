# Lane lines and crossings on the east side

Part of [Lane lines, crosswalks, arrows and medians](../stripes.md), which has the sources and estimates that apply everywhere.

## Hall of Fame Drive slip lane

The [October 11, 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237119,3984351,237155,3984387/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) resolves a single walk curving across the two branches, also visible in [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237053,3984306,237233,3984486/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). I used the two mapped crossing points to draw twelve parallel bars, shortened at both curbs. The 56 cm stripe widths, four faint marks north of the crossing and ends near the tree shadow are estimates. The long solid white line runs from (512.59, −622.04) to (518.10, −611.75). The last three bars approach the modeled south curb a little earlier than in the photograph. The divider ends with one short stripe. The generic chevron at the merge was misplaced.

Neither aerial shows a signal at the west curb. No return from the 2016 USGS survey rises above 28.92 m within 4 m of the generated signal at (504.98, −617.58). Commons, Panoramax and local archive searches yielded no street view here. Compare the 36 m square from `514,88.4,-613.99,514,28.4,-614@.25@33.39849`.

## Historic Preservation Drive beside the Civic Coliseum

The [October 11, 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237368,3983850,237683,3984045/1050x650.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two westbound lanes above James White Parkway. The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237402,3983823,237582,3984003/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows the transition to a continuous white line. The Commons pictures cover the interior and the downtown skyline. Panoramax and the local archive yielded no matching street view.

The mapped 13 m width produced four lanes. The divider in the photograph is roughly a metre south of the mapped centre near (868.55, −158.25). The dashes repeat about every 11.87 m from the east end. The solid section starts at station 219 m and bends back toward the centre before the junction. The 3 m dash lengths, 15 cm line width and obscured portion under the footbridge are estimates. The lower parkway still needs a separate retaining wall. At this point the 2016 USGS survey records about 3.2 m of relief across it, which the terrain grid spreads into a slope. Compare the 108 × 84 m frame from `869,162.6,-157.99,869,22.6,-158@.25@33.39849`.

## Hall of Fame Drive alongside the Civic Coliseum

Compare the [October 11, 2025 approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237295,3983921,237415,3984041/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), the [southern turn lane](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237344.5,3983830.5,237473.5,3983959.5/1075x1075.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237295,3983921,237415,3984041/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The USDA NAIP images show continuous yellow lines across the merge, separate groups of white dashes and a solid white line approaching the south junction. Check the 78 m square centered at (729, −229).

The generated paint stopped on both sides of the merge, placed the double yellow about 0.8 m too far west and gave both sides the same dash spacing. In [coliseumLanes.js](../../src/coliseumLanes.js) stations run southeast from (715.5, −253.1) along (55.4, 96.2) normalized. Use 29 white dashes, a solid turn-lane separator and two yellow lines that diverge toward Historic Preservation Drive. The 15 cm widths, dash ends and portions hidden by vehicles are estimates. The modeled west curb cuts into the turn lane. South of station 95 the outer line sits up to about 0.3 m inward to clear the gutter. The road width remains unresolved.

At 14 sections every 5 m from station 11 to 76, average red minus blue along the road for 3.6 m and take the midpoint of the band above half contrast. The median distance to the center of the modeled yellow pair fell from 0.84 m to 0.03 m against the 2025 flight and from 0.80 m to 0.07 m against 2023. These are registration checks on source images used for the correction. Pixel size and wear limit the accuracy of the stripe edges. The 460 triangles have no overlap with each other or the adjacent markings. All 30,360 ground checks were inside the modeled curb and 3.9–7.1 cm above grade.

## Howard Baker Jr. Avenue at the Coliseum garages

The two diagonal crossings in the [April 11, 2023 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237458.0,3984098.0,237574.0,3984214.0/1160x1160.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show only faint traces on [October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237458.0,3984098.0,237574.0,3984214.0/1160x1160.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917). Compare the 116 m square centered at (893, −401). The new walks line up with the ramps and the gaps in the raised median at stations 182.3–187 and 261.5–265.5 m in [medians.js](../../src/medians.js).

Use 10 and 14 bars on the two halves of the west crossing, 10 and 20 on the east. The roughly 61 cm spacing comes from the visible repeats. The 30 cm width and ends in shadow are estimates. Omit one more bar that would extend beyond the modeled south curb of the east crossing. The four sections clear the raised median and lane dashes. Across 7,128 samples the paint sits 4.4–7.0 cm above grade and at least 19 cm inside the modeled curb.

## Town View Drive beside the east lawn

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237405,3984321,237437,3984345/960x720.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) resolves two outer stripes and closely spaced bars at the north end. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237405,3984321,237437,3984345/960x720.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the full crossing with less foliage, but the 60 cm pixels blend the bars together. Follow the measured 0.6 m repeat from z −580.8 southward, shifting x by 6 cm per bar. The last bars under the tree, the paint widths and the gap between each end and the longitudinal stripes are estimates. The north curb in the model sits farther north than in the aerial.

Of the old paint vertices, three fell outside the signed curb mask. All 210 revised vertices lie at least 16 cm inside. The 16,170 interpolated paint samples clear the terrain by 5.2 to 8.3 cm. In the unobscured strip between z −581.1 and −576.2, median 2025 image brightness at the modeled marking centers went from 199.5 to 214.5 out of 255. This comparison uses the fitting image.

## Historic Preservation Drive above James White Parkway, P7

At the east end of the drive, the [October 2025 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237570,3983951,237642,3983999/480x320.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917)
shows a continuous dark barrier south of the dashed white divider. In
the April 2023 image the separation is also visible. Use (980, −225) and
yaw 0.55 radians. The wall follows v = 5.98 − 0.005u. Fit the upper
profile along the bend and a straight lower grade to the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
At u = 0 the two roads are 3.79 m apart vertically. The top of the
barrier sits about 0.8 m above Historic Preservation. The section,
cap width and concrete color are estimates. The barrier looks brown in the
2025 frame, but so do the shaded edges of the concrete parapets on the
Summit Hill bridge, and the 2023 frame shows no brown here.

The 90 m barrier uses separate terrain triangles for each road. The
outer ends gradually meet the unmodified terrain. This section
does not extend as far west as (868.55, −158.25). The bridge over
the parkway retains its own deck. On 1,110 ground returns with
|u| < 27 and 0.8 < |v − 6| < 3.2 m, median absolute vertical
error falls from 59.3 cm to 1.2 cm. These points include controls
used for fitting the road profiles.

## Hall of Fame Drive over James White Parkway

The [October 2025 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237411,3983803,237461,3983853/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a zebra
across the south end of the bridge, another on the ramp to the west
and a stop line on the south approach. The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237411,3983803,237461,3983853/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms their positions. Measure in the 50 m square at (813, −73).
The stripe counts and 31 cm widths are estimates using a 61 cm pitch.
The north stop line is too faint to place reliably.

Along the bridge from (813.3, −78) toward (810.8, −83.5), place 26
stripes between stations 3.34 and 6.24. The deck drops 10 cm in
the first 6.04 m. Project each paint vertex onto its nearest deck
segment. All 52 triangles clear the deck by 5.1–5.4 cm and retain
their full area in the deck texture export. The absolute difference
between the deck profile and 212 USGS 2016 returns over stations 3–10
and offsets within 7.5 m has median 9.5 cm and 95th percentile 20 cm.

The west ramp flares much less in the model. Stop the nine stripes at
the existing curb, roughly 8 m short of the south end in the aerial.
The old northern bars dipped 15 cm into the ground and overlapped the
deck at 145 of 924 sample positions. All 1,188 samples on the new
stripes clear the deck footprint. On the ramp and south stop together,
1,584 samples sit 3.4–6.8 cm above the terrain and at least 12 cm
inside the curb field. Within the new ramp crossing, the terrain
matches 33 ground returns within 4 cm at the median and 8.1 cm at
the 95th percentile. The bank alongside the abutment remains
smoothed by the 4 m terrain grid.

## Hall of Fame Drive, west slip road (N6)

The [11 October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237235,3984108,237271,3984148/900x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [11 April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237235,3984108,237271,3984148/900x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show a triangular grass island between the turn lanes and the main road.
The original pavement ran through it and six automatic bars crossed
only part of the flare at the wrong angle. The twelve stripe centers run
from about (628.39,−376.4) to (633.81,−364.0). Their width of 60 cm and
length of 2.97 m are estimates. Neither flight shows a stop line or
signals at this crossing. The 2016 USGS survey also has no tall returns
within 3 m of the stripe endpoints.

The road and island outlines in `src/hallSlip.json` control the curb
distance field, printed map and traffic checks. The grass follows the
inner edge of the island curb. All 2,184 samples over the rendered
stripes fall on pavement, 4.3 to 7.8 cm above the terrain.

## James White Parkway below the Coliseum, M7

The [October 2025 NAIP flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237172,3983807,237392,3983987/1320x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237172,3983807,237392,3983987/1320x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show two yellow edges at the raised divider and seven diagonal white bars
on the outer shoulder of the single lane. The two white shoulder lines
are about 6 and 9.45 m from the divider. Retain the mapped roadway axes,
extend the asphalt around the curve and fit the paint to the divider.
The line widths and joins below the spans are estimates. In the 120 × 96 m
view centered at (624, −144), average 2023 brightness under the white
markings within 9.75 m of the median rises from 151 to 166 on a 0–255 scale.

The [USGS 2016 point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
locates a 185 m median and a second wall about 13.4 m to its northeast.
Fit the median crest relative to the road. Use the absolute heights of
the upper ramp parapet as it climbs toward the flyover. In 2 m steps
along each wall, compare the cap with the highest return within 1.2 m
along and 0.42 m across. Median absolute vertical differences are 3.3 cm
at 93 stations on the median and 4.4 cm at 94 stations on the ramp wall.
These are fitting checks against the same survey. The wall sections and
colors are estimates. The 4 m terrain grid still slopes up through the
outside shoulder, concealing some of the retaining face below the parapet.
Omit four procedural masts at the median while keeping the random draws
for the other fixtures.
