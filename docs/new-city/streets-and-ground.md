# Streets and ground

Part of [Model a new city](README.md). Before: [The pipeline](pipeline.md). Next: [Buildings and photographs](buildings-and-photos.md).

Get this right first. Trees, lamps, doors, cars, fences and people all stand on the ground. Each later repair of the ground moves them.

## Walls and banks beside a street

This was the costliest mistake. It was found last, on the first drive along the main roads, after some 250 issues and pull requests.

The ground has one height every 4 m. Triangles join the heights. Where a wall or bank stands between two of them, the triangle across the step is a slope, and it begins in the lane.

```
 What the survey shows                      What a 4 m grid draws

                     _________ court                          o_________ court
                    |                                       /
                    | wall                                /
  ____lane____lane__|                     ____lane____o/
  curb            curb                    curb        ^ the slope begins here,
                                                        inside the lane
  o = a stored height, 4 m from the next one
```

- **Recognize it:** drive at eye height, in both directions. The lane tilts toward a wall, a bank covers the edge line, or the road falls away from a bridge end. From above and from the sidewalk views used for buildings it looks fine.
- **Measure it:** compare the drawn pavement with raw ground returns across the whole street, from curb to curb. The centerline alone hides it.
- **Cause:** the grid, not the survey.
- **Knoxville:** 17 stretches. Neyland Drive climbed up to 8.7 m under a transit station, and one side of World's Fair Park Drive was up to 3.8 m too low. [Pull request #260](https://github.com/tomvonclef/knox3d/pull/260) has the repair. On January 2, 2027 it was still in review.

**The fix: give each street a bed.**

1. Take cross sections of the raw ground returns every few meters along the street.
2. Set the pavement to the surveyed height from curb to curb, smooth along the street.
3. Put the whole step outside the curb. On a grid: find every triangle that touches the pavement, and set *all* of its corners to the street's height, also those that lie outside the curb. The step then falls in the next cell. Leave corners alone that belong to another street. Draw the wall there, or let a bank rise.
4. Do it in one place while the map loads, and leave the surveyed height file as it is. The rule then stays visible and reversible.
5. Seat everything else on the result: walking, trees, lamps, doors, exports.

Where the survey sees nothing, such as under a building over the street, run a straight line between the measured ends and call it an estimate.

**A grid can't do everything.** Two roads side by side with 8 m between their heights need a wall of their own. So do tunnels.

### Reshaping ground needs limits

A bed can meet its own goal and still do damage next door. The first bed for the railroad built a pyramid of earth against a stone bridge abutment, and lifted a street's edge by 1.1 m.

- Limit how far any street *edge* may move (35 cm here). Don't protect by distance from a grid point: a point 6.9 m from the middle of a street still had triangles in its pavement.
- Leave the ground in front of abutments alone.
- Test the steepness of new banks between the grid points as well as at them.

After every change to the ground, check this list at the spot:

- [ ] Street edges and curbs
- [ ] Bridge ends and abutments
- [ ] Door sills and the foot of each neighbor
- [ ] Trees, shrubs and lamps that seat themselves
- [ ] Kind of ground. A court that was hidden in shade may turn out to be classed as lawn.
- [ ] Walking heights, and holes

## Ground under bridges

Surveys classify parts of bridge decks as ground. They have no returns under a deck, so a grid fills the gap with whatever is near.

- **Recognize it:** a street that climbs a mound or drops into a pit under a bridge. Test every street for slopes of more than 28% over 8 m. In Knoxville this found mounds of 3 to 9 m and a 5 m pit. Pick your own limit from the city's steepest real street.
- **Fix:**
  1. Dig out the ground under each deck, as wide as the *surveyed* deck plus a margin. The mapped width leaves a rim of deck behind.
  2. Carry each street through the gap at its own level, from good ground on both sides.
  3. Don't let the abutment of one bridge protect the deck of another.
  4. Protect the real approaches. Digging out a true ramp leaves a dip before the bridge (2.8 m in one version). Test two or three approaches by name.
- **Expect false alarms.** Many steep places are real walls and ramps. Keep those in a list with reasons.

## Bridges

