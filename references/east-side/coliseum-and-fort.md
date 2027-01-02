# James White’s Fort, the Coliseum and the parkway

Part of [East side](../east-side.md), which has the numbered photographs and cameras.

## James White’s Fort

The camera poses use visible roof planes, openings and chimneys. The 2016 survey on tile `2584597SW` separates eight buildings inside the enclosure. Each ridge fit has 75–230 points within 7 cm. The high point of the main chimney is 35.55 m. The lawn, brick walks and trees use the 2025 aerial and views of the courtyard. In view 23 a truck hides part of the east fence. A 1.70 m opening there is inferred, as are the unphotographed walls, the exact well position and the continuation of the cropped quilt pattern. Cabins remain closed.

## Fort planting

At the fort, views 03, 04 and 23 place a flowering tree inside the enclosure. The automatic crown at (755.8, −6.1) had put a second tree over the stockade. Keep only the surveyed courtyard planting there.

## Civic Auditorium and Coliseum

USDA NAIP, Tennessee, via Microsoft Planetary Computer. Elevations and profiles come from the public-domain USGS 3DEP Eastern Tennessee 2016 survey. The older 2014 scan was used only as a separate check.

- Civic Auditorium and Coliseum — [3 April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237330,3983882,237562,3984114/480x480.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237330,3983882,237562,3984114/480x480.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).

The photos show the repeated white bays. The arch interpolation, beam thickness and exact edges between survey samples are estimates. The LiDAR profiles distinguish the roof levels from street elevations.

## Coliseum ramps and footbridges

