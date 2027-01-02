# Lane lines and crossings downtown

Part of [Lane lines, crosswalks, arrows and medians](../stripes.md), which has the sources and estimates that apply everywhere.

## Henley Street ramp merges

The [October 11, 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236375.0,3983835.0,236461.0,3983921.0/860x860.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers an 86 m square centered at (−205, −123). The automatically spaced chevrons continued into moving traffic on the southbound side and began about 20 m too far south on the northbound side. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236326,3983774,236506,3983954/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows the northbound taper.

Use nine southbound chevrons and six northbound, with one diagonal below the nose of the splitter. The 38 cm stroke width, the arms partly hidden by vehicles and the last worn tips are estimates. Each pair of arms meets at a miter in `src/henleyGores.js`. The six additional diagonal bars farther north fall on the model’s grass. Their placement depends on a future correction to the splitter curb.

## Western Avenue at Broadway and Henley

The [October 2025 NAIP view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236242,3983964,236362,3984060/1200x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers 120 × 96 m at (−321, −257). The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236242,3983970,236338,3984054/960x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows the continuous crossings. Each pair of mapped carriageways shares one line of bars. Use 26 across Western, 18 across Broadway, 38 on the east side, 28 on the south and four at the slip lane. Counts under vehicles and stroke widths are estimates. The east curb on Broadway would clip the nineteenth bar, so leave it out for now. Shorten the northbound turn stripe by 2.2 m and suppress the false chevron on the southern walk. Other lane markings and curb outlines still differ from the photo.

The 2016 USGS survey resolves the upper street separately from the lower lot. Correct the four surface vertices at z = −228 and keep the lower level at z = −224. For 107 ground returns within x = −319 to −309, z = −232 to −228, the median absolute difference fell from 0.377 m to 0.033 m. These include fitting points. The white paint clears the ground by 3.6–8.7 cm across 78,540 samples. Check the southern crossing from above at `-321,143,-256.99,-321,27,-257@.25@44.9589` in a 5:4 frame.

## Henley Street and Cumberland Avenue

In the [October 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236534,3983527,236594,3983587/500x500.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917)
the median separates each Henley zebra into two spans. The southeast
crossing is skewed. Spacing is about 1.22 m across Henley and 0.61 m on
the narrower Cumberland approaches. The model keeps eight and seven bars
to the north, eight and eleven to the south, and twelve and eight across
the east and west approaches. Stop lines lie on the two entering Henley
lanes and westbound Cumberland. The mapped signal positions stay intact.

The modeled curbs trim several runs short of the photo, especially at
the median and the southeast corner. The last diagonal bar is shorter
and shifted about 20 cm toward the median. Car and tree shadows obscure
parts of the eastern walk. The three rows of dotted guides follow the
bright marks in the middle. Dash lengths, widths and obscured intervals
are approximate.

## West Summit Hill turn lane

The [2025 NAIP frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236362,3983965,236386,3983989/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows narrow bars at
roughly 65 cm spacing on the west side of the car. Extend this spacing over
the eastern half. The [2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236362,3983965,236386,3983989/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[2021 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236362,3983965,236386,3983989/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show the full span but lack the
resolution for an exact count. Ten bars of width 30 cm are estimates. The
three images show no separate stop bar on the turn. Shorten the first
stripe at the modeled curb. The old stop line and first stripe reached up
to 48 cm beyond the pavement. The replacement stays 14 cm inside across
1,320 samples. Compare north up on a 24 m square centered on (−249, −222).

## South Central Street at Commerce Avenue Southwest

The [October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236897,3984311,236947,3984361/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
puts the walk on Commerce about 1.5 m southeast of the mapped point.
The [2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236897,3984311,236947,3984361/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows part of the stop
line in the building shadow. The [2021 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236897,3984311,236947,3984361/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows both walks clear of cars. Compare a 50 m square at (299, −581).

Brightness peaks through both walks repeat at about 61 cm. Use 13 bars
per walk and the two bright outer lines on South Central. The stripe
widths, the endpoints and the length of the stop in shadow are estimates.
Shorten the parking line and the double yellow on Commerce to clear the
stop. Mean brightness in the 2025 image beneath the paint rises from
181 to 196 on a 0–255 scale. The same image was used to fit the marks.

At 4,356 samples over the revised triangles, paint clears the terrain by
4.8–8.3 cm and stays at least 81 cm inside the modeled curb. In the box
290 < x < 309, −581 < z < −569, the median absolute difference between
terrain and 750 USGS 2016 ground returns is 3 cm. The parking layout and
curb changes farther north are outside this correction.

## Clinch Avenue at World’s Fair Park Drive

The [October 2025 USDA aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236175,3983591,236225,3983641/900x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236175,3983591,236225,3983641/900x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show
four skewed zebras. Stop bars belong on the park drive approaches.
OpenStreetMap records [west](https://www.openstreetmap.org/node/5771663077),
[north](https://www.openstreetmap.org/node/5771663078),
[east](https://www.openstreetmap.org/node/5771663079) and
[south](https://www.openstreetmap.org/node/5771663080) as marked crossings.
Neither the map nor the two aerials show traffic signals here.

Align the bars with the photographed ramps. Model thirteen bars across
each side of Clinch, nine on the north and eight on the south of the
narrower park drive. The counts, widths and endpoints are estimates where
the ramps extend beyond the modeled asphalt or trees obscure the paint.
The bridge markings east of the junction are unchanged.

## Muroran Drive and World’s Fair Park Drive

The [October 2025 NAIP flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236233,3983830,236329,3983926/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a
two-way approach with a yellow centerline, a single stop on the west
half of the road and ten bright bars at the mouth. The mapped service
road carries a 4.6 m width and falls outside the normal street paint and
curb passes. The [April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236233,3983830,236329,3983926/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the centerline and the zebra at the west fork. Compare a
north-up 96 m square centered at (−342, −123).

At z = −106.5 the 2016 USGS ground returns step up about 15 cm west of
x = −344 and 10 cm east of −334. The fitted curb width there is 9.8 m.
Within −344 < x < −334 and −110 < z < −100, the median absolute height
difference to the terrain is 2.2 cm for 311 ground returns. The 95th
percentile is 7.7 cm. Share the measured outline in
[muroranPavement.json](../../src/muroranPavement.json) between the curb
bake, printed map and runtime traffic and fixture tests. The outline ends at
the loading court and the west drive. The old 8 m driveway mouth at
(−342.2, −95.8) now lies inside the measured approach. Remove that entry
from the 2j driveway table so the pavement carries through to the crossing.

Across the west fork, fit five broad bars to the bright peaks. At the
park entrance, use ten stripes on Muroran and eight across World’s Fair
Park Drive. The first fit reached 38 cm beyond the eastern curb. Move
that endpoint inward 62 cm. The widths, the path under the cars and the
junction flares are estimates. The divider on the park road breaks
between stations 108 and 137. All 12,276 samples on the final painted
triangles clear the ground by 4.6–6.9 cm and lie at least 24 cm inside
the curb field.

## Main Street at Henley

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236575,3983436,236639,3983500/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows narrow stripes at all six mapped
crossings, stop lines on both Henley approaches and three dotted paths.
The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236575,3983436,236639,3983500/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) confirms the two turning arcs. The western
stop is partly obscured and its position is estimated from the old
layout. The two medians interrupt the north and south crossings.
[henleyCrossing.js](../../src/henleyCrossing.js) fits 95 stripes and 42
guide marks to the existing roadway. The modeled east and west arms
are narrower than the photographs, so counts near their curbs are
estimates. The straight guide begins just clear of the west crossing.

For H11, compare the 64 m square centered on (−16, 287). The
[USGS 2016 Eastern Tennessee survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 745 ground returns within −30 < x < −5, 278 < z < 296. Against
the terrain, median absolute height error was 2.1 cm and the 95th
percentile 5.3 cm. No terrain or curb bake was needed.

## West Hill Avenue at Henley Street

The stop on the west arm is visible in [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236627,3983350,236659,3983382/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The [October 2025 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236627,3983350,236659,3983382/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows nine white bars. Use a 32 m square
centered on (20, 389), with north up. The bars are about 3 m long
and 0.58 m wide. The northernmost one is partly shadowed. Follow the
line from (19.82, 384.78) toward (22.98, 394.01), stopping the last
center at (22.90, 393.77) to keep its corners on the modeled pavement.
The stop line runs from (18.07, 390.83) to (19.71, 395.03). Its old
position overlapped a generated parking stripe near (17.8, 393.5).
Leave the partly hidden walk east of Henley as mapped.

The root mean square distance from the nine centers to the 2025
paint centers fell from 1.03 to 0.18 m. Estimate those centers from
the bright stripe pixels, accounting for the obscured northern end.
The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 141 ground returns in 17.8 < x < 24.8 and 384 < z < 395. Their
median absolute difference from the model surface is 1.7 cm.

## Western Avenue over the bend in World’s Fair Park Drive

The longer viaduct west of 11th Street has a separate deck from
the eastern crossing of Grand. Compare the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235647,3983923,235995,3984055/1392x528.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and the [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235647,3983923,235995,3984055/1392x528.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The [detail at Grand](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235827,3983923,235921,3983981/1128x696.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the railway coming out into the open on the south side.

Measure both parapets from the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Within 3.05 m along the deck of each mapped station, take the median
offset of returns 9.5–13.5 m from the axis and 0.7–1.6 m above the
local grade. Near (−730.3, −198.8) the offsets are 11.30 m north
and 11.54 m south. At (−803, −208.1) they are 12.34 m and 11.01 m.
The earlier deck was 10.45 m each side throughout. Keep the landing
widths and interpolate between controls on the span. Across the 47
interior sections from point 2 to 48, the median absolute distance
from the two edges to these measurements falls from 1.11 m to 0.07 m.
The top surface follows all 1,774 deck cells. Walking heights and
costs are unchanged.

The deck hides the supports in both photographs and the laser survey.
Keep the five existing pier stations. The old single column at Grand
stood in the road. Center it beneath the cap, 6.27 m toward the north.
At the next station move the southern column 2.77 m north, between
the mapped tracks. Both placements are estimates based on clearance.
Seat all nine feet at least 15 cm into the sloping ground.

Check the underside on a 0.25 m grid along the five lower street
segments to within 0.30 m of the pavement edges. The first column
previously obstructed 31 samples. The minimum headroom now measures
5.61 m across the roads. Above the tracks, check 1.6 m to each side
at 0.2 m intervals. The second column previously obstructed 34
samples. All 7,708 samples beneath the new deck clear the rail tops
by at least 7.70 m.

## West Summit Hill at Cradle of Country Music Park

The [August 2026 crossing photograph](https://commons.wikimedia.org/wiki/File:Cradle_of_Country_Music_Park_in_2026_02.jpg)
by TomasVial (CC BY-SA 4.0) shows eight full bars and part of the next.
Use the camera in [Gay Street](../gay-street.md#cradle-of-country-music-park).
The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236721,3984264,236745,3984288/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236721,3984264,236745,3984288/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
are USDA NAIP via Microsoft Planetary Computer. The 2025 brightness peaks
are about 90 cm apart, compared with 1.2 m for the seven generated bars.

Back-projecting each visible end onto the road gives bars about 3 m long.
For the eight full bars, the median distance to the closest projected pair
of model ends fell from 44 to 6 pixels at 1360 wide, averaging the two
end errors per pair. This is a fit to that photograph. The modeled median
extends farther north, so stop after nine bars, pull the last back 21 cm
and shorten the stop line at the island. All 8,820 samples of the resulting
paint are on pavement and at least 25 cm inside the curb. The park,
signals, pavers and the walk across the other carriageway are unchanged.

## Locust Street at Clinch Avenue

[Knoxville YMCA Building 2025a](https://commons.wikimedia.org/wiki/File:Knoxville_YMCA_Building_2025a.jpg)
by Antony-22 (CC BY-SA 4.0, April 1, 2025) shows narrow bars on the
north walk and the stop across both approaching lanes. Use the newer
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236558,3983763,236614,3983819/1120x1120.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
for spacing. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236558,3983763,236614,3983819/1120x1120.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the earlier layout at lower resolution. Both are USDA NAIP via
Microsoft Planetary Computer. OpenStreetMap nodes 8010226741 through
8010226744 describe four zebras around signal 202857540.

Averaging brightness along the north bars resolves 20 peaks spaced
about 63 cm apart in x. Median distance in x to the nearest modeled
center fell from 35 to 2.5 cm on these same peaks. The bar angle and
width are estimates. The west and east rows repeat about every 61 cm,
including in the skywalk shadow. End both rows at the modeled curbs.
The west row in particular starts about 3 m short of the photo.
Retain the side stops and the south crossing hidden under the skywalk.
All 15,504 samples across the three changed walks and their stops sit
at least 20 cm inside the curb and 4.4 to 8.1 cm above the ground.
Median terrain error is 3.4 cm on 1,007 ground returns around the arrows.

## Main and Walnut at the Baker courthouse

Use the [April 2025 Walnut corner photograph](https://commons.wikimedia.org/wiki/File:Howard_H._Baker,_Jr._U.S._Courthouse_2025d.jpg)
by Antony-22 (CC BY-SA 4.0), with the 2025d camera from
[Main Street](../main-street.md#baker-courthouse). Foliage and shadows
obscure the walks in the [October aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236778,3983529,236838,3983589/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
(USDA NAIP). The 2016 USGS returns agree with the modeled road to
within 3 cm at the median in the visible parts of the north and east walks.

Project the road onto the photograph and compare each bar with parallel
lines 31 cm to either side. Among bars with at least 90% of those samples
in frame, 4 of 14 were brighter than their flanks before the correction
and all 28 of 28 are brighter now. This measures the fit to the source
photograph. Continue the west row at an estimated spacing past the frame.
Keep the south walk, signals and hydrant. The three revised walks and
west stop clear the curb by at least 35 cm on 16,800 samples.

## State Street south of Union Avenue (K6)

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236903,3984063,236943,3984099/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236903,3984063,236943,3984099/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
place the crossing and stop about 9.0 and 12.2 m south of (299.7, −325.7)
along State. The generated centers were 7.9 and 11.0 m. The western
end of the stop is faint. Use the visible extent across the travel lanes.

The 2025 image gives a repeat distance close to 0.61 m on both halves
of the crossing. The estimated 16 bars use that spacing across the
visible span. The coarser 2023 image confirms the extent only. The 2025
mean brightness of samples on the projected bars relative to the gaps
rose from −1.8 to +18.8 on an 8-bit scale. For the stop it rose from
−13.9 to +41.7.

The three west bars follow the break in grade. In 4,004 samples on the
crossing and stop, the paint sits 2.8–7.6 cm above the pavement. Keep
the original signal anchors. Leave Union's centerline intact. It is
clearer in the 2023 image east of the junction. The [2016 USGS ground
returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
there agree with the model within 3.5 cm at the median of 485 samples.

## Locust Street north of Church Avenue (H9)

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236551,3983680,236647,3983810/1152x1560.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a striped shoulder on the west
and a broken white line on the east. The through lane count in
[OpenStreetMap](https://www.openstreetmap.org/way/830637676)
alone left only 5.6 m of pavement. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236595,3983673,236655,3983733/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the wider crossing and the stop set behind it.
Keep the one-way street and the three other walks at Church.
The measured approach tapers back to the previous outline just
before Clinch. The section under the skywalk is approximate.

Stations in `src/locustApproach.json` run north from Church with
west and east offsets from the mapped axis. Use the same edges for
traffic, fixtures, the curb field and the printed map. The stop
line is 6.64 m long. The 19 bars repeat at 61 cm along a skew.
In the 2025 image the average brightness difference between
paint and adjacent gaps rose from −0.8 to +10.4 on a scale of
0–255. The older aerial does not resolve the individual bars.

On 46,200 samples the new paint sits 3.9–7.7 cm above the road and
at least 17 cm from the curb. Move the northeast signal behind the
rounded corner to clear the new pavement by 1.27 m.
