# Lane lines and medians

What `src/stripes.js` and `src/medians.js` draw, and the aerials behind them. The pictures were only looked at and measured. None is in the repository.

## Sources

- USDA NAIP, October 11, 2025, 30 cm. The main source: leaf-on, long shadows downtown.
- USDA NAIP, April 2023, 60 cm. Before the leaves were out, so it shows streets that trees hide in 2025.
- The lane counts, one-way tags and centerlines are OpenStreetMap's, as stored in `city.dat`.

Both aerials are in the public domain.

## What was read from them

- **Parking and centerlines:** each named street in the `markings` table was compared with both aerials along its length. The table records the centerline, the number of lanes and the sides with marked parking.
- **South Gay Street:** two lanes between curb parking on both sides.
- **North Gay Street bridge:** angled parking to 131 m along the west curb and 139 m along the east. The parked cars beyond the first rows stand where the 2025 aerial shows them.
- **Center turn lanes:** North Broadway, Chapman Highway, West Church Avenue and the south end of Henley Street.
- **Howard Baker Jr. Avenue and East Blount Avenue:** the edges of each raised or painted median were measured at the stations listed in `src/medians.js`, to about 0.3 m.
- **Town View Drive:** four lanes and no parking, 14.0 m from curb to curb. OpenStreetMap gives no width, and the map drew it 8 m wide. `pipeline/2h_widths.py` holds the measured width and moves the curbs.
- **Ramps:** the wedge between a ramp and the highway has white stripes in every aerial, and a ramp's own edge line stops at the highway's.

## Estimates

- **Streets under trees or in deep shade in both aerials** keep the usual marking for their class: a double yellow line on through streets, no paint on back streets.
- **The stripes in the wedges** are single diagonals about 5 m apart, placed by rule. The real ones are chevrons, and their number and length differ.
- **Median height, curb width and planting colors** are estimates. The aerials show brick-red paving on the narrow islands and grass or shrubs on the wide ones.
- **Highway lane lines** follow the map's lane counts. Auxiliary lanes and their short dotted lines are missing.
- **Turn arrows and words** on the pavement aren't drawn. Crosswalks were not checked one by one.
- **The navigation map** (`mini.webp`) still shows Town View Drive at its old width.

## Parked cars

The car positions in `cars.dat`, read by machine from an aerial, include curbs, shadows and leaves. Compared with the April 2023 aerial, most of the ones checked in traffic lanes weren’t cars. About 1,070 of the 15,225 stood in a traffic lane or on the curb of a street without marked parking. `W.inTraffic(x, z)` hides them. Back streets without an entry in the table keep every car.
