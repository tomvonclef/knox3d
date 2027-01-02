# Model a new city

How to build a detailed, walkable 3D model of a real city from open data, the way this repository does it for Knoxville. It is for a person or a coding agent who starts with nothing but a place on the map. It covers what worked, what went wrong, how to recognize each fault and how to fix it.

**Want to see your city first? Go to [First run](first-run.md).** It leads from a chosen place to its plain streets and buildings on the screen.

Knoxville's code won't run on another city unchanged. Coordinates, file names and hundreds of hand corrections are written into it, and many of them fail silently. [This table](first-run.md#what-is-tied-to-knoxville) lists them. Use this guide for the method, and the linked scripts as worked examples to copy from and adapt. Nobody has modeled a second real city with them yet.

## The parts

| Part | Read it when |
|---|---|
| [Plan and sources](plan-and-sources.md) | Before anything else: area, frame, grids, budgets, data, licenses, photographs |
| [First run](first-run.md) | You have a place and want to see it: the fewest steps, and everything that is tied to Knoxville |
| [The pipeline](pipeline.md) | You turn downloads into map data: order, files, hand corrections, rebuilding |
| [Streets and ground](streets-and-ground.md) | You build ground, roads, bridges, rails, water, curbs, paint and street furniture |
| [Buildings and photographs](buildings-and-photos.md) | You fit roofs, generate fronts, or model a landmark by hand |
| [Light, distance and walking](light-and-walking.md) | It should look right by day and night, and people should walk on it |
| [Performance and export](performance.md) | You export blocks, stream them, or run it on phones and Windows laptops |
| [Checks](checks.md) | You want to know which tests pay off, and how to drive, walk and audit the city |
| [Working with several agents](working-with-agents.md) | More than one person or agent edits the model |

**How to read the tips.** Examples are from Knoxville unless they say otherwise. Most figures come from this repository's docs, tests and pull requests. Some are notes from the work that no public page repeats, so take those as rough. Measured times and memory come from single machines, so use them for scale only. A tip marked *advice* is a judgment drawn from what happened here. It hasn't been tried on a second city.

## What is general and what is Knoxville's

| General | Special to Knoxville |
|---|---|
| Sources, their order, and how to fuse them | The survey is from 2016 and the newest aerial from October 2025. Your gap may be smaller. |
| One height per grid point can't hold a wall | Hills, viaducts and a rail cut make this much worse here than in a flat city |
| Under every bridge the survey's "ground" is suspect | Class 17 holds the deck slabs here and the parapets are unclassified. Check your survey's classes. |
| Photograph cameras, fixed lens, second angle | 56.6° is the vertical field of view of one common phone lens, held sideways |
| Seeds, pinned inputs, difference patches | The 1,024 m half-width, the 4 m ground grid, the 256 m blocks |
| Checks for holes, lanes, piers, rails, steep streets | The lists of places that are allowed to fail them |

## The order we would do it in again

This is *advice*. Knoxville was built in a different order, and much of the work below was done late and at a higher price.

1. **Decide and write down** the frame, area, grid spacings, block size, budgets and licenses. Download the inputs once and pin them.
2. **Build the ground with level streets** before anything stands on it: clean the survey, dig out the ground under bridges, give streets and tracks level beds, put the step at the wall, cut the water's outline into the mesh.
3. **Write the cheap geometry checks**: steep streets, holes, posts in lanes, piers, level faces.
4. **Drive the main streets and walk the main sidewalks** in plain gray boxes. Fix causes, not places.
5. **Generate the rest**: curbs, paint, buildings, roofs, trees, street furniture. Seed each object from its own identity.
6. **List what changed since the survey** and decide each case by hand.
7. **Export one block** and open it in its final program, on a phone and on an ordinary Windows laptop. Do it now, before there is detail to lose.
8. **Audit random places** chosen by a seed. Let the result set the order of the remaining work.
9. **Model landmarks by hand**, from licensed photographs with solved cameras.
10. **Drive, walk and audit again** after every large change to the ground.

## Checklists

Copy the one you need into an issue.

### Stage 1: plan and sources

- [ ] Center, half-width, projection, origin and vertical datum are written down, with a conversion and one known point to test it
- [ ] The height grid, map rasters, block size and the apron outside the edge are chosen
- [ ] Budgets for draw calls, triangles, phone memory and total download are numbers, not wishes
- [ ] Survey flight dates, aerial dates and the map extract's date are recorded
- [ ] Each input has a checksum, and the build stops if one differs
- [ ] `LICENSE` and `CREDITS` exist, and the viewer shows the OpenStreetMap credit

### Stage 2: ground and streets

- [ ] Impossible returns are gone, and the ten largest changes made by each filter have been looked at
- [ ] Ground under each deck is dug out to the surveyed width, and every street runs through at its own level
- [ ] Streets are level from curb to curb where the survey says so, with the step at the wall
- [ ] All tunnels and underpasses in the map data are listed, each with a decision
- [ ] Track beds are level across, and the ground beside them hasn't moved a street's edge
- [ ] Ground, wall and water share the same points along every shore and court
- [ ] No hole, no street over the steepness limit without a reason, no pier or post in a lane
- [ ] Both directions of every main street have been driven at eye height

### Stage 3: buildings and trees

- [ ] Buildings built, changed or pulled down since the survey are listed and decided
- [ ] Roofs are sorted by their distance from the survey, and the worst are repaired or explained
- [ ] No conspicuous rooftop object stands there without evidence
- [ ] Doors, sills and awnings sit at the height of the walk in front of them
- [ ] Trees are checked where they are *drawn*: not in lanes, tracks, buildings or water
- [ ] Woods are filled, except where later aerials show cleared ground

### Stage 4: one landmark

- [ ] One plan feeds its mesh, top heights, walking surfaces, fences and map outline
- [ ] Two photographs from clearly different angles, with dates and licenses on record
- [ ] The camera is solved with a fixed lens and tested with points that weren't used
- [ ] Compared in 16 tiles at full size, then from above, from the side and at night
- [ ] Nothing floats, no two faces are level, estimates are labeled
- [ ] A simulated walker can't fall through it, can't get stuck in it and can get out of it

### Stage 5: export and release

- [ ] Each new *kind* of surface has been seen in a converted block, near, far, by day and at night
- [ ] Nothing that matters is transparent
- [ ] Every empty square in the block list is there on purpose
- [ ] The city, its walking data and its code come from one commit
- [ ] Size, peak memory and first-visit time are recorded for a phone and a Windows laptop

## The mistakes that cost the most

The order is a judgment, from the number and length of the pull requests that each one took.

| Mistake | How you recognize it | Fix |
|---|---|---|
| [Walls and banks drawn on a coarse height grid](streets-and-ground.md#walls-and-banks-beside-a-street) | At a driver's eye height the lane tilts, climbs or falls away. From above it looks fine. | Level beds for streets and tracks. Put the step at the wall. |
| [Bridge decks left in the survey's "ground"](streets-and-ground.md#ground-under-bridges) | A street steeper than 28% over 8 m | Dig out to the surveyed deck width and carry each street through |
| [A camera that hides a wrong building](buildings-and-photos.md#photographs-solve-the-camera) | Small pixel errors, yet one door or roof keeps missing, or the eye stands somewhere impossible | Fix the lens, hold points back, look from above and from a second angle |
| [Light and color lost in export](performance.md#what-an-export-loses) | Right in the viewer, wrong in the game: glowing murals, white signals, missing ties | Compare exported blocks with the viewer in numbers, by day and at night |
| [One random sequence for the whole city](pipeline.md#randomness) | One lamp removed, and a thousand others change | Seed each object by its own id or position |
| [Walking data kept apart from the drawing](light-and-walking.md#walking) | People hover, fall through roofs or can't leave a field | One plan per landmark, plus simulated walks |
| [Invented detail](buildings-and-photos.md#dont-invent-what-stands-out) | Water tanks, cars and awnings that no source shows | Leave it out unless there is evidence at that place |
| [Hand edits in generated files](pipeline.md#hand-corrections) | A rebuild wipes them, or a correction matches nothing and nobody notices | Keep corrections as pipeline inputs that fail when they match nothing |
| [Checking favorite views only](checks.md#drive-it-and-walk-it) | Every review passes and every stranger finds a fault in a minute | Drive and walk whole routes, and pick random places from a seed |
| [Phones and Windows left for last](performance.md#phones) | The page reloads by itself, or freezes before play | Test one block there in the first weeks |

[Back to the repository's README](../../README.md)
