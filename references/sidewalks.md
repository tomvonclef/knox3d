# Sidewalks

What `src/sidewalks.js` draws on each street, and the photographs behind it. [`src/curbs.js`](../src/curbs.js) still holds the measured places where a walk is wider than the map.

The photographs identify the material, the pattern and roughly how the pieces compare in size with each other. None was measured. Every dimension, tone, amount of wear and length of yellow curb in `src/sidewalks.js` is an estimate read by eye. Curb lines are the mapped ones.

## Photographs

All are by w_lemay (Warren LeMay), 2022, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), unless noted.

| Street | What they show | Photographs |
|---|---|---|
| Gay Street, 300 to 700 blocks | Rose-gray clay pavers in herringbone, a pale strip at the curb, narrow cross bands and wide concrete along the shops | [1](https://www.flickr.com/photos/warrenlemay/52464595086/), [2](https://www.flickr.com/photos/warrenlemay/52465055225/), [3](https://www.flickr.com/photos/warrenlemay/52490117551/), [S&W](https://www.flickr.com/photos/warrenlemay/52472976452/) |
| Gay Street, 100 and 200 blocks | Salmon concrete scored into large squares, with pale strips across | [Emporium](https://www.flickr.com/photos/warrenlemay/52490127691/), [street](https://www.flickr.com/photos/warrenlemay/52489634662/) |
| Gay Street, Main to the river | Gray panels and a buff curb by the courthouse. Red brick across the street | [Gay Street 2025 A](https://commons.wikimedia.org/wiki/File:Gay_Street_Knoxville_2025a.jpg), Antony-22, April 2025, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| North Gay | Pale concrete in large panels | [Regas Square](https://www.flickr.com/photos/warrenlemay/52490409829/) |
| Market Street, Clinch to Main | New pale panels, with a strip of red brick behind a curb painted yellow in places | [Market](https://www.flickr.com/photos/warrenlemay/52464624296/), [General Building](https://www.flickr.com/photos/warrenlemay/52473942485/), [Custom House](https://www.flickr.com/photos/warrenlemay/52473761949/), [courthouse](https://www.flickr.com/photos/warrenlemay/52473479266/) |
| Market Street, Union to Clinch | Tan concrete and a yellow curb | [Arnstein Building](https://www.flickr.com/photos/warrenlemay/52464806549/), [street](https://www.flickr.com/photos/warrenlemay/52464623121/) |
| Union at Gay | Orange-red herringbone with pale joints and no bands. Yellow curb | [Conley Building](https://www.flickr.com/photos/warrenlemay/52474019223/) |
| Union at Market Square | Concrete with the pebbles exposed | [Kern Building](https://www.flickr.com/photos/warrenlemay/52465166858/) |
| Union at Walnut | Gray panels and a yellow curb | [Daylight Building](https://www.flickr.com/photos/warrenlemay/52490131681/) |
| Union and Locust | Old, uneven red brick in rows across the walk, with a thick pale curb | [Kendrick Place 1](https://www.flickr.com/photos/warrenlemay/52472994322/), [2](https://www.flickr.com/photos/warrenlemay/52473954985/) |
| Clinch Avenue | New pale panels at Locust, older stained ones at Walnut and a narrow light walk elsewhere | [YMCA](https://www.flickr.com/photos/warrenlemay/52474026768/), [YWCA](https://www.flickr.com/photos/warrenlemay/52472983367/), [street](https://www.flickr.com/photos/warrenlemay/52473483016/) |
| West Church | Plain concrete, with some yellow curb | [Cherokee Building](https://www.flickr.com/photos/warrenlemay/52489651112/) |
| Main Street | Small, nearly square panels by the Post Office | [1](https://www.flickr.com/photos/warrenlemay/52464543406/), [2](https://www.flickr.com/photos/warrenlemay/52474021498/) |
| Hill Avenue at Blount Mansion | Smooth, slate-colored concrete, one slab wide | [1](https://www.flickr.com/photos/warrenlemay/52464014787/), [2](https://www.flickr.com/photos/warrenlemay/52464980390/) |
| South Central | Stained and patched panels behind a worn, dark curb | [1](https://www.flickr.com/photos/warrenlemay/52490591620/), [2](https://www.flickr.com/photos/warrenlemay/52490673698/) |
| West Jackson | Pale concrete scored into a regular grid | [1](https://www.flickr.com/photos/warrenlemay/52490676883/), [2](https://www.flickr.com/photos/warrenlemay/52490594220/) |
| West Vine | Pale tan concrete, one slab wide | [Immaculate Conception](https://www.flickr.com/photos/warrenlemay/52490130986/) |
| Summit Hill | A plain, narrow walk | [1](https://www.flickr.com/photos/warrenlemay/52490672838/) |
| Fort Sanders | Old, cracked concrete, one slab wide, and a thick curb | [Laurel](https://www.flickr.com/photos/warrenlemay/52496764187/), [Clinch 1](https://www.flickr.com/photos/warrenlemay/52497533634/), [Clinch 2](https://www.flickr.com/photos/warrenlemay/52497728695/) |
| Cumberland at The Hill | Dark panels two across, beside a broad pale curb | [1](https://www.flickr.com/photos/warrenlemay/52497825978/), [2](https://www.flickr.com/photos/warrenlemay/52496784657/) |
| Phillip Fulmer at Alumni Memorial | Pale concrete with joints that cross at odd angles | [1](https://www.flickr.com/photos/warrenlemay/52497735685/), [2](https://www.flickr.com/photos/warrenlemay/52497813098/) |
| Henley at the Conference Center | Tan concrete | [1](https://www.flickr.com/photos/warrenlemay/52472995657/) |

The USDA NAIP aerial of October 11, 2025 shows the salmon squares on the 100 block and the brick strips on Market Street from above. It also shows walks in front of several downtown parking lots where the land map runs the lot out to the curb.

## Kendrick Place

The mapped street runs up to the wall here, so `src/curbs.js` sets the curb from the 2016 survey (USGS tile `2570597SE`). Ground returns step up by 0.1 to 0.2 m where the walk begins:

| Street | Curb, from the middle of the mapped street | Points used |
|---|---|---|
| Locust, west side | 2.7 to 3.1 m | Three 4 m stretches between 88 and 100 m along it |
| Union, south side | 4.9 to 5.7 m | Six 4 m stretches between 8 and 52 m along it; the others show no clear step |

The brick is therefore about 1.8 m wide on Locust. On Union it is a strip up to 2 m wide between the bays of the building. The corner's 4 m radius is estimated. The north side of Union gave no clear step and keeps the mapped edge.

## Estimates

- **Where one paving gives way to another** within a street is set at the nearest corner, not surveyed.
- **State, Wall, Walnut, East Church, Volunteer, Circle Drive** and the other streets in the list without a photograph above have a plausible concrete for their age and district. The same goes for Cumberland west of the Phillip Fulmer corner.
- **Streets outside the list** share two plain walks, one for main roads and one for the rest.
- **Walks in front of parking lots** are 1.4 to 5 m wide in the model, whatever the lot.
- **Driveways** start from the service roads of the open map. Widths come from the parking lots in the land map and the April 2023 and October 2025 aerials, good to about a meter. Whether an opening is a concrete apron or asphalt straight in is by eye from the same aerials. The 1.2 to 1.8 m depth of the aprons, their flared sides and their joints are plausible, not measured.

## Known gaps

- The crossings at [Gay and Church](https://www.flickr.com/photos/warrenlemay/52472981957/) have their rose paving but not the orange borders.
- Driveways that the open map leaves out do not cut the curb. The driveways meet the street with a drawn edge: the ground itself has no raised curb to lower.
- Tree pits, cellar gratings, glass vault lights and utility covers in the walks are missing.

## Cameras

These are views along the walk, not matched to a photograph.

| View | GPS x,z | Aspect | Camera argument |
|---|---|---|---|
| Gay Street 500 block, clay pavers | — | 3:2 | `237.52,37.52,-228.33,241.17,35.60,-220.11@.3@60` |
| Gay Street 200 block, salmon squares | — | 3:2 | `82.14,36.61,-536.35,85.93,35.02,-528.18@.3@60` |
| Union at Gay, orange herringbone | — | 3:2 | `187.70,37.44,-244.06,195.89,35.30,-247.79@.3@60` |
| Market Street, brick strips from above | — | 3:2 | `185,52,-58,195,36,-45@0@50` |
| Phillip Fulmer, crossing joints | — | 3:2 | `-697.42,24.84,643.01,-694.03,22.53,651.35@.3@60` |
