# Flat roofs and mechanical rooms

The October 11, 2025 [USDA NAIP photograph](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) covers the original sixteen sites. NAIP imagery provided by USDA Farm Service Agency, public domain. Compare the red, green and blue bands at the original 30 cm spacing. The [2016 USGS Eastern Tennessee returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) give heights and separate equipment from its shadows. Both surveys are also sources of the original city.

The earlier model put eight elevated wooden tanks and fifteen cooling towers on these roofs according to age, size and chance. None of the eight tank locations shows a matching tank in the photograph. In 1.8 m circles at the old centers, the first seven below have 22–56 laser returns each and less than half a meter between the 10th percentile and maximum. At the eighth the beam hits the sloping red roof. This check says nothing about tanks elsewhere in the city.

Use the frame centers in [roofLayouts.js](../src/roofLayouts.js). For each aerial comparison take a 96 m square and allow for relief displacement. The initial east shift is building height times `0.178 + 0.000108 x`, and the south shift is −0.02 times height, as in [the pipeline](../pipeline/1c_lean.py). Register tall roofs by their own edges. In particular the top of First Tennessee Plaza leans farther than the height of the upper GIS part alone suggests. Measure local u east along the turned roof and v across it, with x = x₀ + u cos a + v sin a and z = z₀ − u sin a + v cos a. Elevations below are meters above the river.

| Part | Old tank x, z | Evidence and interpretation |
|---|---|---|
| 39, Massey Hall | −1018.08, 715.80 | Paired dark housings across the spine at both ends. The outer pair reaches 59.8, the next pair 60.8–60.9 and the narrow central run 59.7. Fit the west ends inside the existing coping. |
| 343, Gay Street | 2.14, −644.76 | The white roof has scattered small penetrations. Even the upper returns stay near 40. |
| 372, Depot area | 265.97, −931.52 | The long line of small units is visible in 2025. The 2016 raised rectangle at local u 0.5–4.1, v −8.2 to −3.9 reaches 40.1. |
| 718, Old City | 202.91, −580.99 | Keep the broad dark fields open. The small room near the inside corner reaches 42.35. The underlying fitted part still simplifies several adjoining levels. |
| 225, State Street area | 301.41, −163.65 | Small groups at the back and east edge of the pale roof. Exclude the much higher neighboring walls from height estimates. |
| 695, downtown | 200.90, −6.97 | Two parallel lines of short projections on the light membrane. Returns near v −5 to 4 reach roughly 47.2. |
| 743, west of the park | −811.70, −293.46 | The clear plane falls from 31.8 to 30.8 across the short axis. The light patch at one end has no comparable height step. |
| 414, former City Hall | −216.15, −324.39 | The two east hips have distinct ridges near 55.6 and 56.5 and a lower link west. The central valley falls to 48.2 between shoulders at 49.16 and 48.93. Two rows of pale covers flank the valley. Two larger caps at v 9.4 reach 49.44. |

## Towers and screens

