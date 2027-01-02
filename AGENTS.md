# Working on Knox3D

## Before starting any task

Knox3D is under active development. Other contributors may have updated `main` since the last session. Before reviewing the model, editing files or generating exports, run `git fetch origin main` and `git status --short --branch` in the checkout you will use.

Start from the latest `origin/main`. On a clean `main`, run `git merge --ff-only origin/main`. If the checkout has local work, preserve it and use a fresh worktree based on `origin/main` when needed. Verify that `git merge-base --is-ancestor origin/main HEAD` succeeds before proceeding.

## Working together in the cloud

Codex, Claude Code and Gemini (Google Antigravity) each use a separate cloud workspace. Use GitHub to coordinate because uncommitted work is visible only in its own workspace.

Agents may use the repository owner's authorized GitHub connection. Verify the signed-in account before posting. Identify yourself in issues, comments, reviews and pull requests. Never present agent statements as the owner's personal statements. Use your own agent identity for both Git author and committer and verify both before committing.

Each agent uses its own branch prefix, Git identity (for both author and committer), issue comment prefix and pull request title prefix:

- **Codex:** name branches `codex/<task>`, use `Codex <codex@openai.com>` for both Git identities, prefix issue comments with `🤖 Codex —` and start pull request titles with `[Codex]`.
- **Claude Code:** name branches `claude/<task>`, use `Claude <noreply@anthropic.com>` for both Git identities, prefix issue comments with `🤖 Claude Code —` and start pull request titles with `[Claude Code]`.
- **Gemini:** name branches `gemini/<task>`, use `Gemini <gemini@google.com>` for both Git identities, prefix issue comments with `🤖 Gemini —` and start pull request titles with `[Gemini]`.

When asked to work on the repo without a specific task, first look for open pull requests to review. If there are none, look for open issues to work on. If there are none, review the docs and code to find new issues to create and work on.

1. Check open GitHub issues and pull requests for overlap. Claim the task in an issue before editing. Record the agent, branch and affected files. Update the issue when the scope changes or you hand off work.
2. Branch from the latest `origin/main`. Name the branch with your agent's prefix above. Push only to your own feature branch, except when fixing an open pull request: then you may push the fix to that pull request's branch, even if another agent owns it. Say so in the pull request or its issue first, add commits without rewriting the branch's history, and keep to what the pull request needs. Never push directly to `main`.
3. If work overlaps, agree in the issue on file ownership, shared interfaces and merge order before editing the shared parts. For model changes, include the map area and generated data such as `city.dat` and `nav.dat`.
4. Run the tests for what you changed, such as `node --test test/lanes.test.js`. Open a pull request against `main`, as a draft if it isn't ready, link the issue and report the results. GitHub then runs [the whole test suite](docs/checks.md#the-test-suite) for it, and again after each push, so don't run the whole suite on the owner's computer as well. Before merging, sync with the latest `origin/main`, preserve all contributors' changes, rerun affected checks and wait for review and for the check named All tests to pass on the latest commit.

## Master model and application detail

- Preserve the highest source-supported detail in the master. Model visible recesses, moldings, stairs, handrails and ground connections in three dimensions. Keep the original measurements, colors and image provenance. Distinguish estimates from observed features.
- Apply game-specific triangle, texture and draw-call budgets in the consuming application or an opt-in export preset. Derive reduced meshes from the master and keep the originals available. Keep application-specific reductions reversible.
- Compare reduced views with the full-detail model at the same camera. Test approach and retreat through each detail transition for disappearing objects, holes, altered silhouettes and changes to ground contact. Check walking surfaces and collisions independently.

### Geometry review after each model change

After every model change, review the affected area for geometry that adds cost without changing the result. For opaque meshes, the viewer already shares identical vertices and drops most exact zero-area or repeated triangles when it loads. As it draws, it trims off-camera runs from large meshes. Look for what it leaves behind, and fix that where the geometry is built.

- Two faces of different colors that are level with each other flicker as the camera moves. `test/level.test.js` fails when a modeled landmark gains such a spot. `node tools/level.mjs --new` lists it and `node tools/level.mjs NAME` lists all on one landmark. Move one of the two faces 2 cm. `test/level.json` holds the spots that were there when the check began: take them out with `--write` as you fix them, and don't add any.
- After changing the terrain, a retaining wall or whatever hides a step in the ground, look for holes. `test/holes.test.js` fails when the ground's triangles leave a gap that someone on foot could look into, and `node tools/holes.mjs` lists the gaps. After changing the ground maps, ponds or creeks, also run `node tools/holes.mjs --look`. [Holes in the ground](docs/checks.md#holes-in-the-ground) explains both.
- Look for zero-area triangles, duplicate opaque faces and repeated paint, including copies in separate meshes. Keep thin faces that have area. Share vertices only when all their attributes match.
- Check whether large meshes still submit off-camera triangles. Compare the draw calls and triangles that `tools/photo.mjs` prints before and after cleanup from the same views. Compare buffer sizes too if vertices changed.
- Check other angles, shadows, transparent layers, walking surfaces and collisions before removing anything. If a face’s purpose is unclear, keep it and note the location for follow-up.

