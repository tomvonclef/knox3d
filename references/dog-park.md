# PetSafe Downtown Dog Park

The fenced acre between South Central Street, Summit Hill Drive and the creek, built in `src/dogPark.js`. The city opened it in June 2010. We found no report of a rebuilding since, so the layout is that of October 2025 and the looks are those of 2018 and 2019.

## Sources

- USGS 3DEP LiDAR, 2016, public domain: the piers, gateway beam, pergola roof, lamp posts, one fountain, and the steel power poles.
- USDA NAIP aerials of April 2023 and October 11, 2025, public domain, 0.5 m of error or less against the LiDAR: fences, paths, worn ground, concrete and grass.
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
- Both gates from the Commerce yard, one to each side. The fence between the sides is built as far as the pergola. What closes it beyond is not visible in any source, so in the model the two sides meet behind the pergola.
- All gates are drawn open so that people can walk in.

## Left out

The wires and arms of the power poles, the small print on the notice and the bag dispenser, a scrap of tall mesh beside the fountain in 2018, and an object about 2.5 m high in front of the Commerce gate in the LiDAR. A listing mentions ramps and exercise stations, but no photograph places them.

The 2016 survey's wires and poles had planted five trees here. They are on the list in `pipeline/false_trees.json`. The sidewalk, grass, concrete and mulch are the last seven ground rows in `pipeline/traced.json`.
