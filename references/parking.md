# Citywide parking review

I compared the high-detail viewer’s parked car centers with the model’s own [October 11, 2025 USDA NAIP frame](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011). NAIP imagery provided by USDA Farm Service Agency, public domain. The 30 cm pixels resolve the two edges of a barrier, white pavement stripes and the shadows of elevated roads. A long line of detections can follow one of those edges for an entire block.

Of 15,225 raw candidates, 13,609 distinct centers matched active aerial spots. I screened those for repeated image patterns about 4.2 m to either side and for vegetation in the near infrared. I reviewed crops and checked nearby detections in the areas below. Long trailers by the river can look like repeated stripes too. I left the industrial yard and the Sterchi court out of this pass. The screening was a way to find candidates. The 1,693 exclusions in `pipeline/parking.py` are specific to this frame. Recheck them if the aerial changes. Trees and shadows can conceal real vehicles and some false positives may remain.

| Overhead camera for tools/photo.mjs | Evidence |
| --- | --- |
| `-590,87,-723,-590,18,-744@0@52` | Two strings of cars between the highway decks follow the two margins of one continuous shadow. |
| `342,99,-788,342,22,-813@0@55` | The roof beside the pool, its eastern wall and the narrow gap between ramps have no parking stalls. |
| `-509,82,-371,-509,18,-392@0@55` | The apparent cars over the tracks line up with the highway edges and shadows. |

The high-detail fleet went from 14,298 to 12,605 cars. The spot sequence and every surviving paint match the previous build. With fewer overlaps, the existing collision adjustment changes 45 body choices and shifts 23 centers.

## Second pass for uncertain detections

Starting from the first review, 11,916 active aerial centers remained. I compared 9 × 6 m crops aligned with the detected vehicle axis. I marked clear vehicle examples in a random sample of 900 crops and used local image classifiers to rank the rest. The screening used color and near-infrared contrast, resemblance to clear vehicles and alignment with nearby stalls. I checked samples on both sides of the cutoff, including shadows with raised contrast. I kept the individually surveyed Jackson rows. The six Sterchi court detections are handled separately in the court repair.

This pass favors empty space when the image is inconclusive. It removes 7,755 additional placements, including some that could be real cars hidden by foliage, shade or neighboring vehicles. A location on the list means the evidence was too weak to keep that car. It makes no claim that the pavement was empty. The viewer still generates cars on parking decks separately.

The reviewed positions are in [parking_review.json](../pipeline/parking_review.json). Each key gives the northwest corner of a 128 m tile in map meters. Each pair is an absolute candidate center in decimeters. The pipeline appends them to the existing exclusions without changing the source array. To reconsider a detection, check the aerial, edit its tile and refresh only the omit field of cars.dat. Reassess the list for a new flight.

| Overhead camera | Finding |
| --- | --- |
| `636,89,598,636,8,586@0@58` | The long trailers along the river generated several passenger cars apiece. |
| `-375,74,190,-375,12,176@0@48` | Trees cast a broken line of shadows on the curved drive near the lawn. |
| `220,121,-372,220,42,-394@0@54` | Check the exposed parking rows against the nearby roof edges and deep shade. |

At Atchley, the earlier test point (970.2, 876.8) is in canopy shadow. The distinct vehicle at (957.8, 867.2) in the same lot provides a clearer positive control.

On the fleet from the first pass, applying these exclusions leaves 4,850 of 12,605 cars. All surviving paints match. The overlap solver changes 54 body choices and shifts 36 centers. The riverfront check includes truck cabs, trailer ends and stored equipment. None of those marks should produce a separate passenger car.

## Clearance in the assembled city

I checked the 4,850 cars left by the aerial review against the city and landmark meshes. The aerial above helps distinguish roadside parking from traffic, equipment, driveways and walkways. It cannot establish vertical clearance. For that I used the actual car transforms and triangles in the model.

