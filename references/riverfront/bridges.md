# River bridges

Part of [Riverfront and Neyland Stadium](../riverfront.md), which has the numbered photographs and cameras.

## Henley Street Bridge and Volunteer Landing

Rechecked Antony-22’s 6,240 × 4,160 photographs [2025a](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025a.jpg) and [2025b](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025b.jpg) from opposite sides. The west view shows ten openings in a typical panel, round bosses on the posts, dark square fittings and a ladder at the north channel light. The ends of the panels follow the existing pier and streetlight stations. Opening counts in shorter bays, chamfer depths, beacon fittings and ladder spacing are estimates.

The east view shows the two flat shades above the river walk, their cage bars and the folded orange and white pennants. [USGS 3DEP Eastern Tennessee, 2016, tile 2584597SW](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/TN_Eastern_TN_LiDAR_2016_B16/TN_Eastern_2_16_B16_Del2_2016/LAZ/USGS_LPC_TN_Eastern_TN_LiDAR_2016_B16_2584597SW.laz) gives lamp head clusters near −80.4, −44.0, −34.9 and −25.5 m on the local quay axis. Other positions along the west walkway interpolate between those points and the photograph. The white pennant on the stepped section is positioned from the photograph. The east quay retains the earlier lamp placements.

## Gay Street Bridge

The October 11, 2025 NAIP frame `tn_m_3508301_ne_17_030_20251011` gives the north turn lanes on Gay Street Bridge.

Compare [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237010,3983500,237084,3983574/1110x1110.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237010,3983500,237084,3983574/1110x1110.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) in a 74 m square centered at (424, 218). The approach to West Hill continues south to the bridge, with a narrow island splitting the east crossing. The aerial fixes the five directions and three stop lines. Individual stripe counts, faded ends, curb radii and the gap at the northwest corner are estimates. The road surface follows the north abutment without adding a traffic connection to the span.

Four 4 m grid heights follow the 2016 USGS road returns and the 27.8 m deck. For 1,131 ground returns within 5 m of the approach axis from z = 199 to 236, median absolute height error is 2.8 cm and the 95th percentile fell from 25.2 to 14.7 cm. The western edge still rounds off the retaining wall. The worst sample differs by 1.61 m there.

## K14 · Henley Street Bridge, last pier in the river

In [Henley Street Bridge 2025a](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025a.jpg)
and [2025b](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025b.jpg)
(Antony-22, 1 April 2025, CC BY-SA 4.0), water reaches the foot of
the pier 433.45 m along the deck. In the model a spur of earth rose
through the footing and into the adjacent arch. The USDA NAIP views of
11 April 2023 and 11 October 2025 on tile 3508301 NE show the bank
on either side. The deck and its shadow hide much of the gap.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
includes high returns near deck level among the points classified as
ground and water. In project metres use class 9 at −1.25 ≤ y ≤ 0.6
and class 2 at −0.9 < y < 18. Trace the first dry returns alongside
the last low water returns. Between x 220 and 312, fit the triangles
of the 4 m ground grid to the lower slope. Interpolate the obscured
part between the exposed flanks. The −5 m values in
[riverBanks.js](../../src/riverBanks.js) continue the existing submerged
grid to clip the water mesh. They do not measure the depth of the river.

Of 148 low water returns in the check area, 24 were on dry land and
all now lie over submerged terrain. On 297 of 1,503 ground returns
held out of the slope fit, median absolute height error went from
0.42 to 0.36 m, the 90th percentile from 2.35 to 1.26 m and the
maximum from 9.57 to 3.33 m. The exact waterline varies with river
stage. Between x 212–332 and z 744–840 the clipped river gains
995 m², with a closed boundary and no inverted triangles.

The bridge surface is unchanged on 25,553 probes across the length
of the deck, including both approaches. The ground mask drops 55
formerly passable cells now in the water beneath or beside it.
The shrub sampler uses the previous grades to preserve all 1,906
seeded positions and sizes. Plant roots follow the new grade.

