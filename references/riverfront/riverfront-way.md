# Riverfront Way, Blount, Carmichael and Jones Street

Part of [Riverfront and Neyland Stadium](../riverfront.md), which has the numbered photographs and cameras.

## Atchley Street and Carmichael

The [2016 USGS 3DEP point cloud](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/TN_Eastern_TN_LiDAR_2016_B16/TN_Eastern_2_16_B16_Del2_2016/LAZ/USGS_LPC_TN_Eastern_TN_LiDAR_2016_B16_2584589NW.laz) contains the roof as class 1 returns. Four main planes meet at a short ridge above three smaller hips. For 640 points in the height band 27.5–33.4 m projecting onto the roof mesh, the median absolute vertical difference was 4.2 cm and the 90th percentile was 13.5 cm. These measure fit to the source points, not independent accuracy. Wall placement under the eaves, colors, openings and porch construction are approximate.

USDA NAIP, October 11, 2025, 30 cm ground sampling, via Microsoft Planetary Computer. The [roof and parking edge](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237567,3982829,237663,3982925/320x320.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [Atchley](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237501,3982815,237693,3983127/640x1040.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [Carmichael](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237415,3982805,237655,3982949/800x480.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) were checked against this frame. The visible pavement lacks the generated stall and center lines. Unmarked sections beneath trees are inferred.

## South bank industrial roof near Council Place

[Gay Street Bridge 2025d](https://commons.wikimedia.org/wiki/File:Gay_Street_Bridge_Knoxville_2025d.jpg), Antony-22, 1 April 2025, Wikimedia Commons, CC BY-SA 4.0. Look between the piers from the north bank. The light stepped end and narrow raised monitor line up with the tank yard. The bridge partly blocks the cross roof. USDA aerials ([April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237290,3983119,237410,3983239/360x360.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) · [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237290,3983119,237410,3983239/360x360.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)) show its continuation eastward. The 2016 USGS returns put the ridge near 16.6 m above the model datum, the flanking roof near 13 m and the lower roofs near 10–11 m. The cross roof appears lighter than the outer sheds in the 2025 aerial. Trim spacing and finishes are estimates. The operating business has not been identified.

The low roofs have distinct pitches in the USGS sections. Check the east shed from about 9.8 m at its edges to 11.05 m at the crown, the west shed from 9.9 to 10.76 m and the low connecting roof at about 9 m. The central roof south of the cross strip is near 11.3 m. These are simplified symmetric spans. Equipment, seam spacing and small changes in drainage slope are unresolved.

## Riverfront Way garages

The [October 11, 2025 USDA NAIP aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237503,3983685,237593,3983745/300x200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers 90 × 60 m at (925,40). Compare [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237424,3983602,237604,3983782/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) for the row opposite the townhouses. The middle outbuilding's old diagonal corner fell well inside the road, while the next roof east was missing.

Fit both slopes of each gable to [USGS Eastern Tennessee 2016 LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) after transforming the horizontal coordinates from EPSG:3857 to EPSG:26917. The long axes run about 31° north of east. The ridges center on (909.13,42.32) at y 34.1 and (946.25,19.90) at y 34.6. Each has about a 1:1 pitch and a 13 × 7.2 m roof. Allow 42 cm for the eaves. The 12.1 × 6.3 m wall outlines replace the middle garage in place and add the next one at the end of the parts list. Keep the 2 m roof and 4 m navigation grids consistent with both. The two closed, double-width doors per garage, wall colors and individual shrubs on the bank are estimates. The aerial shows the aprons and the planted strip but gives little detail at street level.

Check along the road at `890.95,29.11,62.73,911.74,29.71,50.73@0@58` and back toward the east garage at `954,30,26,942,31,21@0@58`. In a north-up projection of the isolated building meshes, the middle eave moved from 3.51 m inside the roadway to 0.67 m clear. The opaque wall quads behind the doors supply eight visibility spans. Across sixteen directions per garage, all 20,848 corner rays to boxes hidden by those spans struck the generated geometry first.

The old part 1156 matches the four corners of the house numbered 133 in `pipeline/missing.json`, traced where the open map lacked a building. Keep that original measurement for the initial fit. The replacement outline and gable in `pipeline/aerial_roofs.json` supersede the original 45° rectangle. Older baked maps receive the same replacement on load. Both versions add the eastern garage at runtime. Inside the measured roof rectangles the original mesh covered the 163 middle-garage returns with 0.64 m median absolute height error and missed all 567 eastern returns. Both sets now fall on the roofs with medians of 0.07 and 0.13 m. These samples include outliers of up to 1.30 and 2.70 m.

## East Blount Avenue skywalk

The [October 11, 2025 USDA NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237126,3982927,237216,3983017/780x780.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a continuous pale roof between the north building and garage. Check the south end in shadow against the [April 11, 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237077,3982883,237257,3983063/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Compare from both approaches at `521,30.5,796,548,36,783@.25@56` and `571,30.5,771,548,36,783@.25@56` at 3:2.

Elevated features lean differently between flights. Fit the two slopes in [USGS 3DEP Eastern Tennessee 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) instead. In city meters the ridge passes (548.197,782.919), yaw 0.474632 radians from south toward east, y 41.43. Eaves at ±2.04 m reach 40.75. The model extends from station −26.25 to 34.06 to meet the two facades. In the interior of the finished roof triangles, 852 returns between y 40.60 and 41.51 give 2.7 cm median absolute vertical difference, 8.5 cm at the 95th percentile and 59 cm maximum. Side returns cluster 1.6–1.7 m off axis around y 36.6–39.1. The underside, sill, glass, mullion spacing and colors are estimates. There is no reliable pier position in the traffic lanes. Preserve the walking surface beneath the closed passage and leave both ends in the buildings. No wall culling spans are added above the open roadway.

The short pale feature toward the west wing is absent in the 2016 survey, which predates that construction. The wing's current modeled roof at y 35.1 is below the bridge soffit. Its connection height and whether it joins the passage are uncertain.

## Parking at the east end of Riverfront Way

The [October 2025 USDA NAIP photo](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237556,3983715,237646,3983775/300x200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows three parallel bays on the uphill side of Riverfront Way. Compare the [April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237499,3983645,237679,3983825/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The cross stripes lie about 3.0, 8.55, 15.0 and 21.9 m along the road from (965.55,19.67) toward the dead end. The uphill edge tapers from 7.0 to 6.7 m off the centerline. Set the lower stripe 4.42 m off center to clear the modeled 8.5 m roadway. Keep the parking surface beneath both stripes.

With u along the roadway and v uphill, 396 low [USGS 2016 returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) fit y = 28.375 + 0.00617u + 0.02355v with a 90th percentile absolute deviation of 0.10 m. The original grid smoothed the bank into the bays, raising the uphill edge by up to half a meter. Adjust eleven terrain vertices and blend into the slope behind the stalls. The precise bank profile between grid points is approximate. Split the uphill stripe at the two terrain breaks near the east end. Afterward the surface under the markings follows the fitted plane within 5 cm, and the paint lies 4.7–6.8 cm above it. Check `955,39,25,974,28.55,9@0@52`.

## Carmichael Street (O16)

Follow OpenStreetMap ways [19548496](https://www.openstreetmap.org/way/19548496)
and [241009666](https://www.openstreetmap.org/way/241009666). Both are
residential and omit width. Trees obscure the pavement in the
[April 2023 photo](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237454,3982819,237526,3982859/1080x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The ground survey shows a steep bank but cannot locate the asphalt edge.

TDOT [route 470C927001](https://services2.arcgis.com/nf3p7v7Zy4fTOh6M/arcgis/rest/services/Road_Segment/FeatureServer/0/query?objectIds=111555&outFields=*&returnGeometry=false&f=pjson)
is Carmichael Street. The [cross section](https://services2.arcgis.com/nf3p7v7Zy4fTOh6M/arcgis/rest/services/Road_Description/FeatureServer/0/query?objectIds=286734%2C286733%2C286735&outFields=*&returnGeometry=false&f=pjson)
lists 16 for pavement and 1 for each outside shoulder from mile 0 to
0.175. The [field inventory](https://www.arcgis.com/home/item.html?id=500e65397304406dbc6cc6a8e4b89af8)
was last updated in 2024 or 2025. It reports a nominal width for the route.

The field has no unit label. To check feet, compare the
[22 and 24 recorded on route 47SR033001](https://services2.arcgis.com/nf3p7v7Zy4fTOh6M/arcgis/rest/services/Road_Description/FeatureServer/0/query?objectIds=1035467,1035498&outFields=*&returnGeometry=false&f=pjson)
with the [lane polygons at miles 4.80 and 5.40](https://services2.arcgis.com/nf3p7v7Zy4fTOh6M/arcgis/rest/services/Travel_Lanes_Surface_Area/FeatureServer/0/query?objectIds=338503,338644,338530,338618&outFields=*&returnGeometry=false&f=pjson).
Dividing each area in square feet by its length in miles times 5,280
and summing the two lanes gives 21.74 and 24.81 feet respectively.

Use 4.8768 m for the pavement and 0.3048 m for each shoulder. The road
table rounds the pavement to 49 decimeters. Retain the rounded junctions
at Millers and Sam Houston. The shoulder finish and vegetation are estimates.

The tree comparison uses the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237454,3982819,237526,3982859/1080x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and the [2016 Eastern Tennessee laser survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Near (898.6, 916.1), 377 returns inside a 6.1 m radius stand at least
10 m above grade. At (884.4, 926.9), (895.8, 931.4) and (867.3, 937.5)
the corresponding counts are 330, 157 and 663. The red and near-infrared
bands in 2021, 2023 and 2025 support vegetation at all four sites.
The added crowns represent the canopy. Their trunk positions, number of
individual trees and species are estimates. The northern gap near (882, 900)
has high returns but weak vegetation contrast in October 2025, so leave it open.

## Storage tanks north of Jones Street (P12)

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237568,3983340,237648,3983420/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237568,3983340,237648,3983420/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP frames show shallow
steel cones with a raised walkway on the northern pair and parallel pipes
leading southwest to the little ribbed canopy. The October view looks
obliquely across the tanks. Its roof centers lie about 4.5 m east of their
bases. Keep the shell axes from the
[2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
The easternmost tank crosses the map boundary.

For [the five tanks](../../src/jonesTanks.js), fit circles to returns between
y 7 and 19.8 near the mapped rims, downweighting radial residuals over
6 cm. Fit a straight fall from peak to eave inside 93% of each radius.
Radii range from 9.29 to 13.93 m, and the fall from 0.48 to 0.96 m.
Every fifth point was held out of both fits. For the 1,387 roof checks
(y 19.7–21.9, inside the same radius cut), median absolute error against
the top triangles fell from 0.636 to 0.022 m and the 90th percentile
from 0.873 to 0.058 m. The largest residual rose from 1.24 to 1.54 m
where the upper steelwork stands above the cone.

Three outer runs rise around the shells. The stairs seat against the
wall and end at the leading edge of each landing. The long rack reaches
y 9.9. The transverse runs crest near 10.8 and 10.4, then drop to about
8 just before the shells. Of 143 held-out high returns over the main
rack, 112 project onto steel and 31 fall through gaps. Pipe count,
individual fittings, stair details, supports and finishes are estimates.
The overhead structures leave the walking grid on the ground.
