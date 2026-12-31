# G10, the North Gay row and the Convention Center

[Survey checks](../checks/roof-tiers.md) · [Rebuild the data](../pipeline/README.md#g10-north-gay-and-the-convention-center) · [Dimensions](../src/roofTiers.json)

## Evidence and coordinates

The heights come from the [2016 USGS Eastern Tennessee 3DEP survey, delivery 2](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). Use the original returns to separate adjacent levels, particularly the two lips of the parking ramp. Check class 6 against the surrounding returns and class 2 pavement. A break in the surface raster alone can be a tree or a parked vehicle.

The [USDA NAIP archive](https://planetarycomputer.microsoft.com/dataset/naip) shows roof edges, joints and changes since the flight. The tile prefix is `tn_m_3508301_ne_17_`. The items used here end in `1_20160418`, `060_20181019_20190201`, `060_20210403`, `060_20230411_20240104` and `030_20251011`. These US government surveys are public domain. The street photographs below are for visual checks only. No photograph, photograph texture, artwork, third-party model or proprietary survey has been added.

All dimensions are in metres. Subtract 247.72 from NAVD88 elevation to get model height. For a site frame `[x0,z0,a]`, the plan coordinates are `x = x0 + u cos(a) + v sin(a)` and `z = z0 − u sin(a) + v cos(a)`. Use the cameras with `node tools/photo.mjs out/roof_ 960x640`. They are comparison views. The panorama does not have a single rectilinear field of view and the other eye positions are estimates.

## Neyland Parking Garage G10

1. [Springtime on Neyland Greenway](https://commons.wikimedia.org/wiki/File:Springtime_on_Neyland_Greenway_-_panoramio.jpg), yourmanstan, 25 March 2016, CC BY-SA 3.0. Stand on the river side. Look for four open bands between concrete faces, light fittings visible in the bays and the low wall along the grass.
2. [Aerial view of Neyland Stadium](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Neyland_Stadium,_home_of_Tennessee_Volunteers.jpg), Quintin Soloviev, 24 February 2026, CC BY 4.0. Check the relationship to the stands and the length of the decks. Compare the 2018 and 2025 orthophotos at the northern turn and again at the southern end.
3. The [university building index](https://services5.arcgis.com/BXVf0KVnxj1jGako/arcgis/rest/services/UTK_Buildings/FeatureServer/9/query?f=json&geometry=-83.923630%2C35.954176&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=NAME%2CBuildingCode%2CAddress%2CShortName&returnGeometry=false) identifies G10 at 1500 Phillip Fulmer Way. The existing GIS group `b0008` also includes the connection to the arena. Its old group label does not identify this deck.

| View | GPS x, z | Aspect | Camera |
|---|---|---|---|
| G10 from Neyland Greenway | −273.33, 969.28 | 3:2 | `-273.33,8.55,969.28,-285.81,13.5,963.73@0.37@68` |
| G10 north turn | — | 3:2 | `-215.71,70,901.98,-309.21,20,952.36@0.18@49` |
| G10 footbridge | — | 3:2 | `-381.62,22.2,1004.51,-358.75,21.9,1014.61@0.28@49` |

The upper ramp falls from about 24 m to 20.5 m, then rises again toward the far end at station 240.5. The river aisle stays near 20.5 m. At the north end the two surfaces are a storey apart. The divot at the east edge, west setback, stair heads, light poles and curved cover at the bridge are separate features. The bridge deck rises from 20.26 to 20.55 m. The canopy roof is at 24.60 m. The 3.36 m floor pitch, hidden structural members, individual stalls, fixtures and rail details are approximations. The model does not provide drivable interiors.

The west approach falls gently to the bridge before the deck rises. Between local u = −16.5 and −12.5 m and v = 118.8 and 123.3 m, the 2016 survey has 67 returns from 19 to 21 m, including 63 ground returns. The median is 20.29 m. Along the approach the median in the half-metre band centred on u = −15.75 m is 20.35 m. In the band at −12.75 m it is 20.22 m, using v = 118.5 to 123.6 m. The 4 m terrain by itself falls towards the lower road too soon. The new 3.2 m apron follows the pavement across the full 5.6 m width and meets the bridge at u = −12.8 m. The small crossfall at its west edge matches the two ground heights to within 2 cm. A second row at u = −14 m reduces the crossfall before it reaches the bridge and keeps the terrain below the south corner. The joint position and thickness of the fill are estimates.

## North Gay Street at 517

4. [Gay Street’s huge historic Clayton’s Furniture building is up for grabs](https://insideofknoxville.com/2026/09/gay-streets-huge-historic-claytons-furniture-building-is-up-for-grabs/), Leslie Bateman, Inside of Knoxville, 28 September 2026. Compare the opening photograph with the evening camera. The broad light fascia, striped awning, two display bays and glazed entrance distinguish the storefront. The interior photographs and account of the lower Broadway side help explain the grade change. No open license is assumed.
5. The [Tennessee address locator](https://tnmap.tn.gov/arcgis/rest/services/LOCATORS/TN_ADDRESSPOINTS/GeocodeServer/reverseGeocode?f=json&location=-83.923525%2C35.971771&distance=95&outSR=4326) and the article identify the storefront. Only the showroom bay is attributed to 517. The larger unnamed GIS group `b0969` contains adjoining premises.

| View | GPS x, z | Aspect | Camera |
|---|---|---|---|
| 517 North Gay by day | — | 3:2 | `-201.56,35.39,-1009.32,-213.3,37.03,-1009.28@-0.13@58` |
| 517 North Gay in the evening | — | 3:2 | `-203.98,35.28,-1009.19,-213.08,36.45,-1009.45@2.84@68` |
| Broadway side of the North Gay row | — | 3:2 | `-293.27,31.25,-996.11,-275.84,35,-1013.8@-0.38@55` |

In the October 2025 orthophoto the light roof, two darker roofs and higher south roof run across the block. The north return ends short of Broadway. On the showroom bay the ridge reaches 40.36 m between eaves near 39.8 m. The next bay steps up to 42.65 m. Five groups of light patches on the south roof appear in April 2021, April 2023 and October 2025. The patches do not appear in the April 2016 view. They change the colour of that plane only. The three taller housings and nine smaller caps on that bay follow clusters of elevated survey returns. The short alley roofs reach 40.92 and 40.96 m. The points on the lower surfaces below the east projection support a recess. The extent of that recess and its supports are estimates. The display furniture, rear window and loading-door divisions, lighting, colours, cap shapes and equipment types are also estimates.

### Lettering and awning at 517

The name in script and WHOLESALE share the upper line. The wider FURNITURE starts above the pier between the two displays. The [store’s winter photograph](https://claytonfurniture.net/wp-content/uploads/2023/04/store_snow.jpg), uploaded in April 2023, shows the single descender of the y, the high crossbar of the t and the shadows below the letters. Its capture date is unknown. The opening photograph in [Inside of Knoxville, September 2026](https://insideofknoxville.com/2026/09/gay-streets-huge-historic-claytons-furniture-building-is-up-for-grabs/) shows the weathered red faces and pale edges. The view from inside the doorway in that article shows the underside of the awning, including the fine gold stripes that disappear in the shade in a street view.

The flat black offset follows the left and lower edges, including the square ends under the F. A narrow ivory line separates it from the red face. The actual shadow on the fluted metal falls in the direction of the light. Earlier versions treated the black as deep side faces and projected the lettering about 14 cm from the wall. The revised cutouts are 18 mm thick, seated 2 mm into the ribs. All the paint is on one plane 16 mm beyond their crests. These dimensions are visual estimates. The script and the first R in FURNITURE have more exposed pale patches than the first U. Sizes, wear, lighting and exact colours are approximate.

The supplied views identified features to check. Photographs are for visual comparison only. The [original outlines and wear generator](../pipeline/claytons.py) use no traced pixels, font files, downloaded artwork or photographic textures. The [lettering and displays](../src/claytons.js) stay on `north_gay_517_and_adjoining_roofs` in b0, independent of the optional painted shop signs. The sloping fabric continues into a scalloped front with striped end panels. Its 72 repeats and 48 scallops across 16.65 m approximate the visible spacing. Each repeat uses green, gold, red, green, gold and navy. The narrow gold stripes are about a centimetre wide.

The store’s winter view and Bateman’s street and interior photographs show two displays, lighter seating at the left, darker upholstery behind the second sill, lamps at different depths and a cooler entrance. The model shows one room behind both windows. A chair, sofas, tables, a few framed colour fields and the red OPEN tubes stand in for changing merchandise and fixtures. The entry has a blue frame at the back and a small chest at the side. Clear openings between the metal frames avoid transparent glass sorting over the furniture. The room ends about 4.5 m behind the façade. This is a simplified view from the street. The full floor plan and inventory are unknown.

| Detail | Aspect | Camera |
|---|---|---|
| North Gay in morning light | 17:9 | `-206.18,36.57,-1009.28,-212.78,37.31,-1009.28@4.51@69` |
| Oblique view from the south | 17:9 | `-206.97,35.21,-1004.63,-212.98,37.26,-1008.43@4.6@70` |
| Looking back from the north | 17:9 | `-206.31,35.19,-1012.76,-212.38,37.13,-1010.51@4.86@69` |
| Letter edges and scallops | 17:9 | `-209.22,36.57,-1006.84,-212.7,38.62,-1006.95@4.62@58` |
| Below the fabric | 17:9 | `-211.85,35.52,-1006.27,-211.78,36.89,-1004.76@4.53@51` |
| Paint on the F and U | 16:9 | `-209.93,38.55,-1007.19,-212.56,38.15,-1007.56@4.76@36` |
| Along the ribs | 16:9 | `-211.73,38.17,-1003.33,-212.56,38.51,-1006.69@4.67@40` |
| Second display | 16:9 | `-209.19,35.26,-1008.43,-214.09,35.18,-1009.35@.22@37` |
| Entrance | 16:9 | `-209.16,35.36,-1014.72,-214.42,35,-1014.8@.22@40` |

The street tree obscures part of WHOLESALE from across the street. Inspect the whole face by isolating the named building in Blender. The [export checks](../checks/roof-tiers.md#the-showroom-front-at-517) test the sign and window depths through the tree line.

### Raised edges and the northern setback

The strip across the north side of the showroom roof sits about 1.8 m south of the end of the display bay. Do not move the doors to line up with it. The 2016 laser returns form a narrow band near local v = −13.1. The median height of 164 returns with u between 3 and 59, v between −13.6 and −12.6 and height between 40.30 and 40.90 m is 40.47 m. Compare this separation in the 2016, 2023 and 2025 overhead views. Other raised bands cross the row at v near −77.7, −63.05, −43.5 and −28.2 m. The strip at −43.5 drifts towards the south and falls by about 22 cm from Broadway to North Gay. Two different lips at the step up to the south roof reach about 40.30 and 42.85 m. The last edge sits at about 42.76 m. Widths, metal returns and the shape of the flashing are estimates.

A broad housing spans u = 27.42 to 32.08 m. Its two sides rise from about 41.34 m at v = −8.64 and 41.35 m at v = −4.87 to a ridge of 41.84 m near v = −6.69. Its use is uncertain. The model follows the two pitches and leaves off the fans used on generic condensers.

The west edge of the short north return moves in from u = 38.7 to 40.2 at v = −63.05. It ends at v = −78.35. The 2023 and 2025 aerials show the west edge of the darker roof offset from the paler roof next to it. Compare their relative positions within each flight, since the two flights have different viewing offsets. From u = 42 to 56 the median laser height on that darker roof rises from roughly 39.8 to 40.2 m. The exposed west lip and the north cap are higher.

## Knoxville Convention Center

6. [The Sunsphere and Convention Center](https://commons.wikimedia.org/wiki/File:The_Sunsphere_and_Convention_Center_in_Downtown_Knoxville,_Tennessee.JPG), Scott Basford (Blinutne), 29 May 2008 per EXIF, CC BY-SA 3.0. Across the water, check the low park wall, brick piers, bands of glass and the position of the Sunsphere.
7. [Glazed entrance](https://commons.wikimedia.org/wiki/File:Knoxville_Convention_Center_01.jpg) and [opposite end of the glass spine](https://commons.wikimedia.org/wiki/File:Knoxville_Convention_Center.jpg), Ɱ, 16 May 2019, CC BY-SA 4.0. The existing sloping glass frontage remains distinct from the opaque roof volumes behind it. This is the Convention Center on Henley, a separate building from the Exhibition Hall on the other side of the park.

| View | GPS x, z | Aspect | Camera |
|---|---|---|---|
| Convention Center across the water | — | 3:2 | `-270.2,17.65,223.74,-226.47,25.09,169.38@-0.35@48` |
| Convention Center park wall | — | 3:2 | `-222.29,20.2,233.14,-219.9,23,191.62@-0.31@53` |
| Convention Center west roofs | — | 3:2 | `-268.23,81,191.15,-184.13,31,163.74@-0.26@64` |
| Convention Center south drop-off | — | 3:2 | `-197.57,20.24,279.07,-179.17,22.78,258.89@-0.26@51` |

The roof breaks are largely hidden from the street. Use the 2023 and 2025 vertical views for the exposed lower membrane, the two rows of taller parapets, narrow lantern, three-sided mechanical screen, equipment and grouped collectors. The survey separates the 31.70 m podium, 32.62–32.98 m east roof, 37.29–38.03 m north roof and projecting bay, and 39.12–39.54 m south roof. The taller south parapet reaches 41.40 m. The lower clipped wing falls from 29.04 to 28.61 m. The two canopy tops are 22.65 and 24.08 m above the model datum. Check the dome and lower wing in both the 2018 and 2025 images.

The old raised extrusion under the dome conflicted with its profile. A robust sphere fit on the cap gives a 5.77 m radius, centre height 32.57 m and apex near 38.34 m, with an octagonal ledge at 34.38 m. The thin top fitting rises slightly higher. The number of module divisions, collector tilt, maintenance platforms, mechanical internals, glass framing and column spacing are estimates. The masks used to rank the discrepancies cannot establish those details.

### West collector rows on the Convention Center (G10)

This grid position is at the Convention Center, separate from the G10
parking garage. Use the [11 October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236374.95,3983559.65,236446.95,3983631.65/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) for
row edges and the [11 April 2023 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236371.55,3983559.85,236443.55,3983631.85/1152x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) to check the
openings around the three service units. Both images cover 72 m.
To register the elevated roof around (−214, 159), shift the 2025 crop
1.95 m east and 35 cm south and the 2023 crop 1.45 m west and 15 cm
south. The two flights differ in glare, especially on the panels.

The 24 visible rows repeat at about 1.74 m along the wall frame.
The breaks along a row repeat at about 1.54 m. The six rows that
crossed the three housings in the old layout now clear their bases
by at least 1 m. The 150 modeled bays describe the visible pattern.
The electrical layout and panel pitch remain estimates.

The two sides of the skylight each show 22 transverse frame lines,
about 1.3 m apart. The [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
puts the pair of small covers north of it at 32.55 and 32.57 m
in scene coordinates. The upper hall unit has a flat lid near
38.97 m. South of the high room, the narrow cabinet at (−63, 61.77)
in roof coordinates reaches 33.63 m. The darker equipment to its east
has mixed returns and is shown as a simple duct. The small conduit
runs and roof seams are omitted. See `test/roofTiers.test.js` for
the clearance, surface raster and triangle checks.
