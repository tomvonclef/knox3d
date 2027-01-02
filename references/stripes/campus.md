# Lane lines and crossings on campus and in Fort Sanders

Part of [Lane lines, crosswalks, arrows and medians](../stripes.md), which has the sources and estimates that apply everywhere.

## 13th Street at Hedge and Forest

The [October 11, 2025 NAIP frame](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) shows unstriped asphalt across the Hedge Avenue alley at (−774.4, −105.9). April 2023 also shows no bars there. The map's crossing point remains in place. The viewer suppresses its default zebra and signals.

At Forest Avenue, three striped walks absent from the mapped crossings are visible in the 2025 frame. In EPSG:26917, the 50 m square from (235835, 3983786) to (235885, 3983836) shows two parallel, skewed crossings over 13th and a shorter one over the west arm of Forest. The only clear stop line is on the approach from Grand. The aerial shows no signal masts. No open street photograph of either junction turned up in the Commons, Panoramax or archive searches.

Stripe peaks about 0.6 m apart across traffic suggest 17 stripes on each skew crossing and 12 on the worn west crossing. Counts in the worn sections, 30 cm widths and 3 m lengths are estimates. The skew spans fit the model's 9.1 m carriageway. The load-time correction in `src/crossings.js` feeds the same locations to parking clearance and road paint. Compare `-772,79,-106,-772,33,-106.05@.25@43` and `-763,88,-56,-763,37,-56.05@.25@44`.

## James Agee Street at Forest Avenue