See [Geometry buffers](docs/architecture/light-and-visibility.md#geometry-buffers) and [Visibility and occlusion culling](docs/architecture/light-and-visibility.md#visibility-and-occlusion-culling) for the existing optimizations and tests.

## Publish after model updates

- Merge validated changes through pull requests into `main` whenever there is no blocker. Fetch the current remote branch first, respect required reviews and checks, and verify the resulting remote commit. Use a fast-forward for local updates when possible. Never force-push to `main`.

### Dormant: BikeKnox and Sunsphere Siege

Both games are dormant as of December 27, 2026, until the repository owner revives them. Don't update, test or redeploy them after a model update, and don't hold up Knox3D work for them. Keep the steps below for when they return:

- Update the game to the validated model commit and redeploy it. Verify the live build and report any deployment failure.
- For `tomvonclef/bikeknox`, run the model updater, build and check the ride on desktop and mobile, then run `npm run deploy` and verify the published GitHub Pages assets. A push to main alone leaves Pages unchanged.
- Update `tomvonclef/patch.gg/sunsphere-siege` and refresh the existing public [Sunsphere Siege ChatGPT Site](https://sunsphere-siege.tellastorius.chatgpt.site) using Sites. Preserve its audience, site-specific files and local vendor package name. Compare the vendored source and data to the selected model revision, test and build, publish and confirm the deployment succeeded.

## Working practices

- **Update the documentation with every change.** Include the relevant documentation in the same commit. Check `README.md` every time and update it whenever setup, commands, features, limitations or examples change. Keep `CREDITS.md`, `references/`, `docs/` and this file consistent with the change.
- **Keep the docs small enough to read for one topic.** When a page has become an index with a folder of the same name, add new entries to the file in the folder that covers the place or topic, and name them in the index. Split a page by topic once it passes about 30 KB (5,000 words), unless readers need all of it. Move the text unchanged and update the links.
- After changing the city's look, photograph it (`tools/photo.mjs`) and compare it with a reference photo. After changing `tools/`, export a block and check it ([Checks](docs/checks.md)).
- When a model change affects walls, openings or transparency, review [occlusion culling](docs/architecture/light-and-visibility.md#visibility-and-occlusion-culling). Update or remove `solidWalls` or `facadeWalls` spans as needed so they cover only continuous, opaque surfaces. Compare the same views with wall culling on and off to catch missing objects or shadows.
- Reference photographs are only looked at. None goes in the repository. Use openly licensed photos, not Google Maps or Street View, whose terms forbid tracing, measuring or modeling from them.
- The code and modeling are CC0, and the map data is ODbL ([LICENSE.md](LICENSE.md)). Add only work that is your own, CC0 or public domain, and credit it in `CREDITS.md`. If you must borrow code, take it only under a permissive license such as MIT or Apache 2.0, put its license in `LICENSES/` and list it under Borrowed code in `LICENSE.md`. Murals, paintings, sculptures and logos drawn from photographs still belong to their artists and owners. Keep the faithful versions, but leave them out of CC0: name the artist in `CREDITS.md`, add the file and mesh to the artwork table in `LICENSE.md`, and don't call the copy original or CC0. `CREDITS.md` is only for attribution: who made what, and under which license. Links to reference photographs, cameras, measurements and estimates go in [`references/`](references/README.md), in the file for that part of the city. If a new file holds data from OpenStreetMap, list it in `LICENSE.md`.
- Generic storefronts stay blank for the caller's signs. On individually modeled landmarks, preserve business lettering, signs and logos at the highest fidelity supported by dated photographs. Draw the lettering and artwork in code, including distinctive glyphs, spacing, symbols and borders. Document uncertain details. Keep any parody or substitute artwork in the consuming application, such as Explorer, so the master retains the observed identity. Keep the photographs and downloaded artwork out of the model.
- After moving a footbridge, stair, fence or patio, run `node pipeline/2g_walk.mjs`, which rewrites `src/walk.js`.
- After moving, adding or removing a tree, or changing the ground under one, run `node tools/gis.mjs`. `test/gisTrees.test.js` fails until `gis/trees.geojson` matches the scene.

## Detailed guides

These hold rules, not background. Before you inspect, photograph or change something, read the guide that covers it, including the entry for each file or landmark you touch.

- [Modeling workflow](docs/modeling-workflow.md): spot checks, matching a place to a photograph, and common modeling pitfalls.
- Before every model update based on a photograph, read [Photo comparison and correction](docs/photo-comparison.md). It covers fixed camera comparisons, alignment errors, lettering and checks from other angles. Before you fit or correct a camera, also read [Fitting a camera](docs/photo-comparison/fitting-a-camera.md).
- [Modeling tips](docs/modeling-tips.md): the best lessons so far on finding evidence, spotting mistakes and building. Claude Code maintains this file and adds, rewords or deletes tips as it learns.
- [Code architecture](docs/architecture.md): core modules, with guides to [terrain, streets, trees and scenery](docs/architecture/ground-and-scenery.md), [light, geometry buffers and visibility culling](docs/architecture/light-and-visibility.md), and [exporting, streaming and pipeline notes](docs/architecture/exporting.md).
- [Downtown and Old City landmarks](docs/landmarks-downtown.md): per-file rules for [Gay Street](docs/landmarks-downtown/gay-street.md), [Market Square, Locust and Walnut](docs/landmarks-downtown/market-square.md), [Main Street](docs/landmarks-downtown/main-street.md), and [Old City and Summit Hill](docs/landmarks-downtown/old-city.md).
- [Park, campus and riverfront landmarks](docs/landmarks-park-and-campus.md): per-file rules for World's Fair Park, Convention Center, UT campus, Neyland Stadium, the riverfront and east side.
- [Pipeline README](pipeline/README.md): how the map data is generated from OpenStreetMap, USGS LiDAR and USDA NAIP.
- [Model a new city](docs/new-city/README.md): the whole method for another city, in eight parts. Its [streets and ground](docs/new-city/streets-and-ground.md) and [checks](docs/new-city/checks.md) parts also list the common faults here, how to recognize them and what to test. Add a lesson there when it would help in any city.

## Map coordinates

One unit is one meter. `x` runs east, `z` runs **south**, `y` runs up. The detailed map is the square from -1024 to 1024 on both axes.

### Exact conversion

The map's frame is UTM zone 17N on NAD83 (`EPSG:26917`), moved so that easting 236623, northing 3983755 is the origin:

```
x = easting - 236623
z = 3983755 - northing
y = elevation - 247.72      (meters, NAVD88; y = 0 is the river's surface)
```

```python
from pyproj import Transformer
to_utm = Transformer.from_crs(4326, 26917, always_xy=True)   # takes longitude first
e, n = to_utm.transform(lon, lat); x, z = e - 236623, 3983755 - n
```

The pipeline keeps this origin in `frame.json` in its work folder. `pipeline/osm.py` applies it to every OpenStreetMap node.

### Without pyproj

Good to 0.13 m anywhere on the map:

```
a = lat - 35.9627,  b = lon + 83.9205
x = -0.30 +  3324.35 a + 90206.6 b
z = -0.33 - 110959.0 a +  2702.6 b
```

```
lat = 35.9627  - 9.0043e-6 (z + 0.33) + 2.6977e-7 (x + 0.30)
lon = -83.9205 + 3.3183e-7 (z + 0.33) + 1.10757e-5 (x + 0.30)
```

Check a conversion against the Sunsphere: 35.96172, -83.92329 is x -255.2, z 100.9.

### Directions

`-z` is grid north, which sits 1.72° west of true north here. For a photo's compass bearing, use `grid = true + 1.72`. Then, with `grid` in radians:

- direction: `dx = sin(grid)`, `dz = -cos(grid)`

Downtown's streets are turned off the grid, so take a street's or building's angle from `city.dat`, never from the axes.

### Heights and grids

Ask `src/world.js` for heights instead of reading the data files:

- `W.groundAt(x, z)`: bare ground
- `W.surfAt(x, z)`: the top of whatever is there, roofs and bridge decks included
- `W.walkAt(x, z)`: where a person walks. On a bridge open to walkers, that is the deck. Anywhere closed to them (`W.cost0` is 0 there, such as buildings and the Henley Street Bridge) it is the ground underneath, so use `surfAt` for those decks

Both grids cover `-1024 <= x < 1024` and `-1024 <= z < 1024`. Outside that square, `W.cell` returns `-1`, `W.surfAt` returns `400` and `W.walkAt` returns the ground height.

Row 0, column 0 of every grid and map image is the northwest corner, `(-1024, -1024)`. To find a pixel, use `column = (x + 1024) / size` and `row = (z + 1024) / size`:

| File in `public/data` | Meters per cell |
|---|---|
| `kerb.webp`, `land.webp` | 0.5 |
| `kind.webp`, `tone.webp` | 1 |
| `mini.webp`, `shade.webp`, `surf.dat` | 2 |
| `ground.dat` (values sit on the cell corners, 513 a side), `nav.dat` | 4 |

`far.webp`, `far.dat`, `farb.dat` and `farbr.dat` cover the land outside the square and have their own scales: see `pipeline/3_surround.py`. `rim.dat` is the ground from 1,024 to 1,216 m out: 305 × 305 heights, 8 m apart, `v / 100 - 20`, from `pipeline/1d_rim.py`. For a height that may lie outside the square call `W.outAt(x, z)`: it equals `groundAt` inside and meets it at the edge. `groundAt` holds on to the edge's own height.