Two details of the same view are easier to see with the false bank
removed. Use the [listed camera](../riverfront.md#cameras) for 2025a. For the 6240 × 4160
original take the rectangle from (480, 1770) through (1700, 2520).
For local registration around the pier, multiply the projected model
pixel coordinates by 1.067 about (1130, 1900) and put that anchor at
(608, 126) within the comparison.

* The lower transverse tie north of this pier was at station 426.125 m,
  row 421 of the comparison. Both photos show an opening there. The tie
  is one bay farther north at station 420.9 m, projecting to rows
  327–330. Its visible center is around row 335 in 2025a. The next tie,
  at station 415.675 m, projects to rows 262–267 and stays in place.
  The deck and rib profiles in [bridge.js](../../src/bridge.js) are unchanged.
* The open rock face under the south arch has patches of brush, and
  shrubs screen the ground below the trunks to the west. Project the
  visible groups onto the corrected grade. East of the bridge the
  aerials and 2016 unclassified returns locate a strip of vegetation
  on the lower bank. The 50 clumps in [trees.js](../../src/trees.js)
  represent these patches. Counts, heights and individual centers
  are estimates, particularly in the survey gap under the deck.
  Sampling the bridge triangles at 25 cm spacing over the plant
  footprints leaves at least 8 m above their nominal tops. The lowest
  root center is on ground at y 1.42 m.

## Railroad bridge over the channel (I14)

In [NS K&A Line Bridge 2025c](https://commons.wikimedia.org/wiki/File:NS_K%26A_Line_Bridge_2025c.jpg)
and [2025d](https://commons.wikimedia.org/wiki/File:NS_K%26A_Line_Bridge_2025d.jpg)
(Antony-22, 1 April 2025, CC BY-SA 4.0), the opening between stations
217.4 and 265.3 m has red boards at each end, a green board near the
middle and a ladder above the northern masonry pier. The full-length
side railing previously crossed this opening. Leave the truss clear
except for the short access frames visible next to the green board.
Keep the rail alignment, the original six panels and both pier stations.

For photograph 2025c, use 17 joints on the upper and lower chords,
with the waterline as a height check. The fitted camera is at
(−119.30, 2.19, 783.52) with focal length 4,199 pixels in the original
6,240 × 4,160 image. The three board centers are near (1572,1699),
(2459,1783) and (3191,1854). See [the projection test](../../test/railbridge.test.js)
for the camera axes. The marks were placed from this same photograph.
Check above the track at 0.5 m intervals along the span. The upper
braces clear all 276 vertical probes through 5.4 m above the rails.

At station 217.4 the visible shaft broadens by about 8% from the upper
masonry to the base. The old model widened it by 25%, nearly hiding
the ledge at the top of the flared concrete collar. In the
[2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json),
28 points between y 3.1 and 7.8 span about 4 m along the track.
The 108 points from y 1.25 to 2.6 span about 6.7 m after removing
the outer percentiles. Use a 3.83–4.14 m shaft on a collar 6.48 m
across at the top. Ribbed steel continues into the water below the
collar. Board sizes, pile spacing, ladder rungs and the finer steel
members in [railbridge.js](../../src/railbridge.js) are estimates.

## South approach to the railroad bridge (I15)

The right end of [Antony-22's downstream view](https://commons.wikimedia.org/wiki/File:NS_K%26A_Line_Bridge_2025c.jpg)
(1 April 2025, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/))
shows a low open truss at the bank. Moving out over the river there
are six triangular panels, then a taller seven-panel span with diagonals
leaning toward its center, then six more triangles. The two nearer
shore piers have ledges just above the water. The next two have
stone courses and deeper caps.

Use the same camera as I14. For the 1940 × 730 window starting at
(3830,1750) in the original image, the four shafts at row 550 span
about 232, 190, 195 and 175 pixels from left to right. The old bridge
rendered at 287, 261, 236 and 219 pixels. The adjusted profiles give
235, 194, 194 and 187. The projected waterline differs by 10–20 pixels.
The change keeps the track alignment and water level fixed.

The [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
confirm the change in depth. Within 5 m of the track center and 28 cm
of the estimated lower chords, the median heights are 11.84, 8.92,
8.65 and 8.89 m above datum, going north from the south bank
(71, 135, 92 and 103 returns). The first span previously used a solid
girder ending near y 14.6. Its shallow truss now lands on a raised
seat at station 28. Returns near the top of this seat extend across
about 6.9 m. Its underside, the short end panel, bearing plates,
web thicknesses and stone joints are estimates.

The [bridge mesh](../../src/railbridge.js) keeps the same sequence of
steel colors on the other spans. The channel truss, both of its
supports and the other railway crossings are unchanged.

## J14 · Henley Street Bridge, center span and footways

In the [USGS 2016 point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
measure station *s* along the chord from (36,391.4) to (305.4,876)
and offset west across it. Select the two parapet rows 0.86–1.37 m
above deck height between stations 7 and 544. Their least-squares
fits on alternating samples give offsets −12.807 + .001354 s and
13.177 + .001323 s. Use 13 m either side of .185 + .00134 s and
ease to the original joins over 23 m north and 30 m south. Keep
all deck elevations, rib spacing and pier stations.

On 1,436 withheld returns the median absolute distance to the
nearest parapet falls from 2.78 to 0.17 m and the 95th percentile
from 4.35 to 0.41 m. Independent checks on the four tapered river
pier faces between elevations 3.2 and 16 m give median distances
of 0.07–0.13 m. The 44 parapet lamps follow the same frame.
Four overlapping narrow map traces formerly put paths at different
levels, two descending to the water. Replace them with one 1.68 m
path on each side, centered 11.86 m out. The road and bank below
retain their ground elevations.

In USDA NAIP tile 3508301 NE (EPSG:26917, bounds
236772,3983028–236867,3983136), the elevated span leans west in
April 2023 and east in October 2025. Use the survey for position.
Across the middle 82 m the visible widths including the parapet
faces are 26.9 and 27.05 m respectively. The modeled rails are
26 m apart at their centers. The 2023 shadow obscures the west
line. In 2025 the two continuous bright stripes measure 18.8 m
apart. Seven successive 40 m sections from station 180 to 460 give
18.7–18.9 m. Narrow the six-lane paint there and ease back to the
mapped approaches over 36 m at either end. The curb spacing remains
21.9 m. Brighter marks superimposed at about 10 m intervals are too
small to identify.

[2025a](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025a.jpg)
and [2025b](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025b.jpg)
(Antony-22, 1 April 2025, CC BY-SA 4.0) show paired low fixtures
and short ladders on the north faces of the two southern river
piers. The modeled sill is at 7.9 m. Fixture dimensions, tilt,
ladder offsets and rung counts are estimates from the two views.
The red channel markers remain on the two northern river piers.
