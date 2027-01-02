# Streets and roofs on the hills south of the river

Part of [Riverfront and Neyland Stadium](../riverfront.md), which has the numbered photographs and cameras.

## Sherrod Road Southeast at Mimosa Avenue

The [October 11, 2025 USDA NAIP aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237303,3982849,237393,3982909/300x200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows four white stop lines around the triangular island. They are difficult to distinguish in the [April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237285,3982716,237465,3982896/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). No street photograph of the junction was found. Compare the overhead camera `725,336.61,876.1,725,36.61,876@.25@11.421186` at 3:2 with the 90 × 60 m crop, northwest corner (680,846).

Fit the long axis to each cluster of pixels above 215 in all three channels. At 30 cm per pixel, the approximate endpoint pairs are (703.8,872.9) to (705.8,878.0) from the west, (723.0,868.7) to (723.1,872.5) from the east, (720.7,880.1) to (718.4,881.4) on Sherrod and (740.5,877.0) to (744.5,881.7) on the diagonal road. The map’s Mimosa alignment differs from the aerial. The west line would extend 1.17 m beyond the mapped curb and the east line would cross the double yellow. Keep both in their approach lanes. The widths of 0.66 to 0.70 m are estimates. Check from Sherrod at `724,39.09,892,717.5,36.9,877@.25@56` and from Mimosa at `690,37.51,878,708,36.95,874@.25@56`.

At the four lines, split the paint at the local terrain triangle edges. On 1,188 samples of the resulting 18 triangles, the rendered mesh stands 0.040–0.066 m above grade around the road painter’s 0.055 m offset. The minimum clearance inside the curb map is 0.25 m. The stripe offsets are for rendering and do not change the walking surface.

Both aerials show a low grass island, clipped at its southern corner. The asphalt mask fills this gap even though the navigation grid already leaves the five interior cells outside the travel lanes. Trace the turf through (720.85,877), (738.90,875.85), (726.31,883.65) and (724.08,883.94). This leaves 71.36 m² of grass, at least 0.30 m outside each 8.5 m roadway and 1.43 m from the nearest stop line.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) shows a continuous slope across the island, with no clear curb step. The terrain falls from y 36.80 at the western corner to 35.87 at the eastern tip. Apply the grass material directly to this surface and keep the walk height unchanged. The tree detection at (726.8,879.7) has no corresponding crown in the survey or either aerial. Skip it after assigning the seeded colors and rotations.

## Mimosa Avenue Southeast by the railway