- Ground cars now fit the four tire centers after the overlap solver finishes moving and resizing them. The measured heights set the pitch, roll and height. A small downward adjustment on uneven ground approximates tire compression. Garage cars start at deck height without the earlier 3 cm lift. The North Gay viaduct retains its own grade.
- At West Jackson, four cars moved 1.14 to 1.78 m down their stall axes to clear the warehouse. The pickup beside the railway moved 0.63 m. These are clearance adjustments to the photographed positions. All 17 cars still fit. On North Gay, six obstructed spaces stay empty. Only the bridge list is shortened, after the city shuffle. The remaining bridge cars can acquire different body styles and paints.
- [parking_clearance.json](../pipeline/parking_clearance.json) records 1,839 aerial exclusions and 248 garage exclusions by original center in decimeters. Each is listed once. The groups record a solid obstruction, overlap with another car, sidewalk or unsuitable ground, travel lane or crossing, insufficient support, burial, or further visual review. The last group contains 60 uncertain placements. The six bridge omissions are local to the bridge in `src/city.js` to avoid excluding a car underneath.
- To repeat the check, build each quality level and match each surviving source spot in order to `Cars.all`. Transform nearby scene triangles into vehicle coordinates with the inverse of `Cars.mat`. Include instanced geometry and landmarks, excluding paint ribbons. Test an oriented box from 11.5 cm above the tire base to the roof using the full body length and half-width plus 2.5 cm. Check pairs of cars on the same level on both longitudinal and lateral axes. Cast down at the four tread centers and check the ends and corners on elevated decks. Rerun after exclusions because the overlap solver can choose a different body.
- For ground parking, sample a 9 × 21 footprint grid and the wheels against the curb and lot distances, planting, special surfaces, sidewalk extensions and street paving widths. Check road class, angle, distance from the centerline and proximity to crossings. These are conservative estimates. Unmarked yards, driveway boundaries and local shader corrections can be ambiguous.

The resulting high and medium layouts each have 2,322 aerial cars, 421 garage cars and 14 viaduct cars. Low has 1,488, 377 and 14. Across all three, the largest measured gap under a tire center was 4.96 mm or less. The deepest tread penetration was under 35 mm. The checks used limits of 5 mm above and 36 mm below the surface. They cover this revision and should be repeated when changing geometry, vehicle shapes or the order of parking candidates.

| Camera | Check |
| --- | --- |
| `-5,42,-677,-23,30,-697@0@55` | North Gay bridge furniture and angled bays |
| `158,48,-828,158,23,-849@0@57` | West Jackson warehouse and railway row |
| `362,96,-252,362,52,-295@0@52` | State Street deck changes and parapets |
| `-760,89,185,-760,36,166@0@52` | Cars straddling the curb and sidewalk |

## West lot on World’s Fair Park Drive

The detected row centered at (−545.9, −76.9) put 19 stalls across an aisle and extended into the grass. The [April 11, 2023 NAIP image](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_060_20230411_20240104) shows empty spaces at the north end. The [October 11, 2025 image](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) shows both angled rows occupied almost end to end. Compare the 108 m square centered at (−536, −52), EPSG:26917 bounds (236033, 3983753) to (236141, 3983861).

The shared line runs about 88 m southeast along `x = −553.76 + 0.442 × (z + 106)`. The east row starts one stall farther north than the west row. [fairParking.js](../src/fairParking.js) uses 22 east and 21 west spaces. Visible dividers are roughly 3.6 m apart along the z axis. Where cars hide the paint, the divider positions and angles are estimates from neighboring cars and the older image. Tree cover obscures much of the perimeter, so this correction only changes the central rows.

In a check of the parking paint triangles against the lot polygon, 408 of 5,280 sample points fell outside before the correction. All 15,840 samples now fall inside, 2.2 to 7.2 cm above the terrain. The test also checks the distance from each retained aerial vehicle center in the rows to the nearest stripe. Vehicle placement is unchanged.

## West Hill Avenue at Poplar Street Southwest

Two detected rows centered at (−144.2, 436.4) and (−135.6, 432.5) ran across the entrance aisle and into West Hill Avenue. The [April 11, 2023 NAIP image](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_060_20230411_20240104) shows empty spaces on the south half of the lot. The [October 11, 2025 image](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) reveals the north end in less shadow. Compare the 52 m square centered at (−142, 437), EPSG:26917 bounds (236455, 3983292) to (236507, 3983344).

