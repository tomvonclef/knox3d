# License

The code and the 3D modeling here are free for any use, with no conditions. The map data comes from OpenStreetMap and keeps its own license, so **credit OpenStreetMap** when you share something made with it.

## Code and 3D modeling: CC0 1.0

To the extent possible under law, the makers of this repository have waived all copyright and related rights to the code, the documentation and the 3D modeling: [CC0 1.0 Universal](LICENSES/CC0-1.0.txt). You may copy, change and sell it without asking and without credit. A link back is welcome, not required.

Much of this work was made with AI, so parts of it may never have had a copyright. CC0 works either way.

## Map data: ODbL 1.0

These hold data from OpenStreetMap, © OpenStreetMap contributors, under the [Open Database License 1.0](LICENSES/ODbL-1.0.txt):

- `gis/` and `public/data/`
- street names and road sampling coordinates in `checks/locations.json`, and the way and node identifiers in `references/`
- the map data in `pipeline/*.json` and `src/walk.js`, the shoreline (`shore`) in `src/clinch.js`, the entrances (`GATES`) in `src/garages.js`, and the path (`PATH`) in `src/busstation.js`
- mapped street names, road endpoints and crossing coordinates used to match features in `src/stripes.js`, `src/land.js`, `src/westernBridge.js`, `src/decks.js`, `src/cooper.js`, `src/coliseumLanes.js`, `src/summitBridge.js`, `src/arrows.js`, `src/medians.js`, `src/crossings.js`, `src/henleyCrossing.js`, `src/neylandMedian.js`, `src/sevierJunction.js`, `pipeline/2h_widths.py`, `pipeline/2i_crossings.py` and `pipeline/2j_driveways.py`
- the roof alignment coordinates used to match building parts in `src/roofLayouts.js`, `src/summitTowers.js`, `src/hedgeRow.js`, `src/grandGable.js`, `src/highland.js`, `src/broadwayRoof.js`, `src/flagship.js`, `src/hillStairs.js`, `src/arthurGables.js`, `src/arthurRoof.js`, `src/clarkRoof.js`, `src/dawsonRoofs.js`, `src/sherrodRoofs.js`, `src/vanStreet.js`, `src/clarkHouse.js`, `src/ageeRoof.js`, `src/twelfthRoof.js`, `src/ramseyRoof.js`, `src/oakShed.js`, `src/sherrodHill.js`, `src/middleRoof.js`, `src/stadiumHill.js`, `src/lowerDrive.js`, `src/tulipWorks.js`, `src/hiltonPlan.js`, `src/taylorPlan.js`, `src/cumberlandPlan.js` and the related building alignments in `src/mossman.js` and `src/mossmanPlaza.js`
- the bridge and footprint identifiers and map alignment in `src/heslerPlan.js`
- the old bridge alignment (`mappedLine`) and the matching start points in `src/eleventhPlan.js` and `src/campusFootbridge.js`
- the curb spots in `src/aerialSeeds.js` and the two bridge ends in `coliseumBridge` in `src/coliseumRamps.js`
- the nave outline (`outline`) in `src/firstBaptist.js`
- the two map coordinates at the start of each row of `crossings` in `src/jacksonCrossing.js`
- the Circle Drive and Muroran Drive crossing and walkway coordinates in `src/land.js` and `src/street.js`, the hillside approaches in `src/ayresHall.js`, and map alignments for the walks in `src/southCollege.js` and `src/alumni.js`
- the mapped water edges, approaches and bridge alignments in `src/krutch.js`, and the mapped lamps, rose beds, pump house and fountain outline in `src/krutchFixtures.js` and planting positions in `src/krutchTrees.js`
- the building and water outlines, roads and place names in exported blocks, including the files in `scenes/` and the converted city in the releases

You may use it for anything, including commercial work, if you:

- credit it, for example with "© OpenStreetMap contributors" and a link to <https://www.openstreetmap.org/copyright>
- share any changed version of the data that you make public under the same license

When sharing a README render from `images/`, include the same OpenStreetMap credit.

## Public domain and CC0 sources

Elevation, LiDAR and aerial photography come from USGS and USDA and are in the public domain. The ground and roof materials are CC0. [CREDITS.md](CREDITS.md) lists them all.

## What no license here covers

Real buildings, businesses and the Sunsphere may be protected by trademark or other rights of their owners. CC0 gives none of those.
