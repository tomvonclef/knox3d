# Neyland Drive, the stadium and the north bank

Part of [Riverfront and Neyland Stadium](../riverfront.md), which has the numbered photographs and cameras.

## River skyline

The skyline photograph dates to August 2, 2020. The canopy on the Neyland Drive bank uses USGS tile `2570589NE` and the October 2025 NAIP frame `tn_m_3508301_ne_17_030_20251011`. The aerial also shows open water across the gap in survey coverage south of the stadium. The model follows the banks there and estimates the bed below the water.

## Neyland Stadium

The camera heights for the February 24, 2026 aerial and the October 3, 2013 south view were adjusted using the stadium structure. The south camera is approximate. USGS tile `2570589NE` resolves the ramp and the 39.96 m wide south board. The north display and terrace postdate that survey. The 2026 photograph supplies the jersey numbers and sponsor names on the river side. The checkerboard crowd follows the earlier game-day photos. The exported field and seating textures are renders of the same code used in the browser.

In the February 2026 aerial, two groups of four black cabinets flank the south board. Each spells VOLS in white on orange toward the river. Each cabinet sits on two pale posts. Look in the original 11,193 × 7,995 frame at x 1,100–3,060 and 8,340–10,090, y 5,160–6,510. The letters are drawn in the bowl mesh. The reverse faces are obscured in this view and left plain.