Compared with [USDA NAIP, October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237403,3983905,237583,3984215/540x930.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and the 2016 USGS returns. Two covered footbridges join the terraced garages, the plaza and garage C. Three spiral ramps and a round-ended stair tower meet them, and a raised walk curves round the plaza. The map has only the two bridges, which it drew sagging to the ground, and had taken the tower for a house.

| Part | Measured (map meters, heights above the river) |
|---|---|
| Ramp by the west garage | center (798.6, −427.2), 3.3 to 7.4 m from its axis, roof turn 36.0 to 33.2 m |
| Ramp by the east garage | center (821.2, −431.4), same radii, roof turn 39.0 to 36.0 m |
| Ramp at the plaza | center (867.8, −352.6), 3.5 to 7.8 m, roof turn 32.8 to 30.0 m |
| Howard Baker Jr. Avenue bridge | floor 28.8 to 28.5 m, crown of the cover 33.0 to 33.3 m |
| James White Parkway bridge | floor 35.1 to 36.2 m, crown 39.4 to 40.6 m, low cover at 29.8 m by the tower |
| Raised walk | 27.7 to 27.9 m, about 4.5 m wide |
| Stair tower | 10.4 m wide, roof 37.3 m rising to 40.2 m |

The laser sees only the top turn of each ramp. The turns below repeat its slope down to the level of the bridge or walk they reach. The piers, columns, rails, ribs, soffits, the landings between a ramp and its deck and their parapets, the openings in the two garages’ parapets, the tower’s doorway and lobby on the parkway bridge, and the last 4.6 m of the parkway bridge are estimates. So are the brick bands in the plaza's paving. The photograph shows brown pavers there, and planters that are not modeled.

The aerial shows the parkway bridge running past its cover to the edge of the parking lot. The 4 m ground grid slopes there instead of stopping at a wall, so the modeled deck goes on until it meets the lot.

## First Creek

The outlines are OpenStreetMap's, north of the Old City (x 577 to 962, z −1024 to −935) and beside James White Parkway (x 299 to 397, z −766 to −560). Checked them against [USDA NAIP `tn_m_3508301_ne_17_030_20251011`](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) (October 11, 2025, public domain) and the USGS 3DEP survey of 2016. In every 5 m of bank with a clear drop, the middle of the drop lies a median .75 m inside the outline on the north stretch and .13 m outside it on the south one.

| Stretch | Water in the model | Returns more than 1.5 m inside, 10th to 90th percentile | Bank 1 to 3 m outside, median |
|---|---|---|---|
| North | 16.37 m | 16.09 to 16.77 m | 22.21 m |
| South | 14.07 m | 14.7 m at the north end, 12.9 m at the south end | 20.29 m |

The creek runs in a channel with nearly upright sides about 6 m high. The 4 m terrain grid spreads that drop over several meters, so the model has a wall as high as the ground at the outline, a median of 2 m above the water and up to 7 m, with a steep bank behind it. The top of the wall rises and falls with the grid. Each stretch of water is level, so on the south one it is about .7 m too low at the north end and 1.1 m too high at the south end. The stone's color is an estimate.

### The mouth

Traced from the water returns (class 9) of the USGS 3DEP survey of 2016, x 662 to 697, z 207 to 264. It is about 890 m² of water at river level, from the culvert to the river, under the rail bridge and the footbridge. The October 2025 aerial shows the same water between the trees, too dark for `2_city.py` to find by color. The bed's depth is an estimate.

## Vision on East Hill Avenue

It uses the same survey and aerials as [the north stadium ramp](../university/the-hill.md#north-stadium-ramp-vision-and-dabneybuehler).

## James White Parkway ramp and green beside the Coliseum (N8)

Compare the [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237229,3983790,237329,3983880/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237229,3983790,237329,3983880/1200x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) USDA flights with the
[2016 USGS point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
All three cover the triangle between the south ramp and the carriageway.

* Six small crowns are distinct in October. Four are also clear in April.
  Five of these have distinct 2016 returns, including two near the inner
  bend where a single generic crown spanned 14 m. The new heights of
  5.2–6.6 m and spreads of 2.9–6.24 m estimate the October foliage from
  color, near infrared and shadows. Both older trees beyond the ramp
  remain. Two false detections stood over open turf and a sign.
* At (671.2, −83.08), 28 laser returns describe a panel. Its edges run
  5.51 m along the fitted axis (0.573, −0.819), near levels 16.55 and
  18.77 m. Its straight shadow appears on both flights. The model uses
  a 5.6 m panel. Supports and color are estimates. No legend was legible.
* The 75 m connector had only 4.6 m of paved width between two decks,
  with its shoulders rolling into the bank. Paired high returns trace
  the parapets about 9.7 m apart. The fitted concrete surface follows
  their midline and tapers to the existing 8 m deck ends. The first
  two levels of the west span rise to 19.6 and 19.4 m to meet the grade.
  The retaining wall toes run into the sloping terrain. The exact buried
  profile, rail sections and transitions to the existing elevated
  railings are simplified. Two automatic masts in the shoulders have
  no high returns or corresponding shadows. A third projected into
  the east bridge from underneath.
* On 1,768 returns inside the new surface within 3 m of the mapped
  road axis, including two high outliers, median absolute height error
  falls from 0.405 m to 0.048 m. The 95th percentile falls from
  1.646 m to 0.147 m. This measures fit to the same survey. The
  deck texture, upper surface and 24 walking barriers use the same
  sections. The elevated spans keep their lower foot routes.

## South Central at Cumberland Avenue (M8)

The two buildings immediately north of the crossing are separate from
part 713 in [the roof layouts](../roof-layouts.md). Compare the USDA
[April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237150.81,3983774.19,237202.81,3983836.19/1040x1240.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237152.85,3983773.92,237204.85,3983835.92/1040x1240.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) flights with the
[USGS 2016 returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
The photograph crops allow for roof lean. Relative to (554, −50),
the 2025 frame center is 1.85 m east and 0.08 m south, and the 2023
center 0.19 m west and 0.19 m north. These offsets average the northern
roof edge registration and the center of the bright equipment group.

The model had flat roofs at 15.6 and 12.4 m with generic equipment on
both. The two new profiles retain the mapped walls.

* At part 711, use local coordinates from (539.1, −65.1), with u along
  (17.3, −7.4) normalized and v toward the lawn. Fitting 392 northern
  and 403 southern returns gives pitches of 0.249 and −0.251. The peak
  runs from y = 17.58 to 17.55. The southern eave continues past the
  mapped wall to v = 14.55 − 0.018u. Foliage obscures the north edge,
  so the short overhang there is estimated.
* At part 712, u follows (9.1, −3.5) from (546.2, −46.2). The membrane
  falls about 22 mm per metre toward the east. High returns support
  coping on three sides, and the paired equipment at 14.16 and 14.50 m.
  Casing details are approximate. The pale line running east from the
  units in 2025 has no raised trace in the survey.

For a mesh check, cast down over the common interiors, excluding 0.6 m
at the four edges. Median absolute vertical differences on 722 returns
between 15 and 18 m on the north building fell from 1.27 to 0.020 m.
On 511 returns between 13 and 15 m over the south building the median
fell from 0.96 to 0.020 m. These bands exclude trees and lower wall
returns. They measure agreement with the same survey used for fitting.
The highest drawn faces agree with the revised upper grid at all 114
cell centers inside the roofs. Remove the old lid heights on 14 adjacent
cells that fall outside the new roof edges.

## Garage C at the Civic Coliseum (P6)

The [2023 spring view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237553,3984027,237667,3984115/1140x880.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) separates the two rows beside the
garage. The [October 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237553,3984027,237667,3984115/1140x880.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the joined canopy
and open field. Both keep the driveway clear. Trailers on the upper
deck in October are absent in spring.

Use the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
to check height above the median of the five nearest ground returns.
Six field detections contained 513 ground returns and no unclassified
points above 3 m. Shift the western tree to the measured row, narrow
the tall crown near the driveway, and fill the gaps along both rows.
The 19 new or refitted crowns include one by the east end of the
garage at (1000, −327). Keep the nearby opening at (1019, −335).
Returns within 2 m there are at grade.

For a plan check, take (970, −320) as the origin with the first axis
30° north of east and the second perpendicular toward the garage.
Between −46 and 48 m along the first and −11 and 11.5 m along the
second, 6,191 class 1 points stand more than 4 m above grade.
Circular crown footprints contain 6,149 of them, up from 4,217.
This is coverage on the fitting data. The survey cannot distinguish
all the trunks under connected foliage. Their positions and the
division between neighboring crowns are approximate.

## James White Parkway trees at the curve (L4)

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236997,3984261,237121,3984361/1240x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236997,3984261,237121,3984361/1240x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP photographs show the two rows
east of the parkway, including three separate trees around (466,−569).
The spring shadows point east and the autumn shadows northwest.
Use both dates to separate the canopy from the shadow, then compare
with the [2016 Eastern Tennessee USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Coordinates use EPSG 26917 at (236623 + x, 3983755 − z).

At (485.5,−582.1), 105 points within 3 m reach no more than 0.4 m
above grade. The images show open grass there and at (472.7,−590.3)
along the curved track. Farther south the survey includes 26, 57,
32 and 54 returns over 1.5 m above grade within 3 m of (479.1,−545.5),
(476.6,−532.2), (472.8,−523.5) and (475.8,−511.2). Anchor that row
near the centers of the elevated points. The trees have grown since
the survey. Heights and crown widths are estimates from the two
later flights. Keep the roadway, embankments and the existing trees
outside the local corrections.

The pale strip follows the same bend across three dates. The near
infrared channel separates it from the grass, with typical widths of
2.5–3.1 m on the long side. The centerline passes (450.2,−583),
(456.5,−560) and (466.6,−530) and stops in the grass at (480.2,−494.9).
Show a 2.48 m strip of light aggregate on the existing slope. Material
and purpose are uncertain. The site has no observed connection to
the ramp. The high returns west of the bend place a small crown near
(400.9,−548.7). The later flights broaden the crown at (457.8,−545.7),
where it projects across the edge of the strip.

The dark strip at the fork starts just past the last chevron, near
(433.5,−558.2). Its edges in October run from (433.1,−557) and
(434.5,−557) to (436.4,−533) and (442.6,−533). The surveyed surface
at the narrow end stays within 1 cm of the adjacent lanes in the
median, then drops about 20 cm near (439,−537.5). April 2023 red and
near infrared give a vegetation index of 0.01 at the upper end and
0.35 about 30 m down the strip. Show a worn shoulder fading to turf.
The surface material is uncertain. Keep the existing road geometry,
hatching and elevations.
