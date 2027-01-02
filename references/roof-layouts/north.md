# Roofs north of downtown

Part of [Flat roofs and mechanical rooms](../roof-layouts.md), which has the surveys, the frames and the method.

## Tulip Avenue Northwest and Heins Street

The [October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235755.5,3984190.5,235811.5,3984246.5/700x700.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235755.5,3984190.5,235811.5,3984246.5/700x700.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) USDA NAIP images show stepped west walls and a bright strip along the south end. Compare the north-up 56 m square centered at (−839.5, −463.5) and an oblique from (−866, 58, −416) toward (−839.5, 29, −463.5).

Parts 1019 and 1020 originally had two nested rectangular roofs. [USGS Eastern Tennessee 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) shows the upper wing runs to the front wall above a shallow canopy at 30.44 m. The roof membranes are near 34.98 and 31.39 m, with two distinct slopes on the rear extension. The three equipment housings have measured tops around 32.4–32.5 m. Their precise shapes, the canopy underside, wall finishes and irregular west corners are estimates. The larger dark patch near the east edge has no matching raised object in the scan.

In `src/tulipWorks.js`, u runs parallel to Tulip from (−846.4, −487.3) along (3, 1) normalized, and v runs down Heins. Check four interior rectangles in meters, written as u range × v range. They are 10–26 × 4–18, 4–26 × 19.5–33.5, 1–5.8 × 34.6–38.7 and 7–26 × 34.6–38.7. For 4,113 laser returns there, median absolute vertical error against the mesh fell from 1.24 m to 0.018 m and the 95th percentile from 1.38 m to 0.06 m. The scan also supplied the fitted heights. Edge locations are less certain. Including wall and step returns above 29 m over the revised roof raises its 95th percentile to about 1.4 m.

The revised top surface agrees with downward triangle hits at all 217 two-meter grid centers under the roof and canopy. The correction clears 97 old roof samples and reopens ten four-meter navigation cells on the exposed ground. Seven inset visibility spans follow opaque facades. See `test/tulipWorks.test.js`.

## Arthur Street at Callaway Avenue

