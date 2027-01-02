# Lane lines, crosswalks, arrows and medians

What `src/stripes.js`, `src/crossings.js`, `src/arrows.js` and `src/medians.js` draw, and the aerials behind them. The pictures were only looked at and measured. None is in the repository.

## Entries by place

Each entry covers one place. Add a new one to the file for its area.

| File | Covers |
|---|---|
| [Lane lines and crossings downtown](stripes/downtown.md) | Henley Street ramp merges; Western Avenue at Broadway and Henley; Henley Street and Cumberland Avenue; West Summit Hill turn lane; South Central Street at Commerce Avenue Southwest; Clinch Avenue at World’s Fair Park Drive; Muroran Drive and World’s Fair Park Drive; Main Street at Henley; West Hill Avenue at Henley Street; Western Avenue over the bend in World’s Fair Park Drive; West Summit Hill at Cradle of Country Music Park; Locust Street at Clinch Avenue; Main and Walnut at the Baker courthouse; State Street south of Union Avenue (K6); Locust Street north of Church Avenue (H9) |
| [Lane lines and crossings north of downtown](stripes/north.md) | Marion Street at West 5th Avenue; Blackstock Avenue at West 5th Avenue; Oak Avenue and Broadway Viaduct; Western Avenue over Grand Avenue and the railroad; North Broadway at Cooper Street and West Depot Avenue; Cooper Street north of I-40; Western Avenue at the bridge over I-40; Dale Avenue at Western Avenue; Broadway Viaduct over the tracks (F4) |
| [Lane lines and crossings on campus and in Fort Sanders](stripes/campus.md) | 13th Street at Hedge and Forest; James Agee Street at Forest Avenue; Estabrook Road; 16th Street and Laurel Avenue; James Agee Street and Clinch Avenue, B11; 13th Street at Highland Avenue; Cumberland Avenue at Poplar Street Southwest; Volunteer Boulevard at Circle Park Drive; Estabrook Road at the Neyland Drive exit; Phillip Fulmer Way at Peyton Manning Pass; 12th Street at White Avenue, E11; Phillip Fulmer Way west of Neyland Stadium (D15); 14th Street at Highland Avenue; One-way Melrose Avenue west of Hodges Library (A15); Middle Drive below Ayres Hall (D12) |
| [Lane lines and crossings on Neyland Drive and the south bank](stripes/riverfront.md) | Council Place Southeast at the plant entrance; Sevier Avenue Southeast at Jones Street; South Gay Street at Sevier Avenue and Council Place; Neyland Drive eastbound at Henley Street (J12); Neyland Drive along the stadium frontage (G15); Sevier Avenue at Atchley Street (P14); South Gay from the Riverwalk to Sevier; Neyland Drive at Walnut and Volunteer Landing (K12); Neyland Drive under the Gay Street Bridge (L11); Neyland Drive from Walnut Street to the Hill Avenue bridge |
| [Lane lines and crossings on the east side](stripes/east.md) | Hall of Fame Drive slip lane; Historic Preservation Drive beside the Civic Coliseum; Hall of Fame Drive alongside the Civic Coliseum; Howard Baker Jr. Avenue at the Coliseum garages; Town View Drive beside the east lawn; Historic Preservation Drive above James White Parkway, P7; Hall of Fame Drive over James White Parkway; Hall of Fame Drive, west slip road (N6); James White Parkway below the Coliseum, M7 |
| [Interstates and ramps](stripes/interstates.md) | I-40 west over Blackstock Avenue; Freeway ramp over Oak Avenue at Blackstock; Interstate fork west of Blackstock; Interstate ramps at Callaway, B2; I-40 gantry at the west edge of the map, A5; Three ramp crossings above Blackstock, C3; Elevated approach to the Blackstock fork (C4); I-40 high mast at the Tulip Avenue ramp, B4; Eastbound ramps above the Grand Avenue rail yard (D5); I-40 below the Cinderella Avenue ramps, B3b |

## Sources

- The owner's IMG_8348 and IMG_8350 show the double yellow centerline on Williams at the garage. Apply it to the block starting at Depot. The continuation beyond that block is unconfirmed. See [additional Old City views](old-city-angles.md).

- The [Regas overhead view](old-city/regas-and-north.md#regas-square) shows four striped crossings at Depot and North Gay, two across Williams, hatching beside the Depot parking row and the neighboring lots. The long crossing at the end of the viaduct is on the deck. On the opposite arm the centers of the 19 bars span an estimated 9.18 m. The overhead view also guides the facing rows, hatched ends and aisle arrows off Common Avenue, parking west of Williams and the stalls behind the station walk. Stripe spacing, stall lengths, obscured spaces and individual car positions are estimates. The parking row extends to 296 m along West Depot. At [Southern Depot](old-city/railroad.md#southern-depot-from-west-depot-avenue), the parking stripe and cars follow the modeled curb. Bay width and the offsets of the end stripes are estimates.

- USDA NAIP, October 11, 2025, 30 cm. The main source: leaf-on, long shadows downtown.
- USDA NAIP, April 2023, 60 cm. Before the leaves were out, so it shows streets that trees hide in 2025.
- The lane counts, one-way tags and centerlines are OpenStreetMap's, as stored in `city.dat`. So are the walking direction of each crosswalk and its `crossing:markings` tag, and the `turn:lanes` tags that the arrows were checked against.

Both aerials are in the public domain.

## What was read from them

- **Parking and centerlines:** each named street in the `markings` table was compared with both aerials along its length. The table records the centerline, the number of lanes and the sides with marked parking.
- **South Gay Street:** two lanes between curb parking on both sides.
- **North Gay Street bridge:** angled parking to 131 m along the west curb and 139 m along the east. The parked cars beyond the first rows stand where the 2025 aerial shows them.
- **Center turn lanes:** North Broadway, West Church Avenue and part of 11th Street. The south end of Henley Street has a double yellow line off the middle, with the odd lane on one side. On Chapman Highway the double yellow line follows the mapped centerline to within 1.7 m from Blount Avenue to about z 1040, where a center turn lane begins.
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
