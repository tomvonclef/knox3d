# Model a new city

This guide explains how to build a detailed, walkable 3D model of a real city from open geospatial data, using the same method this repository uses for Knoxville. It is written for developers and coding agents starting with nothing more than a location on a map. It documents what worked, what failed, how to recognize common defects, and how to fix them.

**Want to get something on screen first?** Start with [First run](first-run.md). It walks through the shortest path from choosing a location to rendering plain gray streets and buildings.

## Scope and how to use this guide

Knoxville's scripts will not run on another city unchanged. Coordinates, filenames, and hundreds of hand-tuned corrections are hardcoded across the pipeline and viewer, and many of them fail silently if left in place. See [What is tied to Knoxville](first-run.md#what-is-tied-to-knoxville) for a file-by-file inventory. Treat this guide as a playbook and the linked scripts as worked examples to adapt—no second real city has been modeled with them yet.

### What transfers vs. what is specific to Knoxville

| General method | Specific to Knoxville |
|---|---|
| Fusing LiDAR, aerial imagery, and OpenStreetMap data | LiDAR is from 2016 while the newest aerials are from October 2025—a nine-year gap. Your data may be closer in time. |
| Regular elevation grids store one height per sample, so vertical walls and embankments slope into adjacent lanes unless handled explicitly | Steep hills, viaducts, and a railroad cut make this far more severe here than in a flat city. |
| LiDAR ground returns under bridge decks are unreliable, and decks are often misclassified | LAS class 17 holds bridge deck slabs while parapets are unclassified. Inspect your survey's class codes. |
| Deterministic per-object seeding, checksum-pinned inputs, and patch-based hand corrections | The specific spatial dimensions: 1,024 m half-width, 4 m ground grid, and 256 m export blocks. |
| Solving reference-photo camera poses with a fixed focal length and verifying geometry from a second angle | The 56.6° vertical field of view assumes a common smartphone lens held in landscape orientation. |
| Automated geometry checks for terrain holes, obstructed lanes or piers, bad rail grades, and steep streets | The allowlists of known exceptions tailored to Knoxville's terrain and landmarks. |

### Reading figures and recommendations

Unless noted otherwise, examples and numbers come from Knoxville's documentation, tests, pull requests, and working notes. Rough notes from development are less formal than published test results, and timing or memory numbers come from single machines—treat them as order-of-magnitude guides. Recommendations marked *advice* reflect lessons learned on Knoxville that have not yet been validated on a second city.

## Guide contents

| Part | Covers |
|---|---|
| [Plan and sources](plan-and-sources.md) | Decisions to make first: study area, coordinate frame, grid spacing, performance budgets, open data sources, licensing, and reference photography |
| [First run](first-run.md) | The fewest steps to get plain streets and buildings on screen, plus every file tied to Knoxville |
| [The pipeline](pipeline.md) | Turning raw downloads into runtime map data: execution order, output files, deterministic randomness, hand corrections, and safe rebuilds |
| [Streets and ground](streets-and-ground.md) | Building clean terrain, level road and rail beds, bridges, water shorelines, curbs, lane markings, and street furniture |
| [Buildings and photographs](buildings-and-photos.md) | Fitting roofs, generating facades, and hand-modeling landmarks from reference photographs |
| [Light, distance and walking](light-and-walking.md) | Day and night lighting, z-fighting, level-of-detail transitions, seasons, and walkable collision surfaces |
| [Performance and export](performance.md) | Splitting the city into streamable blocks, avoiding export regressions, and targeting phones and modest Windows laptops |
| [Checks](checks.md) | High-value automated tests, eye-level driving and walking reviews, and randomized spot audits |
| [Working with several agents](working-with-agents.md) | Coordinating parallel edits, reviews, builds, and documentation across multiple contributors or agents |

## Recommended order of work

This sequence is *advice*. Knoxville was built in a different order, and deferring foundational ground fixes and early export tests made them far more expensive to repair later.

