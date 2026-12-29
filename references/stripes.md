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

## Parked cars

The aerial detector sometimes mistook curbs, shadows and leaves for cars. The April 2023 aerial showed that most of the detections checked in travel lanes were false positives.

Of 15,225 raw detections in `cars.dat`, `W.inTraffic(x, z)` flags 1,700. The existing [parking checks](parking.md) already flag 1,654 of those, leaving 46 additional candidates before visibility and clearance checks. The traffic filter checks crossings, driveways and measured sidewalks as well as travel lanes. Where a street has marked parking, the filter uses the same bay width as the paint shader. Cars with an explicit deck height bypass this ground-level check.