- **Lay every mapped bridge over the aerial first.** One footbridge line ran about 5 m beside the bridge, so its heights came from the road below. The deck sagged to 0.7 m above the avenue. Its true height is about 12.5 m above.
- **Read the deck from raw points** along the line that you see on the aerial. The height should run smoothly from end to end. Flag any sag.
- **Measure the width from raw points too.** Smoothing the survey first made slabs look about 0.5 m wider on each side. Parapets may be in another class: adding 0.4 m per side matched the National Bridge Inventory best. Decks can change width along their length.
- **Ease the joints.** Rails had a step of 25 cm where a creek bridge began. Look at both ends of each bridge at eye height.
- **Keep decks slim and shared.** One plan should give the mesh, the walking deck, the rails and the minimap.

### Piers

Generated piers land in the streets below. Cut the finished city 1.5 m above the ground under each bridge, and compare the cut with streets, tracks and service roads. Move a pier along its bridge to the nearest free point. Here 17 of 172 moved, by 6 to 19 m.

- Test the whole foot, not its center.
- Test the *drawn* pier. One stood in the middle of an avenue because the code checked one side and drew the leg on the other.
- For a pier that people notice, combine sources: spans from the bridge inventory, lidar returns below the edges of the deck, and a licensed photograph.

## Roads over roads, underpasses and tunnels

- **List every `tunnel`, `layer` and `bridge` tag at the start,** and decide each one: a deck above lowered ground, or portals and a wall. A height map can't show a passage. `2_city.py` skips every way tagged `tunnel=yes` or `tunnel=building_passage` and doesn't report it. So two tunnels are missing in Knoxville, and their ramps end at a bank of earth. Somebody noticed it only when they drove there. On January 2, 2027 both were still unsolved, so there is no worked example to copy.
- **Keep the height of each road, not only of each place.** A top-surface grid knows the highest road. Walkers, paint and cars on the lower one then use the wrong height. A median over nearby decks mixes the two.
- **Paint follows its own road.** At the map's edge, lane lines of an overpass were matched to the wrong deck and lay on the ground below.
- **Clear what doesn't belong below.** Four trees stood in the road under a station, as second copies of trees on the platform above.

## Railroads

- **Give tracks a bed,** for the same reason as streets. On the plain grid, one rail was on the flat and the other already on the slope, and the track followed each bump. Level the ground across the track, smooth it along, and let the bank begin beside it at 1 m up per meter across. Here track leaning more than 20% fell from 352 m to 4 m of 16.9 km.
- **Model ties as solids, set low.** See-through ribbons look right in a viewer and vanish in an export. Ties standing 13 cm high looked like beams and cost over 100,000 triangles. With tops 5 cm above the ballast, only the tops are needed, about 7,000.
- **No ties in pavement.** End them before the curb, and ease the rails down over about 4 m until they lie flush.
- **On a cross slope, ties can cover a rail.** Lower the tie until it clears both.
- **The map keeps abandoned tracks.** Check each one in the newest aerial.

