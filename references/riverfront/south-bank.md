# South bank along the river

Part of [Riverfront and Neyland Stadium](../riverfront.md), which has the numbered photographs and cameras.

## South bank lookout above the bend (L14)

Compare the tan paving, guard and two groups of three dark seats in
[April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236989,3982983,237057,3983023/1360x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236989,3982983,237057,3983023/1360x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236989,3982983,237057,3983023/1360x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). These USDA NAIP frames cover
x 366–434, z 732–772. The [2016 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236989,3982983,237057,3983023/1360x800.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
predates the current paving. The two pale strips at x 377–384, z 754–761
are clearest in spring 2023 and largely hidden by shade in 2025.
Represent the visible drainage apron as pale edges around a darker strip,
clipped to each terrain triangle. The images do not establish a pipe,
an outlet shape or a continuous channel down to the water.

Rotate about (406,750) with yaw 0.485, u along the river toward the
northeast and v uphill. In the [2016 USGS cloud](../school-terrace.md)
look for the break near v −2. A narrow row around y 22.48 traces the
top of the guard. It turns inland at u 10 and reaches v 4.5 around
u 21.5. The paved level at v 1 falls from about y 21.8 at u −14 to
21.2 near u 2 and 21 near u 9. The 4 m terrain rounds the lip into the
slope and falls below y 18 at the east bend. Carry the deck back to the
existing walk, with a retaining face down to the terrain. The model
allows a few centimeters over the surveyed paving to clear the mesh
and connect to the walk. Guard members, seat design, retaining face,
materials and the drainage function are interpretations. The generated
walking data covers the deck and includes the river guard and seats.
The terrace and drainage apron leave the bank heights unchanged.

Three plantings break up the inland walk near (396.6,760.1),
(407.4,754.5) and (420.1,750.3). In the near-infrared frames linked
below, their peak (near-infrared − red) / (near-infrared + red + 1)
values are 0.15–0.17 in spring 2023 and 0.07–0.14 in autumn 2025.
The dark patches beside them change direction between the flights
and appear to be shadows. The small beds, foliage height and narrow
curbs are estimates. Check their positions against the three barriers
in the walking data.

## South bank beside the truck yard (N12)

The overhead check at (704, 432) faces clear water. The nearest bank
runs past the truck yard. In the [April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237303,3983233,237375,3983281/1080x720.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237303,3983233,237375,3983281/1080x720.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237303,3983233,237375,3983281/1080x720.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
aerials, six small tree crowns stand between the slope and the trailers.
The comparison frame is 72 by 48 m, centered at (716, 498).
Keep the six crowns separate. Widths of 4.3–4.7 m approximate the
green patches in both 2023 and 2025. Trunk positions, species and
heights of 5.5–6 m are estimates. The older laser scan predates the
current crowns. The truck positions change between flights.

The river mask cut through surveyed land. At (712, 500), for example,
the old terrain stood at y −4.17 m and nearby ground returns were
around +1.75 m. Fit 29 existing 4 m grid vertices in
[riverBanks.js](../../src/riverBanks.js) to the [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Use the same triangular interpolation as the terrain. Reserve every fourth
return before fitting and constrain the slope to keep the water samples
below the fixed y +0.15 m surface. At 435 held-out ground points in the
changed strip, median absolute height error fell from 1.86 to 0.10 m
and the 90th percentile fell from 4.76 to 0.31 m. All 71 affected
water returns remain submerged. Of the changed ground samples at least
2 m above the datum, 129 fell below the model waterline before and none
do now. The submerged heights are estimates. The scan does not measure depth.

Seasonal water levels and tree shadows limit photo registration.
[TVA](https://www.tva.com/energy/our-power-system/hydroelectric/fort-loudoun-reservoir)
lists a winter minimum elevation of 807 feet and typical summer elevations
of 812–813 feet at Fort Loudoun Reservoir. Those operating levels do not
establish the river height in Knoxville on the flight dates.
As a check, take the first north-to-south drop below 0.2 in
(green − near-infrared) / (green + near-infrared + 1), smoothed with
a 0.225 m Gaussian, across x 700–740. Median distance from the model
shore to that edge fell from 4.22 to 1.47 m in the clear
[2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237299,3983227,237479,3983362/1200x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C2%2C1&coord_crs=EPSG:26917&dst_crs=EPSG:26917). It rose from 0.93 to 1.48 m in
[2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237299,3983227,237479,3983362/1200x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C4%2C2%2C1&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and from 0.75 to 1.28 m in
[2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237299,3983227,237479,3983362/1200x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C2%2C1&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Retain the surveyed slope. The comparison
cannot establish a single wet edge for all three dates.

At (720, 505) and (743, 498) the model showed turf or an isolated
piece of sidewalk. Trailers occupy different parts of the yard in each
flight. Median vegetation indices in roughly 1 m boxes at the two
points are −0.22 and 0.00 in 2021, 0.00 and −0.02 in 2023, and −0.09
and −0.07 in 2025. In 2025 a box on the tree row at (712, 507.1)
gives +0.27. Use the difference between infrared and red divided by
their sum plus one. Extend the light, worn apron to the verge, leaving
a broader strip of scrub to the northeast. Its material and the edge
under parked trucks are approximate.

## The south bank below the lookout (L14)

The sample at (400, 672) is open water. The old river mask submerged
much of the near bank. Use the [2016 USGS ground and water returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in EPSG:26917, with x = easting − 236623, z = 3983755 − northing and
y = elevation − 247.72 m. Fit the lower slope on the existing 4 m
triangles. Extending the fit to x 328–464 removes two square ledges and
a notch at the ends. The 109 revised heights interpolate the surveyed
bank. Heights under water constrain the shoreline only.

On 378 of the 1,962 ground samples along the central slope (x 354–446)
reserved from the initial fit, the final median absolute error is 0.18 m,
down from 2.71 m. The 90th percentile fell from 6.64 to 0.49 m. Manual
edits followed that first fit, so these are repeat checks. Four dry
returns still fall below the model waterline, down from 682. All 144
water samples across the wider reach stay submerged. Across 119
north–south sections at 1 m spacing from x 341 to 459, median distance
from the modeled shore to the first bright edge in the
[April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236963,3982975,237083,3983095/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
fell from 6.33 to 2.35 m. The edge uses the first 1 m wide median
brightness above 111/255. The [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236963,3982975,237083,3983095/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
has deep shadows from the buildings. Water levels vary between flights.

The walking mask is unchanged. Walking heights follow the ground
on the slope and the upper surface stays above it. The export clip
at x 324–468, z 680–768 contains 960 water triangles, all facing up,
with closed boundary loops. It covers 621 m² less ground than before.

## Vegetation on the slope below the south-bank lookout (L14)

Between x 340 and 460, four additional deciduous crowns rise above
patches of brush. Preserve the existing trees and small procedural
shrubs. Leave gaps around the drain west of the lookout, the terrace
and the more sparsely vegetated center of the slope.

Compare the near-infrared, red and green bands in the USDA aerials from
[3 April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236963,3982975,237083,3983095/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
[11 April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236963,3982975,237083,3983095/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236963,3982975,237083,3983095/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
Building shadows obscure much of the bank in October. As a placement
check, smooth (near-infrared − red) / (near-infrared + red + 1) with a
0.5 m Gaussian. At the 43 added centers the larger spring value ranges
from 0.13 to 0.54. The aerials show where to place foliage but cannot
establish its height.

At x 350.1, 370.1, 410.4 and 430.2 the highest unclassified
[2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
within each proposed crown stand 6.5, 4.0, 4.1 and 6.7 m above the
local surface. Use the median of the nearest 12 ground or water returns,
excluding samples farther than 2.5 m from the nearest one. The scan
predates the latest plant growth. The four tree heights of 5.3–7.2 m,
trunk locations, species and 39 low clumps in [trees.js](../../src/trees.js)
are estimates. Each clump represents a patch of cover.

## Floating slips west of the railroad bridge (I16)

The sample at (112,944) lies beside the inner float. Compare the USDA
NAIP [April 2023 view][i16inner2023] with the [same area in October
2025][i16inner2025]. The newer flight shows two remaining fingers on
the 53.7 m inner float. Use that date throughout. Along the
[outer dock][i16wide2025] the rows have six and thirteen fingers.
The [west arm][i16west2025] has twelve short and thirteen long ones.
The old mapped outline left out the inner walkway and the berths.

In [southSlips.js](../../src/southSlips.js) measure from (112.5,929.4)
along the inner walkway toward the southwest, with unit vector
(−0.56,0.8285). The perpendicular points inland along the gangways.
Measure the outside rows from each change of direction on the river
side of the dock. Spacing is about 4.44 m along the bend. The tips
of these thirteen fingers reach approximately 13–13.5 m from that
edge, including the 2.95 m wide walkway. Boats obscure several tips.
The western end continues about 60 m beyond the terrain grid.

The [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
put the outer deck near y 0.06, about 60 cm above the river at the
time. The east ramp climbs roughly 2.5 m over 26 m. Keep the deck
60 cm above the model water surface and extend the ramps 2–4 m
inland so both meet the 4 m ground grid within 16 cm. The rail
profiles, widths and ramp ends are estimates. Regenerate the walking
strips with `node pipeline/2g_walk.mjs`. Check the center and both
sides against the rendered triangles at 20 cm intervals. All 13,752
samples meet a surface within 2 cm in height.

[i16inner2023]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236689,3982767,236761,3982847/1080x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[i16inner2025]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236689,3982767,236761,3982847/1080x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[i16wide2025]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236615,3982731,236783,3982859/1680x1280.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[i16west2025]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236533,3982645,236685,3982809/1216x1312.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917

## The rocky shelf west of Gay Street Bridge (L13)

The draw at (480, 592) is in open water. On the south side, the old
water mask cut into the slope east of the L14 fit. The
[April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237079,3983042,237155,3983106/1216x1024.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a strip of pale rocks with a bend near (508, 672). Building
shadows obscure much of the same shore in
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237079,3983042,237155,3983106/1216x1024.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The wet edge changes with the pool level.

Fit 41 vertices of the 4 m grid from x 468 to 516 to the
[2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in the L14 coordinate system. Use the terrain triangles and downweight
large residuals. Check the bend against both ground and water returns
and keep one continuous shoreline. The median elevation of the 86
nearshore water returns is −0.46 m. All stay below the model's +0.15 m
surface. Submerged heights only constrain the shape of the bank.

Of 1,309 ground returns in the low strip between x 466 and 519,
1,006 are above +0.15 m. The model submerges 10 of those, down from 165.
On 290 returns set aside before the initial fit, median absolute
height error fell from 0.41 to 0.12 m and the 90th percentile fell
from 2.57 to 0.37 m. These are repeat checks after local adjustments.
The water export over x 456–532, z 648–716 has 343 upward triangles,
closed edges and 83 m² less water. Keep walking heights on the slope
and close the submerged cell at (506, 678).

Use the [spring](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237087,3983037,237199,3983145/1120x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [fall](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237087,3983037,237199,3983145/1120x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917) near-infrared bands
to place 22 patches of low brush, leaving the pale gully open.
Median spring NDVI in 1 m boxes at their centers ranges from 0.14
to 0.41, calculated as (near infrared − red) / (near infrared + red + 1).
At x 513.7, 519.3 and 519.5 the highest unclassified returns within
2.3 m stand 2.8, 2.6 and 4.2 m above the slope. Those older returns
are much lower to the west. The clump shapes and current heights are
estimates. The existing tree centers stay fixed and two roots follow
the revised slope. Keep the old grade for the procedural shrub selection.

## J15 · South bank between Henley and the railroad bridge

Compare [3 April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236751,3982848,236831,3982920/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
[11 April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236751,3982848,236831,3982920/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236751,3982848,236831,3982920/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
USDA NAIP. The 80 × 72 m frame centered on (168, 871) covers the bend.
The outermost branches project well past the waterline. In places
the previous bank followed those branches. The long pale line that
crosses the shallows shifts between flights. Its origin is unclear.

In the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
take sections northeast from (160, 888) on a 45° bearing.
Compare class 2 ground returns up to 6 m inland and class 9 water
returns within 10 m offshore in the central strip, between x 153 and
194 and stations −10 to +52 m. The water returns have median height
−0.54 m. The model uses a fixed +0.15 m pool. The
[TVA seasonal operating range](https://www.tva.com/energy/our-power-system/hydroelectric/fort-loudoun-reservoir)
does not give local water levels on the flight dates.

Fit 58 vertices of the existing 4 m grid in `src/riverBanks.js`.
Reserve every fifth return from the least-squares fit. On 127 reserved
ground returns the median absolute error falls from 0.54 to 0.16 m.
The old terrain projected through the water surface at 392 of the
679 water returns, including 86 of the 142 reserved. All now lie in open
water. Submerged terrain constrains the shoreline only. The scan gives
no river depth. The same triangles supply the walking elevations and
the surface grid. Close the 39 newly submerged pathfinding cells.

The outer crown near (178, 845) reaches about 16.5 m above datum.
The smaller one near (187, 839) reaches about 12 m. The aerials also
show an overhang just east of the railway and a break in the crowns
toward the middle of the bend. Seven trees extend the existing groups.
Estimate root positions on dry land and angle the trunks toward the
upper returns. Keep the same placement in winter and at both levels
of detail. The 17 clumps of brush below the high crowns approximate
the lower vegetation. Three existing shrubs move upslope without
changing the placement sequence elsewhere. See `test/riverBanks.test.js`
and `test/gisTrees.test.js`.

## K15 · Terraced lawn east of Henley Street Bridge

In USDA NAIP [3 April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236907,3982912,236963,3982964/1120x1040.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [11 April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236907,3982912,236963,3982964/1120x1040.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236907,3982912,236963,3982964/1120x1040.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), three pale curves cross the grass at
the south end of the bridge. The old land map shows the surrounding walk
but leaves grass on all 87 samples along these three centerlines.
Take the 56 × 52 m view centered at (312, 817), with the bridge and
apartments hidden to avoid their apparent displacement between flights.

Measure east along the river walk from (304.3, 809.3) on the axis
(.890, −.456) and inland on (.456, .890). The three strips center on
arcs of radius 7.14, 9.38 and 12.31 m with straight tangent ends.
In [henleyLawn.js](../../src/henleyLawn.js) their width is about 0.62 m.
Check brightness profiles across each strip at half-meter intervals
along the river axis, excluding the ends that merge into the walk.
Median displacements from the fitted lines are 0.03–0.05 m per curve
in October 2025 and 0.12–0.13 m in April 2023. These quantify alignment
within the images. Absolute accuracy is limited by 30 and 60 cm pixels.

The [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
agrees with the existing grade under the grass to a median 0.022 m
on 1,072 class 2 returns. It predates the plantings. Keep that grade
and the bridge deck and collision heights. Model the pale strips flush
because the aerials do not establish a step height. The tan paving along
the river turns east by the third planting. Three small crowns there
are distinct in April and cast shadows toward the river in October.
The [April infrared](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236907,3982912,236963,3982964/1120x1040.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the planted strip at the fork. Tree heights and widths,
the four clumps at the fork, paving materials and pit sizes are estimates.

## South bank east of Gay Street Bridge (M13)

The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237179,3983111,237301,3983217/1098x954.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows pale stone between the river and the truck yard. The [October 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237179,3983111,237301,3983217/1098x954.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
puts most of that strip in shadow. Neither view supports fixed moorings
in the channel. The existing Gay Street Bridge deck agrees with 5,498
near-deck returns to a median 9 cm along this reach.

The [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
places the bank well above the modeled riverbed. Fit the four-metre
grid between x 580 and 664 to class 2 ground and class 9 water returns.
Of 2,384 ground returns, 471 were held back from the fit. Their median
absolute vertical error fell from 76 to 8 cm. All 74 water returns
in the strip remain submerged and 1,967 of 1,968 dry returns stand
above the model water plane, up from 1,380. The scanned water level
in the open reach was about 68 cm below that plane. The model edge
can sit farther up the slope than April's exposed stone.

Five large generated crowns obscured a lower row and a break beside
a patch of exposed stone. The [spring](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237179,3983111,237301,3983217/1098x954.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [autumn infrared bands](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237179,3983111,237301,3983217/1098x954.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show the vegetation continuing on either side of the break. The 36
modeled clumps describe that cover. Their size and spacing are estimates
from the older scan, crown shapes and recent shadow lengths. The
bridge casts a deep shadow across part of the row in spring. The
parked trailers change between flights and are omitted from this fit.
