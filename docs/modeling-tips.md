# Modeling tips

The best lessons from work on this model, kept by Claude Code. Claude adds, rewords and deletes tips as it learns. Keep the list short: a tip stays only if it would have saved real time or caught a real mistake. The [workflow](modeling-workflow.md) and [photo comparison](photo-comparison.md) guides hold the rules and the camera methods.

## Finding evidence

- **Date every source before trusting it.** Loaned sculptures, planting and shopfronts change. Owners and organizers often post dated pages with a photograph of each item in place. Those beat undated pictures from a search.
- **Place an object by what stands behind it.** Name three things in the background, then find the spot on the plan where they line up. The horn on Krutch Park's extension was placed from the pump house's apparent width, the hedge and a bench. A guess from the caption had put it 14 m away.
- **Check left and right against the map before believing a position.** Ask what would have to be visible from there. A pad once stood where the stream would have been behind it, and no photograph of it showed water.
- **Look at the frame's edges and at old photographs again.** After a round of modeling you recognize things you passed over before. The lattice arch over the park's gate had been written off as a holiday decoration until a summer photograph showed it too.

## Finding mistakes

- **Photograph from random places, by day and at dusk.** Pick 40 to 50 eye-level spots with a seeded generator and change the seed each round. Fixed views only confirm what you already fixed.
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
