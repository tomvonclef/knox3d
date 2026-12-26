# Code architecture

Overview of the shared systems, visibility culling, terrain, export pipeline and converter in Knox3D. For per-landmark implementation notes, see [Downtown and Old City landmarks](landmarks-downtown.md) and [Park, campus and riverfront landmarks](landmarks-park-and-campus.md).

## Core modules

- `src/world.js` reads the map data and answers for heights. It also levels the ground under James White Parkway at the north edge to the LiDAR beside the decks (the walk grid, top surface and parked cars follow it; run `node tools/gis.mjs` after changing it) and keeps vertical drops out of bridge interpolation.
- `src/view.js` holds the renderer, sky, sun, shadows and picture finish.
- `src/common.js` holds the mesh builder and shared surface shaders. Brick patterns 26–28 are shared with the block exporter; keep the small-face thresholds in `tools/bake.js` in sync with any new courses. Material 24 draws basket weave in local XZ.
- `src/viewer.js` is the browser version. `tools/` opens the same page with `?view=` to photograph and export it.
- `src/surveyMap.js` keeps navigation overlays in city meters. Reuse the site outlines and paint callbacks, check them against the base map at two meters per pixel and run `node --test test/surveyMap.test.js`.

## Ground, streets, trees and scenery

- `src/land.js` draws the ground from the maps in `public/data`: real edges between road, lot, sidewalk and lawn (`kerb.webp` holds the distance to the road's edge, `land.webp` those to lots and lawns), scanned materials, slab joints, tar, patches, lane paint and parking stalls. Bit 512 suppresses parking bays on the Clinch drive and deck; keep the bridge flag (256) intact.
- `src/scenery.js` builds street objects. Keep seeded car type and tint draws ahead of any local substitution or omission.
- `src/cars.js` places parked cars (bodies lofted in `src/carbody.js`, each in a common paint picked by how light the car is in the aerial photo, or by its color where the photo shows one; `part` shortens and slides any two that would run into each other).
- `src/outskirts.js` builds everything past the edge of the detailed map.
- `src/decks.js` works out the bridge decks: where two join they narrow to meet, no railing crosses a road, and none stands where the ground is as high as the deck.
- `src/facade.js` decides which walls face a street and paints every wall; its `KNOWN` table holds the buildings matched to reference photographs.
- `src/garages.js` builds the walls, stair towers and dim insides of the parking garages. Its list has a row of measures for each one, set out along the downtown grid; one without a row gets a mix picked by its place. `src/city.js` draws their decks, which can come in pieces with ramps between them (`ramps` in `traced.json`, the ninth item of a part in `city.dat`). Garage lights run the length of a wall once per visible floor, including levels that first appear on the downhill section.
- `src/trees.js` builds a near and a far form of each tree in `grow`. Every fourth spray in a broad crown is large, dark and close to the middle, which closes the crown without many triangles. The far form has one plain trunk. Colors follow summer photographs: about one in ten of the crowns the October aerial caught turning keeps its autumn color. Make color changes after existing random draws, and compare both forms from the same camera. Use `W.outAt` for trunks beyond the detailed map along Neyland Drive, and keep the waterline in `pipeline/1d_rim.py` and `pipeline/3_surround.py` aligned at z = 1216 m. Reject submerged bank shrubs only after their random draws.
- `src/signs.js` paints lettering for individually modeled buildings on canvases that the block exporter can keep. Use `signArrow` for traffic and wayfinding arrows, keeping the current fill color and supplying canvas coordinates.
- `src/street.js`: `roadIndex().mappedEdge` preserves the sequence of generated posts around the city; use `edge` to check clearances after applying surveyed sidewalks.
- `src/walk.js` lists the footbridge decks and fences that the baked data leaves out, for walking on and bumping into; `node pipeline/2g_walk.mjs` writes it.
- `pipeline/parking.py` corrects five vehicle positions and supplies the `omit` list in `cars.dat`. `W.parkingArtifact(x, z)` takes map meters; use it after assigning cars and tents so a rejected detection cannot change the seeded choices for other spots.
- Wrap any custom rooftop AC unit in `G.roofUnit(() => { ... })` so games can find its vertices. Keep shared supports and ducts outside the range. In `src/roofs.js`, mark the corresponding tiled prototypes and give each one a shadow stamp.

## Visibility and occlusion culling

- In `src/city.js`, record `facadeWalls` only for the full opaque exterior quads of untransformed city tiles. Preserve the winding. `src/facadeVisibility.js` uses overlapping projected spans and rejects back faces, gaps and near-clipped quads. Compare both directions on Cumberland at C12 with the facade test disabled when modifying it, and keep wall fade off for views using this test.
- The viewer uses `src/visibility.js` to skip static meshes completely hidden by large opaque walls. Give a building mesh `userData.solidWalls` rows of `[x, z, x, z, bottom, top]` in its own frame, using only continuous opaque spans. Check both sides and grazing views, and compare with the callbacks disabled to catch missing shadows.
  - The shadow check extends the camera frustum toward the sun. Keep the two-meter margin for the normal bias and shadow filter, including for grazing sun angles. When one end is behind the near plane, only the remaining full-height span can hide anything. Keep at least 20 cm of clearance.
  - Benchmarks: for a grazing view by JFG (`118,24.48,-754,129,24.28,-741@.1@60`) at 480 × 320, the two visibility checks together reduced draws from 403 to 237 with identical pixels. At low quality with parked cars, the museum entrance view (732 × 441) fell from 372 to 252 draws with identical pixels. For a doorway check (`-451.34,29,26.02,-439,30.2,20.5@0@50`), draws fell from 374 to 170 with matching pixels at 1280 × 854 (at 630 × 420, 23 pixels changed where the distant Church and Henley flats showed through the marble at the right edge).

## Exporting, streaming and pipeline

- Give a new building or set piece a `.name` when you add its mesh. The exporter uses it for the node and keeps anything named and under 260 m whole in one block. Parent each sign face to its named building or sign group so it follows the owner into that block. If a landmark straddles the outer edge of the exported map, set `mesh.userData.exportAnchor` to an interior `[x, z]` point in the desired block, as for Sterchi Lofts in c1.
- In `tools/bake.js`, clip elevated ribbons to deck triangles with `tools/deckPaint.js` and pass the atlas axes to `weldBaked` in `tools/tangents.js`. Check bridge paint from above. Validate Southern Station trim for zero normals after changes to the tangent frames. `--cars` uses `tools/parked.js` to settle the city-wide parking layout before assigning each center to one block.
- `tools/bake.js` uses `material.userData.bakeTop` for the seating and turf at Neyland. Only use it when a vertical line hits the surface once. The field's UVs preserve its local coordinates in meters after the exporter applies the world transform. Check the checkerboards in both the browser and an exported GLB.
- `tools/water.js` clips pond triangles to each block and cuts the river out of the exported terrain at the viewer's water level. Keep ripple coordinates in map meters before shifting the mesh to the block center. Check both the a3/a4 and a4/b4 seams.
- `tools/canopies.js` uses the crossing's local frame for the screen texture. Keep the transparent sheets parented to the opaque crossover so they export together.
- `tools/city/` converts exported blocks for games that stream them ([Exporting and streaming](exporting.md#stream-the-city-in-babylon-lite)). `src/blockTextures.js` holds the texture layout for both the converter and the games. BikeKnox and Sunsphere Explorer fetch the result with `src/downloadCity.js`, so keep the manifest's fields working for both. After changing the converter, build b3 and check that the Sunsphere still comes out as its own last parts.
- [`pipeline/README.md`](../pipeline/README.md) covers how the map data is made. After running `2_city.py`, run `node tools/gis.mjs` too, and check that no building changed its number: the scenes carry the same ones.