[hillParking.js](../src/hillParking.js) follows the diagonal centerline for 32.3 m with nine staggered dividers on each side. Positions beneath cars are estimates from the other year and adjacent spacing. The dark vehicle near (−135.2, 437.8) straddles a 2023 divider, so only its two ends are drawn. Across the entrance aisle, six diagonal dividers follow the Poplar side of the lot. The short segments there follow the slope without dipping into the ground.

Before correction, 1,140 of 8,448 samples on the paint triangles fell outside the lot polygon. All 17,952 samples after correction fall inside and clear the ground by 2.8 to 6.5 cm. The seven retained vehicle detections in the area stay at least 0.9 m from the nearest stripe centerline. The set of nearby lots eligible for automatic stripes is unchanged.

## West Vine Avenue opposite the hotel

The [October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236483,3984220,236643,3984330/1600x1100.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two long
rows, a clear aisle and a triangular hatched area east of the stalls. The
[April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236483,3984220,236643,3984330/1600x1100.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the same bend
with different cars. Use the aisle frame at (−62.4, −538.6), 0.395 radians
north of east. Divider spacing around 2.6 m, individual lengths, hatch
ends and the sections under trees are estimates. The two ends of the
aisle follow the map where the imagery is unclear. The mapped curb
remains in place.

The lot polygon in `pipeline/traced.json` extends the surface under
the eastern bays. The local bake uses the lot and grass channels of
the ground overlay in `public/data/land-overlay.webp`. All 206 earlier tiles
remain identical. Twenty-eight new tiles carry the correction. On the
old mesh 748 of 13,464 samples fell off the pavement. The corrected
72,468 samples clear it by at least 14 cm and sit 2.0–7.8 cm above
grade. The closest of six vehicle centers moved from 17 cm to 1.06 m
from a stripe. Keep the original row centers for the automatic lot
check on the west side.

Compare north up over a 160 × 110 m rectangle centered on (−60, −520).

## Rail-side parking south of West Depot Avenue

At G3 the short row on the east end of the lot suppressed the automatic
filler across the rest of the site. In a 90 × 60 m frame at (−235, −726),
the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236343,3984451,236433,3984511/1350x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236343,3984451,236433,3984511/1350x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) both show
several banks of white dividers. Measure the repeating peaks along
each bank. The pitch ranges from 2.72 to 2.77 m. Keep the detected east
row intact and add 55 dividers in [depotParking.js](../src/depotParking.js).
Leave a gap where a tree shadow crosses the row, and omit the uncertain
ends under parked vehicles. The line lengths, worn edges and corners
under the trees are estimates. The islands themselves remain simplified.

Use the parking channel of the drawn surface on the rail side. It follows
the diagonal bank visible in both photos. The simpler map polygon stops
up to 1.71 m short along the dividers. All 20,020 samples on the new
triangles lie at least 82 cm inside the parking surface and 2.8–7.0 cm
above the ground. No triangles overlap. Each line is at least 3.92 m
from the axis of the central aisle. All 11,030 existing stall segments
and the local parked-car candidates were unchanged.

At the 20,020 samples the average brightness on a scale of 0 to 255
was 175 in 2025 and 155 in 2023. The same points shifted 1.12 m to
either side averaged 155 and 142 respectively. Of the 55 line positions,
53 are brighter than their surroundings in 2025 and 48 in 2023. These
flights were also used for the fit. In the rectangle −278 < x < −194,
−742 < z < −700, the median absolute terrain error is 1.9 cm against
11,402 ground returns in the 2016 USGS survey.

## Between Nelson Avenue and East Summit Hill Drive

Use a 100 × 40 m plan centered at (881, −850). The [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237454,3984585,237554,3984625/1200x480.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237454,3984585,237554,3984625/1200x480.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) NAIP flights show the double row, a lamp base
and a shorter row next to the curved entrance. The two detected rows
continued into the western drive and the bank. The new
[dividers](../src/nelsonParking.js) follow a roughly 2.74 m pitch.
The north bank has 11 lines facing one way and 18 facing the other.
The southern bank has 23 dividers with a break for a tree. Endpoints
and paint hidden beneath cars are estimates. The center stripe breaks
short of two parked cars. Four more dividers appear in the photos
east of the second tree, where the current grass mask covers the tips.
They are left out. The measured median and lane paint remain intact.

Check the local frame in `nelsonParking.js`. In 841.2 < u < 921.1 and
−4.2 < v < 18.35, 772 ground returns from the
[2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
mostly sample the southern bank and the aisle. Median absolute terrain
error is 1 cm in the aisle and 3 cm along the southern row, reaching
39 cm near the grass. Ground elevations were retained.

Across 30,756 samples on the 466 paint triangles, clearance over
the terrain is 5.0–7.8 cm, compared with −2.2 to 27.3 cm before.
All samples stay outside the road and grass masks and clear of
5 × 2 m boxes at the 11 local vehicle detections. The other 9,256
segments from detected rows retain their previous coordinates.

### State Street and Promenade Garage (K5)

The [2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236796,3984071,236976,3984251/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the curved tire tracks joining the two aisles at the south end.
The [2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236796,3984071,236976,3984251/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms the deck outline. The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
resolves both ends and the step between the main aisles. The garage axes
run east and south in the downtown grid from (239.4, −400.8). At e = −8 and
+8 m, median deck elevations are about 33.56 and 31.95 m. At s = −62 and
+64 m the deck slopes continuously across the divide.

The old divider cut through both turns. In `src/promenade.js`, the divider
runs from s = −56.7 to +61.5 m. Two fitted planes span the turns, with
the ceiling directly beneath the slabs. The ramps simplify the camber,
especially at the north wall. The original part 145 supplies the footprint
and the car placement seed. The turn areas stay clear of generated cars.
The heights describe the upper deck only. Stall orientation, occupancy and
structure below the slab remain approximate.

At 16,247 survey returns within 14 m of the axis and 67 m of the midpoint,
median absolute distance in height to the rendered deck dropped from
50 cm to 2 cm. The old mesh missed 44 projections along the join. The
new mesh covered all of them. The sample includes returns from parked
cars, so larger residuals remain.

### Main Street Garage, West Hill Avenue (J11)

The dark band along the southwest turn in the [2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236746,3983423,236800,3983477/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
matches a step in the [2016 USGS lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
The [2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236746,3983423,236800,3983477/960x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the two aisles and a rectangular enclosure at the southeast corner.
The nearby ground photographs do not resolve the enclosure's use or finish.

The axes in `src/mainGarage.js` run east and south in the downtown grid
from (147.6, 299.9). The west aisle falls 5.06% southward and 4.07% eastward.
The east aisle rises 4.87% southward. A high return crosses the west aisle
at s = 10.83 m. Four planes approximate its camber. The enclosure rises
to 47.71 m, the median of 209 local high returns. The outline, bay sizes
and original placement seed come from part 507 and its existing garage
description. Parked cars follow the two grades and avoid the step and walls.
Interior floors below the visible deck and parking occupancy are approximate.

For 8,102 survey returns inside the outline between 40 and 48 m, the median
absolute vertical distance to the highest mesh triangle fell from 41 cm
to 2.5 cm. The 95th percentile fell from 2.34 to 1.02 m. This sample includes
the parapets and lower levels seen through openings. The largest difference
increased from 4.97 to 5.55 m where a 40.05 m return at the west edge falls
under the raised return. The 95th percentile inside each aisle is under
6 cm, and on the high return between s = 12 and 17 m it is 7 cm.

## Dawson Street east lot at Sevier Avenue

The [October 2025 USDA NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237418,3982994,237486,3983070/952x1064.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows fresh white lines
in the asphalt lot on Dawson. The [April 2023 image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237418,3982994,237486,3983070/952x1064.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the same paved area with much fainter markings. The car rows
and the fallback lot polygons both missed it.

Use the junction at (799.6, 702.2) as the origin, with v heading
uphill along Dawson and u perpendicular toward the buildings. The
double rows share lines 26.7 and 44.6 m uphill, with dividers about
2.7 m apart. At the street edge the dividers stop before the model’s
driveways. Include only the visible east end of the row under the tree.
The line ends and widths are estimates. The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
supports the existing slope. At 1,629 ground returns in the central lot
the median absolute difference from modeled grade is 1.8 cm.

## D6 · North of Grand Avenue beside the railroad

The [11 October 2025 USDA NAIP view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235949,3984082,236033,3984190/1008x1296.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows three gently curving double rows and two shorter edge rows.
The [11 April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235949,3984082,236033,3984190/1008x1296.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms the aisles. Paint is faint or hidden by ramp shadows in that
flight. Seven automatically detected rows crossed the drives, the
east lot edge and several parked cars.

Follow the bright spines northeast, turning the dividers as the rows
bend. A typical divider spans about 5.3 m and the pitch is 2.8 m.
Use the visible bays to either side of the temporary canopy to estimate
the covered section. Where vehicles hide paint, split the space between
their centers. Preserve all detections and the original occupancy check
that suppresses fallback rows in this lot. In a check with 4.2 × 1.8 m
rectangles around the 37 retained vehicle centers, 13 touched the old
lines. Three still project over a spine by up to 0.65 m. None touch a
side divider. Actual vehicle sizes and bumper overhangs vary.

The [2016 USGS laser survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
supports the existing pavement grade. In the middle of the lot, 2,568
ground returns within 0.65 m of the revised lines differ from the
model sampled on a half-meter grid by a median 1 cm, with 95 percent
within 3.1 cm. No change to the surface or the elevated ramps.

In the isolated ground view a brown strip cut through nine pieces of
paint along the west edge. In October 2025 white lines extend across
the strip up to the elevated ramp. The April flight shows pavement in
its shadow. Continue the asphalt through this gap only and retain the
grass north of z = −422. The precise edge beneath the deck is uncertain.

## East Hill Avenue, parking southwest of Vision (P8)

The [October 2025 NAIP frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237495,3983763,237595,3983883/1000x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows two angled double rows that neither the detected stalls nor
the fallback polygons picked up. The [April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237495,3983763,237595,3983883/1000x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the rounded ends and the staggered breaks in the rows.
The dividers are bright enough in October to fit a pitch of 3.39–3.42 m
along most of the rows and 3.52 m down the longer southeast group.
The two sets of hatch strokes are approximate. The small blue symbols,
loose vehicles and signs are too indistinct to reconstruct precisely.

In `src/visionParking.js`, v runs southeast from (929, −60). After
allowing for a drift of 0.011 m per metre along the rows, the median
centres lie at u = −12.16 and 6.88 m. The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
puts the middle half of the aisle pavement close to the modeled grade.
For 1,268 ground returns within 5 m of u = 0 and −52 < v < 32, the median
absolute height error is 2 cm. The median strips stand about 15–20 cm
proud. Their modeled lips and planting beds follow the slope 17 cm up.
The bed around the tree at (921.7, −93.3) takes the place of its square
pit in `covers`.
The thin green divider between the west approaches also appears in
[infrared](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237495,3983763,237595,3983883/1000x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
Only its footprint and curb are modeled. A line of higher returns near its
south end could be a fence or wall. The images do not establish its form.

Five groups of elevated returns above the planting beds give crown heights
of about 2.6–4.9 m over grade. Retain the existing 7 m crown in the
long bed and add the five smaller trees. A sixth patch in both flights
and the infrared frame sits at the head of the east median. Twelve
returns over 1.1 m within 3 m of (906.6, −113.5) top out at 1.38 m
over grade, consistent with a low shrub. Crown shapes and radii are
estimates. Filter two apparent vehicle detections northwest of the tree
and the last white car as shadows. Align five cars with occupied spaces
after the parking draw. The scene keeps its original vehicle types and
color sequence. The tests check both approaches, planted surfaces, car
clearances and all 103 lines including hatch strokes.

## Volunteer Landing beside Neyland Drive (N10)

On the [October 2025 USDA NAIP frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237212,3983492,237328,3983658/1044x1494.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) a planted
gap interrupts the two rows as they bend toward the bridge. The
[April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237212,3983492,237328,3983658/1044x1494.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows cars on both sides of
the southern aisle. The detected row at (654.5, 182.8) put 59 dividers
in one straight line through the aisle. Its last three lines continued
onto the grass, reaching up to 2.2 m beyond the modeled parking surface.

Trace the [southern row](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237218,3983499,237296,3983587/1092x1232.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) from its southwest end
at (613, 244.29). The painted lines rotate from about 45° to 20° south
of east, at roughly 2.8 m intervals. Across the gap the [2023 northern
crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237254,3983576,237308,3983658/756x1148.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the east row more clearly. In all, use
87 dividers in four runs. Spacing under vehicles and shadows and the
limits of each row beneath the trees are estimates. Center eight existing
cars between the southern dividers after the seeded shuffle.

Split each stripe at the edges of the 4 m terrain triangles so it follows
the slope. In the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
1,105 ground returns near the southwest row have a median 3 cm below
the modeled grade. Near the northwest bank 902 returns have a median
9 cm above grade and the 90th percentile reaches 64 cm. The terrain
still rounds off the steep edge by the road. Keep the existing heights,
canopy and roadway intact.

The asphalt and grass layers overlap near the northwest tree. End
the paint before the grass, up to 1.43 m short of the full divider
length. The southernmost end of the river-side row is ambiguous where
the apron meets the walk. Stop at the last clear group of stalls.
This alignment covers the aisle nearest Neyland Drive. The separate
aisle east of the trees retains its previous layout.

## South Bell Street service court (P1)

[USDA NAIP, October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237553,3984707,237613,3984779/960x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows parking along the service drive west of part 952. The
[April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237553,3984707,237613,3984779/960x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
precedes construction. Extend the asphalt beneath the outer row
and short turnaround, then follow the bend with 22 visible dividers.
Keep the west grass verge straight down to the last stall. Taper
the northeast end and retain the rounded grass island between the
two groups of angled stalls at (971, −1003).
The usual pitch is 2.7 m. Keep both sides of the entrance clear
and stop the two short eastward dividers before the west facade.
The shadowed center and the accessible symbols are not resolved
well enough to reproduce. The ground and traffic surfaces stay
unchanged. Across 3,960 samples the paint sits 2.2–7.1 cm above
the walk surface.

Omit a 5.3 m detected tree at (965.6, −1003.2) on the bare bank
beside the west stalls. The [October RGB](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237543,3984659,237663,3984779/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows no crown. The [near infrared and red bands](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237543,3984659,237663,3984779/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
give a median NDVI of 0.029 over a 4 m square. The older
[USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 64 returns within 3 m. The 10th and 90th percentiles are
23.94 m and 24.39 m above the city datum. Keep the larger crowns
along the wooded slope.

The [south end of the court](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237569,3984707,237593,3984734/864x972.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
has a square turnaround, a triangular west verge and a planting bed
beside the curved east walk. The same flight's [infrared and red bands](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237569,3984707,237593,3984734/864x972.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
give median NDVI +0.056 on the west triangle and +0.041 inside the
east walk, compared with −0.219 on asphalt. The southeast planting
strip returns +0.19 to +0.21 along its north edge. Leave a pale
paved corner inside that strip. Limit the east bed to the visible
patch south of z −974 m because the building shadow obscures its
continuation. The two images use the same 30 cm source pixels.

## Game-day tents that weren't tents

`2e_cars.py` found 66 orange canopies in the October 2025 aerial by color alone. On December 31, 2026 each was compared with that aerial at full resolution and with April 2023. Twenty-three are something else, and one of those was already left out. The other 22 are in `FALSE_TENTS` in `pipeline/parking.py`: yellow containers behind the grain elevator, red patio umbrellas, an orange machine in the gravel yard at (−617, −551), a striped roof that is there in both years, cars and a pickup, yellow leaves, a skip, a painted patch, a tiled roof and the bare earth of a building site. The marquee at (−634, −402) and the canopies between parked cars stay.
