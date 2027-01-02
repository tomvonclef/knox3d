# Plan and sources

Part of [Model a new city](README.md). Next: [First run](first-run.md).

## Decide these first

Everything here is cheap on the first day and expensive later, because all other data is stored in these units.

| Decision | Knoxville | What to think about |
|---|---|---|
| Area | A square of 2,048 m | Start with the part that people will walk. A power of two keeps grids, tiles and textures simple. |
| Apron | The survey is gridded 64 m past the edge, and a ring to 1,216 m is measured at 8 m | Filters and bridges need data beyond the edge. Take more than you draw. |
| Far land | Coarse land to 4 km, a horizon to 85 km | It hides the edge. Its inner row must use the city's own edge points. |
| Frame | UTM zone 17N (NAD83), moved so that the center is 0, 0 | Use one projected frame in meters for the whole city |
| Up | `y = 0` at the river's surface, 247.72 m NAVD88 | Write down the datum. GPS heights use another one. |
| Ground heights | One every 4 m | Too coarse for walls. See below. |
| Ground kinds | 1 m, with edges at 0.5 m | Curbs measured from half-meter pixels come out wavy. Take curbs from the street outlines. |
| Blocks for export | 256 m, some 128 m | Keep texture density equal across blocks, or streets blur at a line |
| Style of the master | Full detail. Budgets apply to exports. | If you cut detail in the master, you can't get it back |

### Height grid spacing

The 4 m grid is the decision that cost the most here. It keeps the file small (513 × 513 heights) and is fine for lawns and hills. It can't hold a wall, a bank beside a lane, or two levels at one place.

*Advice:* don't simply choose a finer grid. At 1 m the ground has sixteen times as many points and a wall is still a slope 1 m wide. Keep a coarse grid for open ground. Draw streets, track beds, walls, courts and shores as surfaces of their own, with their own heights, from the start. [Streets and ground](streets-and-ground.md) shows how.

Also decide how many heights one place can have. You need at least three answers, and Knoxville has a function for each: bare ground, the top of whatever is there, and where a person walks. Stacked roads need the height of each road.

### The frame