Two low buildings between Mimosa and the tracks were missing. Compare the [2025 NAIP photo](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237083,3982751,237203,3982831/400x267.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) centered at (520,964) with the [2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237043,3982709,237223,3982889/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The large construction site across the road changed between dates. Both roofs on the south side stayed in place and match [USGS Eastern Tennessee 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). The removed parts in the aerial roof corrections were elsewhere.

From (510.23,955.82), follow Mimosa at 0.4206 radians north of east. The 31.7 × 10.44 m shed rises from y 31.72 at the front eave to 32.16 along a shallow gable. The higher strip at y 32.5 wraps around the western end. The rear awning at the east end falls from 31.5 to 31.03. Across the entrance a smaller building has two offset roof planes dropping from 30.13 to 28.27 on one side and 28.74 to 27.73 on the other. Wall finishes, fascia thickness and awning supports are estimates. Existing exclusions in the parking data already cover the false vehicle detections along the front shadow.

Compare `505,44,948,539,28,960@0@55` and `513,42,986,489,28,978@0@55`. Against the generated mesh, the 90th-percentile absolute height difference was 3.7 cm for 1,198 high returns on the main roof, 6.1 cm for 71 under the awning footprint and 6.2 and 4.5 cm for 149 and 120 on the smaller roofs. Eight main-roof returns differed by over 30 cm near the narrow edges. The custom building geometry adds no wall-culling spans.

## Rock Street at South Broadway

Compare the [October 11, 2025 USDA NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236550,3983188,236670,3983268/400x267.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), 120 × 80 m centered at (−13,527), with the [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236519,3983148,236699,3983328/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Local shadows reach across much of Rock Street. The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) resolves three distinct profiles in place of the repeated flat membranes and generated roof equipment.

The uphill roof has two slopes of 0.33 m per meter, with a ridge at y 30.866 about 1 m toward the parking lot from the center of the walls. The downhill roof at (−19.45,547.75) has a pale sloping border reaching y 24.1 around a recessed dark center at 22.7. The longer eastern roof stays close to y 21.1. The initial pass kept the building footprints, corrected the 2 m surface samples and shortened the twelve affected wall visibility spans to fit the updated wall heights. See the [eastern footprint revision](north-bank.md#rock-street-above-neyland-drive) below. The fascia, wall finishes and exact extent of overhangs are estimates.

Compare from above at `-8,66,561,-17,24,527@0@55`. Within the wall footprints, 346 gable returns, 466 returns on the bordered roof and 566 on the eastern membrane gave median absolute height differences of 1.30, 0.91 and 1.00 m against the original building triangles. The revised meshes give 0.02, 0.03 and 0.02 m. The 90th percentiles are 0.05, 0.22 and 0.05 m. Differences reach 1.34 m along the narrow drop inside the pale border.

## Sam Houston Street Southeast

The [October 11, 2025 USDA NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237549,3982731,237639,3982791/300x200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers 90 × 60 m at (971,994). Compare the [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237506,3982672,237686,3982852/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The east house is part 1146. The original footprint, entry 123 by its n value in `pipeline/missing.json`, extended over the paved apron. An earlier survey correction had flattened its roof. Preserve the original input for the initial fit and update the replacement outline in `pipeline/aerial_roofs.json`.

The [USGS 2016 returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) resolve the ridge through (994.41,998.0), 64.6° clockwise from east, at y 49.54. Both roof slopes are about 0.33 m per meter. Allow 42 cm for overhangs around the 9.6 × 12.46 m wall rectangle. The shallower porch plane falls 0.185 m per meter toward the street and reaches y 47.92 at the outer edge. The porch posts, trim and beam dimensions are estimates. Keep both ends of the apron open. Check from `972.9,54,992.85,993,47.5,999@0@55`.

Of 463 main roof returns, 13 previously fell outside the mesh. The median absolute vertical difference for those with coverage was 44 cm. All now fall on the gable with a 2.2 cm median difference and a 5.5 cm 90th percentile. The corresponding median for 145 porch returns fell from 33 to 2.2 cm. All 36 two-meter roof samples match the rendered triangles within 1.4 cm. The 1,248 triangles at the house on the west side remained unchanged.

## Mimosa Avenue at Dawson Street

Compare the 50 m square at (830, 818) in [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237428,3982912,237478,3982962/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237428,3982912,237478,3982962/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The two houses were aligned with the map grid. Both images and the [2016 USGS scan](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) show roof edges parallel to the street.

In [dawsonRoofs.js](../../src/dawsonRoofs.js) local u runs 0.396 radians north of east for part 1143 and 0.422 for part 1119. The north hip rises from 38 to 41.48 m. Two lower roofs cover the sides. The south roof bends from the porch to a gable with a 35.48 m ridge. The short rear extension descends to 32.66 m above the lower yard. Extend its foundation below the lowest point of the terrain. The floor levels, supports, widths of the trim and placement of the walls below the eaves are estimates. The aerials cannot resolve the doors.

Of 654 class 6 points on the two roofs, 628 project onto the old meshes and 653 onto the correction. The median absolute height difference on covered returns fell from 0.756 m to 0.047 m. The count within 20 cm went from 96 to 646. These include the points used to fit the roofs. The unmatched point is just beyond the east eave of the south house.

## Two houses uphill of Sherrod Road

The rebuild records in `pipeline/aerial_roofs.json` and the viewer use the same outlines. The viewer accepts both generations of the city file. The main roof peaks are 44.6 and 45.8 m above the project datum.

The [October 2025 USDA NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237353,3982840,237417,3982890/1024x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237353,3982840,237417,3982890/1024x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show the house east of the drive running diagonally into the bank.
The old 21 × 22 m square extended well into the yard. The shorter
west house was rotated the other way. In [2016 USGS LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
the eastern ridge runs 24° north of east with two shallow extensions.
The western cross gables and the lower side roof follow axes at 25°.
Use parts 1111 and 1151 as anchors in [sherrodRoofs.js](../../src/sherrodRoofs.js).
Roof colors, eave projections and the west extension beneath tree cover
are estimates. Lower returns farther east are indistinct under trees in
both images and are excluded from the house.

Compared with 240 building returns within the eastern roof, the median
absolute height error fell from 0.36 to 0.06 m. For 189 returns within the
western roof it fell from 0.47 to 0.18 m. The lowest clearance to terrain
along the revised facade spans is 1.49 m. Keep the old yard edges open in
both the surface and walking grids.

## Sherrod Road near the south map edge, N16

The east wall of seed 916 extended into the uphill yard and the corner
of the neighboring house. The old eave crossed the modeled terrain by
0.63 m. Compare the [October 2025 USDA NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237414,3982725,237450,3982761/300x300.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
with the [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
The two projecting gables meet the east hip at about 69.25 m. Use
(805, 1012) with yaw 0.493 radians, the front ridge at u = 0.55 and
the lateral ridges along v = 1.34 and −1.44. The shallow apron, eave
extensions and walls beneath the roof are approximate. Keep the prior
66.7 m eave and leave the surveyed bank intact.

Of 276 class 6 returns between 65.8 and 69.6 m inside the roof bounds,
33 missed the old mesh. All project onto the correction. On the shared
243 points, median absolute vertical error falls from 0.48 to 0.19 m.
The new eastern wall has 2.13 m minimum clearance and the rear 1.94 m.
The old footprint extended beyond the navigation grid. Only in-bounds
yard cells outside the neighboring house are reopened.

## Flagship Way uphill block

The two uphill walls of part 510 reached only 36.7 m above the project datum. Their tops fell 1.02 and 1.85 m below the terrain. The model put a second irregular outline, part 511, on just part of the footprint. The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) predates the building. In the 21.9 by 77 m rectangle aligned to the mapped footprint I found 7,213 ground returns and 4,652 unclassified returns, with no class 6 building points. Those returns do not establish a roof elevation.

The [April 2023 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237227,3982716,237355,3982844/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237227,3982716,237355,3982844/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show one flat pale roof with the same west recess. Two small features on the roof sit about 4 and 40 m along the building. Neither matches the extent of the second outline.

The adopted roof elevation of 54 m is an estimate with roughly 3 m uncertainty.

- In April the shadow of the northeast corner falls near (715, 939.5), about 20.5 m from the mapped corner at (695.4, 945.2). Use the mapped corner to reduce the effect of roof lean in the photo. The shadow points at a grid bearing near 74°. After allowing for grid convergence, the April 11 sun at that bearing was about 36° above the horizon. A 20.5 m shadow suggests a rise of about 15 m above the parking area at roughly 39 m.
- For scale I checked Tapp Optical, part 404, in the same NAIP tiles. Its surveyed east roof edge is near 31.3 m and the adjoining pavement near 25.1 m. In the [April crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236971,3982635,237221,3982835/1000x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) the shadow spans about 8.3 m across that edge, consistent with a 6.2 m drop at a similar sun angle.
- In [October](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236971,3982635,237221,3982835/1000x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) the north side of Tapp Optical casts about 5.4 m across a drop of roughly 5.2 m. At Flagship the shadow extends about 13.4 m normal to the north wall and about 11.5 m normal to the west wall. Their combined length of about 18 m on similarly graded pavement is consistent with a roof in the low to mid 50s. Site grading since 2016, tree shade and edge registration limit the estimate.

[flagship.js](../../src/flagship.js) keeps the outer footprint, uses the high side for the facade floor and draws the two small roof features with estimated heights. With the correction, the same wall checks give minimum roof clearances of 16.28 and 15.45 m. No air gaps were found on the six main walls. Downward rays at all 408 surface cell centers inside the footprint hit the expected heights.

## Three gables north of Mimosa Avenue Southeast (N15)

At the bend east of Sherrod, part 1035 had a flat roof with preset
equipment. The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237337,3982890,237375,3982928/912x912.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237337,3982890,237375,3982928/912x912.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show three bands
of light roofing, paler panels toward the east and a short red bay
projecting into the parking area at the rear. Compare a 38 m square
centered at (733, 846), north up.

The [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
resolves the three main ridges at 43.84, 44.40 and 45.12 m near the
center of the building. In `src/mimosaRoof.js` the ridges run 20.65°
north of east from a frame centered at (732.6, 847.1). The red bay
has no clear building returns in this survey. Its height and pitch,
the colors and the wall positions under the eaves are estimates.

On 603 class 6 returns, including the points used to fit the planes,
the median absolute elevation difference dropped from 1.416 m to
0.023 m. The 90th percentile fell from 2.10 m to 0.055 m. The top
surface grid follows the slopes, and the rear extension and the
shorter front wall are reflected in the walking grid.

## Mimosa Avenue Southeast below the garage (M16)

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237163,3982808,237243,3982854/1040x598.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two white edge lines, a double yellow center and a strip of grass between the new sidewalk and the street. Compare the [wider 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237098,3982776,237254,3982862/1248x688.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237163,3982808,237243,3982854/1040x598.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) when the garage was under construction. The old paint followed the [mapped road](https://www.openstreetmap.org/way/19520823), north of the photographed center. The sidewalk was partly in the modeled traffic lane.

In `src/mimosaRoad.js`, u runs uphill from (607.57, 912.28), along the mapped 146 m east, 65.3 m north vector. The October center is 2.58 + 0.0115u metres to the south side of that axis. The white lines sit 3.43 m toward the garage and 3.22 m toward the tracks from the yellow. The 1.62 m walk follows the north gutter. The edges under trees, strip widths and tapers back to the original alignment are estimates. Both ends blend out before the existing driveways. The garage and gables north of the bend are unchanged.

I sampled the October image at one-metre intervals along the exposed section. At 51 clear sections the median absolute transverse difference from the yellow center fell from 2.05 m to 0.07 m. The white lines match the 59 and 34 clear sections to 0.05 and 0.04 m respectively. Those are registration checks on 30 cm pixels. The [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) predates the new walk. The median absolute difference from terrain is 2.1 cm at 1,443 ground returns in the lanes and 3.5 cm at 415 on the added south side. I kept the terrain and used the same alignment for the paint, pavement, parking exclusion and navigation. Four steep cells at the back of the walk follow grade continuously.
