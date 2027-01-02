# Modeling tips

The best lessons from work on this model, kept by Claude Code. Claude adds, rewords and deletes tips as it learns. Keep the list short: a tip stays only if it would have saved real time or caught a real mistake. The [workflow](modeling-workflow.md) and [photo comparison](photo-comparison.md) guides hold the rules and the camera methods.

## Start with these

- **Hold the lens at its true field of view.** All photographs from one phone lens share it, so take it from the best-solved ones (56.6° for a 24 mm iPhone lens held sideways). A free lens hides a wrong position by zooming a little. One yard came out 7 m too short that way, with misses of only 8 pixels.
- **Never fit a camera to points that were measured from the same photograph.** The misses shrink and prove nothing. Use the survey, another photograph, or things of known size.
- **Crop the same window from the photograph and the render, and compare at full size.** Print a ruler on both. Pairs that look finished at a third of the size still held dozens of differences.
- **Look straight down.** Render the place from above and lay the plan over a public-domain NAIP aerial, as an SVG in map coordinates. It takes a minute and shows any error over a meter. A road edge that was 6 m off had looked right from the sidewalk. First check the aerial's own offset at a place you trust.
- **Use what a photograph does not show.** A sign that would stand in front of another camera cannot stand there. Two photographs of the mural on Central moved a signpost 3 m and cleared a freight car off the tracks. Ask the same of a guessed position: a pad once stood where a stream would have been behind it, and no photograph of it showed water.
- **Write the test, then break the code to see it fail.** Do this for every fix. Test positions as they are drawn. A sculpture once passed its test and still stood in a trunk, because `trees.js` moves two mapped trees after the lists are read.

## Finding evidence

- **Set walls by the laser survey, not by the map outline.** South of the tracks on Central the outlines are 0.9 to 2.3 m off. Cameras fitted to them missed by a pixel and still made the street 1.2 m too short. Plot the LiDAR returns from above with their heights. Parapets show the walls, and even a garden wall of 2.5 m stands out, stub by stub.
- **Date every source before trusting it.** Loaned sculptures, planting and shopfronts change. Owners and organizers often post dated pages with a photograph of each item in place. Those beat undated pictures from a search.
- **Place an object by what stands behind it.** Name three things in the background, then find the spot on the plan where they line up. The horn on Krutch Park's extension was placed from the pump house's apparent width, the hedge and a bench. A guess from the caption had put it 14 m away.

## Solving a photograph's camera

- **Let known sizes measure for you.** Crosswalk bars, fence bars and parking bays repeat at one spacing, a precast barrier is 10 ft long and a door leaf about 0.9 m wide. Solve for that size instead of single points. Crosswalk bars that came out 2 feet apart confirmed one camera. A 3.05 m barrier that came out 3.4 m showed that another stood 0.2 m too high.
- **Solve neighbors together.** Two photographs of one corner from opposite sides fix it to a few centimeters, even when one is a snapshot of something else. If near and far things line up the same way in both, they were taken from one spot at two zooms. Solve one position with two lenses.
- **Trust directions, not distances, along the ground.** From eye height a pixel is worth 0.75 m at 30 m. Put the object on a line you know, such as a curb or a wall, and take only the direction from the photograph.
- **Check the camera against the phone's sensors, but don't fit it to them.** GPS, compass and gravity catch a gross error. Matched points are several times finer. [How far to trust each one](photo-comparison.md#check-against-the-phones-sensors).

## Drawing a wall, a mural or a big sign

- **Flatten the wall first, then rule it.** This works for every front, not only for paintings. Read windows and pipes off it in meters, then flatten a second photograph and compare. One front read by day and at night agreed within 10 cm. With the camera solved, resample the photograph onto the plane of the wall in a scratch folder. Print a ruler in centimeters on each crop and read the outlines off it. Redraw the canvas beside that flat picture, which takes 2 seconds, and check the tones again in the model.
- **Draw back to front in the wall's own units.** Smooth outlines through a few points carry most of the likeness. Next come soft patches of light and dark, then thin strokes that only lighten or darken what lies under them. Strokes in fixed colors flatten the shading. Brick courses and real windows cut out of the paint make it read as a mural, not a poster.

## Finding mistakes

- **Photograph from random places, by day and at dusk.** Pick 40 to 50 eye-level spots with a seeded generator and change the seed each round. Fixed views only confirm what you already fixed. Count draw calls there too, because the heaviest view is rarely a fixed one.
- **Before blaming your change, render the same view on the old commit.** Use a second worktree. Many suspicious spots turn out to be older or to belong to the shader.
- **Test that every part touches something.** Join the triangles whose surfaces meet, then look for a group that neither rests on the ground nor joins the rest. A sign, a rope, a horn and seven ribs hung in the air through hundreds of reviewed photographs. This test found the last three in six seconds. Then look at the real thing before closing a gap: the sign was missing its base, not hung too high.
- **Let a test walk the place.** Spread out from inside a yard to find a gap in its barrier, step along a sidewalk to find a ledge, and check every parked car against the walls. A review of one finished block found all three, after nine views had matched their photographs.
- **Measure a street at both edges, not only along its middle.** Neyland Drive was level along much of its centerline while a bank 6 m high stood in the lane beside it. Cross sections against the survey found every such place in one pass.
- **Ask which mesh the camera hits.** When a surface looks wrong, cast a ray through that pixel and print the names in order. A plain wall that covered a new one turned out to be an older model of the same building in another file.
- **Print the numbers under a small blemish.** Read the map cells, the terrain samples or the nearest triangles there before drawing a patch over it.
- **In tests, compare names, not meshes.** A failed `assert.equal` on two meshes tries to print every vertex. One such test ran for 80 seconds and was killed without a message.
- **After a scripted edit of coordinates, print the result.** A search-and-replace once turned `20.6` into `2.6` and planted shrubs in the street. All tests passed.

## Building

- **Seat objects on the surface that is drawn.** Sample it at several points under a base, not only at its corners. Sink the base a few centimeters into the lowest point.
- **Let one kind of ground run under the next.** Two traced edges never meet exactly, and whatever lies below shows through the gap in bright chips. Strips of one ground need the same points along the edge they share, or pale lines appear between them.
- **Give thin shapes a thickness.** Two faces in the same place, facing opposite ways, shade each other in triangles. Two centimeters is enough.
- **Keep the edges between kinds of ground on the map's grid.** At any other angle they show as a staircase. The shader also picks a cell up to 1.1 m away, so give the paved cells along a bed the kind of that bed. Otherwise slivers of grass show inside the mulch.
- **When stamping ground, compare the whole mask before and after.** `2f_ground.py` sharpens everything within 7 m again, and a narrow path nearby can close. Always start from the unstamped files.
