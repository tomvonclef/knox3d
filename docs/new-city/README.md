# Model a new city

This guide explains how to build a detailed, walkable 3D model of a real city from open data, the way this repository does it for Knoxville. It is for developers and coding agents who start with nothing but a place on the map. It covers what worked, what went wrong, how to recognize each fault and how to fix it.

**Want to get something on screen first?** Start with [First run](first-run.md). It is the shortest path from a chosen place to its plain streets and buildings.

## Scope and how to use this guide

Knoxville's scripts won't run on another city unchanged. Coordinates, file names and hundreds of hand corrections are written into the pipeline and the viewer, and many of them fail silently. [What is tied to Knoxville](first-run.md#what-is-tied-to-knoxville) lists them file by file. Use this guide for the method, and the linked scripts as worked examples to adapt. Nobody has modeled a second real city with them yet.

### What transfers vs. what is specific to Knoxville

| General method | Specific to Knoxville |
|---|---|
| Combining LiDAR, aerial images and OpenStreetMap | The LiDAR is from 2016 and the newest aerials are from October 2025. Your gap may be smaller. |
| A height grid stores one height per point, so a wall or bank turns into a slope that reaches into the lane unless you handle it | Hills, viaducts and a railroad cut make this much worse here than in a flat city |
| The survey's "ground" is suspect under every bridge | Class 17 holds the deck slabs and the parapets are unclassified. Check your survey's classes. |
| Random seeds per object, inputs pinned by checksum, and rebuilds applied as differences | The 1,024 m half-width, the 4 m ground grid and the 256 m export blocks |
| Solving a photograph's camera with a fixed lens, then checking from a second angle | 56.6° is the vertical field of view of one common phone lens, held sideways |
| Automatic checks for holes, blocked lanes, piers, leaning or bumpy rails, and steep streets | The lists of places that are allowed to fail them |

### Reading figures and recommendations

Examples are from Knoxville unless they say otherwise. Most figures come from this repository's docs, tests and pull requests. Some are notes from the work that no public page repeats, so take those as rough. Measured times and memory come from single machines, so use them for scale only. A tip marked *advice* is a judgment drawn from what happened here. It hasn't been tried on a second city.

## Guide contents

| Part | Covers | Read it when |
|---|---|---|
| [Plan and sources](plan-and-sources.md) | Area, coordinate frame, grids, budgets, open data, licenses, photographs | Before anything else |
| [First run](first-run.md) | The fewest steps to plain streets and buildings, and everything that is tied to Knoxville | You have a place and want to see it |
| [The pipeline](pipeline.md) | Order of the steps, output files, randomness, hand corrections, safe rebuilds | You turn downloads into map data |
| [Streets and ground](streets-and-ground.md) | Ground, roads, bridges, rails, water, curbs, paint, street furniture | You build anything at street level, or a lane looks tilted |
| [Buildings and photographs](buildings-and-photos.md) | Roofs, generated fronts, landmarks modeled by hand from photographs | You fit roofs, generate fronts or model a landmark |
| [Light, distance and walking](light-and-walking.md) | Day and night, flicker, changes of detail with distance, seasons, walking surfaces | It should look right at any hour, and people should walk on it |
| [Performance and export](performance.md) | Blocks, what an export loses, phones and ordinary Windows laptops | You export blocks, stream them or test on weaker devices |
| [Checks](checks.md) | Tests that pay off, driving and walking the city, random audits | You want to find faults before others do |
| [Working with several agents](working-with-agents.md) | Sharing edits, reviews, builds and docs | More than one person or agent edits the model |

## Recommended order of work

This order is *advice*. Knoxville was built in a different one, and ground repairs and export tests cost more because they came late.

1. **Decide and write down the plan:** coordinate frame, area, grid spacings, block size, budgets and licenses. Download the inputs once and pin them with checksums.
2. **Get the ground and streets right before anything stands on them.** Clean the survey and dig out the false ground under bridges. Set streets to the surveyed height from curb to curb, and level the ground across rail tracks. Put the step at the wall, outside the lane. Cut the water's outline into the mesh.
3. **Write the cheap geometry checks early:** steep streets, holes, piers or posts in lanes, leaning or bumpy rails, and level faces that flicker.
4. **Drive the main streets and walk the main sidewalks in plain gray boxes,** before you add detail. Fix causes in the pipeline, not single places.
5. **Generate the rest:** curbs, paint, ordinary buildings, roofs, trees and street furniture. Seed each object from its own id or position, so that editing one never changes another.
6. **List what changed since the survey:** whatever was built, altered or pulled down before the latest aerial. Decide each case.
7. **Export one block** and open it in its final program, on a phone and on an ordinary Windows laptop. Do it now, before there is much detail to lose.
8. **Audit random places** chosen by a seed. Let the faults you find set the order of the remaining work, not your favorite views.
9. **Model landmarks by hand,** from openly licensed photographs at several angles with solved cameras.
10. **Drive, walk and audit again** after every large change to the ground.

## Costliest mistakes to avoid

The order is a judgment, from the number and length of the pull requests that each one took.

| Mistake | How you recognize it | Fix |
|---|---|---|
| [Drawing walls and banks on a coarse height grid](streets-and-ground.md#walls-and-banks-beside-a-street) | At a driver's eye height the lane tilts toward a wall, a bank covers the edge line, or the road falls away near a bridge end. From above it looks fine. | Set streets to the surveyed height from curb to curb, and level the ground across rail tracks. Put the step at the wall, outside the curb. |
| [Leaving bridge decks in the survey's "ground"](streets-and-ground.md#ground-under-bridges) | A street climbs a mound or drops into a pit under a bridge, at more than 28% over 8 m | Dig out the ground to the surveyed deck width and carry each lower street through |
| [Trusting a solved camera that hides a wrong building](buildings-and-photos.md#photographs-solve-the-camera) | Small pixel errors, yet one door or roof keeps missing, or the camera stands somewhere impossible | Fix the lens, test with points you held back, and look from above and from a second angle |
| [Losing light and detail in export](performance.md#what-an-export-loses) | Right in the viewer, wrong in the final program: glowing murals, white signals, missing railroad ties | Compare exported blocks with the viewer in numbers, by day and at night |
| [Using one random sequence for the whole city](pipeline.md#randomness) | You remove one lamp, and a thousand other things change | Seed each object from its own id or position |
| [Keeping walking data apart from the drawing](light-and-walking.md#walking) | People hover, fall through roofs, or can't leave a courtyard or stadium | Use one plan per landmark for both, and run simulated walks |
| [Inventing detail that stands out](buildings-and-photos.md#dont-invent-what-stands-out) | Water tanks, parked cars or awnings that no source shows | Leave them out unless an aerial, survey or photograph shows them at that place |
| [Editing generated files by hand](pipeline.md#hand-corrections) | A rebuild wipes the edit, or a correction matches nothing and nobody notices | Keep corrections as pipeline inputs that stop the build when they match nothing |
| [Checking favorite views only](checks.md#drive-it-and-walk-it) | Every review passes, yet a newcomer finds a fault within a minute | Drive and walk whole routes at eye height, and pick random places from a seed |
| [Leaving phones and Windows laptops for last](performance.md#phones) | The page reloads when memory runs out, or freezes before it can be used | Test one block there in the first weeks |

## Stage checklists

Copy the one you need into an issue.

### Stage 1: Plan and sources

See [Plan and sources](plan-and-sources.md).

- [ ] Center, half-width, map projection, origin and vertical datum are written down, with a conversion formula and one known point to test it
- [ ] The height grid, map images, block size and the land outside the edge are chosen
- [ ] Budgets for draw calls, triangles, phone memory and total download are numbers
- [ ] The dates of the LiDAR flights, the aerials and the OpenStreetMap extract are recorded
- [ ] Each input has a checksum, and the build stops if one differs
- [ ] `LICENSE` and `CREDITS` exist, and the viewer shows the OpenStreetMap credit

### Stage 2: Ground and streets

See [The pipeline](pipeline.md) and [Streets and ground](streets-and-ground.md).

- [ ] Impossible LiDAR returns are gone, and the ten largest changes made by each filter have been looked at
- [ ] The ground under each deck is dug out to the surveyed width, and lower streets run through at their own height
- [ ] Streets match the surveyed cross-slope from curb to curb, with the step at the wall and not in the lane
- [ ] Every tunnel and underpass in the map data is listed, each with a decision
- [ ] The ground is level across rail tracks, and no street's edge moved because of it
- [ ] Ground, wall and water share the same points along every shore and sunken court
- [ ] The checks find no holes, no street over the steepness limit without a reason, and no pier or post in a lane
- [ ] Every main street has been driven in both directions at eye height

### Stage 3: Buildings and trees

See [Buildings and photographs](buildings-and-photos.md).

- [ ] Buildings built, altered or pulled down since the survey are listed and decided
- [ ] Roofs are sorted by their distance from the survey, and the worst are repaired or explained
- [ ] No conspicuous rooftop object stands there without evidence
- [ ] Doors, sills and awnings sit at the height of the sidewalk in front of them
- [ ] Trees are checked where they are *drawn*: not in lanes, tracks, buildings or water
- [ ] Woods are filled, except where later aerials show cleared ground

### Stage 4: Modeling a landmark

See [Buildings and photographs](buildings-and-photos.md) and [Light, distance and walking](light-and-walking.md).

- [ ] One plan feeds its mesh, roof heights, walking surfaces, fences and map outline
- [ ] At least two openly licensed photographs from clearly different angles are on record, with dates and licenses
- [ ] The camera is solved with a fixed lens and tested with points you held back
- [ ] The model is compared with the photograph in 16 tiles at full size, then viewed from above, from the side and at night
- [ ] Nothing floats, no level faces flicker, and estimates are labeled
- [ ] A simulated walker can't fall through it, can't get stuck in it and can get out of it

### Stage 5: Export and release

See [Performance and export](performance.md) and [Checks](checks.md).

- [ ] Each new *kind* of surface has been seen in an exported block, near and far, by day and at night
- [ ] Details that matter, such as ties, fences and markings, are solid shapes or painted into the ground, because many exporters drop see-through surfaces
- [ ] Every empty square in the block list is there on purpose
- [ ] The city, its walking data and its code come from one commit
- [ ] Download size, peak memory and first-visit time are recorded for a phone and an ordinary Windows laptop

[Back to the repository README](../../README.md)