The [October 11, 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235682.5,3983727.5,235722.5,3983767.5/640x640.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers a 40 m square centered at (−920.5, 7.5). Four striped walks and stop lines on the north and east approaches are visible. The map omitted the north and west crossings. The east and south centers were about 1.1 m and 1.4 m from the measured stripes. No signal masts are apparent. Searches of Commons, Panoramax and local archives turned up no useful street photo.

The pitch is about 0.6 m. Several bars are worn or hidden, so the 16 north, 17 south and 12 on each side of Forest are estimates. The south walk ends about 0.65 m early to clear the model's east curb.

## Estabrook Road

The [October 11, 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236338.0,3983130.0,236374.0,3983166.0/720x720.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers the 36 m square centered at (−267, 607). The crossing also appears in April 2023. On the brighter east half, peaks about 0.60 m apart suggest 14 white bars over the full 8.1 m span. The count and the 1.84 m lengths are estimates. The modeled center at (−270.4, 601.4) is about 0.2 m west of the measured center to clear the east curb. No traffic signals are visible.

The yellow band farther south measures about 5.8 m by 1.9 m, centered at (−264.3, 613.1). The 2016 USGS Eastern Tennessee survey shows a shallow rise slightly north of the paint. The current profile is uncertain. The model keeps the surveyed road grade without adding a separate hump. At seven terrain grid points, `src/world.js` uses nearby ground returns from the road side of the bank. For 37 ground returns in a 5.8 m by 2 m rectangle around the band, the median absolute elevation error falls from 13.2 cm to 2.0 cm. Those survey points include controls used to set the grade.

At the bend farther south, 24 ground returns within 1.5 m of (−253.25, 635.05) give a median of 17.94 m. The model is 0.31 m high there. Changing individual 4 m grid elevations made the bank undulate along the west curb, so this part of the road still needs a finer surface.

## 16th Street and Laurel Avenue

Compare the [October 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3983432,235625,3983458/260x260.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
with the April 2023 view. The open map places four marked crossings and
no traffic signal. The west approach on one-way Laurel has one broad
stop line. Neither approach on 16th shows the generated stop bars.

With origin (−1011.1, 310.2) and yaw 0.383 radians, the bars on the south
arm run from u ≈ −3.94 to 5.24, spaced 0.91–0.92 m apart. The north
arm has the same 11-bar pattern, partly hidden by a car. Eight bars
cross Laurel on each side. The assumed 0.45 m paint width is about half
the measured spacing. Measured against the 30 cm photo, median
brightness along the middle 1.5 m of the rendered bars rises from
180/255 to 217/255. All vertices stay inside the modeled curbs.

## James Agee Street and Clinch Avenue, B11

The [October 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235808,3983438,235834,3983464/260x260.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows closer spacing than the generic zebras and four stop lines. The
April 2023 frame also shows all four walks. The open map records four
marked crossings and no traffic signal. No signal masts are apparent.

Using (−802, 304) and yaw 0.41 radians, the stop lines are centered
at v = −8.15 and 11.50 on James Agee, u = −9.22 and 10.32 on Clinch.
The east line is partly hidden by a car. Bright peaks repeat at about
0.61 m along each crossing. Continue the pattern beneath cars, using
0.30 m wide stripes. There are 12 on each side of James Agee. Trim the
walks across Clinch to 11 and 14 bars at the modeled south curb, which
lies about two metres north of the photographed curb on the west side.

## 13th Street at Highland Avenue

The [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235878,3983687,235922,3983731/880x880.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows three
crossings and three stop lines. At the two Highland crossings the painted
bars are approximately 60 cm apart. On 13th the line between the ramps is
diagonal and the stop line covers only the approach lane. Estimate the
east count across the car using the [April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235878,3983687,235922,3983731/880x880.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
Use 13 bars on the west, 14 on the east and 16 on the north. End the west
stop about one meter short of the photographed south end to fit the curb.

At 6,336 points on the white paint the filtered curb clearance is at
least 17 cm. Mean image brightness under the markings rose from 182.5
to 194.7 in the 2025 image and 190.3 to 200.8 in 2023. Both images were
used to fit the paint. Compare a north-up 44 m square at (−723,46).

## Cumberland Avenue at Poplar Street Southwest

The [October 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236382,3983387,236444,3983449/1116x1116.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows narrow
stripes on the diagonal crossing and on Poplar. The bright centers repeat
about every 61–63 cm perpendicular to the bars. Use the
[April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236382,3983387,236444,3983449/1116x1116.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) to trace the landing
beneath the tree and vehicle shadows. Fit 22 bars on Cumberland and
ten on Poplar. The counts, stripe widths and two stops under shadows
are estimates. Both flights show the third stop across westbound
Cumberland. Compare the 62 m square centered on (−210, 337).

Cut the Poplar stripes at the terrain edge z = 348. At 6,732 samples,
the final paint is 4.2–6.8 cm above ground and at least 27 cm inside
the curb field. The absolute height difference to 2,029 USGS 2016
ground returns in −226 < x < −201 and 326 < z < 348 has median 1.8 cm
and 95th percentile 5.9 cm. Shortening the approach lines removes 53
overlapping pixels in the 1,116 px plan. Mean brightness beneath the
white paint rose from 170 to 179 in 2025 and 187 to 191 in 2023 on a
0–255 scale. Both images were used in the fit.

## Volunteer Boulevard at Circle Park Drive

The [October 2025 USDA aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235919,3982733,235971,3982791/936x1044.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235919,3982733,235971,3982791/936x1044.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) both show the boulevard split around
two planted medians. The former curb map filled those beds with asphalt.
Follow the [north approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235861,3982795,235951,3982885/900x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) from the rounded end at z 921.1
to z 988.25. The second bed begins at z 1006.55 and runs off the map to
the south. Use the same outlines for the curb map, mini map and traffic
checks. The [wider view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235901,3982723,235981,3982835/800x1120.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the flare on the east arm.
Curves under trees and vehicles are estimates.

Keep the five pale paved crossings, 3.8–4 m wide, with a clear path across
each median. Follow the white borders and end each panel just inside
the modeled curb. The east panel is shortened to fit the turn. Align the
three 58 cm stop bars on incoming lanes only, keeping the one on Circle
Park clear of the double yellow. Retain the mapped signals and road axes.

For verification, sample each paint triangle on a 12-division barycentric
grid and interpolate the curb map and terrain. All 4,186 samples on the
new panels and stops lie on asphalt, 16–78 mm above grade. Check the
last three map pixels at x −685 m too. The southern median continues
beyond the added turn lane, so it needs its own extent on the printed map.

## Estabrook Road at the Neyland Drive exit

Follow the service road from (−258.2, 820.55) to the east. The
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236361,3982902,236421,3982950/960x768.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a stop on the approach, paired turn arrows at the fork and
a second stop just behind the crossing at (−214, 827.1). The
[April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236361,3982902,236421,3982950/960x768.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
helps trace the worn line between the outbound lanes. The old
service road lacked markings and narrowed under the crossing.

Extend the asphalt across the three lanes of the exit. Keep the
approach stop just inside the modeled curb and exclude the two
cars caught turning through the fork from the parked cars.
Arrow shapes, stripe widths and the divider under the moving car
are estimates. The 16 crossing bars repeat every 0.92 m along
Neyland. Mean brightness on their centerlines in the 2025 image
is 211 out of 255, compared with 184 at a half-spacing offset.

All 8,918 samples across the 98 new paint triangles fall inside
the pavement. Keep the original grade. At the crossing, 114 ground
returns from the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
give a median absolute terrain error of 0.055 m and a 95th
percentile of 0.109 m.

## Phillip Fulmer Way at Peyton Manning Pass

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236061,3982811,236113,3982867/936x1008.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two different patterns.
The [April 2023 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236061,3982811,236113,3982867/936x1008.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the crossing sites but
does not resolve the paint as well. Leave the stadium geometry and the
other checkerboard at Circle Park Drive intact.

On the [north approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236063,3982823,236115,3982867/1040x880.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), sample the light and dark bands
along the line between the curb ramps, about 37 degrees north of east.
They repeat every 0.61 m. Fourteen bars fit between the modeled curbs.
Shorten the stop line at the west edge and end the yellow stripes just
before it. The south and west approaches are in shadow. Retain their
layout, drawing the two uphill bars in halves to follow the grade and
bringing the last west bar 18 cm clear of the old position on the curb.

The [checkerboard](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236061,3982814,236087,3982836/1040x880.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) farther down Peyton Manning Pass runs
about 51 degrees south of east. The color pattern repeats after two
squares, about 1.83 m, on both axes. Fit eight columns and four rows
at (−549, 929.1). The modeled crossing is slightly shorter and offset
about half a meter from the photograph to fit the curb. The centerline
has a 3.9 m gap for the checks.

Sample the new paint triangles on a 12-division barycentric grid. All
14,924 samples are inside the asphalt and 39–88 mm above grade. Before
the correction 14 samples touched the curb or sidewalk, and 66 lay more
than 95 mm above the ground.

## 12th Street at White Avenue, E11

The [October 2025 NAIP view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236095,3983460,236135,3983496/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) resolves
close stripes on the four walks and two continuous borders on the north
walk. Brightness profiles along the north, east and west walks repeat at
about 0.60 m. The generic bars repeated at 1.20 m. Use 13 rungs on the
north, 13 bars east, 12 south and 14 west. Widths, faded bars and the
count under the tree are estimates. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236095,3983460,236135,3983496/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
has vehicles and shadows across most of the paint.

The north stop line moves 1.78 m south to (−512.90, 269.94). The west
stop crosses only the travel lane, with the southern end in shadow.
The east stop ends about a metre short of its photographed tip to clear
the modeled double yellow. The [wider view up 12th](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236063,3983416,236145,3983566/656x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows parking on the west ending near z = 251.5. End those bays 66 m
south of Clinch and leave the north stop clear.

At the 306 class 2 [USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
returns under the four walks the median absolute difference from modeled
ground is 1–3 cm per approach. The paint follows the existing slope.
All 128 white triangles stay on pavement at the sampled points.

## Phillip Fulmer Way west of Neyland Stadium (D15)

The [mapped zebra](https://www.openstreetmap.org/way/1313509589)
crosses the street where two road segments meet. The generic double
yellow ran straight through seven broad bars. The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236019,3982926,236049,3982952/960x832.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a break in the yellow pair and a band of narrow bars centered
near (−588.3, 816.1), about 1.1 m south along Fulmer from the split.
The coarser [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236019,3982926,236049,3982952/960x832.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the break.

Brightness across the band repeats every 0.60–0.61 m in three separate
slices. Estimate 14 bars, 0.30 m wide and 3.17 m long, from the visible
span. Mean brightness on the projected bars relative to the gaps rose
from +1.0 to +9.1 on an 8-bit scale. End the yellow 1.32 m before the
split and resume it 2.92 m beyond, clear of the angled ends.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
agrees with the road grade to 4.5 cm at the median of 161 ground
returns. In 18,200 samples across the new bars the paint sits 4.1–7.6 cm
above the modeled road and stays at least 0.38 m inside the curb.

## 14th Street at Highland Avenue

The north end of 14th Street has a diagonal crossing and a single
northbound stop line in the
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235800,3983640,235840,3983680/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The white peaks repeat at 0.616 m across the walk. Use 13 bars, estimated
30 cm wide, and a 3.62 m stop. The lower resolution
[April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235800,3983640,235840,3983680/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the same short stop and crossing but cannot resolve the individual bars.
Both frames put the walk between the western apron and eastern curb.
The 11 m mapped width left 2.51 m and 1.29 m beyond the outer stripe
centers. The [measured profile](../../src/highlandCurbs.json) narrows
14th to about 8.4 m at the walk. These gaps are now 0.44 m and 0.57 m.
Keep both parking lines behind the stop.

The two yellow ends on Highland are about 5.3 m west and 8.1 m east
of the junction and 1.1–1.3 m south of the mapped axis. The gutter
lows in the 2016 returns are about 10 m apart. Allowing for the curbs,
estimate 10.5 m between them, with 1.35 m corner radii.
`pipeline/2j_driveways.py` finds the three driveway aprons on the moved curbs. Omit the short parking fragments
beside the eastern entrances. Cars obscure part of the northern parking
line. Its end and the transitions back to mapped widths are estimates.

The 2016 USGS ground returns fall about 36 cm across the walk. Median
absolute terrain error for 73 ground returns there is 3.6 cm. Split each
bar in half to follow the grade. All 5,096 paint samples are on pavement
and 4.7–7.1 cm above terrain. Mean brightness beneath the zebra in the
2025 image rose from 188.6 to 211.1 and under the stop from 180.9 to 229.9.

## One-way Melrose Avenue west of Hodges Library (A15)

The [December 2025 map point](https://www.openstreetmap.org/node/12522906405)
marks an unsignalized crossing beside the diagonal parking. The
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235651,3982898,235697,3982936/1104x912.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a narrow row of dashes skewed across the street. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235651,3982898,235697,3982936/1104x912.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the same narrow band, too coarse to resolve the spacing.

Five brightness profiles along the row give a repeat distance of
0.92–0.93 m. Eleven successive marks are brighter than their gaps by
10–21 on an 8-bit scale. They extend from (−951.1, 835.0) between the
parked cars to (−944.9, 841.8) by the construction barrier. Over the
whole row, the mean brightness beneath the projected paint relative
to the gaps rose from −0.7 to +13.7. Estimate 1.10 × 0.44 m per mark.

The mapped 4 m lane omits the paved area at both ends. Trace the
[parking cut and apron](../../src/melroseApron.json) from the parked
cars and the visible pavement edges in both years. The precise edge
by the barrier and transitions back to the mapped width are estimates.
Keep the cut clear of junction rounding so it fits between the stalls.

The [USGS ground returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
agree with the existing grade to 3.4 cm at the median of 769 samples.
All 7,150 samples across the dashes stay at least 20 cm inside the curb
and 5.4–5.7 cm above the surface.

## Middle Drive below Ayres Hall (D12)

[Way 1354199816](https://www.openstreetmap.org/way/1354199816)
marks the short diagonal crossing where Middle meets Circle Drive.
The [walk to the stairs](https://www.openstreetmap.org/way/1354382253)
across both streets is unmarked. The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236062,3983279,236110,3983315/1056x792.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
gives the extent of the bright band. The [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236062,3983279,236110,3983315/1056x792.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
resolves the narrow stripes in the tree shadow. Neither image supports
the generated stop line 6 m to the east, and the mapped crossing is
uncontrolled.

Brightness profiles in the central 3.75 m give a repeat distance near
0.61 m along the walk. Estimate eleven 0.30 × 2.07 m stripes from the
visible span, including the east end partly hidden by foliage. In the
central area, the mean brightness of 2025 pixels under projected paint
relative to the gaps rose from −1.8 to +6.6 on an 8-bit scale.

The [2016 USGS data](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
give an 8 cm median absolute terrain difference for 111 ground returns.
The old northwest stripe crossed the modeled curb and dipped 1.2 cm
below the surface. In 7,150 samples, the new paint stays on pavement
and 2.8–5.8 cm above it.

The two nominal 8 m roads covered the north walk and the divider between
[Middle](https://www.openstreetmap.org/way/135678403) and
[Circle](https://www.openstreetmap.org/way/19543664). The April photograph
shows the north edge. Under the tree canopy the ground returns resolve
both edges of the divider by intensity and height. Near x = −524 the
median height rises from 28.38 m on Middle (six returns near z = 456)
to 29.23 m on the divider (ten near z = 458), then levels out toward
Circle. The location of the tip is an estimate to about half a metre.

`src/middleCurbs.json` cuts the walk and divider out of the roadway
and tapers back to the mapped widths beyond the junction. The south edge
of Circle is unchanged. Measured along the diagonal, the first and last
stripe centers are 1.46 m and 0.75 m from their respective curbs. All
paint samples clear the curb by at least 28 cm. Both mapped road axes
keep at least 1.45 m of pavement to either side through the correction.
