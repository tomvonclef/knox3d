# License

The code and the 3D modeling here are free for any use, with no conditions. The map data comes from OpenStreetMap and keeps its own license, so **credit OpenStreetMap** when you share something made with it. The [murals, sculptures, logos and signs](#artwork-logos-and-signs-not-ours-to-license) that the model shows belong to other people, and a few lines of [borrowed code](#borrowed-code) keep their own licenses.

## Code and 3D modeling: CC0 1.0

To the extent possible under law, the makers of this repository have waived all copyright and related rights to the code, the documentation and the 3D modeling: [CC0 1.0 Universal](LICENSES/CC0-1.0.txt). You may copy, change and sell it without asking and without credit. A link back is welcome, not required. This doesn't cover the artwork, logos and signs or the borrowed code described below.

Much of this work was made with AI, so parts of it may never have had a copyright. CC0 works either way.

## Artwork, logos and signs: not ours to license

The model shows real murals, window paintings, sculptures, logos and signs. We drew them in code from photographs and keep them faithful to the real ones, but the designs belong to their artists and owners. We leave them out of CC0 wherever they appear: in the code that draws them, the exported models and the renders. This repository records no permission from their owners.

Before you publish or sell something that shows them, get permission, replace them, leave them out, or make sure that the law where you are allows your use. [CREDITS.md](CREDITS.md#artwork-shown-in-the-model) names the artists we know of.

| Artwork | Where it is drawn |
|---|---|
| Curtis Glover’s mural by the tracks on South Central Street | `src/centralMural.js`, mesh `central_cyclist_mural` |
| Painted stairs at Jackson Terminal | `src/gayStair.js` |
| Wall paintings at Boyd's Jig & Reel | `wallPaint` in `src/centralWest.js`, mesh `jackson_painted_panels` |
| Window paintings at Boyd's Jig & Reel | `src/centralWest.js`, mesh `pub_window_paint` |
| Holiday window paintings on Jackson and Central | `src/jacksonCourt.js`, meshes `jackson_winter_windows` and `central_holiday_window` |
| Melting Pot, Fitness Studio One, FROZEN COCKTAILS, Coca-Cola and the flags at Central and the tracks | `src/tracksSigns.js`, mesh `central_track_signs`, and `cokeSign` in `src/depotLogos.js`, mesh `coca_cola_wall_sign` |
| Krutch Park sculptures, as plain stand-ins | `src/krutchArt.js`, and `src/krutchFixtures.js` for the Rotary Centennial Sculpture, both in mesh `krutch_park` |
| Pilot, SEC, First Horizon, Food City, Yee-Haw Brewing, Ole Smoky and University of Tennessee marks at Neyland Stadium | `src/neylandField.js`, mesh `neyland_field`, and `src/neyland.js`, meshes `neyland_south_board`, `neyland_north_terrace` and `neyland_bowl`. The converted city leaves out Pilot’s |
| PetSafe banner and seal at the Downtown Dog Park | `gatewayArt` in `src/dogPark.js`, mesh `dog_park_gateway_signs` |
| Business names, logos and sign designs | the individually modeled landmarks throughout `src/` |

Exported models carry a short form of this notice. The files in `scenes/` are older, and theirs says only "Modelling: CC0 1.0". The exception applies to them too.

## Borrowed code

These parts are under the licenses of the projects they come from. Keep their notices when you share them:

- the ACES tone curve (`aces`) in `src/view.js`, from [BakingLab](https://github.com/TheRealMJP/BakingLab): [MIT License](LICENSES/BakingLab-MIT.txt)
- the lines of [MegameshCLI](https://github.com/CedricGuillemet/MegameshCLI) that `tools/city/street-detail.patch` quotes and changes: [Apache License 2.0](LICENSES/Apache-2.0.txt)
- the lines of [meshoptimizer](https://github.com/zeux/meshoptimizer) that the same patch quotes and changes: [MIT License](LICENSES/meshoptimizer-MIT.txt)

## Map data: ODbL 1.0

These hold data from OpenStreetMap, © OpenStreetMap contributors, under the [Open Database License 1.0](LICENSES/ODbL-1.0.txt):

- `gis/` and `public/data/`
- street, building and bridge names and building numbers in `tools/audit/baseline/`
- street names and road sampling coordinates in `checks/locations.json`, and the way and node identifiers in `references/`
- the map data in `pipeline/*.json` and `src/walk.js`, the shoreline (`shore`) in `src/clinch.js`, the entrances (`GATES`) in `src/garages.js`, and the path (`PATH`) in `src/busstation.js`
- mapped street names, road endpoints and crossing coordinates used to match features in `src/stripes.js`, `src/curbs.js`, `src/yellowJoins.js`, `src/henleyTunnels.js`, `src/driveways.js`, `src/highlandCurbs.js`, `src/highlandCurbs.json`, `src/land.js`, `src/mimosaRoad.js`, `src/nelsonRefuge.js`, `src/locustApproach.json`, `src/locustApproach.js`, `src/westernBridge.js`, `src/parkwayRamp.js`, `src/i40.js`, `src/grandRamps.js`, `src/circlePark.js`, `src/estabrook.js`, `src/decks.js`, `src/cooper.js`, `src/coliseumLanes.js`, `src/summitBridge.js`, `src/arrows.js`, `src/medians.js`, `src/crossings.js`, `src/henleyCrossing.js`, `src/neylandMedian.js`, `src/sevierJunction.js`, `pipeline/2h_widths.py`, `pipeline/2i_crossings.py` and `pipeline/2j_driveways.py`
- the mapped storage tank identifiers in `src/jonesTanks.js`
- the pier identifiers and alignment in `src/landingDock.js`, `src/neylandLanding.js` and `src/southSlips.js`
- the curb stations at the ends of `src/cooperNorth.json`, `src/forkPavement.json`, `src/callawayApron.json` and `src/walnutMouth.json` and the ends of lane markings in `src/parkwayBend.js`, `src/blackstockFork.js` and `src/callawayRamp.js` that join the mapped streets
- the roof alignment coordinates used to match building parts in `src/roofLayouts.js`, `src/blountCourt.js`, `src/eleventhGables.js`, `src/hallCourt.js`, `src/hillBroadwayRoof.js`, `src/landingResidence.js`, `src/mainGarage.js`, `src/promenade.js`, `src/marketCornerRoof.js`, `src/mimosaRoof.js`, `src/walnutClinchRoof.js`, `src/fairRailRoof.js`, `src/cooperWarehouse.js`, `src/commerceRoof.js`, `src/broadwayWing.js`, `src/fairBend.js`, `src/cooperRoof.js`, `src/summitTowers.js`, `src/hedgeRow.js`, `src/grandGable.js`, `src/marinaRoof.js`, `src/riverboatLanding.js`, `src/highland.js`, `src/broadwayRoof.js`, `src/flagship.js`, `src/hillStairs.js`, `src/arthurGables.js`, `src/arthurRoof.js`, `src/clarkRoof.js`, `src/dawsonRoofs.js`, `src/sherrodRoofs.js`, `src/vanStreet.js`, `src/clarkHouse.js`, `src/ageeRoof.js`, `src/ageeGables.js`, `src/clinchHouse.js`, `src/laurelHip.js`, `src/twelfthRoof.js`, `src/ramseyRoof.js`, `src/oakShed.js`, `src/sherrodHill.js`, `src/middleRoof.js`, `src/southCentralRoof.js`, `src/jonesHall.js`, `src/textiles.js`, `src/ticklePlant.js`, `src/wallAvenueRoof.js`, `src/fairDepotRoof.js`, `src/stadiumHill.js`, `src/lowerDrive.js`, `src/tulipWorks.js`, `src/hiltonPlan.js`, `src/taylorPlan.js`, `src/cumberlandPlan.js` and the related building alignments in `src/mossman.js` and `src/mossmanPlaza.js`
- the bridge and footprint identifiers and map alignment in `src/heslerPlan.js`
- the old bridge alignment (`mappedLine`) and the matching start points in `src/eleventhPlan.js` and `src/campusFootbridge.js`
- the ramp identifiers in `src/blackstockSpans.js` and the joins to mapped pavement in `src/interstateApron.json` and `src/interstateSign.js`
- the street name, bridge ends and footway start points in `src/henleyAlignment.js`
- the curb spots in `src/aerialSeeds.js` and the two bridge ends in `coliseumBridge` in `src/coliseumRamps.js`
- the nave outline (`outline`) in `src/firstBaptist.js`
- the two map coordinates at the start of each row of `crossings` in `src/jacksonCrossing.js`
- the four James White Parkway lamp positions and the Circle Drive and Muroran Drive crossing and walkway coordinates in `src/land.js` and `src/street.js`, the hillside approaches in `src/ayresHall.js`, and map alignments for the walks in `src/southCollege.js` and `src/alumni.js`
- the mapped water edges, round landing, approaches and bridge alignments in `src/krutch.js`, and the mapped lamps, rose beds, pump house and fountain outline in `src/krutchFixtures.js` and planting positions in `src/krutchTrees.js`
- the building and water outlines, roads and place names in exported blocks, including the files in `scenes/` and the converted city in the releases

You may use it for anything, including commercial work, if you:

- credit it, for example with "© OpenStreetMap contributors" and a link to <https://www.openstreetmap.org/copyright>
- share any changed version of the data that you make public under the same license

A viewer or a game doesn't need the credit on every screen. Show it at startup, long enough to read, and keep it with its link on a credits page that is easy to find. The OpenStreetMap Foundation's [Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) let an interactive map hide it after five seconds. Knox3D's own [viewer](index.html) and [credits page](credits.html) work this way.

When sharing a README render from `images/`, include the same OpenStreetMap credit.

## Public domain and CC0 sources

Elevation, LiDAR and aerial photography come from USGS and USDA and are in the public domain. The ground and roof materials are CC0. [CREDITS.md](CREDITS.md) lists them all.

## What no license here covers

Real buildings, businesses and the Sunsphere may be protected by trademark or other rights of their owners. CC0 gives none of those. The same goes for the [artwork, logos and signs](#artwork-logos-and-signs-not-ours-to-license) above.
