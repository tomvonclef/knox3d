# Riverboat landing at the east end of the waterfront parking lot

The old 34.8 × 19.1 m hip roof on part 1033 extended over the berth.
The [April 2023 NAIP flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237221,3983401,237285,3983461/1024x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a white vessel alongside the
landing. The [October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237221,3983401,237285,3983461/1024x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2016 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237221,3983401,237285,3983461/1024x960.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show water there. All three show the two gangways and a narrow landing.
The latest image supplies the red hips, pale center, two small housings
and red band. The short projection to the west varies between dates and
is left out along with the vessel.

## Measured surfaces

Use [USGS eastern Tennessee 2016 lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in the project frame (EPSG 26917, east 236623, north 3983755, datum
247.72 m). The landing centerline runs upstream 0.412 radians north of
east. In `src/riverboatLanding.js`, u runs along that axis from (630,326)
and v points toward the river. The two tips in 2023 fall within 0.4 m
of the survey positions. Both appear about 1.6 m farther east in 2025.
Keep the lidar registration for the deck, roofs and ramp joints.

- The 34.6 × 10 m float at +0.86 carries an upper platform at +3.70.
  Keep one footprint in the building list for this structure.
  The 8.3 m square hips peak at +7.28 and +7.37 before the small caps.
  Inside 4 m of each center on both axes, returns between +5.6 and +7.6
  give median absolute vertical errors of 3.4 cm west (223) and 3.0 cm
  east (197). For 994 returns in the full roof interior between +3.2
  and +8.8, median absolute error drops from 1.51 to 0.05 m.
- Keep the common model water plane at +0.15. The local 2016 water
  returns have a median of −0.50. The float and gangways represent
  one position, without simulating drift or seasonal motion.
- The upper quay at +2.94 turns at the west end. The walk alongside
  the wall descends to the two gangways 14 m apart. The lower path
  and gangways are 1.65 m and 1.8 m wide respectively. The modeled
  retaining wall sits about 0.9 m riverward of the surveyed rail so
  the 4 m terrain triangles stay below the lower path. The 106 low
  returns within the gangways have 7 cm median absolute error.
- Fit the bank locally at 23 vertices. Use class 2 returns between
  u −27.6 and 9.25, v −14.78 and −10, excluding 1.24 m on either
  side of the gangway axes. Reserve every fifth source index before
  fitting. Use 259 points for the constrained least squares fit with
  a shoreline slope prior and clearance under both gangways and walk.
  For the 53 excluded points the median absolute vertical error
  drops from 1.12 to 0.08 m and the 90th percentile from 2.90 to
  0.17 m. The outer bank still uses the coarse terrain grid.

The aerials do not resolve every side opening, column, railing or
fixture under the roofs. The open sides, post spacing and thin cap
profiles are estimates. The two-meter surface raster keeps the
principal top surfaces and excludes thin railings. The walking data
includes the nine floor strips, retaining wall, rails and lower posts.
Run `node pipeline/2g_walk.mjs` after changing those dimensions, then
`node --test test/riverboatLanding.test.js` to check the path surfaces,
terrain clearance, roof heights and open berth.

## Upstream marina roofs at Riverfront Way (P10)

The draw at (912,144) looks over the channel between the railway bank
and the covered berths. Compare [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237479,3983535,237591,3983667/1120x1320.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237479,3983535,237591,3983667/1120x1320.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with the [wider 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237431,3983509,237655,3983671/1344x972.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [wider 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237431,3983509,237655,3983671/1344x972.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Both flights show shallow ridges,
with a step along each eave facing the river. The model had a flat
eastern lid and a rectangular western gable extending over a 2.6 m
recess. Keep parts 130 and 131 separate. Their six-corner outlines,
roof planes and height cells now follow the same profiles.

Use the [USGS 2016 lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in the model frame. For each roof measure u upstream from the
first original corner along the first edge, v perpendicular toward the
river. The western ridge follows v = 13.206 − 0.0014u, peak +7.08 m.
The eastern ridge follows v = 13.474 − 0.00252u, peak +7.07 m.
Keep the survey registration. Relative to the modeled connector,
the 2023 roof ends appear west and the 2025 ones east. At the upstream
tip of the long roof the 2025 image also differs by about 5 m to the
north. The two flights cannot establish a fixed displacement.

For verification sort distinct returns in x, z, y, class order in
788 < x < 1036, 35 < z < 253, excluding noise class 7. Withhold every
fifth index before fitting both pitches. Select −0.5 < v < 27 and
5.5 < y < 7.35, with −0.5 < u < 85.9 on the western roof or
−0.5 < u < 141.9 on the eastern roof. Cast vertical rays through
the generated geometry. The eastern roof met 3,050 of 3,200 withheld
samples before, 3,198 afterward. Median absolute error on hits fell
from 34 to 2.4 cm, 90th percentile from 74 to 5.7 cm. The western
roof met 832 then 841 of 848, with median error falling from 5.6
to 1.7 cm and the 90th percentile from 12.4 to 4.4 cm.

At [the joint in 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237507,3983550,237541,3983588/816x912.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) a pale walkway turns downstream
of the eastern gable. [The 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237507,3983550,237541,3983588/816x912.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) partly hides this
finger in shadow. The survey resolves the narrow connector at two
levels. Returns near +0.07 m continue down the finger near +0.14 m,
over survey water near −0.50 m. Keep that freeboard with deck heights
+0.72 and +0.79 m on the +0.15 m modeled river. The overhead bars
follow returns at +4.95 and +5.72 m. The link extends beneath both
roofs. Post spacing, beam sections, floats, deck widths and finishes
are estimates. The rest of the layout underneath the roofs is
occluded. The imagery varies by season and berth occupancy.

Run `node --test test/marinaRoof.test.js`. Check the gables from
(942,14,246) toward (897,3,188), and the link from (916,3.3,213)
toward (896,3,180). The surfaces in `src/walk.js` include both
walkable strips and the four supports beside the connector.

## Bank west of the riverboat (M12)

The draw at (592,400) is in open water. The nearest shore is under
the crowns west of the landing. Compare the
[April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237157,3983372,237247,3983448/1080x912.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237157,3983372,237247,3983448/1080x912.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237157,3983372,237247,3983448/1080x912.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP flights.
The two rows beside the parking aisle are clearest in spring. Check
the branches over water separately from the ground beneath them.

Use [USGS 3DEP Eastern Tennessee, 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in EPSG 26917. From (579,340), u runs 0.412 radians north of east
and v points toward the river. In −42 < u < 23 and −8.8 < v < 3 m,
fit the existing triangular terrain to 431 class 2 returns between
−0.65 and 2.4 m with 65 class 9 points bounding the wet side.
Favor dry ground at returns above the model waterline of 0.15 m.
Use a robust loss with 12 cm scale and a weak penalty on vertex
motion. The submerged surface is only an estimate. Leave the landing
from x = 604 onward in place.

Withhold 119 ground returns by point index before fitting. Their
median absolute vertical error falls from 14.2 to 9.2 cm and the
90th percentile from 72.2 to 25.2 cm. All 65 water samples now fall
on the wet side, compared with 58 before. Of the measured dry points,
one still falls below the waterline at (544.05,350.34), down from
16. The 4 m grid approximates the lip of the bank here.

Nine more trees follow the two rows on pavement. Six trees and nine
clumps of lower growth follow the bank. The large crown near (594,339)
rises to 15.9 m above the local datum. Replace the upright detection
with an instance rooted at (589.8,330.7) and leaning over the river.
The broad west crown reaches toward the promenade. Trunk locations,
inclinations and individual crown widths are estimates from the high
returns and the photographs. Keep the existing trees at the landing.