| Parts | What to look for |
|---|---|
| 54–55, McClung Tower | The square central room is parallel to the tower and reaches 89.62. The tall narrow return on the east side peaks near 94.3. |
| 95–98, Stokely Management Center | On a roof near 61.28, two D-shaped enclosures face inward with flat ends at u −15.6 and 17.4. Each has 134 returns above 65.9, with medians of 66.40 and 66.43. The separate rounded north room is lower at 65.52, with fixtures reaching 67.2. |
| 141, 167–168, 1016 and 1294, Hilton | [Tower, garage, pool terrace and service yard](#hilton-knoxville). The east shaft continues the wall of the projecting bay. |
| 236–238, Henley area | A central room at 85.83, narrow strip at 86.96, reddish west cap at 82.64 and south mechanical court with four visible fan circles. |
| 296, Arnstein Building | The west and south edges have the largest clusters. Keep the taller south room near 72.8 and the central projections lower. |
| 328, First Tennessee Plaza | The [central drum and screen](gay-street.md#first-tennessee-plaza) stand between four low gridded frames in the newer image. The small east housing has a median return near 128.3. The drum reaches down to the drawn roof at 126.5. |
| 543, Residence Inn | The flight in 2016 predates the current hotel. Use the 2025 image for the small group near the north end and the largely open white roof. |
| 700, Clinch area | Two separate raised groups. The south room reaches 82.08 and the machinery within the northern screen reaches about 84.4. |

The small fittings, casing types, fans, trim, finishes and frame sections are estimates. Some membrane elevations differ from the measured levels because the generic wall geometry subtracts a standard parapet depth. Attach fittings to that rendered surface. The original GIS envelopes and routing grids remain in the bake. The Hilton corrections below apply at load time. See the [comparison cameras and checks](../checks/roof-layouts.md).

## Hilton Knoxville

Use the [same 2025 NAIP image and 2016 USGS returns](#flat-roofs-and-mechanical-rooms) for the entire block. Center a wider aerial window at x 44, z −3 to see the garage too. Use the frame at (40.8, 14.4) turned 0.414 radians in [hiltonPlan.js](../src/hiltonPlan.js). The tower leans about 10 m east in the photograph, the lower roofs about 2 m. Register the roof edges separately before comparing them with the laser returns.

- The tower membrane is near 83.7 and the rim near 84.7. The large room spans roughly u −10 to −1.5 and v −7.1 to 1.25. Its roof falls from about 88.95 to 88.8 inside the raised edge. The pale narrow roof reaches 86.6. Fit the east headhouse to the mapped end bay, with a recessed top near 86.85 inside a lip at 87.4. The returns sit about a meter west and south of the mapped projection. The former axis-aligned cap cut through the side walls.
- The lower roof near 42.2 turns around a curved drive at the west end. Fit an elliptical quarter arc with radii 14.4 and 15.5 m, ending at the pool terrace. The blue pool occupies roughly 11 × 5 m. The middle roof steps up to 43.3–43.5. The service yard opens between u 34.6 and 48.4, from the garage to v −22.3. A lower return near 37.9 joins the tower on the east.
- The [garage](#clinch-avenue-garage) has two open parking levels connected by ramps. The upper level falls slightly across its width. The lower row along the hotel lies near 39.1.

The equipment types, duct routes, grille details, wall finishes, pool corners, stall spacing and individual vehicles are estimates. The lower walls use the roof edges as a guide where the flight cannot resolve the ground floor. The GIS shows the main envelopes. The surface grid resolves major steps but omits small fittings. Run `node tools/gis.mjs --out out/hilton-gis` and compare the building features with `gis/buildings.geojson`.

### Clinch Avenue garage

Use the Hilton frame for part 141. In the October 2025 aerial the upper slab is pale, with parking stripes, a central aisle and narrow breaks at both ends. The 2016 returns resolve the paired ramps inside those breaks. At v = −58.55 the outer lanes go below the upper slab. The inner lanes meet it. Both pairs reach the shared landing around v = −45.65.

| Lane | Approximate u | Height at v = −58 | At −52 | At −48 | At −45 |
|---|---|---:|---:|---:|---:|
| West outer | −39.9 to −34.45 | 37.7 | 38.4 | 38.9 | 39.1 |
| West inner | −34.45 to −28.15 | 40.5 | 39.9 | 39.4 | 39.1 |
| East inner | 38.73 to 44.72 | 40.5 | 39.8 | 39.4 | 39.1 |
| East outer | 44.72 to 49.34 | 37.7 | 38.4 | 38.8 | 39.1 |

The upper pavement extends across the full Clinch frontage near 40.68 and drops to 40.54 along its central edge at v = −52.25. The Clinch parapet reaches 41.5–41.7. At the opposite corners the small roofs near 43 have different plans. The west roof steps back near u = −34.6. The east roof ends near v = −39.3.

Use the lower curb along Clinch near u 31–43 as a guide for the entrance. The lane widths, depth behind the openings, intermediate floor spacing, piers, finishes, lights and paint are estimates. The end walls remain plain. The garage interior beyond the first five metres of the vehicle entrance and ramp mouths is outside this exterior model.

### West drive

The 2016 USGS returns give a line of cover against the terrace. In the same frame the high points rise from about 33.2 near (−26, −32), through 34.7 near (−24, −22) and 35.3 near (−17, −19), to 36.2 near (−12, −10). Follow the existing terrace arc and use the local terrain at each post. The garage fascia terminates against the west end wall below the small upper enclosure.

The drive entrance sits beneath the western window bays. The estimated setback is 4.6 m from the glazing plane at v = −8.72 to the back wall at v = −4.12. The returns locate the canopy but cannot resolve the wall under the tower. The width and lower step of the corner pier, ceiling lights and hangers are estimates. Check the opening from `12.1,35.7,6.3,23,36.8,15@.4@76`.

The canopy bay divisions, section, joints, door and grille details, garage recess depth, finishes and raised letters are estimates. The tower grid uses two groups of six bays around the central pier. The drive has four marked bays with estimated occupancy. Verify the model from `-4,32.5,16,17,43,14@.2@86` and the pool side from `6,56,19,25,40,8@.25@62`.

## South Central Street near the James White Parkway ramps

Part 713, seed 869, is the six-sided roof west of the road. The [October 11, 2025 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237131,3983734,237169,3983772/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a pale roof with short clusters of fittings near the center. Most of the [April 11, 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237131,3983734,237169,3983772/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) lies in shadow. Compare overhead at `527,94.85,2.01,527,18.85,2@.25@28.0725` in a square and from the south at `545,29,26,527,19,2@.25@47`.

The 2016 USGS returns put the membrane at 18.85 m. The old 1.1 m parapet allowance subtracted from the 18.9 m map top left the membrane at 17.8. Use 5 cm of exposed coping here. Leave the outside facade height and its five opaque spans unchanged. From (527,2) at angle 0.405, clusters near (−0.16,−4.66), (−1.54,−3.55), (−1.21,−1.71), (1.12,−2.49), (1.51,−1.04) and (−3.17,2.19) rise to 19.6–19.9. The equipment types, widths, fans and the three smaller vent shapes are estimates.

Projecting the highest rendered faces against 1,564 USGS returns over y 18.4 above the mesh gives median absolute differences of 1.055 m before and 0.020 m after. The 95th percentile drops from 1.46 to 0.13 m. The sample includes the calibration data and outlying returns near the edges, with a maximum difference of 4.67 m in both versions.

## Stepped gables north of Hedge Avenue

Part 823 used one 38.5 m ridge for the whole row. Five shadow lines divide the roof into six sections in [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235690,3983808,235740,3983858/640x640.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The 50 m crop is centered at (−908, −78). For a second view, look southeast from (−951, 54, −109) at (−908, 36, −78).

In `src/hedgeRow.js`, u runs uphill at 69.6° south of east from the northwest footprint corner. Positive v points toward the east lawn. Fitting each pair of slopes to the 2016 USGS returns gives ridge elevations of 37.05, 37.65, 38.27, 38.85, 39.46 and 40.30 m. The five measured steps at u = 6.81, 12.82, 18.97, 25.08 and 31.16 m agree with the aerial shadow lines within 0.2 m. Use a shared pitch of 0.495 and a ridge at v = 4.78 m. The overhangs, 16 cm fascia, wall finish and floor levels are estimates. The mapped footprint still governs collision.

For 1,179 laser returns in the common roof area (0.5 < u < 37, 1.15 < v < 8.6, y > 33), median absolute distance vertically to the roof falls from 0.85 m to 0.04 m. The 95th percentile falls from 2.03 m to 0.13 m. These returns include points used to fit the slopes. Each of the 14 exterior wall spans stays under its own roof. Check the two-meter surface grid against the same roof triangles in `test/hedgeRow.test.js`.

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

## The pair of long gables north of Highland Avenue

The [October 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3983604,235651,3983664/650x750.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3983604,235651,3983664/650x750.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) cover the two rows west of the white roof, a 52 × 60 m rectangle centered on (−998, 121). Each gray ridge is visible on both sides of the tree cover. The original GIS walls remain in place. Fascia depth, eave extensions, finishes and the small step face are estimates.

Measure u along the street, east and slightly north from (−985.2, 104), and v perpendicular toward the street. The 2016 USGS returns show pitch near 1:3, with a step at v ≈ 13 m on both buildings. The west ridge at u = −28 drops from 55.05 to 53.82 m. The east ridge at u = −9.35 drops from 55.82 to 54.58 m. Check the profile from (−950, 78, 162) toward (−998.8, 49, 121).

Within −7 < v < 29, 50 < y < 58 and the two interior bands −32.4 < u < −23.9 and −13.9 < u < −5.8, 2,330 returns project onto both meshes. Median absolute vertical discrepancy drops from 1.115 to 0.023 m and the 95th percentile from 2.636 to 0.078 m. The largest difference remains 4.9 m. These returns include fitting points and non-roof objects. All ten wall spans retain their plan endpoints and shorten to remain below the new eaves.

## Clark Street north of Tulip Avenue

The [October 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235607,3984314,235653,3984360/920x920.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235607,3984314,235653,3984360/920x920.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) cover the same 46 m square centered at (−993, −582). The old outline for part 1049 extended over the east walk, south lot and uphill bank. The roof deck was at 33.5 m. Two walls had only 1.49 m of clearance to the coping at the northwest corner.

Use the [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) and the two photographs for the 18.15 × 20.1 m outline in [clarkRoof.js](../src/clarkRoof.js). Both bays fall about 1% west. The parapet on three sides reaches 35.92 m, the divider 35.7 m and the two housings about 36.42 and 36.29 m. At 442 class 6 returns away from edges and equipment, the median absolute difference to the rendered roof drops from 1.49 m to 0.012 m. These are fitting points. Trim widths and the exact ends of the housings are approximate.

Set the facade floor to 31.2 m from the east approach. Preserve the higher ground along the north and west walls. Their minimum clearances to the tops of the walls are now 3.15 m and 2.08 m. The grid still bridges the narrow service apron on the west by up to about 0.8 m beside the wall. Leave out the low west canopy pending a better terrain profile. The photos show where the front path ends but do not resolve the doors.

## Pale strip near (131, −378), part 796

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236734,3984113,236774,3984153/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a white roof strip along the north edge of this narrow building, 239, 243, 239 at its middle. It is as white as the larger roof to the south. The 2021 and 2023 aerials show the same strip. The 2016 survey puts it at 45.4 to 45.9 m, and a band behind it with rooftop units about 0.6 m higher. The average in `city.dat` also takes in that band and its shade, which made the whole roof brown. `alone` in [roofColor.js](../src/roofColor.js) gives it the strip's color. The model draws one flat roof, without the higher band.

## Houses with yard inside their outlines

The outlines of three houses take in lawn and trees, so their samples in `city.dat` were too green or too dark. `alone` in [roofColor.js](../src/roofColor.js) holds the color of each roof's sunny side in the October 2025 aerial. The outlines are unchanged and still too large.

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

## House at (169, 124)

The house at (169, 124), parts 685 and 686, had a dark color set by hand. All three aerials show light gray, so it now uses its sample, 166, 175, 179.

## Arthur Street south of West 5th Avenue (A1)

The first building on the west side, part 1108, had a single broad gable. The [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235630,3984687,235670,3984729/800x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235630,3984687,235670,3984729/800x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP views both show three smaller peaks along the street-facing side. The [2016 USGS points](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) show the planes of all three rising above the main slope.

The local origin is (−979.9, −968.8), with u along (3, 1) and v along (−1, 3), both measured in metres. The main ridge at u = 9.2 reaches 35.20 m. The eaves at u = 1.28 and 17.12 sit at 31.24 m. At v = 2.23, 15.61 and 23.72, the short ridges reach 32.88 m and project 1.36 m past the eastern eave. Their valleys meet the 1:2 slope at u = 13.84 m. The 0.36 m wall setback and fascia depth are estimates. The street-facing projections are treated as overhangs. The shingles have the color sampled from the 2025 aerial, with its haze taken off as on other roofs. Neither aerial resolves the entrance details. The revised side walls release four former blocked grid cells.

For 1.4 < u < 18.3, 0.3 < v < 25.65 and 31 < y < 35.5, 1,600 survey points project onto the site. Median absolute elevation error fell from 22.3 to 2.9 cm. Of those points, 1,574 now lie within 10 cm of the roof. Sampling 53,820 points on the main slopes found no gaps and at least 2.53 m of ground clearance.

North-up comparison, 40 × 42 m, aspect 20:21, centred at (−973, −953). The road view towards the three cross gables is `-947.8,29.37,-969.95,-967.38,32.13,-951.69@0@58`.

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

### West side of North Broadway at the north edge of the map

The [October 2025 NAIP view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236235,3984696,236339,3984800/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236235,3984696,236339,3984800/800x800.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the offset between two long red gables. The east cross gable and two rows of dormers face the parking lot. Compare from `-289.09,30.71,-977.73,-339,39,-993@0@58` and overhead.

In the 2016 USGS cloud take (−339, −993) as origin. Rotate the x axis 0.083 rad toward positive z. The two slopes south of the step fit 39.45 + 0.667u and 39.67 − 0.666u. The north pair fit 45.07 + 0.667u and 42.78 − 0.661u. The east gable peaks near v = 1.49. Use 2 in 3 for the common pitch. Keep the mapped ground walls. Replace only the upper box and the roof mesh. The surface grid stops at the north map edge.

Of 5,261 returns between 32 and 46 m in the interior strips (u −8.1 to 7.5, v −40.2 to 45.5 and u 8 to 19.5, v −4.4 to 6.95) the median absolute vertical difference from upward triangles fell from 1.22 to 0.029 m. The 95th percentile fell from 5.31 to 0.34 m. The fit includes these returns. Of the 178 differences above 1 m, 171 are unclassified and seven are class 6. The largest is 6.64 m near the upper east eave. The eave overhang, gable returns, dormer depths and cladding are estimates. Small vents and the west dormers are unresolved.

The walls, gables and dormers are cream in Panoramax photographs taken from I-40 on November 16, 2025: [toward the south gable](https://api.panoramax.xyz/#focus=pic&pic=d7593996-2833-420a-88af-6f6ca367f4aa), [from the east](https://api.panoramax.xyz/#focus=pic&pic=e3ed473b-955a-4247-8ee6-885fbb786edb) and [from the west](https://api.panoramax.xyz/#focus=pic&pic=bdf8b5bf-b6f8-4df1-b359-eae94f11bd20), CC BY-SA 4.0. The mapped color was an orange brick. The photographs also show tan stone at the foot of the south gable, a small entrance porch in front of it and windows under the dormers. The model leaves those out.

## Summit Towers Apartments south of West Vine Avenue (G5)

The [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236360,3984098,236448,3984194/880x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236355,3984097,236443,3984193/880x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP images show twelve bright vent caps, a central roof room and two end rooms on this stepped block. The [2016 USGS cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) puts the roof surface near 73.92 m, the coping near 74.35 m and the central room at 79.31 m. The two end rooms step down from 76.44 and 76.45 m to 75.31 and 75.33 m. Each riser has a single exposed wall. Part 413 formerly supplied a square about 10 m across over part 412. The upper room in the survey is about 6 × 6.5 m, rotated with the long walls.

The two aerials disagree in their apparent roof positions. The October 2025 comparison crop moves 5 m east and 1 m north relative to the 88 × 96 m plan centred at (−224, −390) to align the vent caps. The model uses survey coordinates. Vent shapes, surface finishes and the northwestern vent position are estimates. A few returns near 83 m above the central room cannot resolve the structure there. The southern building provided a better height check than the newer row along West Vine, which had yet to appear in the 2016 survey.

For points at least 0.45 m inside the outline and between 73.65 and 80.50 m, the median absolute elevation difference over 5,178 returns fell from 1.52 m to 0.02 m. Of those, 4,740 now lie within 10 cm of the model. The former upper box and generic equipment are omitted. The 2 m grid follows the membrane, raised rooms, caps and parapet. Its 371 roof samples agree with the mesh to within 4 cm.

## Warehouse east of Van Street

[October 2025 USDA NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236009,3984583,236069,3984639/960x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236009,3984583,236069,3984639/960x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the dark roof
fronting Van, the small white patch at its north end and the rust-colored
wings behind. The former flat roof on part 629 also carried generic rooftop
equipment. [USGS 2016 LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
resolves seven slopes and an elevation change of over a meter along the
street frontage. Measure local u 4.29° south of east from (−602.2,−876.1).
The main roof falls east by 0.051 m per meter. The adjoining dark roof
falls north by 0.084 m per meter. The lower eastern room falls north
under the adjoining red roof. See [vanStreet.js](../src/vanStreet.js).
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
the southern end. In [clarkHouse.js](../src/clarkHouse.js), positive v
runs south along Clark from (−915.2,−747.5). The main ridge runs from
v 29.63 to 31.8 at y 42.06. The cross ridge is at v 33.95 and y 39.91.
Porch depth, post locations and the colors beneath tree cover are estimates.

Against 198 building returns over this footprint the median absolute
height difference fell from 0.74 m to 0.05 m and the 90th percentile
from 1.67 m to 0.13 m. The new roof and side yards use the same outline
for surface heights and walking clearance.

## James Agee Street south of Forest

The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235707,3983715,235741,3983749/850x850.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows one long ridge parallel to the street on the east side of the block.
In the [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235707,3983715,235741,3983749/850x850.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
the two smaller ridges run toward the street. The previous roof on part 472
carried the middle entrance up to the main eave and hipped the north end.

[USGS 2016 returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
put the main ridge near y 51.77 and the two short ridges at y 50.5.
In [ageeRoof.js](../src/ageeRoof.js), local v follows the street south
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
Three large gables face the parking lot. In [twelfthRoof.js](../src/twelfthRoof.js)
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

## Warehouses beside Ramsey Street

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235767,3983971,235849,3984049/984x936.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235767,3983971,235849,3984049/984x936.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
NAIP frames show two warehouse roofs north of Western Avenue.
The [2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 200 ground returns along the 3.35 m gap between the west eave and
the east shed. The old model covered most of that gap with a flat roof
and stacked the upper eastern room on the same broad building.

[ramseyRoof.js](../src/ramseyRoof.js) puts part 741 on the west side with a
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
puts the main slopes at 0.497 and −0.502. [oakShed.js](../src/oakShed.js)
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
different directions. [blackstockRoof.js](../src/blackstockRoof.js) replaces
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

## Market Street at Cumberland · part 692

The northwest corner of the junction has two parallel gables, seven
small hips and a recessed equipment well. Compare [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236825,3983691,236861,3983727/720x720.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236825,3983691,236861,3983727/720x720.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) for the outline. The well appears white in the
later flight. Position the ridges in the [2016 Eastern Tennessee survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
to avoid differences in roof lean. Include returns on both sides of
the 290 m split in the point cloud. Use (208.5, 40.5) as the origin and
local axes u = (0.90752, −0.42), v = (0.42, 0.90752).

The main pitch is close to 1 in 1 on both sides. The high ridge at
u=11.38 reaches y=46.8 m. The rear gable reaches 43.96 m and the
membrane 43.54 m. Wall returns near v=1.33 and 23.10 put the building
roughly 1.2 m south of the old footprint along Market. [marketCornerRoof.js](../src/marketCornerRoof.js)
keeps the street-facing facades and replaces the 43.3 m flat surface,
parapet and automatic rooftop equipment. The hip profiles, trim, colors
and sizes of individual housings are estimates.

K9 uses a 36 m square centered on (220, 46). In 0 < u < 16.8 and
1 < v < 23.3 there are 1,399 non-noise laser returns above y=41.5.
Roof coverage rose from 1,299 to 1,364. At 1,291 common hits median
absolute height error fell from 69 to 6.9 cm and the 95th percentile
from 3.15 m to 37 cm. Of those, 95 still differ by more than 30 cm,
with a maximum of 3.66 m near the north wall. These are fit residuals
on the survey used to model the roof.

## Walnut Street at Clinch · part 960

On the west side of Walnut, [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236632,3983819,236680,3983867/864x864.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236632,3983819,236680,3983867/864x864.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show four roof sections within one L-shaped outline. The two western
sections appear much lighter in the later flight. Use the
[2016 Eastern Tennessee survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
on both sides of the 290 m split for the heights. From (11.5, −97.8)
measure u along Clinch (0.91028, −0.414) and v toward Clinch
(0.414, 0.91028).

[walnutClinchRoof.js](../src/walnutClinchRoof.js) replaces the single
40.7 m deck. The western strip reaches y=42.07 m, with lower channels
on either side. The next section drains toward a low point at 42.21 m.
The narrow gray bay falls from 39.82 to 39.24 m while the dark Walnut
roof rises from 43.36 to 44.15 m inside a 44.82 m parapet. The model
retains the mapped outline and six wall spans. Some elevated returns
extend beyond that outline near both streets. Cap widths, colors,
drainage folds and dimensions of the six housings are estimates.
A rear 4 m navigation cell at (46, −102) straddles the wall. Ground
returns near y=32.5 m under the roof edge support keeping it passable.

I8 uses a 48 m square centered on (33, −88). Within the outline
0 < u < 33.6, 0 < v < 28.9 and either u < 10.6 or v > 9.77, the old
and new meshes both cover all 1,468 non-noise returns above y=39 m.
Median absolute height error fell from 1.38 m to 5.8 cm and the 95th
percentile from 3.44 m to 89 cm. Of these returns, 216 still differ by
over 30 cm. The maximum rose from 5.16 to 6.75 m. The new maximum is
at a housing near (u=24.63, v=20.63). One pulse on flight line 1044
(GPS time 138812640.10857034) returned 45.78, 39.06, 35.75 and 30.37 m
in that order. The second return gives the large error. The first
agrees with the 45.81 m top within 3 cm, and two nearby first returns
reach 45.81 and 45.86 m. Both flights show a narrow structure at the
break between roofs. The 2016 points also suggest a recess along its
west edge near u=23.4–24.9, v=18.9–23.3. The roof does not yet include
that recess. Returns of 30.2–31.9 m there extend below the 31.5–32.2 m
ground mesh, and shadow obscures the lower edges in the photos.

For the 1,453 first returns above 39 m the median absolute error fell
from 1.39 m to 5.7 cm and the 95th percentile from 3.44 m to 85 cm.
The maximum rose from 5.16 to 5.42 m at a parapet edge. These
comparisons measure fit to the survey used for modeling.

## 12th Street at Laurel

The house southwest of the intersection (part 907) has a short hip ridge,
a recessed entrance, and two tall stacks in the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236025,3983593,236059,3983627/680x680.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236025,3983593,236059,3983627/680x680.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms the entrance recess. Preserve the mapped walls. The procedural
porch had shifted the roof away from the 12th Street side.

In [laurelHip.js](../src/laurelHip.js), u points toward 12th and v runs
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

[fairRailRoof.js](../src/fairRailRoof.js) follows the 15 mapped wall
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

In [the depot frame](../src/fairDepotRoof.js) the roof falls westward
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

[clinchHouse.js](../src/clinchHouse.js) keeps the mapped footprint and
uses the same profile when loading the older distributed data and the
new hip in the aerial roof table. At the 200 class 6 returns inside that
outline, median absolute error fell from 0.452 to 0.037 m and the 90th
percentile from 3.387 to 0.114 m. These are residuals on the survey used
for the fit. The roof covers the entire outline and leaves 0.22 m between
its eaves and the nearest neighboring roof in plan.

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

### West Hill Avenue at South Broadway (H12)

The house on the southwest corner, part 658, has low white roofs at
both ends and a raised gray roof in the middle. See the
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236556,3983294,236586,3983321/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and the [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236556,3983294,236586,3983321/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917).
The [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
put the low roofs near 40 m, the two raised bays near 41.5 m and 42.8 m,
and the middle crest near 43 m. The profiles in `hillBroadwayRoof.js`
start at (−48.7, 435.5). The first coordinate runs down the east wall,
the last toward Maplehurst. The measured surfaces replace the full-length
hip and generated wing gable. Preserve the wing walls, porch and steps.
The folds between the measured sections and the eave projection are
estimates.

Ray tests against the 423 class 6 returns in the footprint put median
absolute height error at 0.058 m, down from 0.777 m. The 90th percentile
fell from 4.05 m to 0.32 m. The mesh has four unchanged facade spans
and the same 1,007 triangles below 38.75 m. All four walls reach the
soffit and the roof forms a closed shell.

### World’s Fair Park Drive at the rail yard (E5)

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
[ageeGables.js](../src/ageeGables.js) keeps the existing ground outline,
splits the side walls at the lower roofs and uses a common pitch of 0.96
above the second floor. The aerial bake records the main gable. The mesh
supplies the other pitches and heights on the 2 m surface grid.

For the 141 classified building returns inside the footprint, median
absolute height error fell from 1.03 m to 0.032 m and the 90th percentile
from 2.21 m to 0.086 m. The exact overhangs remain estimates. Five
returns on the lower south roof project beneath the upper eave, within
0.34 m of the edge. The taller returns there support carrying the upper
ridge to v 9.34. The aerial does not resolve the trim or chimney details.

## North Broadway just north of I-40

The red building between Cooper and Broadway (part 966, seed 350) has
a lower west wing in both the [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236260.25,3984639.24,236306.25,3984685.24/920x920.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236258.07,3984639.13,236304.07,3984685.13/920x920.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
NAIP images. The rectangular model roof bridged the northwest recess.
The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
shows one continuous south slope and two north slopes. Measured normal
to the south wall from (−358.3, −898.1), their intersections are
6.45 m north at y 33.48 for the wing and 10.49 m north at y 34.49
for the main roof. [broadwayWing.js](../src/broadwayWing.js) uses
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

## Wall Avenue at Strong Street

The north side of Wall Avenue between the TVA tower and Gay Street
has a broad clear lower roof facing the street. Compare the
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236709.32,3984134.66,236773.32,3984198.66/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236702.94,3984134.13,236766.94,3984198.13/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
NAIP crops aligned to the roof. The later image shows the equipment
in shadow on the earlier flight. Both show the long upper room, round
cap and recessed east end. The street views below the parapet do not
resolve the equipment.

Parts 162 and 163 share seed 26. The model placed a stair and scattered
units on a lower roof at y 48.9 and filled the upper room to y 53.9.
[wallAvenueRoof.js](../src/wallAvenueRoof.js) keeps the lower building
and replaces the upper room and units. Measure east and north along
the walls from (106.5, −386.2). The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
puts the lower roof at y 49.50 and the upper roof at y 54.87. The
raised cover on the west reaches 56.55. At the opposite end, between
25 and 30 m east, the equipment sits below the coping at 52.39 and
50.67. Cap diameters, trim and equipment outlines remain approximate.

The October image shows two pale bands across the north unit with
a dark join about 31.9 m north of the corner. In the well, three pale
panels run lengthwise at the north end of the higher unit. The survey
returns continue across the joins at roughly y 51.23 and 52.39, so
the panels share the existing top surfaces. Their widths and finishes
are estimates. The April flight leaves the north unit in shadow.

Of 2,996 returns between y 47 and 59 within the footprint, 2,613 have
the building classification. For those, median absolute height error
fell from 0.63 to 0.03 m and the 95th percentile from 2.67 to 0.09 m.
Across all 2,996 returns the corresponding changes were 0.64 to 0.04 m
and 3.67 to 2.78 m. These figures measure fit to the same survey used
for the levels. At the walls, several heights occur at nearly the same
plan position. The largest remaining difference is 5.60 m at the west
edge. The lower building retains its existing parapet height.

## 11th Street above World’s Fair Park Drive

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236097,3983713,236129,3983741/960x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows two parallel ridges and three light chimney caps beside the
playground. The [April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236097,3983713,236129,3983741/960x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the same pair of roofs with more shadow. The earlier model gave
part 452 a flat central section and part 453 a hip.

In [eleventhGables.js](../src/eleventhGables.js) measure u along the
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

## 303 Flats on West Blount Avenue

The [October 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236802.25,3982778.875,236946.25,3982922.875/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows repeated rows of small units on the white roof surrounding the
parking deck. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236795.25,3982777.875,236939.25,3982921.875/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms the rows but resolves fewer of the individual tops. For the
[west corner](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236810.25,3982824.875,236844.25,3982858.875/884x884.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
the old layout put a stair room and a dish where the two banks meet.
To register the roof outline, shift the 2025 crop east 5.25 m and
south 0.125 m, the 2023 crop west 1.75 m and south 1.125 m. The garage
outline still differs locally by several metres.

In [roofLayouts.js](../src/roofLayouts.js), use the west corner of part
402 as the origin and follow the long wall toward the northeast.
Estimate 160 condensers in 30 rows from the 2025 spacing and row lengths.
Some tops merge with their shadows. Centers are at least 1.23 m apart.
The nearest pad corner is 85 cm from a roof edge. Leave part 1299, the
lower garage sharing the same seed, unchanged.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
predates this roof. In the strip from u = 3 to 90 and v = 3 to 8 m,
1,437 of 1,550 returns were ground and none exceeded y = 22.08.
Keep the existing membrane at y = 33.90 and parapet at y = 35.00.
The estimated 99 cm high units fit below that parapet.

Both flights show a white membrane and a short return at the inner
west corner. [blountCourt.js](../src/blountCourt.js) extends that corner
about 2.6 m into the garage for 6 m, estimating its cap at y = 35.10.
The parking stripes are procedural. The photographed center divider
and hatched bays differ from the modeled aisles and parked vehicles.

Use the [courtyard at ground level](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236870.0,3982805.0,236910.0,3982845.0/896x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
without the roof correction. The water outline matches the existing
pool. The old slope rose to y = 21.62 through water at y = 21.30.
Limit the high ground to y = 21.18 under the new terrace, an estimated
24 × 19 m at y = 21.22 with the southern corner clipped back about
3 m to clear the curving path. The western end of the paved area
and the shaded side beyond the chairs remain approximate.

## Volunteer Landing Lane (O10)

Compare the [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) with the [October 2025 roof][o10roof25] and [April 2023 roof][o10roof23]. The shelf and its two lines of light objects give the roof registration. Move the photo window from (786,147) by (+3.64,+1.14) m for 2025 and (−3.59,+0.41) m for 2023. Use the original coordinates at the pool, visible in [2025][o10pool25] and [2023][o10pool23].

The main span and the north projection (parts 744 and 1312) had two ordinary gables. In [landingResidence.js](../src/landingResidence.js) measure u from (765.3,139.1) along the northeast axis of the long wall and v toward the river. The steep slope reaches 44.02 m above river datum and steps down to a shelf at 41.40. Fit the crossing ridge at u 22.85 and height 45.27. The pool side falls to 38.65 with three lower peaks near 42.0 at u 6.91, 22.87 and 38.77. Both photos show two groups on the shelf, modeled as eight and nine condensers. Their housings reach about 42.30, consistent with the higher survey returns there. The count, casings and spacing are estimates. The two end ridges rise to 43.97 at u −5.06 and 50.82. Each has a hipped return centered at v 6.02 pointing toward the outer wall. On the north side the raised slopes stop at v −5.08 above a ledge at 38.8. The mapped footprints extend beyond the surveyed pitches, especially at the west end. Retain those wall alignments and close the remaining strips with flat flashing.

Across 2,982 returns on all six roof volumes the median absolute vertical difference from the top of the rendered mesh falls from 0.79 to 0.04 m. The 90th percentile falls from 2.42 to 0.13 m. This is a check on the survey used for the fit. Some returns at the northern edge lie several meters below the nearby gable. The model simplifies that overhang.

The former grass rectangle south of the main wall has a 20.2 × 10.38 m deck. Survey points cluster near 21.93, with lines near 23.1 along its exposed sides. Set the walk at 22.035 to clear the existing terrain, with the pool at 21.98. The deck and water follow the visible outline, including the inward bend on the building side. The railing is decorative and the water is a static walkable surface. Keep the original building footprints and routing costs.

[o10roof25]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237364.64,3983573.86,237460.64,3983639.86/1152x792.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[o10roof23]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237357.41,3983574.59,237453.41,3983640.59/1152x792.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[o10pool25]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237392,3983587,237424,3983611/1024x768.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[o10pool23]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237392,3983587,237424,3983611/1024x768.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917

## Tickle Engineering above Neyland Drive

Compare [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236368,3982959,236440,3983031/1008x1008.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236368,3982959,236440,3983031/1008x1008.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with
[USGS Eastern Tennessee 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Both flights show four dark housings in a staggered pattern where part
243 generated nine large white units in two straight rows. The four
centers appear roughly 3.3 m east in 2025 and 4 m west in 2023. Use the
survey for their positions and the original wall frame from tickle.js.

The hand-built facade still tops out at 28.87 m. The exposed membrane
is at 28.22 m and the four caps at 30.30–30.33 m. The north housing
rises to 31.04 m with a 29.76 m west extension. The gap between it
and the stair tower has returns at the ordinary membrane height.
Keep the adjoining stair roof and perimeter walls. The two bright
rectangles at the south end show no substantial change in height.
The southern service cluster has mixed returns at roof level and
near 31.05 m. Its enclosure, small pipes, clearances, cap dimensions
and finishes are approximations.

Within the main roof field (local u from −37 to −1 and v from −45 to
−11 m), 4,467 returns between 27 and 32 m give a median absolute height
error of 4 cm against the triangles, down from 46 cm. The 90th
percentile drops from 1.56 m to 9 cm. These include the fitting data.
The 2 m surface grid follows the surveyed field and fittings at 399
cell centers. Edge cells beneath the existing coping and stair roof
keep their original heights.

## South Bell Street apartments (P1)

[USDA NAIP, 11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237581,3984702,237653,3984774/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows two rows of six groups on the L-shaped building at part 952.
The west-to-east pitch is about 5.5 m and the other row follows
the long wing at about 5.85 m. Place 94 small condenser models at
the recurring dark marks. The north and west groups have abbreviated
rows. Two weak marks at those ends could be shadows. The exact
equipment types and heights are estimates. Leave the two faint lines
crossing the membrane unresolved.

There was no building in the [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237581,3984702,237653,3984774/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
or in the 2016 survey. The 2025 roof edges are 6.25–7.75 m east of
the footprint. Part 770, another roughly 20 m building nearby,
shows a similar shift of 5.33–7.00 m on [the same flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237381,3984572,237455,3984622/888x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
Its [2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237381,3984572,237455,3984622/888x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) places those
edges within 1.33 m of the footprint. This is consistent with roof
displacement in the aerial. Keep the mapped walls and existing
roof height. Compare the equipment in [a crop 7 m east](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237588,3984702,237660,3984774/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
of the model view. Allowing for that displacement and the short
shadows gives a median plan error around 12 cm against the dark
centers. The absolute position remains uncertain.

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

### Commerce and State • J5b

The adjacent dark and white roofs on seed 698 (parts 716 and 717) share
the existing perimeter and facade treatment. Both NAIP flights show clear
membrane over most of the white span and two narrow dividers on the dark
span. Neither supports the generic array of rooftop equipment. Use the
2016 [USGS Eastern Tennessee laser survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
for the pitches and raised sections. The local frame in
`src/commerceRoof.js` starts at (200.4, −528), with the long axis pointing
south-southeast. The white roof drops 7.18 cm/m along that axis. The dark
roof uses a single plane over the shallower bays. The tan cover, dark
upstands, tall section of the divider and pale southern projection are
simplified envelopes. Their functions and the smaller bright spots remain
uncertain.

For photo comparison at roof height the 66 × 68 m plan centered on
(191, −500) uses an apparent offset of 5.9 m east and 0.5 m north in
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236786.9,3984221.5,236852.9,3984289.5/1188x1224.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), and 3.5 m west and 0.5 m south in
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236777.5,3984220.5,236843.5,3984288.5/1188x1224.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The two heights lean slightly differently.
A vertical ray check against the fitting survey in the two roof interiors
found 4,067 of 4,241 white and 3,325 of 3,505 dark returns within 30 cm
(previously 638 and 1,036). Mixed returns at edges, parapets and narrow
covers account for some of the remaining differences.
