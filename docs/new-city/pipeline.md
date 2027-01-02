# The pipeline

Part of [Model a new city](README.md). Before: [Plan and sources](plan-and-sources.md). Next: [Streets and ground](streets-and-ground.md).

The pipeline turns downloads into a small set of files that the viewer loads. Photographs are only measured: no picture from an aerial is in the result. Knoxville's scripts and their exact order are in [the pipeline README](../../pipeline/README.md).

```
 OpenStreetMap --+
 lidar points ---+--> grids --> fuse --> trees, ground kinds, curbs, --> map files --> viewer
 aerials --------+               ^       widths, crossings, cars             |
                                 |                                           +--> walking data, GIS
 hand corrections (traced.json) -+                                           +--> exported blocks
```

## Order of work

| Step | What it does | Knoxville's script |
|---|---|---|
| 1. Fetch and pin | Download, check checksums, set the frame | `0_inputs.py`, `0_fetch_core.py`, `0b_naip.py` |
| 2. Grid the survey | 1 m grids of bare ground, top surface, bridge decks, building returns | `1_lidar.py` |
| 3. Measure the rim | Ground and bridges just outside the square | `1d_rim.py` |
| 4. Fuse | Outlines, heights, roofs, bridges, routes, water | `2_city.py`, `roofs.py`, `osm.py` |
| 5. Straighten the aerial | Shift tall things back over their feet, using the heights from step 4, then fuse again | `1c_lean.py` |
| 6. Trees | Find crowns, heights and spread | `2a_trees.py`, later `2m_tree_fill.py` |
| 7. Ground kinds | Asphalt, sidewalk, lawn, plaza, ballast | `2b_land.py`, `2f_ground.py` |
| 8. Streets in detail | Widths, turn lanes, crossings, driveways | `2h_widths.py`, `2i_crossings.py`, `2j_driveways.py` |
| 9. Tone and cars | How light the paving is, and where cars park | `2d_tone.py`, `2e_cars.py` |
| 10. Small things | Tree pits, covers | `2k_covers.mjs` |
| 11. Surroundings | Coarse land, far buildings, horizon | `3_surround.py` |
| 12. Derived data | Walking surfaces, GIS files | `2g_walk.mjs`, `tools/gis.mjs` |

The order matters. Covers keep clear of cars, trees and driveways, so they come after them. Driveways follow curbs, so they come after widths. Write down why each step stands where it does.

## Tips for each step

### Grid the survey

- **Keep more than one grid.** Bare ground, top surface, decks (class 17), buildings (class 6), and a count of returns per cell. Empty cells are information: no return may mean water, a roof edge or the shade under a deck.
- **Drop noise classes (7 and 18) and only what is physically impossible.** Here that is ground more than 2 m below the river. A cleverer filter for "stray low points" took a real riverbank for noise and raised it by up to 10 m. After any filter, print the ten largest changes and look at each.
- **Don't interpolate across water.** It raises the river's bed above its surface. Cut water by its own outline.
- **Go back to raw points for anything narrow.** A blurred 2 m grid put a footbridge at 21 to 24 m when the raw points say 26.7 m.
- **Use a process pool that reports dead workers.** Python's `multiprocessing.Pool` can wait forever when a worker runs out of memory. `ProcessPoolExecutor` raises an error.

### Fuse

