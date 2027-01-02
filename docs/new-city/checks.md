# Checks

Part of [Model a new city](README.md). Before: [Performance and export](performance.md). Next: [Working with several agents](working-with-agents.md).

Three kinds of check find different faults. You need all of them.

| Kind | Finds | Misses |
|---|---|---|
| Geometry tests, without a browser | Holes, posts in lanes, steep streets, flicker | Anything that only looks wrong |
| Comparison with sources | Wrong heights, missing buildings, wrong roofs | What the source itself gets wrong |
| Looking, at eye height, along routes | Tilted lanes, buried shopfronts, odd objects | What can't be seen from the route |

## Automated tests that paid off

Build these early, roughly in this order. None needs a browser unless the table says so. [The checks guide](../checks.md) explains each one.

| Check | Catches | Here |
|---|---|---|
| Streets steeper than 28% over 8 m | Mounds and pits under bridges, lost approaches | `test/steepStreets.test.js` |
| Open edges of the ground | Holes | `tools/holes.mjs`, `test/holes.test.js` |
| Depth pictures from eye height (browser) | Ground that a shader leaves out | `tools/holes.mjs --look` |
| Posts and trees in lanes | Furniture left in a widened street | `tools/lanes.mjs`, `test/lanes.test.js` |
| City cut 1.5 m above ground under bridges | Piers in streets and on tracks | `tools/piers.mjs`, `test/piers.test.js` |
| Rails: lean, bumps, ties | Tracks on banks, ties in pavement | `tools/rails.mjs`, `test/rails.test.js` |
| Level faces of different colors | Flicker | `tools/level.mjs`, `test/level.test.js` |
| Zero normals, collapsed and repeated triangles | Black specks, waste | `test/meshNormals.test.js`, `test/meshBuffers.test.js` |
| Roof color against the aerial | Wrong roofs | `tools/roofs.mjs`, `test/roofs.test.js` |
| Trees without evidence | Ghost trees | `test/treeCover.test.js` |
| Shop floors against the walk outside | Sunken shopfronts | `test/marketFloors.test.js` |
| Simulated walks on roofs, seats and courts | Falls, traps, hovering | `test/farragutRoof.test.js`, `test/seatHeights.test.js` |
| Wall culling on and off | Missing objects and shadows | `test/visibility.test.js` |
| Derived files match the scene | Stale GIS and walking data | `test/gisTrees.test.js` |
| Signals at one crossing agree | Red and green together | `test/crossingPhase.test.js` |
| Tires touch the ground | Floating cars | `test/tyreContact.test.js` |
| Exported light against the viewer (browser) | Glow, lost lamplight | `tools/bake-check.mjs` |
| Credits and licenses are present | A missing notice | `test/credits.test.js` |

*Advice for the first weeks of a new city:* add three tests that Knoxville got late or still lacks. Compare the drawn pavement with the survey from curb to curb, not only along the middle. Test that every hand correction still matches something. Test that no street leaves the exported blocks.

### Lists of known faults

A first run finds hundreds of old faults. Store them in a file, with a reason for each group. The test then fails on any *new* one, and also when a listed one is gone, so that the list shrinks. An empty list is the strictest test.

### Prove that the test can fail

Break the code on purpose, see the test fail, then restore it. Do it for every new test. Expect surprises: a suite that looks thorough may miss many planted faults, above all in things that are only drawn, such as light. Plant faults above all where the check skips something: on bridges, at block edges, below decks.

## Tests of low value

| Test | Problem | Better |
|---|---|---|
| Exact numbers of triangles or cars | Blocks harmless and useful changes | A limit with about 25% of headroom, or a check for waste |
| Screenshots that nobody judges | A block with all textures blanked passed | A few views that each show something different, plus a test for blank pictures |
| Searching the source with a pattern | Breaks on harmless edits and passes real faults | Test the result |
| Wording of errors, names of exports | Never finds a fault that matters | Leave out |
| Average pixel difference as proof of likeness | Moves with light, leaves and bricks | Use it to choose where to look |
| Deep comparison of two meshes | A failure prints every vertex and may hang | Compare names or hashes |
| A test on an empty or toy world | Passes while the real one fails | Load the real map where placement matters |
| Running the whole suite on a shared computer | Everyone waits, and timings are ruined | Run the changed files there and the whole suite in CI |

"All tests passed" after a visual change says little. Hundreds of passing tests accompanied buried windows and a floating planter. Also make sure that a test run with *no* tests fails, and read which tests were skipped.

## Scores that flatter

- **Circular:** heights compared with the survey that they came from. This proves the pipeline, not the city.
- **In the wrong place:** street height along the centerline, while the lane edge climbs a bank.
- **Without the sample size:** 98.4% of roofs, measured on 376 of 1,051 parts. Over all parts it was 94.3%.
- **Counts instead of places:** the number of trees stayed the same while trees were swapped. Compare by position.
- **Not worse than at the start:** allows a repair to be undone. Raise the stored value after each repair and never lower it.

