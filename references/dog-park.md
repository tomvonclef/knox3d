# PetSafe Downtown Dog Park

The fenced acre between South Central Street, Summit Hill Drive and the creek, built in `src/dogPark.js`. The city opened it in June 2010. We found no report of a rebuilding since, so the layout is that of October 2025 and the looks are those of 2018 and 2019.

## Sources

- USGS 3DEP LiDAR, 2016, public domain: the piers, gateway beam, pergola roof, lamp posts, one fountain, and the steel power poles.
- USDA NAIP aerials of April 2023 and October 11, 2025, public domain, 0.5 m of error or less against the LiDAR: fences, paths, worn ground, concrete and grass. The fence between the two sides shows in the April 2023 aerial only. In October 2025 the trees' shadow lies over it.
- State of Tennessee (TDOT), 1-foot aerial served by [TNMap](https://tnmap.tn.gov/arcgis/rest/services/BASEMAPS/IMAGERY_WEB_MERCATOR/MapServer), taken before 2022. It publishes no terms of use, so we only looked at it. It shows the same yard and the same fence between the sides. The positions of both were checked against the USDA aerials.
- Local knowledge: a fence separates the two dog areas.
- OpenStreetMap, [way 375164303](https://www.openstreetmap.org/way/375164303), edited December 30, 2026, ODbL: the outline, two entrances, six benches and two fountains. Its points were moved 1.25 m east and 0.5 m north to agree with the LiDAR.
- Community Design Center, [the Commerce Avenue entrance](https://communitydc.org/wp-content/uploads/2021/01/downtown-dog-park-1.jpg), March 30, 2018, and [the opening](https://communitydc.org/wp-content/uploads/2021/01/unnamed-1.jpg), June 2010. Rights unknown, looked at only.
- Flickr, [the gateway at Summit Hill](https://www.flickr.com/photos/77105404@N00/47943374543), May 19, 2019, CC BY-NC, looked at only.
- Downtown Knoxville, [a dog by the back fence](https://www.downtownknoxville.org/lib/image/manager/Blog_Articles/2020/Green_Parks__doodlegirlellie.jpg), 2020 or earlier, looked at only.
- City of Knoxville announcements as quoted by search engines: 4-foot decorative fence, 6-foot black vinyl chain link at the back, separate sides for large and small dogs, crushed stone trails, and solar lights from 2014.

Photographs labeled as this park by Legacy Parks and Visit Knoxville show a galvanized fence in woods beside a parking lot. They are of another park.

## Camera

| View | Aspect | Camera argument |
|---|---:|---|
| Commerce Avenue entrance, 2018 | 1280:854 | `297.914,26.516,-575.182,307.634,26.016,-577.492@0@19.5` |

Four measured corners fit within 2.7 pixels. In that view the pergola and the lamp behind it stand about 1 m further left than in the photograph. The model keeps the LiDAR positions.

## Measured

- Gateway piers 3.18 m apart, 1.69 m high, with the beam's top 3.3 m up and ends about 0.9 m past the posts. The Commerce piers are 3.3 m apart.
- Pergola 9.35 by 5.95 m and 3.05 m high. Lamps about 5.2 m high at (318.3, -579.5) and (302.8, -647). Power poles 30.5 and 29 m high.
- Low fence 1.24 m high, tall fence 1.83 m.
- Lettering, the two boards' sizes, the double top rail and the short pointed pickets are read from the photographs.

## Estimated

- Three columns on each long side of the pergola, picket spacing, bench design, fountain details, and the plants. The third lamp at (314.5, -603.7) is a white dot in the aerial.
- The fence along the south end is taken to be the low one.
- The yard behind the Commerce entrance is a triangle, as both USDA aerials show. Its two inner gates, one to each side of the park, are placed by estimate.
- The fence between the two sides runs from the yard's tip through the pergola's middle columns to the back fence. That it exists is local knowledge. From the pergola to the back fence its line follows a thin dark line in the April 2023 aerial, good to about half a meter. There it is taken to be the tall chain link, because the 2018 photograph shows a piece of tall mesh in that direction. Between the yard and the far side of the pergola, the line, the height and the picket type are estimates.
- Chain link wires are drawn 12 cm apart along the fence and 7 mm thick, where the real mesh is finer, to limit the triangles.
- All gates are drawn open so that people can walk in.

## Left out

The wires and arms of the power poles, the small print on the notice and the bag dispenser, and an object about 2.5 m high in front of the Commerce gate in the LiDAR. A listing mentions ramps and exercise stations, but no photograph places them.

The 2016 survey's wires and poles had planted five trees here. They are on the list in `pipeline/false_trees.json`. The sidewalk, grass, concrete, mulch and worn earth are the last eight ground rows in `pipeline/traced.json`.