- **Straighten the aerial before you read colors from it.** Between two aerials the roof of one tall building moved 12 to 13 m. Straightening needs building heights, so the fusing step runs twice.
- **Give each fact one owner.** For example, outlines come from the map, heights from the survey and colors from the aerial. Where a source is wrong at one place, correct it in the corrections file, not in the code.
- **Read class and land use together.** Shade looks like lawn to a classifier. Teach it with ground that OpenStreetMap names, compare several years (shadows move, lawns don't), and set rules such as "a steep bank is never paved".
- **Resolve layers in one shared function.** An overlay image had clear pixels that mean "unchanged". One script read them as paving and put tree pits on lawns.

### Surroundings

- **Coarse land must use the fine land's edge points.** Two triangle sizes over the same heights are two different surfaces. They gap at the seam, and trees placed on one float over the other. Let larger squares take the corners, heights and normals of the smaller ones along the edge.
- **Everything placed on land asks one function for the height of the land that is *drawn*.**
- **Follow each road and bridge past the edge.** A bridge that leaves the square needs its far end.

## The files it makes

| File | Spacing | Holds |
|---|---|---|
| `city.dat` | list | Streets, buildings, bridges, crossings, driveways, covers |
| `ground.dat` | 4 m | Bare ground |
| `surf.dat` | 2 m | Top of whatever is there |
| `nav.dat` | 4 m | Where people can walk, and at what cost |
| `kerb.webp`, `land.webp` | 0.5 m | Distance to curbs, lots and lawns |
| `kind.webp`, `tone.webp` | 1 m | Kind of ground, and how light it is |
| `trees.dat`, `cars.dat` | list | Trees and parked cars |
| `rim.dat`, `far*.dat` | 8 m and coarser | Land outside the square |

Storing the *distance to an edge* instead of a mask keeps curbs sharp at a modest resolution.

**Change all height products together.** If you lower only the ground, the old mound stays in the top-surface grid, the walking grid, the GIS files and the exports. Keep one list of everything derived from the ground, and a test that compares them.

## Randomness

Parked cars, lamps, plain buildings and tree shapes need random choices. At first all came from one seeded sequence, so each item took the next number in line. Removing one item then shifts every later one, all over the city.

- One new pole changed 462 later poles.
- Dropping five false detections would have moved 128 to 146 parked cars.
- Hand corrections that name "the lamp at x, z" then point at nothing.

**For a new city, seed each object by its own id or position** (*advice*). Then you can add and remove things freely.

```js
// one in line: every later object depends on all earlier ones
const look = random();
// its own seed: nobody else notices
const look = hash(building.id, 'look');
```

If you already have one sequence, make every draw first and hide the unwanted object afterward. Never delete from a list whose order matters. Leave a placeholder: here an empty outline `[[]]`, a tree of height 0, or a traced building of kind `free`.

Seed every learned step too. A classifier without a fixed seed gave slightly different ground on each run.

## Hand corrections

Open data is wrong in hundreds of places, and you will fix them by hand. Where you store the fix decides whether it survives.

- **Put corrections in a data file that the pipeline reads,** with a reason and a source for each. Knoxville's is [`traced.json`](../../pipeline/traced.json), with 128 ground shapes, 92 flats and smaller groups for roofs, ramps, decks and crossings. Others are `missing.json` for buildings that the map lacks and [`false_trees.json`](../../pipeline/false_trees.json) for doubtful trees.
- **Never edit the output.** Some corrections here exist only in the shipped files, and a full rebuild would erase them. That made every later rebuild hard.
- **Name what you correct by id, or by position with a tolerance, and fail if nothing matches.** Hundreds of corrections here find a lamp or a road by its exact position. When the spot shifts, the entry does nothing and nobody is told. An audit found some that had died this way. There is still no general check for it.
- **Make each generator safe to run twice.** The second run must change nothing. Test that.

## Rebuild without surprises

- **Pin each input by date and checksum.** [The input list](../../pipeline/INPUTS.md) shows how. Overpass writes its download time into the file, so leave that line out of the checksum. Pin the small sources too: here the far land and the materials aren't pinned.
- **With a newer map extract the pipeline may stop with an error,** as it did here. Update the extract as a task of its own.
- **Apply the difference, not the rebuild.** Build twice from the same inputs, before and after your change, and patch the shipped map with the difference. [`patch_data.py`](../../pipeline/patch_data.py) does it for the height grids. It refuses when more than 3% of cells don't match the "before" build, and when the change is already in. An early version could apply a change twice. In tests that left ground up to 15.4 m off.
- **Expect a rebuild to move things you didn't touch.** Compare the whole of each file before and after, and explain every changed area.
- **Compare the survey year with today.** [`find_changes.py`](../../pipeline/find_changes.py) lists buildings that may have been built, altered or pulled down since. It listed 111 of 1,131, and each one still needs a person's look.

## Check a rebuild

1. Run the geometry checks: steep streets, holes, lanes, piers, rails, level faces. See [Checks](checks.md).
2. Run the audit against the sources, and compare it with the stored best values.
3. Rerun what is derived: walking surfaces, GIS files, covers.
4. Photograph the same ten or so cameras before and after, and a few random ones.
5. Look at the three places with the largest height change.