Use the same 7:5 [camera](../riverfront.md#cameras). At 1,120 × 800, the approximate panel centers from left to right are (147,562), (182,585), (223,605), (267,624), (863,623), (907,603), (948,582) and (983,560). The model follows the chords of the existing parapet. Cabinet dimensions of 3.82 × 3.80 × 1.02 m, 45.25 m center height above the grass, 5.4° spacing and letter outlines are estimates. The fitted centers fall within 6 px of the marks. These are fit residuals for this camera, not independent survey measurements. Check the west bank from `-420,66,995,-420,59,967@0@34` and the east from `-294,63,915,-320,59,897@0@36`.

## Tickle Engineering and the boathouse

The 2020 river skyline photo also shows the south and east faces of Tickle Engineering and the water side of Basler Boathouse. Their roofs, walls and the rail approaches at Second Creek use USGS tile `2570589NE`. The engineering building stands below the Sunsphere in this view. To inspect that part of the skyline with a narrower field of view, use `-194.16,1.7,1255.99,-213.18,18.7,784@0@6.8@.845` at 16:9.

## Tickle Engineering lawn

The south lawn at Tickle Engineering uses the October 11, 2025 NAIP frame and ground returns from `2570589NE`. The curb around the grass has a radius of about 10.6 m. The survey shows ledges at 8.89 and 7.32 m above the model datum. Five clusters of returns stand above the planting bed with tops between 12.56 and 13.77 m. The western transition to the slope, the tree shapes and the ground under the concrete are estimates. The same frame was checked against 74 parking detections between Tickle and Second Creek. Uncertain detections were left alone.

## Calhoun’s on the River (b0175, Volunteer Landing)

Checked 27 December 2026. Use the [school and terrace source list](../school-terrace.md) for the public-domain USGS Eastern Tennessee 2016 delivery 2 cloud and USDA NAIP frames of 18 April 2016, 3 April 2021, 11 April 2023 and 11 October 2025. Centre an aerial crop at (409,403), 56 m each side of centre. Rotate into metres along the frontage and toward the river. The origin is (392.9,396.1), yaw 0.417 radians. For offsets dx,dz, use u = dx cos(yaw) − dz sin(yaw), v = dx sin(yaw) + dz cos(yaw).

The foreground of [Brian Stansberry’s 17 April 2010 view](https://commons.wikimedia.org/wiki/File:Knoxville-city-county-building-tn1.jpg) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) is the same photograph supplied for the City County Building. Count it once. It shows the pale projecting gable, dark green boards, inset glazing, timber balcony with crossed panels, six paired lights in the ribbed red front skirt, screened lower level, diagonal braces and pier line. All surfaces are drawn in code. Colours, member sizes, window subdivisions, roof hardware heights and overhang depths are estimates. The photograph does not establish the current entrance, signs or landward window pattern. Keep those walls simple.

- The old pair of generic parts 175 and 176 gave the restaurant masonry arches and a continuous upper box. Use both original footprints for collision. The named replacement belongs to d5. The rear roof rises from y 11.9 at v 0.35 to about 15 at v 10. The river ridge at u 17.7 runs to v about 31. Across the slopes the scan reads about 12.05 at u 4 and 31, 13.54 at 11 and 24, and 14.87 near 17. Use the cloud for heights and the aerial for the projecting outline, allowing for image lean.
- The front skirt falls to about 7.3 at v 32. The balcony floor around 8.5 is inferred from the rail and skirt. Keep it separate from the lower walk. The west floor returns cluster near 3.7 with a guard near 4.7. The open patio in the photo and through 2021 has a pale roof by April 2023, still present in October 2025. Two rows of three dark rectangles are interpreted as roof lights. Its eaves at 7.15, ridge at 8.8, open sides and post spacing are estimates. The 2016 scan cannot give the newer roof height.
- Between u 2 and 33 and v 30 and 34, 180 low returns are class 9 water. The 4 m interpolated bank instead rose through the girder. The original correction lowers grid nodes in u 0.5–34.5, v 25–35 to at most −0.55. The floating dock remains separate.
- The K13 check extends the water around the west patio. Both recent aerials show a continuous water gap outside u −19.5 and beyond v 29.8. In u −23 to −19.5 and v 20–30, 56 class 9 points have median height 0.07 m. Under the patio, high class 9 points trace the deck itself. Keep the approach at u −10 to −2 and recess the bank beneath the patio using 13 more nodes. In the strip west of u −16 start at v 18 with a cap of −1.2 m. From u −16 to 0.5 start at v 24 with the same −0.55 m cap as the main pier line. The submerged heights are estimates.

For a river comparison use `446.11,8.5,474.25,419,7.8,412@0@33`, west approach `381.15,10,455.99,412,7,413`, roof `455,77,461,412,5,406` and street `397.1,5.1,363.61,411,7.5,394`. The longer view `590.192,25.101,665.13,418,8,411@0@9@-.696` uses the camera position fitted to the courthouse background. Check proportions only at the restaurant.

## Volunteer Landing floating dock (K13)

The draw at (368,528) lies in the Tennessee River. In the [USGS Eastern
Tennessee 2016 survey](../school-terrace.md), all five returns within 60 m
are class 9 water, median y −0.54. Keep the model water at +0.15.
At the nearest dock, the gridded bank left about 3.5 m of open water
before the mapped gangway began at (373.9,424.45).

Use the USDA NAIP crops of [2016](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236977,3983299,237023,3983341/1012x924.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236977,3983299,237023,3983341/1012x924.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
[2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236977,3983299,237023,3983341/1012x924.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236977,3983299,237023,3983341/1012x924.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) at x 354–400, z 414–456.
The gangway moved west between the first two frames. Keep the later
mapped outline and extend the ramp to the paved upper walk. The 2023
view shows the outline without the boats tied up in October 2025.
The existing crowns west of the gangway leave this opening clear.

Use (373.9,424.45) as the origin. Positive u runs along the dock to
the northeast at yaw atan2(43,95) and v runs out over the water.
At u −17 to −10 the center of the dock is around v 17.4 in 2021 and
v 18.0 in 2023. Boats obscure much of it in 2025 but the section at
u −17 reads v 17.7. The mapped center is near v 16.6. Move the floating
outline 1.2 m toward the river and 0.7 m eastward along the dock. The
2023 and 2025 ramp centers at v 8 read u 0.46 and 0.94 respectively.
Hold the bank fixed and put the ramp at u 0.7. The ramp foot at v 13.5
is approximate. The two nearby boat hulls still clear the floating deck.

Within |u| < 7.75 m the 2016 median elevations of the three ledges
are 3.33, 1.81 and 0.52 m, sampled at v −7.7 to −4.8, −4 to −1.9 and
−1.4 to 0.45 m respectively. The guard at v −4.4 reaches about 4.3 m.
Hold down only the three 4 m terrain vertices where the interpolated bank
emerged through these ledges. Those bed heights are construction values.

At v 15.55 to 17.55 and u −10 to 85, 444 returns have median y −0.14,
including 377 classified as water. Their narrow strip follows the older
floating dock. Use the approximate 0.4 m freeboard above the river at
the model level. The newer floating height, toe position, handrail
spacing, colors and materials are estimates. The generated walking
data follows the upper apron, sloping gangway and dock. The two lower
ledges beneath the gangway are outside that route.

[Gay Street Bridge Knoxville 2025g](https://commons.wikimedia.org/wiki/File:Gay_Street_Bridge_Knoxville_2025g.jpg)
by Antony-22, 1 April 2025, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/),
shows the floating dock at left. Two slender metal posts flank its
near end, with a line of posts along the river side. The post count,
spacing and height along the distant part are estimates. Keep the walking
strip and the foot of the gangway clear.

## Covered marina slips (N11)

The sample at (736,304) lies over water. Compare the largest nearby
canopy, part 781, in the USDA NAIP views of [2016](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237341,3983459,237411,3983519/1120x960.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237341,3983459,237411,3983519/1120x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237341,3983459,237411,3983519/1120x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237341,3983459,237411,3983519/1120x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), all covering x 718–788
and z 236–296. The two slopes are clearest in April 2023. The smaller
roof east of the canopy has a hip. Boat positions change between flights.

Use the [2016 USGS returns](../school-terrace.md) around (743,270.1).
Rotate about that point with yaw atan2(10.6,23), with u along the
short dimension toward the northeast. Within |u| ≤ 12.65 and |v| < 16.86,
2,477 returns fall between y 3.5 and 5.5. On the west half the fit
rises 8.97 cm/m. East of u 2 it falls 8.82 cm/m. The two fits put
the high line near u 1.2, y 5.3. Keep the mapped footprint and center
the gable over its posts. The flights differ slightly in registration,
so the precise horizontal placement is approximate.

The eaves at y 4.2 preserve the 60 cm section of the former flat canopy.
The ordinary gable has a rise of 1.1 m and extends 42 cm beyond the
footprint. Close its underside above the slips. On those same returns,
median absolute height error falls from 47 cm to 11 cm and the 90th
percentile from 90 cm to 16 cm. The surface grid follows both slopes.
Leave the adjoining pier, boats and east roof unchanged.

The cloud has a strip of low points along the rear of the canopy, but
the eastern half has gaps and inconsistent elevations. The photographs
do not resolve a walkway or individual slips hidden under the roof, so
the model omits their layout.

## Neyland Drive grade crossing at G10

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236269,3982706,236449,3982886/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236268,3982706,236448,3982886/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) USDA NAIP frames show two white stop bars across opposing approaches. Read the endpoints in the 2025 image at 0.30 m per pixel from (−355, 869). The bars run from about (−266.1, 949.05) to (−258.95, 950.8) and (−266.3, 978.45) to (−259.7, 980.15). Keep the northern bar just short of the modeled median. The road at the southern bar runs about 1.5 m farther west in the curb map. Register the southern bar to that approach to keep it off the verge. The rails pass diagonally through the paving. Retain the mapped alignment, omit exposed sleepers across the paving and follow grade with the railheads. The flangeway sections and the transition to raised track off the road are estimates.

The [G10 survey and panorama](../roof-tiers.md#neyland-parking-garage-g10) also cover the crossing. In the original 8,000 × 4,000 Springtime on Neyland Greenway panorama, look at x 5,000–6,500, y 850–2,350 for the back of the north mast, its ladder, crossbuck, access platform, two pairs of overhead lamps and lower pair. The farther mast is near the right seam. The fittings, colors and obscured lamp faces are estimates. The lights are static.

The GPS position in the G10 notes is about 17 m from the eye suggested by the signals. For a closer check use the panorama’s 344° heading plus 1.72° for grid north. In the equirectangular image the near pole falls around x 5,240, from y 1,023 to 2,295. The estimated cap and footing levels of 12.41 and 5.80 m put the camera 5.51 m from the pole, at (−271.46, 7.10, 952.09). From there the far cap projects to (7,693, 1,799), close to its observed (7,678, 1,808). The panorama was stitched from 33 frames. Treat the eye as an estimate.

In the 2016 USGS [Eastern Tennessee delivery 2](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json), sample the two arms about 9 m long from (−267.81, 947.97) and (−256.51, 980.09). The median heights from the lower and upper bands at 10.9–11.4 m and 11.5–12.2 m above river are 11.24 and 12.08 m north (16 and 33 points), 10.97 and 11.81 m south (11 and 32). The fitted arm heights use those medians. The two views along the road are `-258.7,7.15,929,-264,8.5,955@.25@58` and `-263.5,7.2,995,-263,8.2,956@.25@58`. Check from above at `-264,77,960,-264,5,959@.25@55` and from the Greenway at `-273.33,7.5,969.28,-265,9.5,949@.25@72`, all 3:2.

## Neyland Drive at Second Creek (H14)

The [October 2025 USDA NAIP aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236455,3982989,236521,3983055/792x792.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and April 2023 flight show one continuous skew crossing on the southwest
side of the signal. The two mapped carriageways had produced two groups
of six bars at different angles. Twenty-five peaks in the 2025 brightness
profile suggest bars about 61 cm apart. Their exact widths and the bars
under a car are estimated. The last one ends at the modeled riverbank curb.

The westbound stop is about 10 m back from the junction. The eastbound
line lies about 3 m onto the bridge, where its deck is higher than the
ground. Use the bridge's own height and mark this line as deck paint.
Clipping against the end section of the modeled deck preserved all six
triangles. All 3,696 samples of the remaining paint fell on the road.

## Boats across from the stadium (H16)

The sample at (−32,896) is in open water. Use the USDA NAIP flight of
11 October 2025 for both the [cruiser][h16boat] to the west and the
[occupied slips][h16slips] to the southeast. The [April 2023 view][h16old]
shows a different arrangement. These are static placements for the
October flight. The wake is transient.

The white cruiser points 14° east of north. Model the hull at
(−93.37,872.03), 16.55 m long and 5.2 m across the widest part.
Use the brighter outline including the boarding step. In the 960 × 1080
crop at 30 pixels/m, threshold the mean RGB value above 160, select the
largest connected patch and fill its holes. Area of intersection divided
by area of union with the projected hull and step changes from 68% to
80%. The improvement persists for thresholds 145 and 175. The image
also guided the fit. Foam at the stern makes the length uncertain.
The three dark patches are modeled as a hatch and two roof lights.
The height, glass, rails and seating in [flotilla.js](../../src/flotilla.js)
are estimates.

On the [south bank float](../../src/southSlips.js), twelve berths
appear occupied in the crop. One previous hull ran across a finger.
Keep its berth and realign the boat. Eleven more fill the other
occupied berths. Oriented rectangles enclosing each hull and boarding
step stay at least 10 cm from the deck polygon. The closest pair of
rectangles have a gap of 1.8 m. The orange square near (−10,1017)
with a northwest shadow is interpreted as a temporary shade. Its
supports are 3.1 m apart, with 2.08 m of headroom at the skirt.
Boat types, covers and direction in each slip are approximate.

[h16boat]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236514,3982864,236546,3982900/960x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[h16slips]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236597,3982730,236685,3982794/1232x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917
[h16old]: https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236597,3982730,236685,3982794/1232x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917

## Pavilion below Neyland Drive (I13)

The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236621,3983119,236660,3983157/1092x1064.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows both gangways without the boats that surround the pavilion in
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236621,3983119,236660,3983157/1092x1064.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The docks had no connection to the bank. Keep their mapped outlines
and clear the entrance piles under the two metal aprons. The boats
are transient. The number of steps, the seats of the gangways, lamp
details, rails and underwater supports are estimates.

In `src/neylandLanding.js` use coordinates u along the shore, 0.624
radians north of east from (15,612), and v toward the river. Heights
use the same 247.72 m datum as the model. Compare vertical rays through
the mesh with the
[2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
These checks use the returns that guided the fit.

- The hip roof is centered at (−1.31,0.10) in the local frame, rotated
  a further 0.036 radians. Fit the peak at 8.57 m with 0.813 m of fall
  per metre along the steepest slope. Of 89 returns above 5.6 m within
  3.9 m along and 3.8 m across of (−1.2,0), all hit the new roof.
  Median absolute difference is 4.7 cm, 90th percentile 11.2 cm.
- The terrace is 2.91 m above datum. On the west the nearly level path
  breaks into steps over 3.3 m. On the east a longer ramp descends
  parallel to the shore and turns back past the pavilion. The lower
  transverse walk runs at 0.85 m. The median difference on 247 terrace
  returns is 3 cm, on 63 ramp points 3 cm and on 73 lower points 1 cm.
- The 2016 water level was about −0.54 m. The model uses +0.15 m
  year-round. Keep the fixed lower walk at its surveyed height and
  pitch each adjustable gangway up to the existing 1.05 m float.
  The former shore ran under the side walks. Clip the bank beneath
  the fixed approach and blend back to the existing 4 m grid beyond
  the exposed sides. One small tree follows the lower ground.
  Run `node --test test/neylandLanding.test.js test/gisTrees.test.js`
  to check the approaches, roof and exported planting.

## Small boat off Neyland Drive (G16)

The [October 2025 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236454,3982803,236470,3982821/960x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
covers 16 × 18 m centered at (−161, 943). The 30 cm pixels show a
small white boat with broad ends in the river north of the draw at
(−160, 976). It is absent in [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236454,3982803,236470,3982821/960x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
This is a snapshot. Keep the original boat detection and random
draws. Replace only the cabin cruiser at (−161.1, 943.1).

The bright outline runs northeast to southwest. Its two ends show
separate highlights. A bright strip across the southwest end fills
most of the width. Use a low open boat with two parallel floats,
a transverse seat there and a darker well in the middle. Center the
deck at (−160.84, 943.10) along (0.555, −0.832). Bow direction,
height, seating and underwater geometry are interpretations.

For a repeat check, project the hull above the river in plan over
the same frame. In the 960 × 1080 crop select pixels with mean RGB
above 140. Compare to the boat silhouette in the model, excluding
cast shadows on the river. The intersection divided by the union
increased from 0.62 to 0.77. At thresholds from 129 to 160 the
score ranges from 0.61–0.63 before and 0.73–0.79 after. This checks
the fit against the original frame, with no independent evidence
for the details inside the hull.

## Rock Street above Neyland Drive

Compare the [October 2025 NAIP roof crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236617,3983211,236665,3983259/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236617,3983211,236665,3983259/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The eastern roof above Neyland Drive stays at y 21.1 but widens from 8.0 m at the northeast end to 15.1 m at the southwest. A rectangle cut through the latter end and projected into open space along the opposite side. [USGS 2016 laser returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) place the corners of part 667 near (9,533.4), (3.3,519.4), (29.5,507.7) and (31.6,515.4). Fit the boundary to 574 returns with a 7 cm margin, then round to decimeters. Of 155 reserved returns, 125 intersected the old mesh and all 155 hit the revision. Coverage of all measured membrane points rose from 590 to 731 of 731. The walls follow the roof outline as an estimate. The correction updates 33 surface samples and seven navigation cells, leaving the terrain unchanged.

The [2023 canopy](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236613,3983179,236719,3983263/1060x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [2025 canopy](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236613,3983179,236719,3983263/1060x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [infrared bands](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236602,3983173,236728,3983267/1134x846.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917) distinguish five median trees from an open gap at (46.3,536.4). None of 152 returns within 4.5 m of that gap rose more than 19 cm above the model ground. Two tall detections on the bank east of the roof likewise had no points reaching 1 m above grade within 3 m of either center. Five low clumps approximate the brush there. Two taller crowns southwest of the roof reach y 28.1 and 32.25 over the smaller existing tree. Their overlapping outlines and trunk positions are estimates from the survey and April foliage. October shadow obscures that patch.