- Pick the UTM zone of the city or its state plane system, in meters. Move the origin to the center so that numbers stay small. 32-bit floats lose precision far from zero.
- Choose the axes once. Here `x` is east, `y` is up and `z` is **south**, which suits three.js. Row 0 of every raster is the north edge, so `row = (z + half) / size`.
- Grid north isn't true north. Here it is 1.72° off. Apply this to every compass bearing from a photograph.
- Write down one known landmark in degrees and in map units, and test your conversion against it. [Map coordinates](../../AGENTS.md#map-coordinates) is an example to copy.
- Test points exactly on, just inside and just outside all four edges. Truncating a negative fraction toward zero once made points just outside the west and north edges count as inside.

### Quality to aim for

Say which distance the model must survive. Here it is a person standing on the sidewalk. This is what open data with moderate hand work reached, from runs of [the audit](../../tools/audit/README.md) at the end of December 2026. The figures are rounded notes from those runs. The stored scores use other measures.

| Measure | Result |
|---|---|
| Building position, against independent outlines | median 0.38 m, 90% within 1.5 m |
| Building height, against the survey used to build it | median error 0.36 m, 94% within 2 m |
| Open ground, against the survey used to build it | median 0.05 m, 95% within 1 m |
| Street height along the middle, against the survey | 96% within 0.25 m |

The last row looked excellent while several lanes beside walls were meters off. A score along the centerline says nothing about the edges. See [Scores that flatter](checks.md#scores-that-flatter).

### Budgets

Set numbers for a street-level view (here under 340 draw calls and 5 million triangles), for peak memory on a phone and for the total download. Static hosts have limits: GitHub Pages allows a published site of 1 GB. Write the size into the release check from the start. See [Performance and export](performance.md).

## Data sources

### In the United States

| Source | Gives you | Get it from | License |
|---|---|---|---|
| OpenStreetMap | Streets, lanes, outlines, tags, crossings, rails, water, tunnels | [Overpass](https://overpass-api.de/) with a fixed `date` | ODbL: credit and share-alike |
| USGS 3DEP lidar | Ground, roofs, bridge decks, trees | [Planetary Computer](https://planetarycomputer.microsoft.com/dataset/3dep-lidar-copc), [National Map](https://apps.nationalmap.gov/downloader/), [AWS](https://registry.opendata.aws/usgs-lidar/) | Public domain |
| USDA NAIP aerials | Surfaces, roofs, paint, cars. Four bands, with near infrared. | [Planetary Computer](https://planetarycomputer.microsoft.com/dataset/naip), EarthExplorer | Public domain |
| National Bridge Inventory | Spans, widths, year built | [FHWA](https://www.fhwa.dot.gov/bridge/nbi.cfm) | Federal data |
| Microsoft building outlines | A second opinion on outlines | [GitHub](https://github.com/microsoft/GlobalMLBuildingFootprints) | [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/) since March 2026, ODbL before. The older US-only repository is still ODbL. |
| USA Structures (FEMA, ORNL) | A second opinion on outlines | [FEMA](https://gis-fema.hub.arcgis.com/pages/usa-structures) | Check its terms |
| Terrain tiles | Far hills and the horizon | [AWS](https://registry.opendata.aws/terrain-tiles/) | Mixed public sources. [Credits are required](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). |
| USGS imagery service | A quick color picture of the land around the city | [National Map](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer) | Public domain |
| City, county and state GIS, state DOT plans | Curbs, parcels, zoning cases, lane drawings | Each office's portal | Varies. Many are "free to view" only. |

**What Knoxville's map data is made from:** OpenStreetMap, the lidar and the NAIP aerials, for the city itself. The land outside the square also uses the terrain tiles, for far hills and the horizon, and USGS's imagery service, to tell woods, grass and built-up land apart. The picture isn't kept. See [`3_surround.py`](../../pipeline/3_surround.py). So the terrain tiles need their credit even in the finished model.

**What only checked it:** the bridge inventory and both sets of building outlines. Keep it that way for anything you don't want to inherit a license from. Look at a license again each time you download: Microsoft's changed in 2026.

### Elsewhere

This hasn't been tried here. OpenStreetMap and the terrain tiles cover the world. Many countries publish their own lidar and aerials. For example, England's [National LIDAR Programme](https://environment.data.gov.uk/survey) uses the Open Government Licence, and [Canada's](https://registry.opendata.aws/canelevation-pointcloud/) point clouds use the Open Government Licence – Canada. [OpenTopography](https://opentopography.org/) lists many others. Look for your national mapping agency's portal, then your region's and city's. Before you download, check four things: the license, the flight date, the points per square meter, and whether ground and bridges are classified.

Without lidar you can still use a public elevation model for the land. Building heights then come from tags, shadows and photographs, and most of them are estimates.

### Find the tiles for a place

This lists the lidar and NAIP tiles over a box. It needs no account. It returns 100 results per collection at most and doesn't say so. If you get exactly 100, search smaller boxes.

```python
import json, urllib.request
box = [-83.9330, 35.9524, -83.9080, 35.9730]                 # west, south, east, north
for c in ('3dep-lidar-copc', 'naip'):
    q = json.dumps({'collections': [c], 'bbox': box, 'limit': 100}).encode()
    r = urllib.request.Request('https://planetarycomputer.microsoft.com/api/stac/v1/search', q, {'Content-Type': 'application/json'})
    for f in json.load(urllib.request.urlopen(r))['features']:
        p = f['properties']; print(c, f['id'], p.get('datetime') or p.get('start_datetime'), p.get('gsd', ''))
```

[`00_fetch.py`](../../tools/audit/scripts/00_fetch.py) then downloads them: six lidar tiles, a window of each aerial, two dates of OpenStreetMap and both sets of check outlines. It is the best single file to adapt. [What is tied to Knoxville](first-run.md#what-is-tied-to-knoxville) lists what to change in it.

### Lidar: check projection, units and date

- **Projection and units.** Planetary Computer's tiles were converted to UTM meters. Tiles from the National Map or AWS may use another projection, or feet. Read both from the file's header. `1_lidar.py` converts nothing: it takes the frame's own meters for granted. Feet put heights outside its limits, and the points vanish without a message.
- **Newer surveys.** Planetary Computer lists lidar only up to January 2022. Look in the National Map for a later one before you settle for an old survey.
- **Compressed tiles** (`.laz`) need the `lazrs` package next to `laspy`. [`requirements.txt`](../../tools/audit/requirements.txt) has both.

Tips:

- **Ask for OpenStreetMap at a fixed date.** In Overpass, `[date:"2026-12-22T00:00:00Z"]` gives the same map every time. Without it each rebuild mixes other people's edits with your change. Get the relations too, since large buildings, rivers and parks are often relations.
- **Read only a window of an aerial.** `rasterio` opens the remote file through `/vsicurl/` and reads the part that you need.
- **Don't trust the date in a tile's listing.** The Knoxville lidar tiles say January 1, 2017, and the survey was flown in 2016. Look up the project's report for the flight dates, and whether leaves were on the trees.
- **Take every year of aerials.** Several years show what was built, torn down, felled or only in shade. Knoxville uses 2016, 2018, 2021, 2023 and 2025.
- **Take the raw points, not only the finished elevation model.** Roofs, decks, walls and anything narrow need them.

### What each source gets wrong

| Source | Typical fault | Guard |
|---|---|---|
| OpenStreetMap | Outlines locally 0.9 to 2.3 m off, a bridge line 5 m beside the bridge, missing widths and lanes, demolished buildings, aisles drawn through a newer building, `building=construction` | Lay it over the aerial. Set walls and decks by raw points. |
| Lidar | Old. Bridge decks classed as ground, no ground under decks or in water, wires over trees, stray echoes. | [Ground under bridges](streets-and-ground.md#ground-under-bridges), [trees](buildings-and-photos.md#trees) |
| Aerials | Tall things lean, low sun tints the shade, shade looks like lawn, 30 cm pixels | Straighten with the height model and compare years |
| Check outlines | Made by software from other dates | Use them for lists of places to look at, never as truth |
| Plans and drawings | Show what was intended | Good for dimensions. Photographs decide what was built. |

Lay one building that you trust over each source and note its offset before you blame the model.

## Photographs

Photographs give what lidar and aerials can't: fronts, windows, materials, signs, night lights and what stands below a deck.

| Place | Notes |
|---|---|
| [Wikimedia Commons](https://commons.wikimedia.org/) | Best first stop. Each file names its author, date and license, often with coordinates. |
| [Flickr](https://www.flickr.com/search/?license=4%2C5%2C9%2C10) | Filter by license. Many photographs are "all rights reserved". |
| [Mapillary](https://www.mapillary.com/), [KartaView](https://kartaview.org/) | Street-level sequences, generally CC BY-SA. Check each service's terms too. |
| [Panoramax](https://panoramax.fr/) | Street-level, open. The license depends on the server and the picture. |
| [Library of Congress](https://www.loc.gov/pictures/), state and city archives | Older buildings. Each item has its own rights statement. |
| Your own | The best there is. Keep the original files, which hold the position, lens and time. |

- **Search by every name.** Use the current name, old names, the two streets at the corner and the neighbors. One campus building was rebuilt from above, and street photographs found later forced a new front, entrance, stair and terrace.
- **Record the date, author, license and link of each picture that you use.** Shopfronts, sculptures and planting change. Owners and event organizers often post dated pages.
- **Look, measure and write down. Don't copy.** No photograph, or part of one, goes into the repository. Store links, camera positions and measurements. [`references/`](../../references/README.md) shows one way to keep them.
- **A picture's own copyright line decides,** not the site where you found it. A photograph without an open license can tell you that something is wrong. It can't be the source for the repair.
- `node tools/spot.mjs --inspect` shows how to ask Commons and Panoramax for pictures near a point.

### Why not Google Maps or Street View

Google's [terms](https://www.google.com/help/terms_maps/) forbid copying the content, downloading it in bulk, building a product on it, and using it to make a similar map dataset. A model traced or measured from it can't be given away as open data. Don't use it for a quick look either. Nobody can later prove which of your numbers came from it. The same goes for other commercial maps, aerials and 3D city tiles unless their terms clearly allow it.

## Licenses

This is how this project handles them. It isn't legal advice.

| Material | What it asks of you | What we do |
|---|---|---|
| Public domain (USGS, USDA) | Nothing. A credit is polite. | Credit with project and year |
| CC0 | Nothing | Credit anyway. Use it for scanned materials. |
| ODbL (OpenStreetMap) | Credit. A database made from it, if published, must be ODbL too. A picture or render made from it needs the credit, but not the same license. | All map data is ODbL, in files of its own |
| CC BY, CC BY-SA | Credit, and for SA the same license on adaptations | Look only. Nothing of the picture is copied. |
| MIT, Apache 2.0 code | Keep the notice | Put the license in `LICENSES/` |
| Murals, sculptures, logos | They belong to their artists and owners | Left out of CC0, with the artist named |

- **Split code from map data on the first day.** Here code and modeling are CC0, and everything derived from OpenStreetMap is ODbL. List every file that holds OpenStreetMap data, *including generated code* such as a file of walking decks.
- **Show the credit.** The viewer shows "Map data © OpenStreetMap contributors" for at least five seconds at startup and then keeps a Credits link. A test keeps it there.
- **Keep real signs in the master** and name their owners. If a game needs other signs, replace them in the game. Offer a switch that leaves a mark blank.
- **Anything that you export carries the same credits.** Old exported files keep the license text that they were made with, so check them after you change it.

[`LICENSE.md`](../../LICENSE.md) and [`CREDITS.md`](../../CREDITS.md) are examples to copy.