## Drive it and walk it

Reviews of favorite views passed again and again. The first drive along the main roads and the first walk along the main sidewalks each found serious faults within the first round. **Do both before you model details,** and again after each large change to the ground.

### How

1. Order the streets by importance. Do a group of them per round.
2. Take a picture at eye height every 25 to 40 m, in **both** directions: 1.4 m in a lane for a driver, 1.6 m on both sidewalks for a walker, every few meters.
3. Put them on contact sheets, in order, with the position printed on each. Use pictures large enough to see a curb. Look at each one.
4. Walk squares around the edge and through the middle, and every alley.
5. For each fault, write position, cause and repair. **Look for the cause first.** One cause explained 17 stretches of road here.
6. Search the whole map for the same cause, by a test and not by eye.
7. Drive the repaired stretch again, both ways, and look at its neighbors.
8. Repeat in the exported city. Some faults exist only there.

This prints cameras for one street in this repository. Save it in the root folder as `drive.mjs`. It follows the ground or deck that people walk on, so check bridges that are closed to walkers by hand.

```js
// node drive.mjs "South Gay Street"    cameras both ways, one every 30 m
import { loadWorld } from './src/world.js';
import { read } from './src/read-node.js';
const W = await loadWorld(read), step = 30, out = [];
for (const [p, , , name] of W.city.roads) {
  if (name !== process.argv[2]) continue;
  const at = [];                                     // points along the line, with its direction
  for (let i = 0, rest = 0; i + 3 < p.length; i += 2) {
    const [x, z, u, v] = p.slice(i, i + 4).map(q => q / 10), l = Math.hypot(u - x, v - z);
    for (; rest < l; rest += step) at.push([x + (u - x) * rest / l, z + (v - z) * rest / l, (u - x) / l, (v - z) / l]);
    rest -= l;
  }
  for (const s of [1, -1]) for (const [x, z, dx, dz] of at) {
    const ex = x - s * dz * 2, ez = z + s * dx * 2;  // 2 m to the right of the middle
    const y = W.walkAt(ex, ez) + 1.4;                // a driver's eye
    out.push(`"${[ex, y, ez, ex + s * dx * 20, y - .5, ez + s * dz * 20].map(n => n.toFixed(2))}"`);
  }
}
console.log(out.join(' '));
```

Pass what it prints to `node tools/photo.mjs out/drive_ 960x540 …`, a few dozen cameras at a time.

### What to look for

| On the road | On the sidewalk |
|---|---|
| Lane tilts, climbs or falls away | Door, window or awning at the wrong height |
| Bank or wall foot inside the edge line | Steps or ledges where the walk should be smooth |
| Lines that kink, double, form a V or stop | Floating or sunken slabs, planters, benches |
| Posts, trees, piers or cars in the lane | Things that you walk through, or air that stops you |
| A ramp that ends at a bank: a missing tunnel | Gaps under fences, holes behind walls |
| Red and green signals at once | Repeated, mirrored or glowing signs |
| A straight line where everything stops: a missing block | Grass where there is paving |

## Random places

Fixed views confirm what is already fixed. Choose places by a seed, and write the seed down *before* you look.

- Judge each place from pictures, before you read what others found there.
- Look for shared causes. The audit here listed 26 faults ([`findings.csv`](../../tools/audit/baseline/findings.csv)), and many of them had a cause in common.
- After repairs, test places where the repair applies but that nobody reported.
- `node tools/spot.mjs --inspect` picks a little-visited place, prints its cameras and looks up openly licensed photographs near it. A log keeps what was checked.

[The audit](../../tools/audit/README.md) measures ground, trees, buildings, decks and roof colors against the survey, five aerials and the current map, with a stored best value for each measure. For a new city, adapt it after the first full build.

## When you see a fault

1. **Render the same view on the old commit** in a second worktree. Many suspicious spots are older than your change.
2. **Ask which mesh the camera hits.** List the meshes along the ray in order. Often an older copy stands in front.
3. **Print the numbers there:** map cells, ground heights, nearest triangles. Don't patch over it first.
4. **Look for siblings.** Signals, awnings and doubled trees each took two or three repairs, because the first looked at one kind only.
5. **Look at the neighbors after the repair.** Nearly every change to the ground uncovered or caused a fault beside it.

## Check it in the game itself

- Use one city at a time. Wait until every block has arrived and the camera stands still before you compare pictures.
- Compare the new city with the one that is live, from the same views, on foot, by day and at night, at phone and computer quality.
- Report faults that the change caused apart from older ones.
- Say what you didn't test. "Not tried on a phone" pointed straight at later faults.
