# Roofs downtown

Part of [Flat roofs and mechanical rooms](../roof-layouts.md), which has the surveys, the frames and the method.

## Hilton Knoxville

Use the [same 2025 NAIP image and 2016 USGS returns](../roof-layouts.md#flat-roofs-and-mechanical-rooms) for the entire block. Center a wider aerial window at x 44, z −3 to see the garage too. Use the frame at (40.8, 14.4) turned 0.414 radians in [hiltonPlan.js](../../src/hiltonPlan.js). The tower leans about 10 m east in the photograph, the lower roofs about 2 m. Register the roof edges separately before comparing them with the laser returns.

- The tower membrane is near 83.7 and the rim near 84.7. The large room spans roughly u −10 to −1.5 and v −7.1 to 1.25. Its roof falls from about 88.95 to 88.8 inside the raised edge. The pale narrow roof reaches 86.6. Fit the east headhouse to the mapped end bay, with a recessed top near 86.85 inside a lip at 87.4. The returns sit about a meter west and south of the mapped projection. The former axis-aligned cap cut through the side walls.
- The lower roof near 42.2 turns around a curved drive at the west end. Fit an elliptical quarter arc with radii 14.4 and 15.5 m, ending at the pool terrace. The blue pool occupies roughly 11 × 5 m. The middle roof steps up to 43.3–43.5. The service yard opens between u 34.6 and 48.4, from the garage to v −22.3. A lower return near 37.9 joins the tower on the east.
- The [garage](#clinch-avenue-garage) has two open parking levels connected by ramps. The upper level falls slightly across its width. The lower row along the hotel lies near 39.1.

The equipment types, duct routes, grille details, wall finishes, pool corners, stall spacing and individual vehicles are estimates. The lower walls use the roof edges as a guide where the flight cannot resolve the ground floor. The GIS shows the main envelopes. The surface grid resolves major steps but omits small fittings. Run `node tools/gis.mjs --out out/hilton-gis` and compare the building features with `gis/buildings.geojson`.

## Clinch Avenue garage

Use the Hilton frame for part 141. In the October 2025 aerial the upper slab is pale, with parking stripes, a central aisle and narrow breaks at both ends. The 2016 returns resolve the paired ramps inside those breaks. At v = −58.55 the outer lanes go below the upper slab. The inner lanes meet it. Both pairs reach the shared landing around v = −45.65.

| Lane | Approximate u | Height at v = −58 | At −52 | At −48 | At −45 |
|---|---|---:|---:|---:|---:|
| West outer | −39.9 to −34.45 | 37.7 | 38.4 | 38.9 | 39.1 |
| West inner | −34.45 to −28.15 | 40.5 | 39.9 | 39.4 | 39.1 |
| East inner | 38.73 to 44.72 | 40.5 | 39.8 | 39.4 | 39.1 |
| East outer | 44.72 to 49.34 | 37.7 | 38.4 | 38.8 | 39.1 |

The upper pavement extends across the full Clinch frontage near 40.68 and drops to 40.54 along its central edge at v = −52.25. The Clinch parapet reaches 41.5–41.7. At the opposite corners the small roofs near 43 have different plans. The west roof steps back near u = −34.6. The east roof ends near v = −39.3.

Use the lower curb along Clinch near u 31–43 as a guide for the entrance. The lane widths, depth behind the openings, intermediate floor spacing, piers, finishes, lights and paint are estimates. The end walls remain plain. The garage interior beyond the first five metres of the vehicle entrance and ramp mouths is outside this exterior model.

## West drive

The 2016 USGS returns give a line of cover against the terrace. In the same frame the high points rise from about 33.2 near (−26, −32), through 34.7 near (−24, −22) and 35.3 near (−17, −19), to 36.2 near (−12, −10). Follow the existing terrace arc and use the local terrain at each post. The garage fascia terminates against the west end wall below the small upper enclosure.

The drive entrance sits beneath the western window bays. The estimated setback is 4.6 m from the glazing plane at v = −8.72 to the back wall at v = −4.12. The returns locate the canopy but cannot resolve the wall under the tower. The width and lower step of the corner pier, ceiling lights and hangers are estimates. Check the opening from `12.1,35.7,6.3,23,36.8,15@.4@76`.

The canopy bay divisions, section, joints, door and grille details, garage recess depth, finishes and raised letters are estimates. The tower grid uses two groups of six bays around the central pier. The drive has four marked bays with estimated occupancy. Verify the model from `-4,32.5,16,17,43,14@.2@86` and the pool side from `6,56,19,25,40,8@.25@62`.

## South Central Street near the James White Parkway ramps

Part 713, seed 869, is the six-sided roof west of the road. The [October 11, 2025 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237131,3983734,237169,3983772/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a pale roof with short clusters of fittings near the center. Most of the [April 11, 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237131,3983734,237169,3983772/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) lies in shadow. Compare overhead at `527,94.85,2.01,527,18.85,2@.25@28.0725` in a square and from the south at `545,29,26,527,19,2@.25@47`.

The 2016 USGS returns put the membrane at 18.85 m. The old 1.1 m parapet allowance subtracted from the 18.9 m map top left the membrane at 17.8. Use 5 cm of exposed coping here. Leave the outside facade height and its five opaque spans unchanged. From (527,2) at angle 0.405, clusters near (−0.16,−4.66), (−1.54,−3.55), (−1.21,−1.71), (1.12,−2.49), (1.51,−1.04) and (−3.17,2.19) rise to 19.6–19.9. The equipment types, widths, fans and the three smaller vent shapes are estimates.

Projecting the highest rendered faces against 1,564 USGS returns over y 18.4 above the mesh gives median absolute differences of 1.055 m before and 0.020 m after. The 95th percentile drops from 1.46 to 0.13 m. The sample includes the calibration data and outlying returns near the edges, with a maximum difference of 4.67 m in both versions.

## House at (169, 124)

The house at (169, 124), parts 685 and 686, had a dark color set by hand. All three aerials show light gray, so it now uses its sample, 166, 175, 179.

## Summit Towers Apartments south of West Vine Avenue (G5)

The [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236360,3984098,236448,3984194/880x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236355,3984097,236443,3984193/880x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP images show twelve bright vent caps, a central roof room and two end rooms on this stepped block. The [2016 USGS cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) puts the roof surface near 73.92 m, the coping near 74.35 m and the central room at 79.31 m. The two end rooms step down from 76.44 and 76.45 m to 75.31 and 75.33 m. Each riser has a single exposed wall. Part 413 formerly supplied a square about 10 m across over part 412. The upper room in the survey is about 6 × 6.5 m, rotated with the long walls.

The two aerials disagree in their apparent roof positions. The October 2025 comparison crop moves 5 m east and 1 m north relative to the 88 × 96 m plan centred at (−224, −390) to align the vent caps. The model uses survey coordinates. Vent shapes, surface finishes and the northwestern vent position are estimates. A few returns near 83 m above the central room cannot resolve the structure there. The southern building provided a better height check than the newer row along West Vine, which had yet to appear in the 2016 survey.

For points at least 0.45 m inside the outline and between 73.65 and 80.50 m, the median absolute elevation difference over 5,178 returns fell from 1.52 m to 0.02 m. Of those, 4,740 now lie within 10 cm of the model. The former upper box and generic equipment are omitted. The 2 m grid follows the membrane, raised rooms, caps and parapet. Its 371 roof samples agree with the mesh to within 4 cm.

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
roughly 1.2 m south of the old footprint along Market. [marketCornerRoof.js](../../src/marketCornerRoof.js)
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

[walnutClinchRoof.js](../../src/walnutClinchRoof.js) replaces the single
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
[wallAvenueRoof.js](../../src/wallAvenueRoof.js) keeps the lower building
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

## Commerce and State • J5b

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
