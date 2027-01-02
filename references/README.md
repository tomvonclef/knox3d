# Reference photographs and surveys

Working notes from comparing the model with photographs, aerials and the 2016 LiDAR, one file for each part of the city. For the larger parts that file has the photographs, the cameras and an index, and the notes are in a folder of the same name. Each has the numbered photographs, a camera for repeating each comparison, and notes on what was measured and what is an estimate. [CREDITS.md](../CREDITS.md) has the short list of authors and licenses.

The photographs were only looked at. None of them, or part of one, is in the model or the repository. Some comparisons also used pictures supplied by the project owner whose authors are unknown: game screenshots, map and aerial screenshots, including one from Google Maps, and street photographs. Those were used only for visual comparison.

## Areas

| File | Covers |
|---|---|
| [Flat roof layouts](roof-layouts.md) | Mechanical rooms, roof slopes, covers and cooling equipment across sixteen sites. |
| [Knoxville Station](knoxville-station.md) | The canopy masts on Church Avenue and the platform supports above James White Parkway. |
| [Schools and river terrace](school-terrace.md) | Walters Academic Building, Green Magnet Academy and the City County Building terrace. |
| [Gay Street](gay-street.md) | From the 100 block and Cradle of Country Music Park to the Bijou, with the Tennessee Theatre, Embassy Suites and its Radius pool deck, Gay and Union, the History Center, and State Street behind it, with First Presbyterian Graveyard. |
| [Market Square, Krutch Park and the TVA towers](market-square.md) | Also the Daylight Building on Union and the General Building at 625 Market Street. |
| [Main Street and Hill Avenue](main-street.md) | The courthouses, the City-County Building, the Post Office, First Baptist, Bank of America, the Andrew Johnson Building, Blount Mansion and the Medical Arts Building. |
| [Locust and Walnut streets](locust-and-walnut.md) | St. John’s Cathedral, the YWCA, the Duncan Federal Building, the Walnut Building, Church Street United Methodist, Kendrick Place and Lawson McGhee Library. |
| [World’s Fair Park](worlds-fair-park.md) | The Sunsphere, the amphitheater, the Clinch Avenue viaduct, the Museum of Art, L&N Station, the Candy Factory and the Exhibition Hall. |
| [Summit Hill](summit-hill.md) | Immaculate Conception Catholic Church, the three entrances, apse and clock tower. |
| [Old City and the railroad](old-city.md) | Jackson Avenue and its ramps, South Central, Jackson Terminal and the station, the rail yard, Cooper Street and the West 5th Avenue bridge, Regas Square and Covenant Health Park. |
| [PetSafe Downtown Dog Park](dog-park.md) | The fenced acre between South Central, Summit Hill Drive and the creek. |
| [Sidewalks](sidewalks.md) | The paving, joints and curb of each street, across every area. |
| [Lane lines, crosswalks, arrows and medians](stripes.md) | Centerlines, lanes, marked parking, turn and merge lanes, ramp chevrons, crosswalks and raised medians, across every area. |
| [West Summit Hill Drive's median](summit-hill-median.md) | The seven islands between Henley and Central: curbs, surfaces, trees, and the signals on them. |
| [Tunnels at Henley Street](henley-tunnels.md) | The two one-way tunnels under Henley Street, Western Avenue and Summit Hill Drive: trenches, walls and mouths, and why nobody can go through. |
| [Streets beside walls and under decks](street-beds.md) | Surveyed pavement heights on stretches of Neyland Drive, James White Parkway, World's Fair Park Drive, Western and Cumberland Avenues, Henley Street and South Gay Street. |
| [G10, North Gay and the Convention Center](roof-tiers.md) | The parking decks at Neyland, the industrial row at 517 and the roof tiers above World’s Fair Park. |
| [Riverfront and Neyland Stadium](riverfront.md) | The Henley and Gay Street bridges, Volunteer Landing, the stadium, the boathouse, Tickle Engineering, and Atchley Street across the river. |
| [University of Tennessee](university.md) | The Hill, Hesler, Hodges Library, Haslam Business Building, Claxton Hall, Cumberland Avenue, the 11th Street pedestrian bridge, Volunteer Hall and the north stadium ramp. Neyland Stadium and Tickle Engineering are in [the riverfront notes](riverfront.md). |
| [East side](east-side.md) | James White’s Fort, the Women’s Basketball Hall of Fame, the Civic Auditorium and Coliseum, Hall of Fame Drive and East Summit Hill. |

## Cameras

The first pair of numbers in each camera table gives the recorded GPS position converted to map `x,z` in meters. For the last column use the argument as written with `node tools/photo.mjs` and the indicated aspect ratio. These are working views. A fourth field after the last `@` gives roll when available. The location stored in the file can differ from the location that matches the buildings or piers. Many of the April 2025 files reuse an old GPS fix, so several views list the same position.

`node tools/spot.mjs --photo` picks one at random from every file here, folders included. Keep the four columns in each table, with the aspect as `width:height` and the camera in backticks, so it can read them.

## Navigation map

The additional marks in `src/surveyMap.js` use the same surveyed coordinates and sources as the Atchley house, Cumberland walks, West Jackson lot and East Summit islands. Line weights are adjusted for legibility at two meters per pixel.

## Inspections

See the [Claxton, Immaculate Conception and Radius comparison](../checks/claxton-immaculate-radius.md) for the fixed survey areas, height differences and export checks.

See the [2025 aerial comparison](../checks/aerial-roofs.md) for the roofs, decks and demolished buildings checked across the whole map.

[locations.json](../checks/locations.json) records every inspection.
