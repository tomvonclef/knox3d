# How accurate it is

## Overview

- **Measured everywhere:** outlines, heights, roof shapes, terrain, bridge decks, trees, and what each patch of ground is made of. The LiDAR is from 2016 and the aerial photo from October 2025.
- **Compared with the October 2025 aerial:** the outlines of 837 building parts. [The comparison](checks/aerial-roofs.md) lists the corrected roofs, the eight buildings removed since they were mapped, and the places left alone. Buildings newer than the 2016 survey have heights estimated from their shadows.
- **Rooftop equipment** follows [aerial and height checks](references/roof-layouts.md) at sixteen sites. Small fittings and their functions are estimates. Other generic roofs still use procedural layouts.
- **In the web viewer,** a wall can hide much of the city behind it. This is particularly useful beside the JFG factory and Jackson Ateliers. The viewer checks the full bounds of each stationary object against the camera view and solid walls. For an offscreen object to cast a visible shadow, it must overlap the shadow map and the volume swept out from the camera view toward the sun. The viewer checks both, allowing room for the shadow filter. The GLB exporter still receives the full scene.
- **Matched to photographs:** the Sunsphere, Market Square, the Henley Street Crossover, the bridges, much of Gay Street and Henley Street, the front of First Presbyterian Church and the arched windows at its back, World's Fair Park, two of the parking garages (State Street and First Tennessee Plaza), and the Southern Railway station with its freight buildings and the flour mill beyond.

## Detailed areas

See [Accuracy by area](docs/accuracy-by-area.md) for site-by-site notes on measured features, verified signage and estimates across each district:

- [Sidewalks](docs/accuracy-by-area.md#sidewalks) — paving, joints and curbs, street by street
- [Lane lines](docs/accuracy-by-area.md#lane-lines) — centerlines, parking, crosswalks, arrows, ramps and medians
- [World's Fair Park](docs/accuracy-by-area.md#worlds-fair-park) — L&N Station, Knoxville Museum of Art, Clinch Avenue Viaduct, Church Street United Methodist, Tennessee Amphitheater
- [Gay Street and Krutch Park](docs/accuracy-by-area.md#gay-street-and-krutch-park) — Riviera, Arcade, Burwell, Tennessee Theatre, Farragut, Holston, Miller's, Fidelity, History Center, Bijou, Andrew Johnson
- [Market Square, Union and Walnut](docs/accuracy-by-area.md#market-square-union-and-walnut) — TVA towers, Market Square storefronts, General Building, Daylight, Kress, Duncan Federal, YWCA, St. John's Cathedral
- [Main Street and civic core](docs/accuracy-by-area.md#main-street-and-civic-core) — City County Building, Old Courthouse, Blount Mansion, Post Office, First Baptist, Bank of America, Baker Courthouse
- [Old City, North Gay and Summit Hill](docs/accuracy-by-area.md#old-city-north-gay-and-summit-hill) — Sterchi Lofts, Jackson Terminal, JFG, South Central, West Jackson, West 5th Avenue, East Summit Hill
- [University of Tennessee and Neyland Stadium](docs/accuracy-by-area.md#university-of-tennessee-and-neyland-stadium) — The Hill, Cumberland Avenue, Neyland Stadium, Boathouse, Tickle Engineering, game-day tents
- [Riverfront and east side](docs/accuracy-by-area.md#riverfront-and-east-side) — Henley and Gay Street bridges, Volunteer Landing, Women's Basketball Hall of Fame, Atchley house

## Partially measured and estimated

- **[Knoxville Station on Church Avenue](references/knoxville-station.md).** LiDAR establishes the platform and roof profiles, including the rise of the white fabric near the canopy seams. The fabric hides the mast shafts from above, and the deck hides the columns and crossbeams below. Their positions and shapes remain estimates. One distant photograph shows the hall’s street front. The back walls, benches and seven parked buses are estimates. The buses carry no operator's colors. The low brick building across Church Avenue has its white roof edge from a 2014 skyline photo.
- **Mostly measured, three photographs:** [First Tennessee Plaza](references/gay-street.md#first-tennessee-plaza) and the yellow building on State Street. The tower's outline, the slopes of its two glass roofs, the 31.45 m south plaza deck and the yellow building's gables are measured on the LiDAR. The slots, rows of panes, dark metal band, north glass bays, west space-frame canopy and the windows in the yellow building's back come from photographs. The recessed glazing at street level, the jointing and finish of the retaining wall under the plaza's edge, the connector to the garage, and the yellow building's sides and State Street front remain estimates.
- **Matched to the aerial photo only:** the flats off Hall of Fame Drive. Blocks, stairs, roofs, paths and lots are measured; doors, windows and the stairs' insides are guessed. The community building beside them is younger than the LiDAR, so its heights and the wall behind it are estimated from their shadows.
- **Measured without a photograph:** the other parking garages downtown. Floors, ramps, towers and blank panels are read off the LiDAR and the aerial photo, and the brick of the one on Walnut Street comes from its planning case. Colors and small details are guessed.
- **Under construction:** the flats at Central Street and Depot Avenue. The model shows the building site as photographed on December 28, 2026. The cranes and fences are measured from the photographs, and most of the machines are placed by eye.
- **Trees:** positions, heights and crown widths are measured on the LiDAR. In the woods, where crowns merge, about 700 trees only stand in for the measured canopy: their heights are measured, but no trunk was seen there. The greens and the density of the crowns follow summer photographs of the skyline. Species and branching are approximate, and few trees show the autumn colors of the October aerial.
- **Guessed:** the walls of most other buildings. Their windows and materials are plausible for the building's type and age, not copied from it.

[Back to the README](README.md)
