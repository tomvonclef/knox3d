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
