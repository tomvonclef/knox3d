# Lane lines and crossings on Neyland Drive and the south bank

Part of [Lane lines, crosswalks, arrows and medians](../stripes.md), which has the sources and estimates that apply everywhere.

## Council Place Southeast at the plant entrance

The [October 2025 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237418,3983090,237478,3983135/800x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237418,3983090,237478,3983135/800x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show a wider paved shoulder northeast of the bend than the mapped 5.6 m street. Use the same outline in `src/councilPavement.json` for the kerb bake, walking surface and road queries. Three narrow parallel markings follow the bend. Their 15 cm widths and endpoints are estimates. Omit the indistinct traces in shadow and at the gate.

Compare the 60 × 45 m crop at `825,134.5,642.51,825,14.5,642.5@.25@21.2393` in a 4:3 frame. Split the painted strips at each terrain grid and diagonal crossing to keep the paint above the slope.

## Sevier Avenue Southeast at Jones Street

Compare the 40 m square centered at (993, 615) in [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237596,3983120,237636,3983160/900x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237596,3983120,237636,3983160/900x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Both photographs show a green field followed by five green dashes at the south approach and a white stop bar behind them. A pole shadow cuts through the field in 2025. The older view shows it as one continuous marking.

Rotate the 2025 view 0.425 radians clockwise about (999.7, 614) to measure the 1.79 m dash spacing along Sevier. Use nine short white dashes across the north approach and connect the east end of that approach to the modeled white edge line. The stroke widths, color and ends of the worn markings are estimates. Narrow the west tip of the green field by up to 0.89 m to stay inside the modeled curb. The curb itself remains unchanged.

At 2,772 samples on 42 new triangles the paint clears the terrain by 4.8–6.1 cm. The smallest distance inside the curb is about 6 cm. No samples overlap the lane lines.

## South Gay Street at Sevier Avenue and Council Place

The [October 2025 NAIP flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237207,3982977,237277,3983047/1120x1120.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237207,3982977,237277,3983047/1120x1120.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show four distinct crossings.
Two mapped points previously gave a bent zebra on the north side and
a stop in the middle of the east walk. Keep the points for street
furniture and paint the four arms together. Measure north up in the 70 m
square centered on (619, 743).

Fit 23, 23 and 19 narrow bars to the north, east and southeast walks,
at about 60 cm intervals. The west arm has wider stripes at about twice
the pitch. Estimate 14 across the tree shadow using the earlier flight.
The southeastern corner of Council Place cuts across the photographed
road. Shorten the east walk and stop by about 5 m to fit the modeled curb.
The two stop lines, stripe widths, and the 1.4 m width of the green bike
lane are estimates. The corner outline and stop positions on the other
approaches remain unresolved.

The ground agrees with 5,998 USGS 2016 ground returns within 3 cm at
the median and 11 cm at the 95th percentile in the box x = 602–642,
z = 718–763. At 14,520 samples the rendered paint is 3–10 cm above the
terrain and at least 15 cm inside the curb field.

## Neyland Drive eastbound at Henley Street (J12)

The USDA NAIP [October 2025 crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236728,3983244,236812,3983300/672x448.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and the 11 April 2023 flight show five diagonal yellow bars where the median
narrows, ahead of the signed turn lane. The 7.5 m road ribbon missed much
of this paved taper. Use the photographed edge in `src/neylandPavement.json`
for the road masks and traffic clearance. Keep the travel lanes on the
existing road and let the ordinary turn arrows resume after the taper.

`src/neylandMedian.js` fits the edges and eight broken white stripes from
station 182 to 280 m on the eastbound road. The local origin is (146,489)
and the road heads 0.609 radians north of east. Bar widths and the joins
under the bridge and tree cover are estimates. A check of 23,892 samples
on the new paint found 13,140 outside the old curb mask and none outside
the revised one.

## Neyland Drive along the stadium frontage (G15)

USDA NAIP on [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236349,3982816,236423,3982920/592x832.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and 11 April 2023 show a hatched yellow median between the G10 rail
crossing and the boathouse. The two ordinary inside edge lines left a
blank strip down the middle. In `src/neylandMedian.js` the measured
lines enclose 16 oblique strokes, spaced about 3 m apart. Blacktop
continues through the island. The turn lane opens beyond the taper.
Paint widths and the joins to the existing lanes beneath traffic are
estimates. The white outer edges, through-lane dashes and stop bars
at the rail crossing are retained.

Across the hatch field, 98% of 8,435 samples of the fitted markings
had a red channel more than 24 levels brighter than blue in the October
aerial. All 14,652 checks across the new paint were on the paved side
of the modeled curb.

At the railroad crossing the same aerial shows the island's two lines
running together into a point just before the track, where the model had
each one-way half hook back to its own curb. `src/yellowJoins.js` leaves
those hooks out.

## Neyland Drive from Walnut Street to the Hill Avenue bridge

The October 2025 NAIP aerial shows a concrete barrier between the two
roadways, from (293, 383) past the Gay Street Bridge to (631, 112). Its
shadow and the street lamp at (372, 347), which stands on it, fix the line
to about 0.5 m. `neylandBarrier` in `src/parkwayBend.js` draws it, and
walkers can't cross it. The height, 81 cm, is the usual one for such a
barrier and an estimate. Whether it goes on north of the Hill Avenue
bridge couldn't be confirmed.

The eastbound third lane is added on the river side, so the inside yellow
line keeps along the barrier. `narrowed` in `src/curbs.js` holds its
distance from the mapped line. Before, it jumped toward the barrier by
half a lane and ran past the lamp.

## Sevier Avenue at Atchley Street (P14)

At (898.52,659.87) the [11 October 2025 USDA aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237487,3983076,237549,3983118/868x588.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a white striped taper between Sevier and Council Place. The
[11 April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237487,3983076,237549,3983118/868x588.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows all five diagonals clearly where the October shadow obscures the
first two. The fitted lines in `sevierPaint` replace the automatic yellow
edge through the taper. Widths are estimated at 45 cm for the bars and
15 cm for the bordering stripe. The separate lines on the north side of
Council extend beyond the modeled pavement and remain unresolved.

## South Gay from the Riverwalk to Sevier

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237205,3983015,237247,3983071/714x952.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows one lane toward the bridge and two southbound lanes. The
[April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237205,3983015,237247,3983071/714x952.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917)
also shows paired arrows near the bridge. Replace the four-lane
pattern with the double yellow, solid white divider and three visible
arrows. End the stripes just before the existing stop bar. Widths,
arrow shapes and the white line behind the roof are estimates.

Measure the yellow line in 190 cross sections at 10 cm intervals,
starting 8 m south of the mapped deck. Search for the brightest
point 1.5–3.5 m east of the approach axis. The median distance from
the modeled center of the double line falls from 2.46 m to 0.09 m
on the fitting image. The 95 new triangles stay on pavement, clear
of the 7 m bridge extension and the Sevier paint. The existing grade
agrees with 928 ground returns from the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
to 3 cm at the median and 10 cm at the 95th percentile.

The photographs predate the Riverwalk zebra records, [OpenStreetMap
way 1459140429](https://www.openstreetmap.org/way/1459140429/history/1)
from December 16, 2025 and [node 11658556792](https://www.openstreetmap.org/node/11658556792/history/3)
from July 3, 2026. Keep all 11 bars and raise them to the higher
of the bridge extension and the ground. Previously 2,461 of 2,992
samples fell below the slab. All now clear the visible surface by
46–75 mm. The bridge structure and the crossing endpoints are unchanged.

## Neyland Drive at Walnut and Volunteer Landing (K12)

The USDA NAIP [2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236815,3983310,236957,3983420/1420x1100.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236815,3983310,236957,3983420/1420x1100.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show a planted center strip west of Walnut and a shorter raised
splitter beside the one-way lane to Volunteer Landing. Use their edges
to set the curb profiles in `medians.js`. The center strip extends
from 12.35 to 91.5 m along the westbound road from (270.1, 384.4).
The splitter runs from 350.8 to 372.25 m along the eastbound road from
(−31.3, 611.7). The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 393 ground returns on the center strip 18–55 m along the first
alignment and 5–8 m to its left. Their median is 16 cm above the
modeled road. Both islands use the standard raised curb and estimated
low ground cover.

The two main stop bars run 12.72 and 11.55 m. Clip the westbound bar
at the existing northern curb. Its flare is obscured by vehicles and
the footbridge, and the model ends the bar about 3 m short of its
apparent full length. The third bar is 5 m long across the outbound
half of the service drive. End the yellow edges before the intersection
and keep the westbound left-turn arrows clear. The short
[Walnut link](https://www.openstreetmap.org/way/608319438) is tagged
`lane_markings=no`. Omit two generated lamp poles within the turn
lanes. Neither aerial shows a pole at these positions and the survey
has no return more than 2 m above the road within either 6 × 4 m box.

The [2025 entrance](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236888,3983330,236930,3983368/1092x988.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [2023 entrance](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236888,3983330,236930,3983368/1092x988.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show continuous pavement between the [service lane](https://www.openstreetmap.org/way/1064477408),
the [driveway](https://www.openstreetmap.org/way/49830918) and
the [one-way approach](https://www.openstreetmap.org/way/49830917).
Trace this opening around the planted corner in `walnutMouth.json`.
It replaces two internal driveway cuts. `pipeline/2j_driveways.py` puts
the remaining opening on the continuation of the service road. Keep the footbridge and
greenway intact. The north approach corner radii and the concrete
separator east of the intersection remain approximate.

## Neyland Drive under the Gay Street Bridge (L11)

The [October 2025 orthophoto](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237021,3983408,237179,3983528/1264x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows seven chevrons on the westbound merge. The original five
began about 26 m too far west. Follow the curved edge stripes to
the narrow point near (491, 283). The first chevron sits over 20 m
east of that point. On the eastbound exit there are six chevrons,
then single diagonal bars on both sides of the bridge. The
[April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237021,3983408,237179,3983528/1264x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
exposes more of the hatching near the eastern edge of the span.
Interpolate the hidden part at roughly 5.6 m spacing in x for
ten diagonals in all. Join the last stripes back to the existing
bay and keep the through lanes and upper deck unchanged.

For a grade check, take [2016 USGS class 2 returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
within 3.5 m in z of each stripe group's center, inside the survey
crop (432 < x < 528). Of the 1,429 exit returns, 72 fall over
15 m above datum on the upper bridge. The 1,357 lower returns
have a median absolute difference of 2.3 cm from the modeled
terrain. For the 814 merge returns it is 1.7 cm. Keep the paint
on that terrain, including beneath the bridge.
