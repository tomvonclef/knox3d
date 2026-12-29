# Comparison with the October 2025 aerial

On December 28 and 29, 2026 the roofs of the whole detailed map were compared with the 2016 USGS returns, meter by meter. The outlines of 837 building parts were then viewed over the USDA NAIP frame of October 11, 2025 (`tn_m_3508301_ne_17_030_20251011`), with the frame of April 11, 2023 for doubtful ones. [`aerial_roofs.json`](../pipeline/aerial_roofs.json) holds each correction, and the [pipeline notes](../pipeline/README.md#roofs-decks-and-demolished-buildings-from-the-2025-aerial) explain how to rebuild the data.

## Corrected

- **Roofs fitted again to the survey:** 96 parts. Trees and chimneys had made many pitched roofs too steep, and some were flat. Across these and the eight sites checked against both sources, samples more than 2 m from the survey fell from 9,290 to 3,817 of 28,294.
- **Pulled down since they were mapped:** parts 354, 734, 895, 896, 897, 1037, 1112 and 1134.
- **Parking decks drawn as buildings or roofed over:** the deck near (53, 298) and the courts inside the two riverfront apartment blocks near (373, 824) and (234, 904).
- **Built or rebuilt since the survey:** the L-shaped block near (−190, −430), two flat blocks near (−578, 60) and (−554, 80), and three houses near (−960, 5). The heights here are estimated from shadows.
- **Lanes and curb cuts under the L-shaped block:** it replaced a parking lot that the April 2023 frame still shows. Two of the lot's aisles ran through it in the road data, and two of their curb cuts sloped into its storefronts. Both aisles and their three curb cuts are gone. No car or curbside object moved.
- **The Coliseum's ramps, footbridges, raised walk and stair tower:** see [the measurements](../references/east-side.md#coliseum-ramps-and-footbridges).

## Left alone

- The laser and the photograph disagree, or trees hide the roof: parts 807, 962, 1109 and 1111.
- Changed since the survey with no better height available: the building near (−629, 946), parts 256 to 262, and the Student Union.
- Part 918 is still a building site in the photograph. The model shows it finished.
- The top decks of the two terraced Coliseum garages sit about 1.7 m above the returns.
- Flat roofs higher than 6 m draw their membrane 1.1 m below the surveyed top, city-wide.
- About 80 other parts where no simple roof shape fits clearly better than the present one.
- A third aisle of that lot, near (−168, −414), stops 3 m short of the block on bare ground. It stays, with its curb cut.
- The driveway near (764, 873) runs 6 m into the outline of part 1111, which is drawn larger than the house. The house is hard to see under the trees.
- Trailers, planters and painted stalls on the newly cleared lots are not modeled.

## Cameras

Overhead renders are best compared at noon. These street and bird's-eye views ran without page errors at 900 × 600 in high quality. Counts are draw calls and triangles.

| Site | Camera | Before | After |
|---|---|---:|---:|
| 12th Street | `-600,49,45,-580,50,62` | 305 / 3,499,601 | 254 / 3,022,999 |
| Coliseum stair tower | `912,27,-250,890,29,-300` | 198 / 2,474,364 | 213 / 2,631,369 |
| Main Avenue deck | `80,48,330,53,45,300` | 306 / 3,671,089 | 313 / 3,724,921 |

Wall culling on and off gave identical pictures at the Coliseum ramps, the plaza and 12th Street. The new Coliseum meshes have no repeated or collapsed faces. Every car and curbside object that stood before is still in place, apart from one bollard that a new outline covers and one signal pole that moved. The aerial's uncovered cars and the new decks add 104 parked cars.
