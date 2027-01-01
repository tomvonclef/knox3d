# Lane lines, crosswalks, arrows and medians

What `src/stripes.js`, `src/crossings.js`, `src/arrows.js` and `src/medians.js` draw, and the aerials behind them. The pictures were only looked at and measured. None is in the repository.

## Sources

- The owner's IMG_8348 and IMG_8350 show the double yellow centerline on Williams at the garage. Apply it to the block starting at Depot. The continuation beyond that block is unconfirmed. See [additional Old City views](old-city-angles.md).

- The [Regas overhead view](old-city.md#regas-square) shows four striped crossings at Depot and North Gay, two across Williams, hatching beside the Depot parking row and the neighboring lots. The long crossing at the end of the viaduct is on the deck. On the opposite arm the centers of the 19 bars span an estimated 9.18 m. The overhead view also guides the facing rows, hatched ends and aisle arrows off Common Avenue, parking west of Williams and the stalls behind the station walk. Stripe spacing, stall lengths, obscured spaces and individual car positions are estimates. The parking row extends to 296 m along West Depot. At [Southern Depot](old-city.md#southern-depot-from-west-depot-avenue), the parking stripe and cars follow the modeled curb. Bay width and the offsets of the end stripes are estimates.

- USDA NAIP, October 11, 2025, 30 cm. The main source: leaf-on, long shadows downtown.
- USDA NAIP, April 2023, 60 cm. Before the leaves were out, so it shows streets that trees hide in 2025.
- The lane counts, one-way tags and centerlines are OpenStreetMap's, as stored in `city.dat`. So are the walking direction of each crosswalk and its `crossing:markings` tag, and the `turn:lanes` tags that the arrows were checked against.

Both aerials are in the public domain.

## What was read from them

- **Parking and centerlines:** each named street in the `markings` table was compared with both aerials along its length. The table records the centerline, the number of lanes and the sides with marked parking.
- **South Gay Street:** two lanes between curb parking on both sides.
- **North Gay Street bridge:** angled parking to 131 m along the west curb and 139 m along the east. The parked cars beyond the first rows stand where the 2025 aerial shows them.
- **Center turn lanes:** North Broadway, West Church Avenue and part of 11th Street. Chapman Highway and the south end of Henley Street have a double yellow line off the middle, with the odd lane on one side.
- **Howard Baker Jr. Avenue and East Blount Avenue:** the edges of each raised or painted median were measured at the stations listed in `src/medians.js`, to about 0.3 m.
- **Town View Drive:** four lanes and no parking, 14.0 m from curb to curb. OpenStreetMap gives no width, and the map drew it 8 m wide. `pipeline/2h_widths.py` holds the measured width and moves the curbs.
- **Ramps:** the wedge between a ramp and the highway has white chevrons in every aerial. They point against the traffic. The lines along both sides of it are white. A ramp's own edge line stops at the highway's.
- **Turn arrows:** 106 arrows on 51 stretches of street, listed in `src/arrows.js` with their distance along the street and their lane. Where a car or shadow covers one, `turn:lanes` in OpenStreetMap settled its shape.
- **Turn and merge lanes:** ten lanes beside the mapped roadways of I-40, James White Parkway, Neyland Drive, Henley Street and Cumberland Avenue, with their taper and the line that sets them off. `pipeline/2h_widths.py` holds the measurements and widens the pavement. I-40 over the Old City and the parkway ramp also have dotted or solid lines between two mapped lanes.
- **Crosswalks:** all 553 mapped crossings were checked against OpenStreetMap, which places each within 1.5 m, and their markings against the aerials. `pipeline/2i_crossings.py` lists the ones that differ from its tags: 32 without paint, 5 with only a stop bar, 26 in brick, 21 in rose pavers, 7 in pale pavers, 11 on wide pale tables and the orange and white checkerboard on Peyton Manning Pass. The other unlabeled ones have bars.
- **Gay Street at Cumberland, Church and Clinch:** the whole junction is paved in rose. The first two have a tan square in the middle.

## Estimates

- **Streets under trees or in deep shade in both aerials** keep the usual marking for their class: a double yellow line on through streets, no paint on back streets.
- **The chevrons** are placed by rule, 6 m apart. The number and length of the real ones differ.
- **Arrows** have the standard sizes: 2.4 m for a turn, 2.9 m ahead and 3.9 m for both. Each sits in the middle of the model's lane, so it can be up to about a meter off the real one. Arrows hidden by trees or cars and missing from OpenStreetMap are left out.
- **Paver colors, sizes and bonds** in the crossings are estimates from the 30 cm aerial.
- **Crosswalks at 32, 108, 463, 512 and 548** in the `cross` list of `city.dat` are hidden in both aerials and have bars by default.
- **Median height, curb width and planting colors** are estimates. The aerials show brick-red paving on the narrow islands and grass or shrubs on the wide ones.
- **Merge lanes on narrow decks** are missing. Five highway and ramp decks would have to be widened first.
- **Words** on the pavement, such as ONLY, aren't drawn.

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

## Marion Street at West 5th Avenue

The [October 11, 2025 NAIP frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235801,3984701,235879,3984779/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the yellow stripes opening around a hatched median above the bend. The extra width becomes a left-turn lane beside the through and right-turn lane. Both arrows and the skew crossing are visible in [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235758,3984645,235938,3984825/300x300.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) as well. The Commons, Panoramax and archive searches yielded no useful street view.

The mapped width is 8.5 m. At z = −980 the east and west edges in the 2025 aerial lie about 11.9 m apart on the x axis. The curb stations in `src/marionCurbs.json` include the flare into West 5th and an estimated transition to its mapped width. The yellow hatch count, the 41 white bars at roughly 60 cm intervals and their clipped ends are estimates. The [2016 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235758,3984645,235938,3984825/400x400.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) predates the road. The USGS ground returns from that year agree with the model terrain to a median of 3 cm along the approach but cannot establish the grade after construction. Compare the 78 m square from `-783,158.4,-984.99,-783,28.4,-985@.25@33.39849`.

## Blackstock Avenue at West 5th Avenue

The [October 2025 approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235823,3984646,235881,3984704/840x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) flares north of the bend. At z = −921 the curb stations are 14.1 m apart along the x axis. The mapped width is 11 m. The [intersection detail](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235831,3984676,235873,3984718/840x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two crossings that the map points alone do not describe. The southern crossing runs about 30 m between the ramps and slopes southeast. The eastern ladder spans about 22 m with diagonal rungs. I estimated 49 white stripes at 60 cm intervals on the x axis and 14 rungs from the bright bands. I shortened the outer tips to fit the ramps, moved the stop line back to the northbound lanes and set four generated signals behind the curbs. The signal bases, tapers into West 5th, and stripe ends are estimates. The lane dividers south of the stop line still follow the mapped road.

For the 42 m square at `-771,98.4,-941.99,-771,28.4,-942@.25@33.39849`, the median absolute terrain difference from 3,108 USGS ground returns is 3 cm. The 2016 survey predates reconstruction, so this comparison cannot establish today's pavement elevations.

## I-40 west over Blackstock Avenue

The [November 16, 2025 view west](https://api.panoramax.xyz/#focus=pic&pic=ba95a580-2128-4751-8168-be1a416bf0c4) and [the exit to the north](https://api.panoramax.xyz/#focus=pic&pic=37c04f19-fe06-497b-8836-4e4afe54724d) show continuous concrete barriers and broad shoulders. Both are by slinky309 on Panoramax, CC BY-SA 4.0. The phone fix puts the first camera at (−587.7, −757.7), with 5 m reported GPS uncertainty. Compare the estimated middle-lane view at `-588.2,31.44,-759.16,-611.49,31.61,-753.36@.34@54`, 4:3. The photos show the upper roadway only.

I checked the deck edges in [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235972,3984467,236050,3984545/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [2016 USGS LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). Near (−601.8, −754.8) the median offsets of the raised returns were 10.39 m south and 11.44 m north of the centreline, 0.80 m and 0.79 m above the deck. The old span extended 7.5 m on each side. The new outer edges lie at 10.8 m and 11.8 m. The sloped faces, 62 cm feet, 26 cm coping, transition lengths and tie-in at the ramp nose are estimates. The adjoining ramp and eastbound span retain their generic railings. The walking route stays on Blackstock under the deck. Compare the 78 m square at `-612,159.4,-750.99,-612,29.4,-751@.25@33.39849`.

## Hall of Fame Drive slip lane

The [October 11, 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237119,3984351,237155,3984387/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) resolves a single walk curving across the two branches, also visible in [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237053,3984306,237233,3984486/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). I used the two mapped crossing points to draw twelve parallel bars, shortened at both curbs. The 56 cm stripe widths, four faint marks north of the crossing and ends near the tree shadow are estimates. The long solid white line runs from (512.59, −622.04) to (518.10, −611.75). The last three bars approach the modeled south curb a little earlier than in the photograph. The divider ends with one short stripe. The generic chevron at the merge was misplaced.

Neither aerial shows a signal at the west curb. No return from the 2016 USGS survey rises above 28.92 m within 4 m of the generated signal at (504.98, −617.58). Commons, Panoramax and local archive searches yielded no street view here. Compare the 36 m square from `514,88.4,-613.99,514,28.4,-614@.25@33.39849`.

## Historic Preservation Drive beside the Civic Coliseum

The [October 11, 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237368,3983850,237683,3984045/1050x650.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two westbound lanes above James White Parkway. The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237402,3983823,237582,3984003/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows the transition to a continuous white line. The Commons pictures cover the interior and the downtown skyline. Panoramax and the local archive yielded no matching street view.

The mapped 13 m width produced four lanes. The divider in the photograph is roughly a metre south of the mapped centre near (868.55, −158.25). The dashes repeat about every 11.87 m from the east end. The solid section starts at station 219 m and bends back toward the centre before the junction. The 3 m dash lengths, 15 cm line width and obscured portion under the footbridge are estimates. The lower parkway still needs a separate retaining wall. At this point the 2016 USGS survey records about 3.2 m of relief across it, which the terrain grid spreads into a slope. Compare the 108 × 84 m frame from `869,162.6,-157.99,869,22.6,-158@.25@33.39849`.

## Parked cars

The aerial detector sometimes mistook curbs, shadows and leaves for cars. The April 2023 aerial showed that most of the detections checked in travel lanes were false positives.

Of 15,225 raw detections in `cars.dat`, `W.inTraffic(x, z)` flags 1,700. The existing [parking checks](parking.md) already flag 1,654 of those, leaving 46 additional candidates before visibility and clearance checks. The traffic filter checks crossings, driveways and measured sidewalks as well as travel lanes. Where a street has marked parking, the filter uses the same bay width as the paint shader. Cars with an explicit deck height bypass this ground-level check.

## Henley Street ramp merges

The [October 11, 2025 NAIP crop](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236375.0,3983835.0,236461.0,3983921.0/860x860.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers an 86 m square centered at (−205, −123). The automatically spaced chevrons continued into moving traffic on the southbound side and began about 20 m too far south on the northbound side. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236326,3983774,236506,3983954/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows the northbound taper.

Use nine southbound chevrons and six northbound, with one diagonal below the nose of the splitter. The 38 cm stroke width, the arms partly hidden by vehicles and the last worn tips are estimates. Each pair of arms meets at a miter in `src/henleyGores.js`. The six additional diagonal bars farther north fall on the model’s grass. Their placement depends on a future correction to the splitter curb.

## Council Place Southeast at the plant entrance

The [October 2025 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237418,3983090,237478,3983135/800x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237418,3983090,237478,3983135/800x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show a wider paved shoulder northeast of the bend than the mapped 5.6 m street. Use the same outline in `src/councilPavement.json` for the kerb bake, walking surface and road queries. Three narrow parallel markings follow the bend. Their 15 cm widths and endpoints are estimates. Omit the indistinct traces in shadow and at the gate.

Compare the 60 × 45 m crop at `825,134.5,642.51,825,14.5,642.5@.25@21.2393` in a 4:3 frame. Split the painted strips at each terrain grid and diagonal crossing to keep the paint above the slope.

## Western Avenue at Broadway and Henley

The [October 2025 NAIP view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236242,3983964,236362,3984060/1200x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) covers 120 × 96 m at (−321, −257). The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236242,3983970,236338,3984054/960x840.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) also shows the continuous crossings. Each pair of mapped carriageways shares one line of bars. Use 26 across Western, 18 across Broadway, 38 on the east side, 28 on the south and four at the slip lane. Counts under vehicles and stroke widths are estimates. The east curb on Broadway would clip the nineteenth bar, so leave it out for now. Shorten the northbound turn stripe by 2.2 m and suppress the false chevron on the southern walk. Other lane markings and curb outlines still differ from the photo.

The 2016 USGS survey resolves the upper street separately from the lower lot. Correct the four surface vertices at z = −228 and keep the lower level at z = −224. For 107 ground returns within x = −319 to −309, z = −232 to −228, the median absolute difference fell from 0.377 m to 0.033 m. These include fitting points. The white paint clears the ground by 3.6–8.7 cm across 78,540 samples. Check the southern crossing from above at `-321,143,-256.99,-321,27,-257@.25@44.9589` in a 5:4 frame.

## Hall of Fame Drive alongside the Civic Coliseum

Compare the [October 11, 2025 approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237295,3983921,237415,3984041/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917), the [southern turn lane](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237344.5,3983830.5,237473.5,3983959.5/1075x1075.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 11, 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237295,3983921,237415,3984041/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The USDA NAIP images show continuous yellow lines across the merge, separate groups of white dashes and a solid white line approaching the south junction. Check the 78 m square centered at (729, −229).

The generated paint stopped on both sides of the merge, placed the double yellow about 0.8 m too far west and gave both sides the same dash spacing. In [coliseumLanes.js](../src/coliseumLanes.js) stations run southeast from (715.5, −253.1) along (55.4, 96.2) normalized. Use 29 white dashes, a solid turn-lane separator and two yellow lines that diverge toward Historic Preservation Drive. The 15 cm widths, dash ends and portions hidden by vehicles are estimates. The modeled west curb cuts into the turn lane. South of station 95 the outer line sits up to about 0.3 m inward to clear the gutter. The road width remains unresolved.

At 14 sections every 5 m from station 11 to 76, average red minus blue along the road for 3.6 m and take the midpoint of the band above half contrast. The median distance to the center of the modeled yellow pair fell from 0.84 m to 0.03 m against the 2025 flight and from 0.80 m to 0.07 m against 2023. These are registration checks on source images used for the correction. Pixel size and wear limit the accuracy of the stripe edges. The 460 triangles have no overlap with each other or the adjacent markings. All 30,360 ground checks were inside the modeled curb and 3.9–7.1 cm above grade.

## Howard Baker Jr. Avenue at the Coliseum garages

The two diagonal crossings in the [April 11, 2023 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237458.0,3984098.0,237574.0,3984214.0/1160x1160.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show only faint traces on [October 11, 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237458.0,3984098.0,237574.0,3984214.0/1160x1160.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917). Compare the 116 m square centered at (893, −401). The new walks line up with the ramps and the gaps in the raised median at stations 182.3–187 and 261.5–265.5 m in [medians.js](../src/medians.js).

Use 10 and 14 bars on the two halves of the west crossing, 10 and 20 on the east. The roughly 61 cm spacing comes from the visible repeats. The 30 cm width and ends in shadow are estimates. Omit one more bar that would extend beyond the modeled south curb of the east crossing. The four sections clear the raised median and lane dashes. Across 7,128 samples the paint sits 4.4–7.0 cm above grade and at least 19 cm inside the modeled curb.

### 16th Street and Laurel Avenue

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

### Town View Drive beside the east lawn

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237405,3984321,237437,3984345/960x720.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) resolves two outer stripes and closely spaced bars at the north end. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237405,3984321,237437,3984345/960x720.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the full crossing with less foliage, but the 60 cm pixels blend the bars together. Follow the measured 0.6 m repeat from z −580.8 southward, shifting x by 6 cm per bar. The last bars under the tree, the paint widths and the gap between each end and the longitudinal stripes are estimates. The north curb in the model sits farther north than in the aerial.

Of the old paint vertices, three fell outside the signed curb mask. All 210 revised vertices lie at least 16 cm inside. The 16,170 interpolated paint samples clear the terrain by 5.2 to 8.3 cm. In the unobscured strip between z −581.1 and −576.2, median 2025 image brightness at the modeled marking centers went from 199.5 to 214.5 out of 255. This comparison uses the fitting image.

## Sevier Avenue Southeast at Jones Street

Compare the 40 m square centered at (993, 615) in [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237596,3983120,237636,3983160/900x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237596,3983120,237636,3983160/900x900.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Both photographs show a green field followed by five green dashes at the south approach and a white stop bar behind them. A pole shadow cuts through the field in 2025. The older view shows it as one continuous marking.

Rotate the 2025 view 0.425 radians clockwise about (999.7, 614) to measure the 1.79 m dash spacing along Sevier. Use nine short white dashes across the north approach and connect the east end of that approach to the modeled white edge line. The stroke widths, color and ends of the worn markings are estimates. Narrow the west tip of the green field by up to 0.89 m to stay inside the modeled curb. The curb itself remains unchanged.

At 2,772 samples on 42 new triangles the paint clears the terrain by 4.8–6.1 cm. The smallest distance inside the curb is about 6 cm. No samples overlap the lane lines.

### Henley Street and Cumberland Avenue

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

### Oak Avenue and Broadway Viaduct

The [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236251,3984172,236311,3984232/1080x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236251,3984172,236311,3984232/1080x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) frames show four
skewed zebras and five approach stop bars at the south end of the viaduct.
Green bicycle markings curve from the viaduct past Oak to World's Fair Park
Drive. The three northern dashes use the viaduct elevation. The rest follow
the ground. End the two decks' centerlines before their stop bars and leave
the short continuation of Oak clear through the junction.

The crossing axes and bar lengths follow the 2025 image. The stripe counts
and endpoints are estimates fitted to the narrower modeled curb openings.
Oak has seven white bars, World's Fair Park eight, South Broadway thirteen
and West Jackson seven. The green color and twelve dash positions are
estimates where traffic or shadow obscures the pavement.

## Western Avenue over Grand Avenue and the railroad

The two rendered road sections narrowed from 27.2 m near the west landing to 20.9 m across most of the bridge. The separate sidewalk records were filtered out as duplicates, and the two road sections met with a 10 cm step. Neither [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235999,3983930,236189,3984042/1520x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) nor [April 2023 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235999,3983930,236189,3984042/1520x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows that narrowing.

I checked cross sections at 22 stations against [USGS Eastern Tennessee 2016 LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). The median offsets of returns 0.53–1.3 m above the local grade put the rails about 27 m apart. The north edge moves from about 12.8 m off the mapped centerline on the east side to 12.2 m toward the west. [westernBridge.js](../src/westernBridge.js) follows that drift, with the two sections sharing the same direction and elevation at the seam. The landing widths continue the fit where trees obscure the parapets.

At the 16 unobstructed interior stations the median absolute difference between the modeled edges and those 32 rail measurements fell from 2.99 m to 0.04 m. This measures the fit to the survey, not the absolute position accuracy. The 42 deck triangles and 1,194 structural triangles have no collapsed or duplicate faces. The 926 top-surface cell centers under the deck follow its triangles, allowing for the 2.8 cm render offset. The walking grid below the bridge is unchanged. This correction leaves lane markings and the existing railing style in place.

The crossing over Grand Avenue stands on two piers. Their places come from returns of the same survey below both edges of the deck, good to about 0.5 m along the bridge: centers near (−552.4, −223.2) and (−507.3, −235.8), 46.8 m apart. The [National Bridge Inventory](https://www.fhwa.dot.gov/bridge/nbi.cfm) lists the bridge as 47SR0620015, built in 1994, with three spans, the longest 47.2 m, which fits. Each pier has rectangular columns under one cap as wide as the deck, with rounded openings between the columns and a curved bracket at each end. The west pier's three columns show in two photographs by allen, May 7, 2016, CC BY-SA ([from farther away](https://www.mapillary.com/app/?pKey=452915092616256&focus=photo), [closer](https://www.mapillary.com/app/?pKey=3762678970527094&focus=photo)). Part of the east pier shows in one by [Warren LeMay](https://commons.wikimedia.org/wiki/File:Knoxville_Iron_Foundry_Complex-Nail_Factory_and_Warehouse,_World%E2%80%99s_Fair_Park_Drive,_Knoxville,_TN.jpg), September 11, 2022, CC BY-SA 2.0. Its three columns are an estimate from the matching shape. So are the columns' spacing of 9 m and width of 1.5 m, the thickness of the caps and the size of the curves. The deck here is a plain slab without its steel girders, so the caps sit right under it and about 2 m higher than the real ones.

The lamps on both Western Avenue bridges stand on brackets outside the parapets, mostly in facing pairs 40 to 60 m apart. Fifteen of the 16 positions come from the same survey. At most of them it has only one or two returns, about 9.4 m above the deck, which fits a lamp head over the road. The poles stand at the parapet beside each one, up to 3 m away. The one near (−919.7, −241.5) comes from the October 2025 aerial, where its shadow crosses the deck. Lamps generated along the mapped width stood in the outer lanes once the decks were widened, so none are placed there. The bracket, arm and fixture shapes are estimates.

### James Agee Street and Clinch Avenue, B11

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

### North Broadway at Cooper Street and West Depot Avenue

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236293,3984490,236337,3984530/1100x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236293,3984490,236337,3984530/1100x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show four marked crossings. In the newer flight the bright centers repeat at about 1.22 m. Read 13 across North Broadway, 12 across the south approach, nine across Cooper and ten across West Depot. The end lengths near the curb ramps, the four pole locations, the western stop bar in shadow and the transitions back to the mapped widths are estimates.

Use the same corner outline for the curb field, printed map, parking exclusion and street fixtures. Keep the lane ribbons clear of all four stops. The first pass clipped the northwest ramp by 12 cm. Moving the endpoint inward left all 7,260 paint samples inside the curb field by at least 11 cm. Painted triangles sit 4.4 to 9.6 cm above the terrain. The average brightness under the modeled paint in the fitting image rose from 181 to 213 on the 0–255 scale. Check the four arms from overhead at (−308, −755) and from Cooper looking east.

### Historic Preservation Drive above James White Parkway, P7

At the east end of the drive, the [October 2025 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237570,3983951,237642,3983999/480x320.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917)
shows a continuous dark barrier south of the dashed white divider. In
the April 2023 image the separation is also visible. Use (980, −225) and
yaw 0.55 radians. The wall follows v = 5.98 − 0.005u. Fit the upper
profile along the bend and a straight lower grade to the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
At u = 0 the two roads are 3.79 m apart vertically. The top of the
barrier sits about 0.8 m above Historic Preservation. The section,
cap width and concrete color are estimates. The barrier looks brown in the
2025 frame, but so do the shaded edges of the concrete parapets on the
Summit Hill bridge, and the 2023 frame shows no brown here.

The 90 m barrier uses separate terrain triangles for each road. The
outer ends gradually meet the unmodified terrain. This section
does not extend as far west as (868.55, −158.25). The bridge over
the parkway retains its own deck. On 1,110 ground returns with
|u| < 27 and 0.8 < |v − 6| < 3.2 m, median absolute vertical
error falls from 59.3 cm to 1.2 cm. These points include controls
used for fitting the road profiles.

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

### South Gay Street at Sevier Avenue and Council Place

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

### South Central Street at Commerce Avenue Southwest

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

### Clinch Avenue at World’s Fair Park Drive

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

### Neyland Drive eastbound at Henley Street (J12)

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

### Hall of Fame Drive over James White Parkway

The [October 2025 NAIP image](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237411,3983803,237461,3983853/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a zebra
across the south end of the bridge, another on the ramp to the west
and a stop line on the south approach. The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237411,3983803,237461,3983853/1000x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
confirms their positions. Measure in the 50 m square at (813, −73).
The stripe counts and 31 cm widths are estimates using a 61 cm pitch.
The north stop line is too faint to place reliably.

Along the bridge from (813.3, −78) toward (810.8, −83.5), place 26
stripes between stations 3.34 and 6.24. The deck drops 10 cm in
the first 6.04 m. Project each paint vertex onto its nearest deck
segment. All 52 triangles clear the deck by 5.1–5.4 cm and retain
their full area in the deck texture export. The absolute difference
between the deck profile and 212 USGS 2016 returns over stations 3–10
and offsets within 7.5 m has median 9.5 cm and 95th percentile 20 cm.

The west ramp flares much less in the model. Stop the nine stripes at
the existing curb, roughly 8 m short of the south end in the aerial.
The old northern bars dipped 15 cm into the ground and overlapped the
deck at 145 of 924 sample positions. All 1,188 samples on the new
stripes clear the deck footprint. On the ramp and south stop together,
1,584 samples sit 3.4–6.8 cm above the terrain and at least 12 cm
inside the curb field. Within the new ramp crossing, the terrain
matches 33 ground returns within 4 cm at the median and 8.1 cm at
the 95th percentile. The bank alongside the abutment remains
smoothed by the 4 m terrain grid.

### Muroran Drive and World’s Fair Park Drive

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
[muroranPavement.json](../src/muroranPavement.json) between the curb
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

### 13th Street at Highland Avenue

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

### Cumberland Avenue at Poplar Street Southwest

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

### Neyland Drive along the stadium frontage (G15)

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

### Sevier Avenue at Atchley Street (P14)

At (898.52,659.87) the [11 October 2025 USDA aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237487,3983076,237549,3983118/868x588.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a white striped taper between Sevier and Council Place. The
[11 April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237487,3983076,237549,3983118/868x588.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows all five diagonals clearly where the October shadow obscures the
first two. The fitted lines in `sevierPaint` replace the automatic yellow
edge through the taper. Widths are estimated at 45 cm for the bars and
15 cm for the bordering stripe. The separate lines on the north side of
Council extend beyond the modeled pavement and remain unresolved.

### Hall of Fame Drive, west slip road (N6)

The [11 October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237235,3984108,237271,3984148/900x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [11 April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237235,3984108,237271,3984148/900x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show a triangular grass island between the turn lanes and the main road.
The original pavement ran through it and six automatic bars crossed
only part of the flare at the wrong angle. The twelve stripe centers run
from about (628.39,−376.4) to (633.81,−364.0). Their width of 60 cm and
length of 2.97 m are estimates. Neither flight shows a stop line or
signals at this crossing. The 2016 USGS survey also has no tall returns
within 3 m of the stripe endpoints.

The road and island outlines in `src/hallSlip.json` control the curb
distance field, printed map and traffic checks. The grass follows the
inner edge of the island curb. All 2,184 samples over the rendered
stripes fall on pavement, 4.3 to 7.8 cm above the terrain.

## Main Street at Henley

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236575,3983436,236639,3983500/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows narrow stripes at all six mapped
crossings, stop lines on both Henley approaches and three dotted paths.
The [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236575,3983436,236639,3983500/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) confirms the two turning arcs. The western
stop is partly obscured and its position is estimated from the old
layout. The two medians interrupt the north and south crossings.
[henleyCrossing.js](../src/henleyCrossing.js) fits 95 stripes and 42
guide marks to the existing roadway. The modeled east and west arms
are narrower than the photographs, so counts near their curbs are
estimates. The straight guide begins just clear of the west crossing.

For H11, compare the 64 m square centered on (−16, 287). The
[USGS 2016 Eastern Tennessee survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 745 ground returns within −30 < x < −5, 278 < z < 296. Against
the terrain, median absolute height error was 2.1 cm and the 95th
percentile 5.3 cm. No terrain or curb bake was needed.

### Cooper Street north of I-40

At (−397.4, −876.2), the mapped road covered the sidewalk beside the two
parking lot entrances. The grass edge and concrete walk in the
[October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236184,3984598,236268,3984664/840x660.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236184,3984598,236268,3984664/840x660.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
place the center of the straight stretch about 2.7 m southwest. The
[longer view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236106,3984601,236264,3984779/1106x1246.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a double yellow line to the north. Its continuation past the drives
is faded. The transition under I-40 is an estimate.

Each row in `src/cooperNorth.json` pairs the west and east curb points,
from south to north. Use the midpoint for paint and keep street fixtures
off the new asphalt. The first and last two rows overlap the mapped width.
Run 2h before 2j so the driveway cuts follow the moved curb. In the 40 m
stretch from 36 m northwest to 4 m southeast of the check point, the mean
width is 7.29 m, down from 8.50 m.

Check the east gutter against the [2016 USGS ground returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Use eighteen 3 m sections centered from 46 m northwest to 5 m southeast
of the check point. Within 3 m of the former centerline, take the median
offset of the lowest 12% of ground returns per section. The median distance
from these low points to the modeled curb fell from 3.91 m to 0.69 m.
The gutter bottom lies inside the street. Both driveway centers now lie
within 6 cm of the curb in the half-meter distance field.

### Volunteer Boulevard at Circle Park Drive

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

### Dale Avenue at Western Avenue

The ramp widens north of the intersection in the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3984019,235655,3984099/840x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and the [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3984019,235655,3984099/840x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Both show a continuous crossing where
the four generated stripes ended short. Fit the five runs to the bright
bands in the 56 × 80 m frame centered on (−996, −304). The visible repeat
in the 2025 flight is about 61 cm. Use 25 bars on the ramp, 32 west,
35 east, 20 south and nine across the slip lane. The 31 cm widths and
counts beneath vehicles are estimates. Equally spaced bars across each
pair of carriageways prevent a half-step at the seam.

Keep the tip of the paved pedestrian island clear of the east and south
walks. Subtract the outline after rounding the junction. Rounding the
corners of the island itself paved over the refuge at (−1006, −291).
Share its boundary between the curb bake, map and traffic checks. Only
the east stop line is clear enough to place. The break at x = −980
keeps it above the grade change. The south approach is partly obscured.

The old white markings overlapped in three triangle pairs. The revised
252 triangles have no area overlap. All 22,932 samples are at least
16 cm inside the curb and 3.5–7.3 cm above grade. Within the image
crop the share of paint samples on bright pixels (8-bit luminance
above 186) rose from 52% to 81% in 2025 and from 56% to 84% in 2023.
These are registration checks on the fitting images. On pavement at
least 0.5 m inside the new curb, the median absolute terrain error
against 7,529 ground returns from the 2016 USGS survey is 2 cm.

## Freeway ramp over Oak Avenue at Blackstock

The [2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236001,3984317,236048,3984379/846x1116.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and
[2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236001,3984317,236048,3984379/846x1116.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show a single lane and two shoulders.
The raised ramp appears farther east in the 2025 image. Use
[USGS 2016 LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
for the deck position. At (−599.8, −595.6) the outer edges are
3.6 m west and 6.6 m east of the mapped axis. The former model had
4 m on each side and open rails.

Measure the edges at roughly 6 m intervals and fit a 10.2 m deck.
In the area x −613 to −580 and z −625 to −562, select returns within
8 m of the axis, 0.56–1.01 m above its elevation after allowing for
a 5.2% cross slope down to the east. The median distance of these
356 parapet returns to the deck outline falls from 1.28 to 0.33 m.
The 90th percentile falls from 2.65 to 0.54 m.

Use the concrete profile from the I-40 span. Keep the existing flat
transverse sections, lane paint and longitudinal grade. The barrier
profile, transitions to the remaining rails and pier details under the
deck are estimates. Center the pier caps under the new span, seat the
feet below the uneven ground and omit the generated arch that entered
the street below. Check both branches of Oak on a half-meter grid
out to 4 m from each axis. The minimum overhead clearance in the model
increases from 0.60 to 7.99 m.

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

### West Hill Avenue at Henley Street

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
Use the camera in [Gay Street](gay-street.md#cradle-of-country-music-park).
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

### 12th Street at White Avenue, E11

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
[Main Street](main-street.md#baker-courthouse). Foliage and shadows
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

### Broadway Viaduct over the tracks (F4)

The [October 2025 span](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236273,3984275,236323,3984415/700x1960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [north approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236286,3984380,236341,3984515/770x1890.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show
two southbound lanes and one northbound lane between solid white
bike lane lines. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236286,3984380,236341,3984515/770x1890.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the yellow hatching where the extra southbound lane
gives way to the northbound left turn. Keep the bridge in place.
Its apparent position shifts between flights with the height above
the tracks. Use the midpoint between the white lines as the datum.

Across 430 sections at 30 cm spacing, the 2025 median white line
separation was 10.43 m. The yellow pair sat 1.68 m east of their
midpoint. The model uses 10.36 and 1.72 m, with a median offset
error of 10 cm. The 14 diagonals and dash phase are estimates.
End each marking on its own side of the skew north deck edge.
At 75,621 sample points the revised deck paint clears the surface
by 4.0–6.4 cm. The 4,550 approach samples clear it by 5.0–6.1 cm.

### State Street south of Union Avenue (K6)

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

### Phillip Fulmer Way west of Neyland Stadium (D15)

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

### Locust Street north of Church Avenue (H9)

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

### 14th Street at Highland Avenue

The north end of 14th Street has a diagonal crossing and a single
northbound stop line in the
[October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235800,3983640,235840,3983680/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
The white peaks repeat at 0.616 m across the walk. Use 13 bars, estimated
30 cm wide, and a 3.62 m stop. The lower resolution
[April 2023 frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235800,3983640,235840,3983680/1200x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the same short stop and crossing but cannot resolve the individual bars.
Both frames put the walk between the western apron and eastern curb.
The 11 m mapped width left 2.51 m and 1.29 m beyond the outer stripe
centers. The [measured profile](../src/highlandCurbs.json) narrows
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

### One-way Melrose Avenue west of Hodges Library (A15)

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
[parking cut and apron](../src/melroseApron.json) from the parked
cars and the visible pavement edges in both years. The precise edge
by the barrier and transitions back to the mapped width are estimates.
Keep the cut clear of junction rounding so it fits between the stalls.

The [USGS ground returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
agree with the existing grade to 3.4 cm at the median of 769 samples.
All 7,150 samples across the dashes stay at least 20 cm inside the curb
and 5.4–5.7 cm above the surface.

### Middle Drive below Ayres Hall (D12)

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

### James White Parkway below the Coliseum, M7

The [October 2025 NAIP flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237172,3983807,237392,3983987/1320x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237172,3983807,237392,3983987/1320x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show two yellow edges at the raised divider and seven diagonal white bars
on the outer shoulder of the single lane. The two white shoulder lines
are about 6 and 9.45 m from the divider. Retain the mapped roadway axes,
extend the asphalt around the curve and fit the paint to the divider.
The line widths and joins below the spans are estimates. In the 120 × 96 m
view centered at (624, −144), average 2023 brightness under the white
markings within 9.75 m of the median rises from 151 to 166 on a 0–255 scale.

The [USGS 2016 point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
locates a 185 m median and a second wall about 13.4 m to its northeast.
Fit the median crest relative to the road. Use the absolute heights of
the upper ramp parapet as it climbs toward the flyover. In 2 m steps
along each wall, compare the cap with the highest return within 1.2 m
along and 0.42 m across. Median absolute vertical differences are 3.3 cm
at 93 stations on the median and 4.4 cm at 94 stations on the ramp wall.
These are fitting checks against the same survey. The wall sections and
colors are estimates. The 4 m terrain grid still slopes up through the
outside shoulder, concealing some of the retaining face below the parapet.
Omit four procedural masts at the median while keeping the random draws
for the other fixtures.

## Interstate fork west of Blackstock

Compare [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235797,3984473,235881,3984573/1008x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with [11 April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235797,3984473,235881,3984573/1008x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
Both NAIP flights show three white chevrons with their tips at
(−790.75, −771.17), (−790.17, −765.75) and (−789.33, −760.17).
The generated tips were 7–8 m too far south. Follow the two branches
from the abutment to station 96 m, keeping the grass divider beside
the western ramp open through the rounded junction in the curb bake.
The last few metres at both northern ends taper to mapped widths.
Five generic masts would have occupied the shifted lanes and parapets.

The [2016 USGS point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
shows the ramp deck descending to the right. At the abutment, median
elevations across the section at offsets −2, 0, 2, 4, 6 and 8 m are
34.09, 33.98, 33.88, 33.81, 33.71 and 33.65 m above model datum.
The deck uses 4.6% crossfall over the last full sections, with a short
transition from flat. The outer edges follow sections about 6 m apart.
The top grid follows the sloped faces, leaving the lower walking surface intact.

The overhead beam runs from about (−796.1, −732.9) to (−771.4, −739.8).
High returns at 42.26 m trace both chords in plan. Two groups at
43.18 and 43.32 m establish the sign tops. The panels clear the
approach by over 6 m. Their lower edges, colors, truss pattern and footings
are estimates. Neither aerial supplies legible lettering.

## Interstate ramps at Callaway, B2

The [2025 approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235715,3984538,235775,3984638/720x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [2023 approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235715,3984538,235775,3984638/720x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show the same gantry across two lanes. The [2025 split](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235724,3984463,235806,3984567/820x1040.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [2023 split](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235724,3984463,235806,3984567/820x1040.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show six white chevrons on a continuous
slab. The two mapped ramps used to begin separately. Their heads
stood 1.51 m above and 0.31 m below the ground at the centerlines.
Carry a shared slab back to (−874.93, −811.43). Match the ground lines
to the deck there and taper the ramps back into their mapped widths
after the expansion joint. Remove three procedural masts along the
widened approach and against the deck.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
places the gantry top chord at 48.25 m, the panel tops at 49.2 m
and the roadway near 39.8 m. The ramp rises from 40.12 to 42.70 m
at the center of the measured sections, with 4.6% crossfall to the
east. Preserve the road and walking surface under the bridge.

At the end of the six chevrons, follow the axis (0.398, 0.918) from
(−851.10, −746.80). Median returns above the deck plane place the
crash cushion at 0.71 m and the member across its back at 1.00 m.
A narrow row about 3.69 m high suggests a small sign there.
Between 11 and 22 m along this axis, all 162 returns in a 2.8 m strip
centered 0.5 m east of the axis lie within 10 cm of the deck.
Between 23.8 and 27 m the median is 14.33 m below. Close the gap
between the ramps up to that expansion joint. Panel bases, colors,
truss pattern, supports and cushion segments are approximations.
Neither flight resolves the sign lettering.

## I-40 gantry at the west edge of the map, A5

The [October 2025](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235613,3984201,235693,3984281/1120x1120.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>) and
[April 2023](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235613,3984201,235693,3984281/1120x1120.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>) NAIP frames show the overhead
sign, continuous median and five westbound lanes through the mapped
merge. The stripe from the westbound fork used to jump sideways at
the truss. Follow the two lane groups here, returning to the mapped
stripes 80 m northeast of the truss. On the opposite side the three
through lanes have a dotted exit on the right. Extend the asphalt to
the visible shoulder edges and omit seven automatic lights inside it.
The mapped road axes stay in place.

In the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json),
fit the truss through (−972.253, −481.44), with u positive southeast
along (0.74822, 0.66345) and v southwest along the roadway. The
chords sit at model heights 33.84 and 32.72 m plus 0.0023 u. Within
1.1 m of the axis and 0.16 m of each nominal level, between u −27 and
26 m, 201 upper and 35 lower returns give 90th percentile height
residuals of 7 and 10 cm respectively. Sparse returns below them
support legs near u −30.35, 0.65 and 27.45 m. The northwest pair
partly overlaps tree cover in both photographs. The median cap follows
the narrow raised strip from v −70 to the map edge. The last section
uses the high returns at 26.3–26.4 m, clear of the rising asphalt.

The panels and small tabs follow the elevated clusters on opposite
faces of the truss. Exact panel divisions, brackets, steel sections,
colors and the outlines of the painted symbols are estimates. Neither
flight resolves sign lettering.

## Three ramp crossings above Blackstock, C3

The [2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235765,3984337,235945,3984517/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235765,3984337,235945,3984517/600x600.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show two flyovers passing above two other ramps. On the west side the
lower ramp formerly climbed from 33.6 to 42.9 m, cutting through both
upper slabs. On the east side the lower ramp peaked at 38.8 m and ran
into a support arch.

Use the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
to follow the middle pavement between the roads below and the
flyovers at 41–43 m. Heights here use the model datum. At each
roughly 6 m station, sample within 1 m of the centerline and 2.5 m
along it. On the west ramp at (−816.2, −678.9), 18 pavement returns
give a median of 33.75 m. The next three stations give 33.77, 33.80
and 33.84 m. On the east ramp use the medians of 33.75 m at
(−749.2, −656.4) and 33.59 m at (−758.5, −672.0) to interpolate
across two hidden stations. Retain the existing widths and crossfall.
Elevations are stored in tenths of a meter.

At the west ramp's north abutment the same blending raised the
shoulder. Near (−820, −720) the ground was at 34.58 m, against a
median return of 33.4 m. Lower three samples along the shoulder
and close the open rails at the joint. Seat the nearby pier feet
0.55 m deeper on the slope, omit decorative arches across the
lanes and shift one pair of columns about 6 m along the upper span
to clear the lower deck. The exact positions and shapes of supports
under the flyovers are estimates. A thin row of returns near 30.5 m
follows the lower west edge, well below the pavement, and was not
used to set the road height.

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

## Elevated approach to the Blackstock fork (C4)

USDA NAIP [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235875,3984307,235972,3984398/1067x1001.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235875,3984307,235972,3984398/1067x1001.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) both show a
sign bridge across the two lanes near (−701.02, −597.52). The
[2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
gives 42 high returns across the span, including rows near +42.47 m
and +43.45 m. Place the posts 13.38 m apart on the two parapets.
The two blank panels follow the sign shadow. Their exact split and
lower edges, the steelwork and the pier seats are estimates. No
lettering could be verified.

The existing alignment passes left of the lane divider. Measure the
two deck edges and crossfall relative to that line, widening to
13.95 m under the gantry. The 2025 paint has about 7.4 m between
the edge lines and the divider shifts up to 3.32 m to the right.
Taper back to the old section at deck stations 43 and 64. Adjust
the three pier seats and omit five generated masts conflicting with
the bridge. Keep the road and walk levels below it unchanged.

At stations 48–60 the deck covers 1,808 of 1,808 road samples, up
from 1,275. The median plan distance from 210 parapet samples to the
nearest edge drops from 2.85 m to 0.30 m. The modeled overhead signs
clear both lanes by at least 6.29 m. A 25 cm grid over the paved
crossing below gives at least 5.87 m of clearance.

## I-40 high mast at the Tulip Avenue ramp, B4

Compare [11 April 2023](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235710,3984255,235774,3984327/1024x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>)
with [11 October 2025](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235710,3984255,235774,3984327/1024x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>).
Both flights show the long shadow across the grassy slope. In the
[October detail](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235718,3984264,235742,3984288/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>)
the light ring appears about 3.35 m east and 1.04 m south of the
surveyed hub because of image lean. Sampling brightness on the annulus
from 1.13 to 1.68 m gives ten peaks around the circle. The model spaces
ten heads 36 degrees apart on a 1.49 m radius.

The [2016 USGS returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
place the hub near (−892.85, −520.93). Its 37 high returns range from
61.05 to 62.09 m above model datum. The ground below is at 24.48 m,
giving a total height of 37.61 m. The taper, head enclosures, bracing,
footing and lighting strength are estimates. An octagonal walking
barrier encloses the base. The terrain and roadway heights are unchanged.

Nine generated trees occupied this open ground, including a crown
9.8 m across beside the hub. Seven of the old crown footprints have
no 2016 return more than 26 cm over the modeled ground. Two include
older low growth, but neither aerial shows trees there. Skip those
instances after their seeded color and rotation draws.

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

## Eastbound ramps above the Grand Avenue rail yard (D5)

The [October 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235996.8,3984115.16,236112.8,3984215.16/1160x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235993,3984115.6,236109,3984215.6/1160x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show single lanes with wide concrete shoulders. The photographs lean
in different directions. For the slabs only, shift the aerial windows
east 1.8 m and north 0.16 m in October, west 2 m and north 0.6 m in
April. Use the [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
for the positions and grades. On sections 6 m long fit the pavement
plane between offsets −5 and +2.2 m from each mapped axis. The two
bands of returns over 0.53 m above that plane locate the parapets.

At (−567.5, −399.0) and (−557.1, −413.0) the old 8 m slabs each
had a 10 cm step. The measured axes stand at 33.11 and 32.69 m
above model datum. Their widths including both parapets are 10.29
and 10.19 m. Share the cross section, paint and barrier across each
break. Keep the other end of the long ramp at Callaway unchanged.

The [2025 merge](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236082.8,3984080.16,236186.8,3984160.16/1248x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [2023 merge](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236079,3984080.6,236183,3984160.6/1248x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
place six white chevrons beyond the end of the paired barriers
near (−516.5, −378.2). Continuous high pavement returns cross the
gap from here to the abutment, some 55 m farther on. Join the two
surfaces there, ending the inner rails and fascias. The four
automatically generated chevrons beyond the abutment are absent
in both flights. Bring the two edge lines together at the pavement
joint, then ease the ribbons back to the mapped roads over 31 m.

Of 6,582 class 17 returns on the corrected sections, 924 fell outside
the old outline. Median absolute vertical error on the old coverage
was 5.5 cm. It is 1.2 cm across the new coverage, with 90% within
5.1 cm. Those are fits to the survey used to place the sections.
The rail cross section and the pier caps are approximations. The
two small apparent lamp positions on the shoulders lack a resolved
mast profile. Keep the existing vegetation. The tallest crown to
the north reaches over the shoulder, clear of the painted lane.

## I-40 below the Cinderella Avenue ramps, B3b

The [October 2025 view](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235735,3984344,235817,3984468/820x1240.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>) and
[April 2023 view](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235735,3984344,235817,3984468/820x1240.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>) show a pale strip descending from beside
the mast and meeting a narrower strip across the slope. Follow the
exposed lining at about 1.27 and 0.93 m wide. The mesh follows the
terrain triangles, with 25 mm of clearance. The lower channel is up to
about 35 cm below the coarse terrain at the measured sections. Keep the
existing grades and stop at the shadow of the ramp.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
places the high mast near (−844.96, −683.39). Its 57 high returns span
65.90 to 67.03 m above model datum, with ground at 27.09 m.
The [October detail](<https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235766,3984426,235790,3984450/960x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917>) shows the head about 3.58 m east
and 0.44 m south of the survey center due to image lean. The strongest
brightness variation in the 1.13 to 1.68 m annulus repeats ten times,
starting at about 8.5 degrees. Reuse the Tulip ramp lamp ring and raise
the top to 67.03 m. The median distance from the survey points to
the mesh is 10 cm. Pole taper, light output and brackets are estimates.

A separate group of 37 returns at (−856.37, −648.47) spans about
5.63 m horizontally. The highest readings cluster near 30.55 m.
[The westbound view](https://panoramax.openstreetmap.fr/images/f9/12/ca/c2/bc2d-4fc9-927e-3b99a28c5a89.jpg)
by slinky309 on Panoramax, 16 November 2025
([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)),
confirms two posts, stacked green panels and the hospital and university
exit numbers. The model uses its own lettering. The post spacing and
lower edge are estimates. Both posts and the mast have walking barriers.

Remove two generated crowns at (−823.5, −699.1) and (−841.1, −612.6).
Both aerials show open grass. The 266 and 199 laser samples within
3.5 m respectively show only low ground relief. Keep the two western
trees by the ramp.

## Posts in traffic lanes

Street lamps, signals, meters and other small furniture are generated
along the mapped width of each street. Where measured pavement is wider,
some ended up in a lane. `node tools/lanes.mjs` checks every one, and the
trees where they are drawn, against the curb map and the mapped lanes. On
a bridge, a post counts when it stands more than 2.8 m inside the outer
edge of all the decks at its height, which leaves room for a sidewalk. On
freeways, parkways and Western Avenue the margin is 1.2 m, or 2.8 m where a
freeway or parkway has a mapped footway. Almost every footway in the map is
6 m wide and reaches over the lane beside it, so its own width isn't used.
[streetClear.js](../src/streetClear.js) leaves out 104 posts and moves 11.
The filter runs after each random draw, so everything else keeps its place.

The 11 have a measured place. Three signals, at West Hill Avenue and at the
ramp to Blackstock Avenue, and two lamps along the guardrail on Neyland
Drive follow the October 2025 aerial. Three signals and two masts moved to a
pole in the 2016 survey, up to 4.9 m away: signals near (−948, 478),
(−145, 1) and (266, −689), and masts at (338.9, 381.2) and
(−299.8, −745.1). One more signal moved behind the curb at (−642.2, 242.4),
where the survey has something about 3.5 m high.

The other 104 stood in a lane or a crosswalk without a measured place
nearby. The aerial shows traffic lanes where 11 stood on the Summit Hill
Drive viaduct, and lanes or an empty median where ten masts stood on the
Hall of Fame Drive, James White Parkway and I-40 bridges. The survey has no
pole at any of those ten, nor at three more in the lanes of the parkway
near (851, −137), (923, −179) and (959, −201). The masts along the edges of those bridges stay,
though their places are generated too.

`test/lanes.json` lists those that stay, by reason. The largest group is
between the two halves of West Summit Hill Drive. The [April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236648,3984210,236718,3984280/700x700.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a median with grass and a row of trees. Buildings shade it in the
2025 one. The model paves that median, so the posts look as if they stand
in the road. Modeling the median would settle them. The rest were compared
with the October 2025 aerial and the survey one by one. Most stand behind the
curb, on a median, or are real trees in beds that the model paves. Seven are
hidden from above. The list names 22 as known faults: nine up to 1 m outside
the curb, and 13 masts on a paved shoulder or painted gore, where neither
source shows the real pole.
