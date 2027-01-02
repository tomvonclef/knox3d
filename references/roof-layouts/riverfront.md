# Roofs by the river

Part of [Flat roofs and mechanical rooms](../roof-layouts.md), which has the surveys, the frames and the method.

## West Hill Avenue at South Broadway (H12)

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

In [roofLayouts.js](../../src/roofLayouts.js), use the west corner of part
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
west corner. [blountCourt.js](../../src/blountCourt.js) extends that corner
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

The main span and the north projection (parts 744 and 1312) had two ordinary gables. In [landingResidence.js](../../src/landingResidence.js) measure u from (765.3,139.1) along the northeast axis of the long wall and v toward the river. The steep slope reaches 44.02 m above river datum and steps down to a shelf at 41.40. Fit the crossing ridge at u 22.85 and height 45.27. The pool side falls to 38.65 with three lower peaks near 42.0 at u 6.91, 22.87 and 38.77. Both photos show two groups on the shelf, modeled as eight and nine condensers. Their housings reach about 42.30, consistent with the higher survey returns there. The count, casings and spacing are estimates. The two end ridges rise to 43.97 at u −5.06 and 50.82. Each has a hipped return centered at v 6.02 pointing toward the outer wall. On the north side the raised slopes stop at v −5.08 above a ledge at 38.8. The mapped footprints extend beyond the surveyed pitches, especially at the west end. Retain those wall alignments and close the remaining strips with flat flashing.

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