The [October 11, 2025 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235600,3984571,235720,3984651/400x267.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers 120 × 80 m centered on (−963,−856). Compare the [April 11, 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235548,3984526,235728,3984706/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Both show part 1015 with straight walls, a step at the northeast corner and a south wing. The former jagged outline filled part of the north parking aisle and the verge. The model placed the flat membrane at y 39.8.

Use the [USGS Eastern Tennessee 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) in a frame at (−939,−856), with u running 0.164 radians north of east and v toward the rear. The main roof falls 2 cm per meter on either side of v 1.4. The return above the north edge and the rear wing have slopes of roughly 1 cm per meter. Most of the parapet stands at y 41.56. A 10 m section at the rear rises to 42.01. Sixteen clusters of high returns agree with housings in the aerial. The casing edges and finishes are estimates. Compare from `-980,83,-802,-939,41,-854@0@55`.

Projecting the generated triangles onto 7,542 returns between y 40.85 and 41.68 inside the measured plan gives a median absolute height difference of 0.01 m and a 90th percentile of 0.028 m. Previously 134 had no coverage, and the rest had a median of 1.31 m. For 189 higher returns at y 41.77–43, the median fell from 2.63 to 0.03 m. Differences up to 1.56 m remain near the housing and parapet edges. All 480 surface samples agree with the mesh within 1 mm. Rays verify the nine wall visibility spans. All 3,542 triangles in the comparison on the west side of Arthur stayed unchanged.

## West Jackson Avenue opposite the railway

Part 722 occupies two roof bays on the south side of the street. [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236405,3984247,236451,3984293/828x828.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236405,3984247,236451,3984293/828x828.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the dividing wall, two dark rectangles on the west and repeated pale rectangles on the east. I treated these as rooflights. The opening profiles, housing dimensions and colors are estimates. Keep the existing GIS footprint. The upper corners in the October aerial appear about 1–2 m farther east than the mapped walls.

In the [USGS 2016 point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) the west roof rises 6 cm per meter toward the bank. The east roof slopes down 4 cm per meter from a low ridge. Local u runs northeast along the street from (−212.4, −514.4). The party wall is at u 11.45–11.87 and the ridge is at u 20.56. The two larger raised housings on the east bay reach about y 39.86. Compare the 46 m square at `-195,115.37,-514.99,-195,38.70,-515@.25@33.39849`.

Projecting the triangles over 1,617 returns above y 37.5 inside u 1–29.2, v 2–17.9 gives a median absolute height difference of 0.019 m and a 90th percentile of 0.18 m. The previous roof and generated equipment gave 0.69 and 1.57 m. The rear terrain protruded by up to 0.59 m. The new roof clears it by at least 0.86 m in 53,820 interior samples. The roof surface grid follows the new planes and housings.

## Clark Street north of Tulip Avenue

The [October 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235607,3984314,235653,3984360/920x920.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235607,3984314,235653,3984360/920x920.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) cover the same 46 m square centered at (−993, −582). The old outline for part 1049 extended over the east walk, south lot and uphill bank. The roof deck was at 33.5 m. Two walls had only 1.49 m of clearance to the coping at the northwest corner.

Use the [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) and the two photographs for the 18.15 × 20.1 m outline in [clarkRoof.js](../../src/clarkRoof.js). Both bays fall about 1% west. The parapet on three sides reaches 35.92 m, the divider 35.7 m and the two housings about 36.42 and 36.29 m. At 442 class 6 returns away from edges and equipment, the median absolute difference to the rendered roof drops from 1.49 m to 0.012 m. These are fitting points. Trim widths and the exact ends of the housings are approximate.

Set the facade floor to 31.2 m from the east approach. Preserve the higher ground along the north and west walls. Their minimum clearances to the tops of the walls are now 3.15 m and 2.08 m. The grid still bridges the narrow service apron on the west by up to about 0.8 m beside the wall. Leave out the low west canopy pending a better terrain profile. The photos show where the front path ends but do not resolve the doors.

## Pale strip near (131, −378), part 796

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236734,3984113,236774,3984153/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a white roof strip along the north edge of this narrow building, 239, 243, 239 at its middle. It is as white as the larger roof to the south. The 2021 and 2023 aerials show the same strip. The 2016 survey puts it at 45.4 to 45.9 m, and a band behind it with rooftop units about 0.6 m higher. The average in `city.dat` also takes in that band and its shade, which made the whole roof brown. `alone` in [roofColor.js](../../src/roofColor.js) gives it the strip's color. The model draws one flat roof, without the higher band.

## Houses with yard inside their outlines

The outlines of three houses take in lawn and trees, so their samples in `city.dat` were too green or too dark. `alone` in [roofColor.js](../../src/roofColor.js) holds the color of each roof's sunny side in the October 2025 aerial. The outlines are unchanged and still too large.

| Part | Place | Roof |
|---|---|---|
| 1109 | (887, 817) | 155, 150, 147 |
| 811 | (−961, −59) | 160, 167, 167 |
| 1114 | (943, 793) | 192, 179, 167 |

## Pitched roofs half in shade

The 2025 aerial was taken with a low sun. On four pitched roofs the sample mostly held the shaded side, which made them too dark. `alone` holds the sunny side instead, read clear of dormers and trees. The first three are alike. Their south slopes read about 172, 168, 159 in 2021. Trees shade most of part 1131, so its color is less certain.

| Part | Place | Roof |
|---|---|---|
| 748 | (850, 107) | 192, 190, 182 |
| 752 | (879, 78) | 193, 191, 182 |
| 753 | (958, 34) | 190, 187, 179 |
| 1131 | (866, 822) | 163, 162, 160 |

## Arthur Street south of West 5th Avenue (A1)

The first building on the west side, part 1108, had a single broad gable. The [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235630,3984687,235670,3984729/800x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235630,3984687,235670,3984729/800x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP views both show three smaller peaks along the street-facing side. The [2016 USGS points](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) show the planes of all three rising above the main slope.

The local origin is (−979.9, −968.8), with u along (3, 1) and v along (−1, 3), both measured in metres. The main ridge at u = 9.2 reaches 35.20 m. The eaves at u = 1.28 and 17.12 sit at 31.24 m. At v = 2.23, 15.61 and 23.72, the short ridges reach 32.88 m and project 1.36 m past the eastern eave. Their valleys meet the 1:2 slope at u = 13.84 m. The 0.36 m wall setback and fascia depth are estimates. The street-facing projections are treated as overhangs. The shingles have the color sampled from the 2025 aerial, with its haze taken off as on other roofs. Neither aerial resolves the entrance details. The revised side walls release four former blocked grid cells.

For 1.4 < u < 18.3, 0.3 < v < 25.65 and 31 < y < 35.5, 1,600 survey points project onto the site. Median absolute elevation error fell from 22.3 to 2.9 cm. Of those points, 1,574 now lie within 10 cm of the roof. Sampling 53,820 points on the main slopes found no gaps and at least 2.53 m of ground clearance.

North-up comparison, 40 × 42 m, aspect 20:21, centred at (−973, −953). The road view towards the three cross gables is `-947.8,29.37,-969.95,-967.38,32.13,-951.69@0@58`.

## West side of North Broadway at the north edge of the map

The [October 2025 NAIP view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236235,3984696,236339,3984800/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236235,3984696,236339,3984800/800x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the offset between two long red gables. The east cross gable and two rows of dormers face the parking lot. Compare from `-289.09,30.71,-977.73,-339,39,-993@0@58` and overhead.

In the 2016 USGS cloud take (−339, −993) as origin. Rotate the x axis 0.083 rad toward positive z. The two slopes south of the step fit 39.45 + 0.667u and 39.67 − 0.666u. The north pair fit 45.07 + 0.667u and 42.78 − 0.661u. The east gable peaks near v = 1.49. Use 2 in 3 for the common pitch. Keep the mapped ground walls. Replace only the upper box and the roof mesh. The surface grid stops at the north map edge.

Of 5,261 returns between 32 and 46 m in the interior strips (u −8.1 to 7.5, v −40.2 to 45.5 and u 8 to 19.5, v −4.4 to 6.95) the median absolute vertical difference from upward triangles fell from 1.22 to 0.029 m. The 95th percentile fell from 5.31 to 0.34 m. The fit includes these returns. Of the 178 differences above 1 m, 171 are unclassified and seven are class 6. The largest is 6.64 m near the upper east eave. The eave overhang, gable returns, dormer depths and cladding are estimates. Small vents and the west dormers are unresolved.

The walls, gables and dormers are cream in Panoramax photographs taken from I-40 on November 16, 2025: [toward the south gable](https://api.panoramax.xyz/#focus=pic&pic=d7593996-2833-420a-88af-6f6ca367f4aa), [from the east](https://api.panoramax.xyz/#focus=pic&pic=e3ed473b-955a-4247-8ee6-885fbb786edb) and [from the west](https://api.panoramax.xyz/#focus=pic&pic=bdf8b5bf-b6f8-4df1-b359-eae94f11bd20), CC BY-SA 4.0. The mapped color was an orange brick. The photographs also show tan stone at the foot of the south gable, a small entrance porch in front of it and windows under the dormers. The model leaves those out.

## Warehouse east of Van Street

[October 2025 USDA NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236009,3984583,236069,3984639/960x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236009,3984583,236069,3984639/960x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the dark roof
fronting Van, the small white patch at its north end and the rust-colored
wings behind. The former flat roof on part 629 also carried generic rooftop
equipment. [USGS 2016 LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
resolves seven slopes and an elevation change of over a meter along the
street frontage. Measure local u 4.29° south of east from (−602.2,−876.1).
The main roof falls east by 0.051 m per meter. The adjoining dark roof
falls north by 0.084 m per meter. The lower eastern room falls north
under the adjoining red roof. See [vanStreet.js](../../src/vanStreet.js).
Colors, boundaries beneath trees and the fascia depths are estimates.

Against 2,166 class 6 points inside the roof panels, the median absolute
height error changed from 1.18 m to 0.03 m and the 90th percentile from
1.86 m to 0.09 m. All 282 covered surface cells are within the mapped
footprint. The existing walls are still used for the walking grid.

## Clark Street between McGhee and Cinderella

The [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235671,3984459,235709,3984491/950x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2021 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235671,3984459,235709,3984491/950x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show a dark
roof west of Clark with a projecting gable. The prior house on part
1133 stood diagonally across the curb. Its eave reached 1.48 m from
the road center. The closest point of the revised porch is 5.90 m away.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
resolves the four unit slopes of the hip and a lower cross gable near
the southern end. In [clarkHouse.js](../../src/clarkHouse.js), positive v
runs south along Clark from (−915.2,−747.5). The main ridge runs from
v 29.63 to 31.8 at y 42.06. The cross ridge is at v 33.95 and y 39.91.
Porch depth, post locations and the colors beneath tree cover are estimates.

Against 198 building returns over this footprint the median absolute
height difference fell from 0.74 m to 0.05 m and the 90th percentile
from 1.67 m to 0.13 m. The new roof and side yards use the same outline
for surface heights and walking clearance.

## Warehouses beside Ramsey Street

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235767,3983971,235849,3984049/984x936.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235767,3983971,235849,3984049/984x936.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
NAIP frames show two warehouse roofs north of Western Avenue.
The [2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 200 ground returns along the 3.35 m gap between the west eave and
the east shed. The old model covered most of that gap with a flat roof
and stacked the upper eastern room on the same broad building.

[ramseyRoof.js](../../src/ramseyRoof.js) puts part 741 on the west side with a
ridge at y 30.12. Part 742 extends down to grade. Its high roof slopes
east at 0.062, with a roughly four-metre square housing at y 38.1.
The west-facing shed rises at 0.374 and meets the exposed wall above
it. The small caps and edges in shadow are estimates. The closest
edge of the Western Avenue deck system is 2.53 m clear of the warehouse.

On the two roof plans 4,085 building returns give a median absolute
height difference of 0.03 m, down from 1.40 m. The 90th percentile fell
from 2.27 m to 0.09 m. The median difference to the 200 ground returns
in the passage fell from 6.02 m to 0.04 m on the rendered surfaces.
Seven blocked walking cells reopened. A two-metre grid sample close
to an eave can still record roof height on the edge of the passage.

## Shed south of the Oak Avenue viaduct

The [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236089,3984254,236137,3984298/960x880.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236089,3984254,236137,3984298/960x880.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
aerials show a red rectangular roof over part 1034 with five pale
bands crossing the ridge. Trucks and equipment occupy the space where
the old model had a projecting western room. The bands are about a
metre wide, with an estimated spacing of 3.8 m. Their material is unknown.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
puts the main slopes at 0.497 and −0.502. [oakShed.js](../../src/oakShed.js)
uses a 1:2 pitch on both sides, with eaves at y 23.5 and the ridge
at y 27.14. Across 630 building returns, the median absolute height
difference fell from 0.35 m to 0.025 m and the 90th percentile from
2.48 m to 0.062 m. All 630 returns now fall on the roof. Its nearest
corner is 4.37 m clear of the viaduct and its sidewalk.

## Blackstock Avenue west of Van Street · part 632

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235927,3984602,235975,3984650/768x768.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235927,3984602,235975,3984650/768x768.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP views show two parallel
roof ridges and a narrower perpendicular gable on the southeast addition.
Use the [2016 Eastern Tennessee lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
to locate the edges, since the two orthophotos displace the elevated roofs in
different directions. [blackstockRoof.js](../../src/blackstockRoof.js) replaces
the flat y=29.3 m roof, parapet and generic equipment with three ridges at
y=30.18, 30.65 and 30.04 m. The link between the parallel roofs has returns
at ground level on the west and near y=29 m on the east.

For C2 use local coordinates with origin (−682.4, −887.4), u along
(0.99762, 0.069), v along (−0.069, 0.99762). Of 1,607 non-noise returns
above y=28 m in −0.2 < u < 25.25 and 0 < v < 32, the old roof covers
1,509 and the revision covers 1,580. On the 1,491 points covered in both
meshes, the median absolute height difference drops from 66 to 1.2 cm
and the 95th percentile from 127 to 4.6 cm. The same survey informed
the fit. Eight common hits still differ by over 30 cm. Three high returns
near (7.8, 2) lack a clear counterpart in either aerial, so no replacement
plant is inferred there. Roof finishes, link edges and facade details are
estimates.

## Cooper Street and Daniels Avenue, part 971

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
and [2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236162,3984722,236210,3984770/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236162,3984722,236210,3984770/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP crops show a barrel roof with a
raised feature at the Cooper end. The origin is (−437.25, −990.75),
with u along the building at 0.587 radians and v across the arch.
The fit to 1,740 interior returns gives y = 31.596 − 0.022(v − 0.9)².
The arch meets the existing four wall corners. The southeast eave
may project about 0.8 m past that footprint. Clearing the former gable
overhang also exposed three roof-shadow detections along the north edge.
Skip them before drawing parking candidates to preserve the seeded row.

Sixteen returns near u = −13.84 span v = −1.87 to 3.52 and reach
33.03–35.84 m. The narrow feature and its shadow are consistent with
a raised screen. Its stepped outline, supports, finish and the coping
are estimates. No lettering is resolved. The 2 m surface grid follows
the arch and coping and omits the narrow raised screen.

For 2,027 non-noise returns above 28.5 m inside the footprint, median
distance to the nearest triangle fell from 16.1 to 1.5 cm, the 95th
percentile from 66.5 to 6.2 cm and the maximum from 4.05 to 1.46 m.
All 1,041 building-class returns are within 30 cm of a face. The median
vertical difference to the highest face fell from 16.7 to 1.6 cm and
the 95th percentile from 69.1 to 7.9 cm. The maximum rose from 4.10
to 4.27 m at a return on the roof beneath the screen. These comparisons
use the same survey that supplied the fit.

## North Broadway just north of I-40

The red building between Cooper and Broadway (part 966, seed 350) has
a lower west wing in both the [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236260.25,3984639.24,236306.25,3984685.24/920x920.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236258.07,3984639.13,236304.07,3984685.13/920x920.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
NAIP images. The rectangular model roof bridged the northwest recess.
The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
shows one continuous south slope and two north slopes. Measured normal
to the south wall from (−358.3, −898.1), their intersections are
6.45 m north at y 33.48 for the wing and 10.49 m north at y 34.49
for the main roof. [broadwayWing.js](../../src/broadwayWing.js) uses
a common pitch of 0.248 on the six mapped walls. The north returns
end roughly 0.8 m short of the wall line, so the exact eaves remain
uncertain. The source crops are aligned to the roof outline.

A [Panoramax photograph from I-40](https://api.panoramax.xyz/#focus=pic&pic=e3ed473b-955a-4247-8ee6-885fbb786edb),
November 16, 2025, CC BY-SA 4.0, shows pale walls under the east gable, in
shade, with dark glass in the middle. The highway barrier hides the
rest. The walls are pale on all sides in the model. The glass is not drawn.

For 2,402 returns inside the footprint with y between 31.3 and 35 m,
the median absolute height error fell from 0.211 to 0.019 m and the
95th percentile from 1.579 to 0.060 m. These residuals measure fit
to the survey, including the returns used to estimate the slopes.
Twenty-three returns differ by more than 0.3 m. The largest error of
2.05 m is at the step where lower roof returns extend about a metre
east of the mapped corner. The wall location follows the aerials.

## Cooper Street siding warehouse (E3)

The dark western roof runs about 140 m along the siding. Compare
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236186.5,3984284.55,236262.5,3984448.55/760x1640.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236182.65,3984284.55,236258.65,3984448.55/760x1640.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) USDA NAIP. To align the white roof corners
with the model, the crops move 1.5 m east for 2025 and 2.35 m west for
2023, both 0.45 m south. The different viewing angles still leave some
displacement. The [2016 USGS laser survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
shows a continuous low roof near 28.34 m. The 14 m rectangle at the
north end missed most of that roof and left a gap beside the warehouse.

Keep the existing 28.4 m top and meet the warehouse wall at both ends.
The roof is about 8 m wide for the northern 118 m and narrows to about
5 m at the south end. Ground returns reach beneath the outer edge along
the siding. The wall setback of about 2.2 m is an estimate that leaves
room for the freight cars. The surface and walking grids follow the
enclosed space. The projecting eave leaves the track open.

The [north roof](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236205.5,3984387.55,236249.5,3984441.55/1012x1242.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) has a large unit also visible in
[2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236201.65,3984387.55,236245.65,3984441.55/1012x1242.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Sixty returns place its top near 32.9 m.
The two darker end panels are approximate. Another 52 elevated returns
follow the narrow transverse wall across the white roof at a median
31.55 m. Keep the 30.8 m rim and raise the membrane from 29.7 m to
30.64 m. The two adjoining lower roof levels stay as mapped.

At a 30 cm tolerance the rendered triangles match 3,598 of 3,619 low
roof returns, up from 298. The northern white roof field matches 8,430
of 8,477, the unit 55 of 60 and the divider 49 of 52. All three were
below those survey samples before the change. The remaining differences
cluster at edges and changes in height. The ground view under the
eave and the loading arrangements remain unverified.
