# Roofs in Fort Sanders and by World’s Fair Park

Part of [Flat roofs and mechanical rooms](../roof-layouts.md), which has the surveys, the frames and the method.

## Stepped gables north of Hedge Avenue

Part 823 used one 38.5 m ridge for the whole row. Five shadow lines divide the roof into six sections in [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235690,3983808,235740,3983858/640x640.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The 50 m crop is centered at (−908, −78). For a second view, look southeast from (−951, 54, −109) at (−908, 36, −78).

In `src/hedgeRow.js`, u runs uphill at 69.6° south of east from the northwest footprint corner. Positive v points toward the east lawn. Fitting each pair of slopes to the 2016 USGS returns gives ridge elevations of 37.05, 37.65, 38.27, 38.85, 39.46 and 40.30 m. The five measured steps at u = 6.81, 12.82, 18.97, 25.08 and 31.16 m agree with the aerial shadow lines within 0.2 m. Use a shared pitch of 0.495 and a ridge at v = 4.78 m. The overhangs, 16 cm fascia, wall finish and floor levels are estimates. The mapped footprint still governs collision.

For 1,179 laser returns in the common roof area (0.5 < u < 37, 1.15 < v < 8.6, y > 33), median absolute distance vertically to the roof falls from 0.85 m to 0.04 m. The 95th percentile falls from 2.03 m to 0.13 m. These returns include points used to fit the slopes. Each of the 14 exterior wall spans stays under its own roof. Check the two-meter surface grid against the same roof triangles in `test/hedgeRow.test.js`.

## The pair of long gables north of Highland Avenue

The [October 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3983604,235651,3983664/650x750.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3983604,235651,3983664/650x750.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) cover the two rows west of the white roof, a 52 × 60 m rectangle centered on (−998, 121). Each gray ridge is visible on both sides of the tree cover. The original GIS walls remain in place. Fascia depth, eave extensions, finishes and the small step face are estimates.

Measure u along the street, east and slightly north from (−985.2, 104), and v perpendicular toward the street. The 2016 USGS returns show pitch near 1:3, with a step at v ≈ 13 m on both buildings. The west ridge at u = −28 drops from 55.05 to 53.82 m. The east ridge at u = −9.35 drops from 55.82 to 54.58 m. Check the profile from (−950, 78, 162) toward (−998.8, 49, 121).

Within −7 < v < 29, 50 < y < 58 and the two interior bands −32.4 < u < −23.9 and −13.9 < u < −5.8, 2,330 returns project onto both meshes. Median absolute vertical discrepancy drops from 1.115 to 0.023 m and the 95th percentile from 2.636 to 0.078 m. The largest difference remains 4.9 m. These returns include fitting points and non-roof objects. All ten wall spans retain their plan endpoints and shorten to remain below the new eaves.

## Grand Avenue east of 13th Street

A low-clearance flag on part 514 (seed 902) prompted a comparison with
[2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235831,3983878,235891,3983926/300x240.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917),
the April 2023 image and the 2016 USGS survey. The uphill side really
is low. Ground returns behind the wall reach 30.8–31.0 m, and the roof
edge is near 32.7 m. Preserve the bank and the 35.5 m ridge.

The earlier trapezoid extended past the west apron and placed the north
roof edge about 1.8 m beyond the returns. In the corrected frame at
(−761.45, −147.15), yaw 0.528 radians, the roof runs approximately
15.75 m each way along u and falls 1 m per 3 m of v. A small cross gable
on the north face peaks near u = 2.64 at 34.85 m. The apron, grass and
bank costs on exposed cells are estimates. For 1,072 returns within
|u| < 15.55, |v| < 8.4 and 32.45 < y < 35.8, median absolute distance
to the emitted roof fell from 0.186 m to 0.018 m. The 95th percentile
fell from 0.425 m to 0.054 m.

## James Agee Street south of Forest

The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235707,3983715,235741,3983749/850x850.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows one long ridge parallel to the street on the east side of the block.
In the [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235707,3983715,235741,3983749/850x850.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
the two smaller ridges run toward the street. The previous roof on part 472
carried the middle entrance up to the main eave and hipped the north end.

[USGS 2016 returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
put the main ridge near y 51.77 and the two short ridges at y 50.5.
In [ageeRoof.js](../../src/ageeRoof.js), local v follows the street south
from (−907.8,15.9), with the short ridges at 3.45 and 16.07 m. Scattered
returns around y 46.5–47.1 suggest a lower entrance canopy. Its outline
and the short southern projection are estimates. The latter is visible
in the recent images where the earlier flight recorded ground.

Across 358 building returns, median absolute roof height error fell from
0.29 to 0.03 m, and the 90th percentile from 0.88 to 0.07 m. One point
outside the earlier roof is now covered. All three long wall spans
meet the ground with more than 5.3 m of clearance to the eaves.

## 12th Street south of Forest

Part 445 on the east side of 12th had one uninterrupted gable.
The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235933,3983795,235995,3983875/806x1040.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235933,3983795,235995,3983875/806x1040.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show four small dormers and a larger projecting gable toward the street.
Three large gables face the parking lot. In [twelfthRoof.js](../../src/twelfthRoof.js)
the ridge shifts 1.08 m toward 12th along the middle section. The north
and south sections rise to y 51.12 and the middle to y 51.57.

The [2016 laser survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
supports a 0.415 main slope and roughly twice that on the large gables.
The two end cross ridges meet the main ridge at its height. This is a
simplification of their slightly higher crests. Dormer widths and trim
depths are estimates. Across 1,783 building returns the absolute median
height error fell from 0.37 m to 0.03 m, and the 90th percentile from
1.00 m to 0.14 m. The six long walls meet grade. The north wall leaves
the two former obstruction cells free for walking.

The pipeline records the surveyed eave, maximum rise and simplified
wall outline for both this building and James Agee. The detailed roof
and surface elevations load with either version of the city data.

## 12th Street at Laurel

The house southwest of the intersection (part 907) has a short hip ridge,
a recessed entrance, and two tall stacks in the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236025,3983593,236059,3983627/680x680.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236025,3983593,236059,3983627/680x680.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms the entrance recess. Preserve the mapped walls. The procedural
porch had shifted the roof away from the 12th Street side.

In [laurelHip.js](../../src/laurelHip.js), u points toward 12th and v runs
downhill from Laurel, starting at (−592.6, 138.3). Fit the pitches to
[2016 USGS elevations](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
The ridge reaches y 49.0 between v 12.12 and 13.8. The wings facing Laurel
share a shallow slope, with a lower canopy over the recess. The exact
extent of the canopy and the stack caps is estimated. A small high patch
on the south slope in 2016 is indistinct in both later flights and omitted.

A vertical projection onto the rendered faces at 597 building-class
returns above y 42 and at least 10 cm inside the mapped footprint gives
a median absolute error of 0.07 m, down from 0.63 m. The 90th percentile
fell from 3.25 m to 0.19 m. Five edge returns at the canopy and stacks
still differ by over half a meter. The four long wall spans meet grade.

Check the [full block](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235964,3983525,236144,3983705/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
for the bright walk on the west side. The mapped asphalt reached 40 cm
inside the façade. Ground profiles at 3 m intervals place the gutter low
points near u 18.6. Use the visible concrete edge at u 18.1 and end
before the crossing at Clinch. Keep parking on the east side only
through this block. The exact corner radius and terminations are estimates.

## West of the tracks at World’s Fair Park Drive · part 483

At E6, [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236061,3984011,236129,3984079/884x884.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236061,3984011,236129,3984079/884x884.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show four small
raised caps along the ridge and a taller feature where the south wing
joins it. The old rectangular gable covered the side wings and extended
well beyond the walls. In the [2016 Eastern Tennessee survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
use (−548.1, −308.9) as the origin, u = (0.87727, −0.48) toward
the tracks and v = (0.48, 0.87727) along the building.

[fairRailRoof.js](../../src/fairRailRoof.js) follows the 15 mapped wall
edges to within 9 cm. The main roof rises 0.48 m per meter from a
26.38 m eave to the 29.52 m ridge. The small caps reach about 30.6 m.
Two returns at (7.13, 47.67) and (6.97, 47.70) reach 36.04 and
36.05 m. The three lower roofs along the tracks step down toward
the south wing. The west equipment, spire profile, trims and colors
are approximations. Eaves end at the wall lines.

Warren LeMay's photographs from under Western Avenue, September 11, 2022,
CC BY-SA 2.0 ([closer](https://commons.wikimedia.org/wiki/File:Knoxville_Iron_Foundry_Complex-Nail_Factory_and_Warehouse,_World%E2%80%99s_Fair_Park_Drive,_Knoxville,_TN_-_52472990677.jpg)
and [wider](https://commons.wikimedia.org/wiki/File:Knoxville_Iron_Foundry_Complex-Nail_Factory_and_Warehouse,_World%E2%80%99s_Fair_Park_Drive,_Knoxville,_TN.jpg)),
show old brown brick of mixed firings on the south wing, gray painted
sheds along the tracks and a dark gray lantern on the ridge. The walls
now follow them instead of the mapped orange brick. The lantern has
large windows, which the model leaves out, and the bridge hides its top.

The red is muted here, on the gabled shed (part 1034), on the long
school roof off Broadway (part 635) and on the roofs at Lower Drive
(part 43). Each was compared with the October 2025 NAIP from above.
In CIELAB the first colors rendered 17 to 23 units redder than the
photograph. The present ones are scaled to its hue and chroma, allowing
for the 2 units red and 6 yellow that sunlit neutral surfaces gain in
the model. They describe one dry autumn day, not a paint sample.

The 68 m comparison square is centered on (−528, −290). Inside the
original footprint, both meshes cover all 4,457 non-noise returns above
y=23.2 m. Median absolute error fell from 75 to 6.6 cm and the 95th
percentile from 2.18 to 1.27 m. Errors above 30 cm fell from 3,726
to 678. The maximum rose from 7.04 to 8.10 m near (19.33, 0.70),
where the photos show tree cover. The survey has 55 unclassified
returns above 28 m in 17 < u < 22 and 0 < v < 3 there. For the
1,994 building-class returns inside the footprint, median error fell
from 69 to 6.3 cm, the 95th percentile from 1.76 to 0.66 m and the
maximum from 3.26 to 2.50 m. These are fit residuals for the survey
used to model the roof.

## L&N depot on World’s Fair Park Drive, part 271

Compare the [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236164,3983881,236230,3983947/990x990.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236164,3983881,236230,3983947/990x990.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP crops with
[the 2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in a 66 m square centered at (−426, −159). Allow for roof displacement
in the photos. The wall outline, facade details and neighboring passenger
station remain as before.

In [the depot frame](../../src/fairDepotRoof.js) the roof falls westward
at 5.34%. Fitting 1,548 returns gives y ≈ 25.74 + 0.0534 u. Thirteen
separate groups at y = 27.28–27.68 m match the pale housings. Sixty-one
returns along the narrow strip near u = 10.2 reach 26.46–26.68 m.
The dark panel group has two long columns and a shorter east column.
Panel divisions, fans and intake hoods are approximate. The stack has
15 high returns at 35.09–35.35 m. Its southeast corner is clipped to
the existing parapet. The 2 m height grid follows the main surfaces
including the intake hoods and omits individual fan rims.

For 1,137 building-class returns above 25.3 m inside the footprint,
median absolute vertical error fell from 63 to 2.6 cm. The 95th
percentile fell from 1.43 to 0.48 m and the maximum from 9.85 to 1.60 m.
For all 2,721 non-noise returns there, the median fell from 70 to
3.3 cm and the 95th percentile from 2.01 to 1.29 m. The largest
remaining error, 8.81 m, is a low return at the north edge of the
stack, near (u, v) = (13.63, 8.46). The survey includes returns at
multiple heights around the stack and trees at the north end.
These are fit residuals against the survey used to place the roof.

## Clinch Avenue west of 13th Street · part 878

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235952,3983477,235988,3983507/1080x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a dormer
facing Clinch and a narrower gable toward the alley. In
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235952,3983477,235988,3983507/1080x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) the front is mostly in shadow.
The previous survey correction gave the entire building a skirt with a
flat center. It raised the porch and the little southwest addition.

Use the northwest wall corner (−663.3, 255.8) with u along Clinch toward
13th and v toward the alley, model yaw atan2(3.3, 7.4). The
[2016 USGS lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
gives a rise of 0.825 m per metre across the main pitches. The eaves
are at 42.25 m and the short ridge at 45.84 m. The front dormer reaches
45.22 m. The rear gable has a 2.56 m half-span and rises to 44.36 m.
The porch follows 38.74 + 0.233v and the rear addition 38.53 + 0.32u.
The 46.73 m stack position follows high returns near (6.42, 8.16).
Its shape, the trim, finishes and hidden wall junctions are estimates.

[clinchHouse.js](../../src/clinchHouse.js) keeps the mapped footprint and
uses the same profile when loading the older distributed data and the
new hip in the aerial roof table. At the 200 class 6 returns inside that
outline, median absolute error fell from 0.452 to 0.037 m and the 90th
percentile from 3.387 to 0.114 m. These are residuals on the survey used
for the fit. The roof covers the entire outline and leaves 0.22 m between
its eaves and the nearest neighboring roof in plan.

## World’s Fair Park Drive at the rail yard (E5)

The building on the north side of the curve has a 58 m street wall and two
angled ends. The [2016 USGS lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
shows an arch cresting at about 41.5 m. In `src/fairBend.js` the x axis runs
35° north of east from (−405.1, −411.6). A quadratic fit to the central
roof describes both its curvature and the slight skew of the crest.
Separate fits at either end turn down to the original footprint. The
northeast coping stands at 41.12 m. The generated walls now meet a lower
fascia at 39.25 m, clear of the lowest part of the arch. The surface grid
also clears 22 cells at 40.44 m just beyond those walls.

For the photo comparison use a north-up 60 m square at (−385, −433).
To register the four wall corners, the [2025 crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236210.25,3984157.22,236270.25,3984217.22/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
moves 2.25 m east and 0.78 m south and the [2023 crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236204.40,3984156.90,236264.40,3984216.90/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
moves 3.6 m west and 1.1 m south. Both flights show rooftop equipment on
the southwest half of the arch. The enclosure by the rear edge has 75
survey returns above 41.7 m to constrain its slope. The arrays beside it
appear only in the later photographs. Their individual sizes, heights
and counts are approximate. The nearby ground photos do not resolve them.

Across 2,996 survey points inside part 723 between elevations 39 and 45 m,
the median absolute vertical error fell from 18.4 to 2.0 cm, and the
95th percentile from 67 to 40 cm. The maximum rose from 4.02 to 4.62 m
at nine unclassified high returns near (43, −16) in local coordinates.
Neither later flight shows a clear structure or shadow there.

## James Agee Street south of Highland

Part 574 is on the east side of the street. The
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235754,3983618,235778,3983642/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows two valleys converging on the main ridge. Trees obscure most of
the street side in the
[April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235754,3983618,235778,3983642/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).

Measure u east and slightly north from (−863.8, 122.5), parallel to
the south wall, and v along the street toward Laurel. Opposing slopes
in the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
meet at u 5.75, y 56.80 on the main roof and v 5.05, y 56.82 on the
street gable. The lower roofs at both ends fall to about y 49.7.
[ageeGables.js](../../src/ageeGables.js) keeps the existing ground outline,
splits the side walls at the lower roofs and uses a common pitch of 0.96
above the second floor. The aerial bake records the main gable. The mesh
supplies the other pitches and heights on the 2 m surface grid.

For the 141 classified building returns inside the footprint, median
absolute height error fell from 1.03 m to 0.032 m and the 90th percentile
from 2.21 m to 0.086 m. The exact overhangs remain estimates. Five
returns on the lower south roof project beneath the upper eave, within
0.34 m of the edge. The taller returns there support carrying the upper
ridge to v 9.34. The aerial does not resolve the trim or chimney details.

## 11th Street above World’s Fair Park Drive

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236097,3983713,236129,3983741/960x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows two parallel ridges and three light chimney caps beside the
playground. The [April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236097,3983713,236129,3983741/960x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the same pair of roofs with more shadow. The earlier model gave
part 452 a flat central section and part 453 a hip.

In [eleventhGables.js](../../src/eleventhGables.js) measure u along the
ridges, 0.4065 radians north of east from (−519.7, 26.3), and v toward
Clinch. The [2016 USGS point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
gives slopes near 1.2 on both main gables and 0.68 on the cross gables.
The main ridges reach y 43.53 and 43.39. The chimney caps reach 44.84,
44.65 and 44.55. Eave positions, details of the small projecting bays
and chimney widths are estimates. Leave 14 cm between the overhangs.
The two mapped footprints, porches and steps stay in place.

For 282 classified building returns inside both outlines, median absolute
error fell from 69.6 cm to 6.7 cm and the 90th percentile fell from
2.60 m to 0.27 m. The model covers both footprints and clears the next
one to the south by 54 cm. The comparison covers a 32 by 28 m rectangle
centered at (−510, 28).
