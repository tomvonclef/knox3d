# Modeling tips

The best lessons from work on this model, kept by Claude Code. Claude adds, rewords and deletes tips as it learns. Keep the list short: a tip stays only if it would have saved real time or caught a real mistake. The [workflow](modeling-workflow.md) and [photo comparison](photo-comparison.md) guides hold the rules and the camera methods.

## Finding evidence

- **Date every source before trusting it.** Loaned sculptures, planting and shopfronts change. Owners and organizers often post dated pages with a photograph of each item in place. Those beat undated pictures from a search.
- **Place an object by what stands behind it.** Name three things in the background, then find the spot on the plan where they line up. The horn on Krutch Park's extension was placed from the pump house's apparent width, the hedge and a bench. A guess from the caption had put it 14 m away.
- **Check left and right against the map before believing a position.** Ask what would have to be visible from there. A pad once stood where the stream would have been behind it, and no photograph of it showed water.
- **Look at the frame's edges and at old photographs again.** After a round of modeling you recognize things you passed over before. The lattice arch over the park's gate had been written off as a holiday decoration until a summer photograph showed it too.

## Solving a photograph's camera

- **Hold the lens at its true field of view.** All photographs from one phone lens share it, so take it from the best-solved ones (56.6° for a 24 mm iPhone lens held sideways). A free lens hides a wrong position by zooming a little. One yard came out 7 m too short that way, with misses of only 8 pixels.
- **Never fit a camera to points that were measured from the same photograph.** The misses shrink and prove nothing. Use the survey, another photograph, or things of equal size.
- **Lay the plan over an aerial.** Open a public-domain NAIP crop in the browser and draw the model's outlines on it as an SVG in map coordinates. It takes a minute and shows any error over a meter. First check the aerial's own offset at a place you trust.
- **Let repeated things measure for you.** Crosswalk bars, fence bars, barrier blocks and parking bays have one spacing. Solve for that spacing instead of the single points. Bars that come out 2 feet apart confirm the camera.
- **Solve neighbors together.** Two photographs of one corner from opposite sides fix it to a few centimeters, even when one of them is a snapshot of something else.
- **Look for parallax between two photographs before solving two positions.** If near and far things line up the same way in both, they were taken from one spot at two zooms. Solve one position with two lenses. That fixes the ratio of the lenses and stops the two cameras from drifting apart.
- **Use factory sizes as a ruler.** A precast barrier is 10 ft long, a brick course with its joint about 8 cm, a door leaf about 0.9 m wide. One 3.05 m barrier that came out 3.4 m showed that the camera stood 0.2 m too high.
- **Trust directions, not distances, along the ground.** From eye height a pixel is worth 0.75 m at 30 m. Put the object on a line you know, such as a curb or a wall, and take only the direction from the photograph.
- **Use what a photograph does not show.** A sign that would stand in front of another camera cannot stand there.

## Drawing a mural or a big sign

- **Flatten the wall first, then rule it.** With the camera solved, resample the photograph onto the plane of the wall in a scratch folder. Print a ruler in centimeters on each crop and read the outlines off it. The drawing then lands in the right place the first time.
- **Draw in the wall's own units, back to front.** Smooth outlines through a few points carry most of the likeness. Next come soft patches of light and dark, then many thin strokes that only lighten or darken what lies under them. Strokes in fixed colors flatten the shading.
- **Compare flat before comparing in the scene.** Redrawing one canvas beside the flattened photograph takes 2 seconds. Check the tones again in the model, where the light changes them.
- **Give the paint its wall.** Brick courses, a slight change of tone from brick to brick, real windows cut out of the painting and the pole in front of it make it read as a mural, not a poster.

## Finding mistakes

- **Photograph from random places, by day and at dusk.** Pick 40 to 50 eye-level spots with a seeded generator and change the seed each round. Fixed views only confirm what you already fixed.
- **Crop the same window from the photograph and the render, and compare at full size.** Print a ruler on both. Pairs that look finished at a third of the size still held dozens of differences.
- **Before blaming your change, render the same view on the old commit.** Use a second worktree. Many suspicious spots turn out to be older or to belong to the shader.
- **Print the numbers under a small blemish.** Read the map cells, the terrain samples or the nearest triangles there before drawing a patch over it.
- **Write the test, then break the code to see it fail.** Do this for every fix. Test positions as they are drawn. A sculpture once passed its test and still stood in a trunk, because `trees.js` moves two mapped trees after the lists are read.
- **Test that every part touches something.** Join the triangles whose surfaces meet, then look for a group that neither rests on the ground nor joins the rest. A sign, a rope, a horn and seven ribs hung in the air through hundreds of reviewed photographs. This test found the last three in six seconds. Then look at the real thing before closing a gap: the sign was missing its base, not hung too high.
- **After a scripted edit of coordinates, print the result.** A search-and-replace once turned `20.6` into `2.6` and planted shrubs in the street. All tests passed.

## Building

- **Seat objects on the surface that is drawn.** Sample it at several points under a base, not only at its corners. Sink the base a few centimeters into the lowest point.
- **Give thin shapes a thickness.** Two faces in the same place, facing opposite ways, shade each other in triangles. Two centimeters is enough.
- **Keep the edges between kinds of ground on the map's grid.** At any other angle they show as a staircase. The shader also picks a cell up to 1.1 m away, so give the paved cells along a bed the kind of that bed. Otherwise slivers of grass show inside the mulch.
- **Let one kind of ground run under the next.** Two traced edges never meet exactly, and whatever lies below shows through the gap in bright chips.
- **When stamping ground, compare the whole mask before and after.** `2f_ground.py` sharpens everything within 7 m again, and a narrow path nearby can close. Always start from the unstamped files.
- **Make rust and bronze darker and grayer than they look in the photograph.** The evening light in the viewer turns a sampled brown bright orange.
- **Count draw calls from many places.** The heaviest view is rarely one of the fixed ones.