1. **Lock down the plan and inputs.** Write down the coordinate frame, study area, grid spacings, block size, performance budgets, and licensing requirements. Download the source datasets once and pin them with checksums.
2. **Get the terrain and streets right before placing anything on them.** Clean the LiDAR survey, clear false ground under bridge decks, give streets and rail lines level cross-sections, place vertical elevation drops at retaining walls rather than sloping them across lanes, and cut exact water shorelines into the terrain mesh.
3. **Add cheap automated geometry checks early.** Catch steep streets, terrain holes, piers or posts in travel lanes, bad rail grades, and coplanar faces before detail piles up.
4. **Drive the main streets and walk the main sidewalks using plain gray massing.** Do this before adding textures or detail, and fix systemic pipeline causes rather than patching individual locations.
5. **Generate the remaining procedural layers.** Build curbs, lane markings, generic buildings, roofs, trees, and street furniture. Seed procedural variation from each object's own ID or position so editing one object never shifts unrelated ones.
6. **Reconcile changes since the survey.** List buildings and features constructed, altered, or demolished between the LiDAR date and the latest aerial imagery, and decide how to handle each one.
7. **Export a single block early and test it in the target app.** Open it on both a phone and an ordinary Windows laptop before you have invested heavily in fine detail that an export bug could break or drop.
8. **Audit random locations from a fixed seed.** Let the defects you find—not your favorite showcase views—set the priority order for remaining work.
9. **Hand-model landmarks.** Use openly licensed photographs from multiple angles with solved camera poses.
10. **Re-drive, re-walk, and re-audit** after every major change to the terrain.

## Costliest mistakes to avoid

Ordered roughly by the number and size of the pull requests each mistake required to fix in Knoxville.