`node tools/rails.mjs` measures all of this. [Railroad ties](../checks.md#railroad-ties) lists the limits.

## Courts, terraces and retaining walls

Split the terrain along the *whole* boundary of a lowered court, not only along the wall. Otherwise the next triangles still run from the sidewalk down to the lower corner, and leave a gap at each end that shows what lies under the city. Carry the split on to the point where both levels meet. Give each side its own height function, and use it for cars, lamps, paint and walking.

## Water and shores

- **End the ground mesh on the water's outline, and use the same points for ground, wall and water.** Add a point wherever the outline crosses the side of a terrain triangle.
- **Don't hide ground in a shader.** Its mask has square cells, the outline doesn't, and the difference is a row of holes. It also can't be exported.
- Trace the shore from the infrared band, where water is dark. Mark the parts hidden under decks as estimates.
- Close the seam between two water surfaces with a small lip below the surface.

[`src/shore.js`](../../src/shore.js) is the worked example.

## Holes

Use two checks, because each finds what the other misses.

| Check | Finds | Cost here |
|---|---|---|
| Triangle sides that only one ground triangle has, with a clear line of sight from outdoors | Cracks and open ends | About 30 s, no browser. Put it in the test suite. |
| Depth pictures at eye height, every 8 m in three directions | Ground that a shader leaves out | About 30 minutes for the whole map. Run it after changing such a shader. |

Neither sees a hole that shows only from the air, one under a bridge, or one that exists only in exported blocks. Look at a few blocks from above and below.

Don't trust the first list of "known holes". Look at each entry first, because many may be no holes at all. An empty list makes the strictest test.

## Curbs, lanes and paint

- **Settle the cross section first.** From the building outward: walk, planting strip, curb, parking lane, travel lane. Derive paint, cars and posts from that one curb line. A strip by some street trees was drawn as grass, then as concrete. It was an asphalt parking lane.
- **Widths:** take lanes and widths from the map, then correct them in the aerial. Many streets have none, and turn lanes are often missing. Generated roads are good to about 0.3 m at medians and about a meter at arrows and driveways.
- **Let roads share pavement.** Opposite halves of a divided road split what they share. A ramp gives way to the highway that it joins. Without such rules, edge lines cross lanes.
- **Smooth the centerline before you paint it.** Lines kink, double and form a V where map lines bend or join. Look straight down at every large junction.
- **Draw parking stalls only where an aerial shows them,** and stop them at driveways.
- **In exports, draw lane lines as thin shapes 2 cm above the ground.** In a texture of 8 pixels per meter they smear.
- **Crosswalks:** the map says where, the aerial says how: bars, two lines, brick or nothing. Keep a list of those that don't exist.
- **Signals at one crossing share one phase.** Compute it from the crossing, not from each pole. Two poles fell in different cells of a grid here, and a driver saw red and green together. Group the crossings of one large junction first.

## Sidewalks and storefronts

- **Each street has its own sidewalk.** A table per street and side (pattern, joint spacing, tone, wear, curb) is cheap and makes places recognizable. See [`src/sidewalks.js`](../../src/sidewalks.js).
- **One slab has one color across its width.** If the curb strip and the walk pick colors separately, a line appears where there is no joint.
- **Seat each door, sill and awning on the walk in front of it.** One floor height for a whole building fails on a slope. Awnings hung at chest height, and two shopfronts lay 1.5 to 2.5 m below the sidewalk. Found again and again, last on the first sidewalk walk ([issue #263](https://github.com/tomvonclef/knox3d/issues/263), open on January 2, 2027).
  - The repair in [pull request #265](https://github.com/tomvonclef/knox3d/pull/265) (merged) is the example to copy. Both sides of a corner building share one level floor, and the sills run level round the corner. Each door moves to the walk in front of it, and the base takes up the slope. `test/marketFloors.test.js` checks it.
  - A test for broad surfaces between knee and head height over a walk finds most of them. Make its range wide: one that began at 1.25 m missed an awning at 0.6 to 1.0 m.
  - When a detail hangs at a silly height, measure the thing it is attached to. That awning was fixed to a front that stood 2.5 m too low.
- **A level slab on sloping ground floats at one side and sinks at the other.** Let plazas, stages and floors follow the ground, or give them a visible base.

## What stands in the street

Lamps, signals, meters, trees and benches are placed from the mapped width. Then someone widens the street from the aerial, and they stand in the lane.

- Run a "posts in lanes" check in the same change as any new width. Here the first count was 78. In the end 104 were left out and 11 moved to surveyed places.
- If no source shows where a generated post stands, leave it out. Don't invent a new spot.
- **Posts in the road can also mean that the road is wrong.** 106 objects on one street stood on a median that hadn't been modeled. Rounding the corners between streets had paved it, because that step fills every narrow gap. After such a step, list the gaps between opposite one-way roads that it closed and compare them with the aerial.
- Test the places where things are drawn, not the input lists. Later code often nudges them.
- Plant a post in each kind of lane to test the check: on bridges, beside footways, on service roads, on rails. The first version missed the bridges.

Trees need the same test against lanes, rails, water and every style of building. Eleven trunks stood inside apartment buildings here.

### Parked cars

Finding cars in 30 cm aerials mostly finds other things: highway edges, shadows, umbrellas, trailers. Three rounds took the count from 14,298 to 12,605, 4,850 and 2,757.

1. Accept a car only in a lot, along a curb or in a wide yard.
2. Reject strings of cars along one continuous edge.
3. Turn each crop to the car's own axis and look. If you aren't sure, leave the space empty.
4. Test what remains against walls, lanes and other cars in the finished model.
5. Last of all, fit the four tires to the ground. Any later move makes cars float.

[The parking review](../../references/parking.md) has the details.
