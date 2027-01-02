# Code architecture

Overview of the shared systems, visibility culling, terrain, export pipeline and converter in Knox3D. For per-landmark implementation notes, see [Downtown and Old City landmarks](landmarks-downtown.md) and [Park, campus and riverfront landmarks](landmarks-park-and-campus.md).

## Guides by topic

Read the one for the files you touch.

| File | Covers |
|---|---|
| [Ground, streets, trees and scenery](architecture/ground-and-scenery.md) | What each file in `src/` does for terrain, pavement, lane lines, street furniture, cars, trees, signs, garages and roofs, and how the shaders are recorded for games |
| [Light, geometry buffers and visibility](architecture/light-and-visibility.md) | Seasons, overcast light and window reflections; geometry buffers; visibility and occlusion culling (`solidWalls`, `facadeWalls`) |
| [Exporting, streaming and pipeline code](architecture/exporting.md) | Names and anchors for new meshes, `tools/bake.js`, water, canopies and the converter in `tools/city/` |

## Core modules

- `src/world.js` reads the map data and answers for heights. It also levels the ground under James White Parkway at the north edge to the LiDAR beside the decks (the walk grid, top surface and parked cars follow it; run `node tools/gis.mjs` after changing it) and keeps vertical drops out of bridge interpolation.
- `sampleTriGrid` in `src/world.js` reads a height from a square grid on the same two triangles per cell that the ground is drawn with. `groundAt`, `rimAt`, `farAt` and the bank grading all use it, so that heights agree with the drawn ground. Points past the grid's last row take that row's own height.
- `src/geom2d.js` tells whether a point lies inside an outline: `pointInDecimeterRing` for the flat rings of `city.dat`, in decimeters, and `pointInPolygon` for lists of `[x, z]` in meters. It imports nothing, so plans, map data and tools can share it. Use it in place of another copy of the test.
- `src/view.js` holds the renderer, sky, sun, shadows and picture finish. The ambient occlusion pass runs at half size, so it moves each sample to the middle of a depth pixel first. Without that, rounding draws bands across shaded walls.
- `src/common.js` holds the mesh builder and shared surface shaders. Brick patterns 26–28 are shared with the block exporter; keep the small-face thresholds in `tools/bake.js` in sync with any new courses. Material 24 draws basket weave in local XZ.
- `src/viewer.js` is the browser version. `tools/` opens the same page with `?view=` to photograph and export it.
- `src/surveyMap.js` keeps navigation overlays in city meters. Reuse the site outlines and paint callbacks, check them against the base map at two meters per pixel and run `node --test test/surveyMap.test.js`.