| Mistake | How you recognize it | Fix |
|---|---|---|
| [Representing walls and banks on a coarse height grid](streets-and-ground.md#walls-and-banks-beside-a-street) | At a driver's eye level, lanes tilt toward walls, embankments spill over edge lines, or roads dip near bridge ends—even though overhead views look fine. | Build level cross-sectional beds for streets and tracks, and put the vertical step outside the curb at the wall. |
| [Leaving bridge decks in the survey's ground class](streets-and-ground.md#ground-under-bridges) | Streets climb mounds or drop into pits under bridges (slopes exceeding ~28% over 8 m). | Excavate ground returns across the full surveyed deck width and carry each lower street smoothly through the gap. |
| [Trusting a camera solve that hides bad geometry](buildings-and-photos.md#photographs-solve-the-camera) | Reprojection errors look small, yet doors or rooflines still miss, or the solved camera lands in an impossible spot. | Fix the focal length, validate against held-out control points, and inspect from above and from a second angle. |
| [Letting lighting and detail degrade during export](performance.md#what-an-export-loses) | Surfaces look right in the authoring viewer but break in the target app (glowing murals, washed-out signals, missing railroad ties). | Compare exported blocks against the viewer numerically, both by day and at night. |
| [Using one global random stream for the whole city](pipeline.md#randomness) | Removing or editing a single object causes thousands of unrelated lamps, trees, or facades to change. | Seed procedural choices from each object's own ID or coordinates. |
| [Maintaining walking surfaces separately from rendered meshes](light-and-walking.md#walking) | Pedestrians hover, fall through roofs, or get trapped inside courtyards and stadiums. | Drive rendered geometry and collision/walking surfaces from a single plan per landmark, and run simulated walks. |
| [Inventing conspicuous detail without evidence](buildings-and-photos.md#dont-invent-what-stands-out) | Rooftop water tanks, parked cars, or awnings appear where no source data supports them. | Omit prominent features unless an aerial, survey, or photograph confirms them at that exact spot. |
| [Editing generated files by hand](pipeline.md#hand-corrections) | Rebuilds silently overwrite manual fixes, or stale overrides match nothing without anyone noticing. | Store hand corrections as pipeline inputs that fail the build if a target no longer matches. |
| [Reviewing only favorite showcase views](checks.md#drive-it-and-walk-it) | Every planned review passes, yet a first-time user spots a glaring flaw within a minute. | Drive and walk full routes at eye height, and audit seed-chosen random locations. |
| [Deferring phone and Windows laptop testing](performance.md#phones) | Mobile browsers reload out of memory, or laptops stall before the scene becomes interactive. | Export and test a single block on target hardware during the first weeks. |

## Stage checklists

Copy the relevant checklist into a tracking issue as you work through each stage.

### Stage 1: Plan and sources

See [Plan and sources](plan-and-sources.md).

- [ ] Center, half-width, map projection, local origin, and vertical datum are documented, along with a coordinate conversion formula and one known control point to verify it
- [ ] Height-grid spacing, map raster resolutions, export block size, and outer-apron coverage are chosen
- [ ] Budgets for draw calls, triangles, mobile memory, and total download size are concrete numeric targets
- [ ] LiDAR flight dates, aerial imagery dates, and the OpenStreetMap extract date are recorded
- [ ] Every raw input file has a recorded checksum, and the pipeline halts on any mismatch
- [ ] `LICENSE` and `CREDITS` files exist, and the viewer displays OpenStreetMap attribution

### Stage 2: Ground and streets

See [The pipeline](pipeline.md) and [Streets and ground](streets-and-ground.md).

- [ ] Impossible LiDAR returns are filtered out, and the ten largest elevation changes from each filter have been inspected
- [ ] Ground under every bridge deck is excavated to the surveyed deck width, and lower streets pass through at their true elevation
- [ ] Streets match the surveyed cross-slope from curb to curb, with vertical elevation drops placed at retaining walls rather than sloped across lanes
- [ ] Every tunnel and underpass in the map data is listed with an explicit modeling decision
- [ ] Railroad beds are level across the tracks without distorting adjacent street edges
- [ ] Terrain, retaining walls, and water meshes share exact boundary vertices along every shoreline and lowered court
- [ ] Automated checks report no terrain holes, no unexplained street slopes above the steepness limit, and no bridge piers or posts inside travel lanes
- [ ] Every main street has been driven in both directions at eye height

### Stage 3: Buildings and trees

See [Buildings and photographs](buildings-and-photos.md).

- [ ] Buildings constructed, altered, or demolished since the LiDAR survey are listed and resolved
- [ ] Generated roofs are ranked by error against the LiDAR survey, and the worst outliers are repaired or explained
- [ ] No conspicuous rooftop feature exists without source evidence
- [ ] Doors, sills, and awnings align with the sidewalk elevation directly in front of them
- [ ] Trees are verified at their *rendered* positions—none standing in travel lanes, rail tracks, buildings, or water
- [ ] Wooded areas are populated, excluding parcels cleared in more recent aerial imagery

### Stage 4: Modeling a landmark

See [Buildings and photographs](buildings-and-photos.md) and [Light, distance and walking](light-and-walking.md).

- [ ] One shared source definition drives the landmark's mesh, roof heights, walkable surfaces, fences, and map footprint
- [ ] At least two openly licensed photographs from clearly different angles are recorded with their dates and licenses
- [ ] Camera poses are solved with a fixed focal length and verified against held-out control points
- [ ] The rendered model is compared against the reference photo in a full-resolution 16-tile grid, then inspected from above, from the side, and at night
- [ ] Nothing floats, no overlapping coplanar faces z-fight, and all estimated dimensions are labeled as estimates
- [ ] Simulated walks confirm a pedestrian cannot fall through the landmark, get stuck inside it, or be unable to exit

### Stage 5: Export and release

See [Performance and export](performance.md) and [Checks](checks.md).

- [ ] Every new *material or surface type* has been verified in an exported block—near and far, by day and at night
- [ ] Important details (such as railroad ties, fences, or markings) are modeled as solid geometry or baked into ground textures rather than transparent surfaces that exporters drop
- [ ] Every empty cell in the export block manifest is intentional
- [ ] City geometry, walking data, and viewer code are built from the same commit
- [ ] Download size, peak memory, and first-visit load time are measured and recorded on both a phone and an ordinary Windows laptop

[Back to the repository README](../../README.md)
