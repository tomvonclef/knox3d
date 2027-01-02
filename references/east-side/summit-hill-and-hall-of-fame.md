# East Summit Hill, Hall of Fame Drive and Town View

Part of [East side](../east-side.md), which has the numbered photographs and cameras.

## Hall of Fame Drive

Rechecked the model against its source, 2016 USGS tiles `2584597SW` and `2584597NW`. Bright pavement returns fit two 94 by 50 ft courts. Higher returns locate the four backboards. The surface and footpaths are measured from USDA NAIP [`tn_m_3508301_ne_17_030_20251011`](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) (October 11, 2025, 30 cm pixels, public domain). A second frame, `m_3508301_ne_17_060_20210403` (April 3, 2021, 60 cm), is available through [The National Map](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer). `ballCourts.js` reconstructs the visible blocks, bands and arcs at model scale without embedding the aerial. The part under the trees, post design and nets are estimates. The painted apron stops short of the steep east bank where the terrain grid blends its edge into the grass.

## East Summit Hill Drive at Willow Avenue

Compared the streets and overhead views with [USDA NAIP, October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237053,3984413,237413,3984653/1200x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [USGS 3DEP tile 2584597NW, 2016](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/TN_Eastern_TN_LiDAR_2016_B16/TN_Eastern_2_16_B16_Del2_2016/LAZ/USGS_LPC_TN_Eastern_TN_LiDAR_2016_B16_2584597NW.laz). The median has three sections here. Five LiDAR profiles place its center about 16–22 cm above adjacent pavement after removing the road grade. The white lane lines, rounded ends, short Willow turn, triangular splitter and narrow Town View bars follow the aerial. Individual paving seams, paint widths and the splitter height are estimates.

Seven NAIP dates from 2012 to 2025, including [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237113,3984525,237191,3984603/260x260.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), show the long roof west of Willow and its shadow from different directions. The 2016 laser gives a median elevation of 40.661 m for 565 points within 10 cm of the flat deck and 41.987 m for 215 high returns on the rim, in local coordinates. These describe the fitted surface. The ribs and two clipped corners follow the 2025 image. The open underside is an interpretation. The bases, equipment, lamps and finishes beneath the roof are inferred.

## East lawn on Town View Drive

The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237321,3984445,237385,3984509/832x832.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows four small trees at roughly 12 m intervals down the lawn. In the [2016 USGS point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json), four groups of low returns are centered near (726.7, −734.9), (728.6, −723.1), (731.0, −711.5) and (733.5, −698.7). They reached about 2–3 m above the ground. The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237321,3984445,237385,3984509/832x832.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the small crowns beside their dark shadows. The automatic trees included three 12–13 m crowns here. I estimated present heights of 4.7–6.2 m and radii of 1.6–2.6 m from the crowns and shadow lengths. The last tree is partly hidden by the larger neighbor, so its size is less certain.

The 2025 frame shows open turf at (740.7, −708.4) and (751.2, −717.3). At the second site the 2016 scan reaches into a mature crown that is gone in both later aerials. Another detection at (755.5, −686.3) put a 13 m tree on the [access strip beside the white roof](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237357,3984417,237399,3984459/504x504.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The three extra detections are omitted after assigning the random rotations and colors. Compare the 64 m square at `730,158.95,-721.99,730,52.28,-722@.25@33.39849`.

## Stair roofs west of the Town View bend

Compare the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237294,3984336,237346,3984388/780x780.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with the [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237294,3984336,237346,3984388/780x780.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The green links carry two different roof profiles. The stairs and exterior doors are hard to see from the air. Keep their inferred positions.

In the USGS 2016 returns take the inner 2.58 × 5.68 m of each stair and heights above 60 m. At (701.4, −610.4), local x turned 60° toward positive z, the 66 returns show an almost level cover at 62.37 m. At (693, −596.15), angle −30°, the 67 returns give slopes of +0.494 and −0.504 across the opening. Use a ridge at 62.64 m with 1 in 2 pitches. Overhangs and the thickness and color of the fascia are estimates.

On the same points the median absolute difference from the rendered triangles fell from 0.487 to 0.010 m on the flat cover and from 0.102 to 0.044 m on the pitched roof. One low return remains 1.51 m below the upper sheet. All eleven surface cells now agree with the roof to within 0.01 mm. Check the step in profile from (755, 86, −597) toward (697, 57, −607).

## East Summit Hill Drive east of Town View (N2)

The modeled brick island ended 172 m east of Willow Avenue. The
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237353,3984527,237653,3984617/1200x360.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237353,3984527,237653,3984617/1200x360.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show its continuation as a grass mound about 5.6 m wide, then brick
again beside a left turn lane. Two through lanes continue on each side.
The lane dashes follow the visible white marks. Their lengths, faded
segments and the exact limits of brick beneath the trees are estimates.

Several profiles in the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
show the grass about 60 cm above the road. The terrain grid retained
about half this rise. The new mound in `src/eastSummit.js` adds up to
29 cm. At 485 classified ground returns in its central strip (stations
188–279 m, offsets −0.6 to 2.3 m), the median absolute height error fell
from about 24 cm on the interpolated terrain to 3.5 cm on the new mesh.

## Hall of Fame Drive northbound at the south abutment (L2)

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237057,3984559,237101,3984591/792x576.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows both lanes continuing across the joint. Trimming the overlap with
the southbound deck had cut the outside edge across the lanes. The
[2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
places the parapet 8.23 and 8.09 m to the right of the mapped line at
the third and fourth cross sections. The flare to 8.85 m at the landing
is estimated. The exact angle of the expansion joint is not modeled.

The first 12 m of deck now carry pedestrians above the falling bank.
Of 288 returns at heights 35.67–36.18 m in the first 11 m and offsets
0.2–7.2 m, 197 missed the original deck. All lie on the repaired deck
in plan, with a median absolute height difference of 9 cm.

## Town View Drive at the east edge of the model (P3)

On the lawn **west** of the road, the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237569,3984452,237633,3984516/896x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a broad tree southwest of the old 6 m sapling. The
[April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237569,3984452,237633,3984516/896x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows its shadow across the lawn. Check
the 64 m square centered on (978, −729). The two frames show no
separate crown at the old location (982.8, −725.4).

In the 2016 USGS survey, all 29 samples within 2 m of the old trunk
are below 25 cm above the modeled terrain. In the rectangle
965 < x < 983, −731 < z < −711 there are 381 returns at least 1.8 m
above the lawn. They reach 14.3 m. The middle 94% of the high returns
(above 10 m) span about 11 × 9.5 m. Fit a crown centered on
(974.6, −720.3), 14.2 m tall and 14 m across. The trunk location
and species are estimates. Keep the original random rotation and tint.

In a vertical projection of the near foliage and branches, 327 of the
381 elevated points fall under model faces, up from zero. This checks
the mesh footprint before leaf transparency. Of those, 113 are within
1 m of the upper surface. Branches inside the canopy also produce
returns. Both detail levels share the new trunk transform. The 160 other
instances in the two checked tiles retain their transforms and colors.

## Hall of Fame Drive median beside Patton Street (L1)

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237042,3984663,237080,3984701/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237042,3984663,237080,3984701/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP views show a darker
divider between two lighter carriageways. The [whole bridge](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236940,3984549,237182,3984791/1162x1162.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[south end](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237028,3984514,237134,3984620/870x870.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the taper toward the stop line. The high deck
shifts sideways between flights. Use the [2016 laser survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
for its position. At z = −927 the median is about 4.3 m wide and
21 cm higher than the pavement 3–5 m from the median axis. It narrows
to 1.3 m by the landing. The nose shape, finish and curb bevel are
estimates. The bridge lane marks follow the higher of the overlapping
decks and stay outside the median. Lane counts follow the available
width. The aerials do not resolve the exact stripe pattern.

The southbound deck was high through the bend. Fifteen heights
between z = −894.8 and −810.5 now follow the falling grade while
leaving the northbound landing unchanged. Each span still has a level
cross section. Keep the divider above the higher slab even where the
surveyed road tilts across the bend.

For 2,853 non-noise returns between 35.55 and 37.45 m at least
10 cm inside the median, median absolute vertical error against the top
triangles fell from 14.2 to 2.1 cm. The 95th percentile fell from 20.0
to 9.4 cm and the maximum from 33.4 to 21.6 cm. Within 0.5–9 m of
each edge on the bend (−890 ≤ z < −804), the median error fell from
10.5 to 4.6 cm on the west side (2,697 returns) and from 13.4 to
12.4 cm on the east (2,726 returns). These measure the fit to the same
survey used for the profile. The remaining east-side error reflects
the simplified crossfall.

## East Summit Hill east of Nelson Avenue (P2)

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237563,3984554,237647,3984608/1344x864.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237563,3984554,237647,3984608/1344x864.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show a tapered island about 46 m long with a pedestrian cut near
x = 1000. Outer edges rise about 17–24 cm in the 2016 USGS 3DEP
survey. Follow the local road grade for the island in
`src/nelsonRefuge.js`. The warning strip color and surface materials
are estimates. The 3.72 m passage separates two sets of five bars.

The earlier markings would cover 6.72 m² of the raised surface.
The revised stop lines, dashes and crossing bars clear it completely.
Across 13,440 samples the markings stay 4.0–6.5 cm above pavement.

## Willow beneath the Summit Hill exit (K2)

[Willow Avenue](https://www.openstreetmap.org/way/19540487) continues
beneath the [elevated exit](https://www.openstreetmap.org/way/49829512).
The [October 2025 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236951,3984534,237011,3984570/1200x720.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows Willow on both sides. The 2016 USGS 3DEP ground class includes
returns from the ramp here, around 27.4 m, a full seven metres above the
approach pavement. In the old terrain the ground reached 26.18 m and
came within 2 cm of the underside of the ramp.

Fit the lower road between the two visible approaches, keeping the
exit, buildings and painted lines in place. The plane in
`src/willowGrade.js` uses 405 inliers from 431 ground returns below
22 m within 3 m of Willow's centerline, x = 335–380 m. The median
absolute error on all 431 returns fell from 10.7 to 3.0 cm. The pavement
under the bridge is interpolated. There are no low survey returns
between x = 351 and 363 m. Across 39,762 samples beneath
the ramp, minimum clearance to the modeled soffit improved
from 0.018 to 5.52 m. These are model estimates.


## Wooded hollow north of Nelson Avenue (O1)

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237425,3984650,237517,3984730/1104x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237425,3984650,237517,3984730/1104x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
both show overlapping crowns north of the concrete drive. The
[2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237425,3984650,237517,3984730/1104x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237425,3984650,237517,3984730/1104x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237425,3984650,237517,3984730/1104x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917) infrared bands
help distinguish shadow from bare ground. Center the 92 × 80 m frame
on (848, −935), with x increasing east and z increasing south.

Use the [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
For each return, approximate the ground by the median of the five
closest class 2 heights. Of the 13,642 class 1 returns more than 3 m
above ground in the frame, 7,839 fell under existing mapped crowns.
With 37 added crowns that rises to 12,186. This plan check uses the
circles in the tree export and includes returns used to fit the trees.
It measures coverage, not the accuracy of individual trunk positions.

Group the high returns near gaps in the old crowns. Estimate tops
from the upper few percent of each group. At (841.6, −950.8) the dark
patch in the fall frame has 100 class 1 returns over 2 m high within
3.2 m of the center. The 97th percentile reaches 37.3 m in model
coordinates. The median vegetation index in a 4 m square, computed as
(near infrared − red) / (near infrared + red + 1), was 0.49, 0.21 and
0.19 in the three flights. Keep a smaller crown in that shadow. At
(869, −951) the high cover breaks and the opening stays clear.

Eleven clumps of lower vegetation follow the infrared signal along
both edges, including the southwest corner where the older ground
returns show much less cover. Trunk count, root positions, crown
radii, low foliage height and species are estimates. Keep the older
tree placements fixed. Check both detail levels in
`test/gisTrees.test.js` and regenerate the tree export.

## Hall of Fame Drive courtyard (M4)

The two attached parts around (592, −654) stand north of the white-roofed
flats. Compare [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237186.25,3984385.85,237240.25,3984431.85/1080x920.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237189.1,3984385.6,237243.1,3984431.6/1080x920.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) USDA NAIP images with
[2016 USGS laser returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
For the roof comparison, use a 54 × 46 m frame centered at (591, −654).
The image centers move 0.75 m west and 0.15 m south in April, 2.1 m east
and 0.4 m south in October, to align the high roof edges. Ground features
and lower eaves retain some parallax.

The historical split of parts 757 and 1314 in `pipeline/aerial_roofs.json`
stays in place. In `src/hallCourt.js` the two wings share a continuous set
of stepped shed roofs. The survey shows slopes near 1 in 3 and short,
lower roofs across both southern ends. The low cross wing steps down
from the west wing before reaching the tall eastern ridge. Both photographs
show two recesses along the north edge. Laser returns around 36 m in
model coordinates give way to roofs above 43 m about 4.3 m into the
northwest notch and 2.3 m into the middle one. Set back the outer walls
there. The smaller light patches within the courtyard remain ambiguous.

The revised mesh matches all 117 roof samples on the 2 m surface grid.
Seven former roof samples return to terrain. Only the 4 m navigation
center (578, −662) clears the new walls by at least 0.55 m. Keep
(586, −662) closed because its clearance is about 0.4 m. See
`test/hallCourt.test.js` for laser samples, face and wall checks, the
original split and the complete navigation comparison.

Across 2,074 returns above 41 m inside the revised roof outline, the
median absolute height difference falls from 0.80 m to 0.03 m. The
95th percentile remains about 3 m. That comparison includes returns
from vertical surfaces below the eaves. Fascia, finishes and façade
details are approximate.

## South lawn of the hill flats (N5)

Use the six small crowns between the flats and the parking walk in
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237298,3984209,237358,3984257/1080x864.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The [near-infrared band](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237298,3984209,237358,3984257/1080x864.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
helps distinguish foliage from the darker shadows extending northwest.
The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237298,3984209,237358,3984257/1080x864.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a broad opening in the
middle of the lawn and several shadows in a different direction.
It resolves the smallest planting less clearly. The model estimates
heights of 3.1–4.9 m and crown diameters of 2.1–3.8 m from their
sizes and shadow lengths. Keep the walk clear and omit the extra
tree on the bare west verge at (678.3, −480.6). The [closer view of
the west wall](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237289,3984230,237315,3984256/676x676.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a row of low shrubs at (679.3, −493.2),
where one tree stood 7.1 m tall in the model. Represent them with
four groups of foliage, about 0.9–1.35 m high.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
predates this planting pattern. Within 2.2 m of (699.1, −486.5)
the old canopy reached 10.49 m above the modeled ground. Both later
photos show turf at that position. At three of the newer crowns,
(696.3, −479), (703, −473.1) and (707.2, −481.1), all 188 survey
returns in the same radius fall within 35 cm of the ground. Keep
the older terrain and replace only the affected tree instances
after their seeded rotations and colors have been assigned.
