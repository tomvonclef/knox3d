# Performance and export

Part of [Model a new city](README.md). Before: [Light, distance and walking](light-and-walking.md). Next: [Checks](checks.md).

Keep the master at full detail. Apply budgets in the export or the app, and keep each reduction reversible.

## Start with one block

Export one block in the first weeks and open it in its final program, by day and at night, near and far, on a phone and on an ordinary Windows laptop. Most faults in this part show up there within an hour. Found later, each of them means rebuilding the whole city.

## What an export loses

An exported city is a second model. Each of these looked right in the viewer.

| In the viewer | After export | Do this |
|---|---|---|
| See-through ties, chain link, decals, glass | Gone. Many converters skip transparent surfaces. | Model what matters as solid shapes or paint it into the ground |
| Soft color on a small mesh | Hard, flat shards. Each triangle gets one color. | Paint wear into the ground map |
| Patterns drawn by shaders, such as brick | Blurred. A course is about 8 cm and the picture has 3 to 16 pixels per meter. | Bake the average and run the pattern's own shader near the player |
| Lamplight in a landmark's own coordinates | Missing or in the wrong place | Run the shader in the building's own frame while baking |
| Lit windows and painted white walls | Both glow, or neither does | Export a surface's own light separately |
| Signs, flags and trees from special code | Missing | Count each kind in both versions |
| Towers with fine parts | Holes, after the simplifier joined what doesn't belong together | Turn off fallbacks that ignore color and connection. Fail if a triangle spans two colors. |
| Lane lines in the ground texture | Smeared | Draw them as thin shapes 2 cm above the ground |

**Compare in numbers.** `tools/bake-check.mjs` compares thousands of spots on landmarks with the viewer, by day and at night. Unit tests can't see whether light lands in the right place. Let the check also report how much of each landmark it compared.

**Look at the coarsest level.** People see it first, until finer pieces arrive. Doors and shopfronts may look folded there. Keep full detail for the few triangles around important doors.

**Open each block in two other programs** too, such as three.js and Blender. They show what your own viewer forgives.

## Blocks

- **Give each whole building to one block,** with all its parts. Whatever fills in outside must use the same rule.
- **Keep the ground's pixels per meter equal** across block sizes, or a street turns blurry at a line.
- **Draw the list of blocks over the map.** Mark each empty square as intended or missing. In Knoxville one missing 256 × 128 m square cut lane lines and rails off in a straight line. Somebody noticed it while driving. Test that no street leaves the blocks except at listed places.
- **Load water before its ground, or together with it.** Otherwise the sky shows in the riverbed.
- **Give anything that may move its own mesh,** with a closed edge where it meets the rest.
- **Keep cheap ground under everything,** always loaded. It hides late or failed blocks.
- **Names and manifest fields are a public interface.** Consumers depend on them. Run the current app on the new city before you remove one.

### Load and unload

- Load by distance and by direction of travel. Keep blocks a little past the edge, or a step back and forth loads the same block again and again. The preview here keeps them 56 m longer and looks one second ahead.
- Visible blocks first. Limit the bytes uploaded per frame. Limit parallel loads, and give each download a time limit, so a stalled one can't hold a slot for good.
- Removing hundreds of single objects stalls more than loading them. Draw each kind of plant in a block as instances of one shape.
- When zoomed out, use the area that is visible on the ground, not a fixed window of blocks.
- Test for leaks by leaving and coming back. After the graphics card has finished its work, memory should match the first visit.

[Block window](../exporting/block-window.md) has the limits used here and the alternatives that were rejected. [Babylon Lite export](../exporting/babylon-lite.md) describes the converter.

## Draw calls and triangles

- **Measure heavy random views at street level,** not the showpiece. The limit here is 340 draw calls and 5 million triangles.
- **Let big walls hide the city behind them.** Mark the continuous, opaque wall spans of each landmark and skip what lies wholly behind them. In test views this cut draw calls by about half to two thirds. Never mark a span across a door, arcade or glass. Compare the pictures with it on and off, shadows included. Open places gain almost nothing.
- **Skip the parts of large meshes that are off camera.** Split the index into short runs.
- **Share vertices whose every attribute matches.** It saved 31% of buffer bytes here.
- **Remove waste where it is built:** posts drawn twice at shared ends, frames inside frames, collapsed corners.
- **Fewer draw calls don't always mean more frames.** Time it on real hardware.

[Light and visibility](../architecture/light-and-visibility.md) explains the methods.

### Trees cost more than buildings

Many leaves lie behind each other at each pixel. To confirm it, halve the resolution: if the frame time falls by half, the cost is in the pixels. A cheaper leaf light, computed per corner instead of per pixel, helped most. Sorting trees by distance and adding a middle detail level gained little.

## Shaders

A shader that runs fast can still take very long to *prepare*. On Windows a first visit can freeze for many seconds, because compilers there copy each called function into every place that calls it.

1. **Prepare pipelines asynchronously.** Start with simple baked surfaces and switch the detailed ones on when they're ready. Don't let play begin while necessary ones are missing.
2. **Keep the number of variants small and fixed.** Give every part the same inputs. A shared blank picture avoids a second variant for parts without a night picture.
3. **Count the pipelines requested after play begins.** It should be zero.
4. **Use separate shaders for ground, decks, roads and walls.** One program with 50 wall patterns is mostly unused code at each wall. Call a large function once, and never in a loop.
5. **Draw pattern shaders with one sample per pixel.** With four, Apple's graphics processors took six to eight times as long.
6. Make shaders smaller only after steps 1 to 3, and measure again first. A rewrite here made them up to 60% smaller, and Microsoft's compiler then took about half as long. It was closed all the same, because by then the freeze no longer showed on Windows, and a Mac showed no clear gain ([pull request #215](https://github.com/tomvonclef/knox3d/pull/215)).

Recognize the freeze: the picture stands still on the first visit and not on the second, because browsers keep compiled shaders. Clear that cache before each test.

## Textures

- **Use compressed formats:** ASTC for phones and Apple hardware, BC7 or BC1 for other computers. They stay compressed in graphics memory. Ship both, or a format that is converted on the device.
- **Judge compression with the real encoder.** A stand-in exaggerated the error and sent the search the wrong way.
- **Halve distant textures.** Keep the old picture until the new one is ready, and keep it if the download fails. Choose the distance by looking at parking lines from high up, which blur first.
- **Painting everything sharp doesn't scale.** Showing brick in ordinary pictures takes about 40 pixels per meter on every wall. Use pattern shaders near the player instead.

## Phones

A phone browser has a hard memory limit, and graphics memory counts toward it. Safari gives no error.

- **Recognize it:** the page reloads by itself, at about the same time after each start.
- **Plan for the peak,** not for the average. The peak usually comes while loading. Free downloaded and decoded arrays as soon as they are uploaded.
- **Record four numbers:** ordinary arrays, graphics memory, the peak, and arrays after a forced collection. Show them in the page, so that anyone with a phone can read them off.
- **What helps most:** full detail only close by, smaller caches farther out, simpler shapes for shadows, half-size distant textures, and no second copy of mesh data in ordinary memory.
- **Don't make a cache smaller than the view needs.** It then reads the same pieces over and over. Choose coarser detail until everything fits, and watch the bytes read per minute.
- **Limit the number of parts as well as the memory per part.** A budget per part grows with the city.
- A desktop browser at phone settings shows relative gains. Only a real phone shows whether the page survives.

## Download and caching

- **Watch the total from the first release.** The full download here is about 800 MB, or 505 MB without the optional parts. GitHub Pages allows 1 GB for a site. Make close-up data optional.
- **Put a content hash in each file name.** A new release then reloads only what changed. Without it, one changed line of code can make everybody download the city again.
- **Keep files in the browser's own storage** (Cache storage). The ordinary cache may be smaller than the city. Safari can clear it after seven days of use without a visit.
- Check the hash when you read a stored file. Delete and fetch a bad one in the same visit, or it breaks every visit from then on.
- An open page must never mix two releases. If an old file is gone, ask for a reload.
- Test storage code in each real browser engine that you support, and read back what was written. A test outside a browser can't stand in for its storage.

## Measure so that you can believe it

- Change one thing. A "slower" build that had new code *and* a new city proved nothing.
- Alternate old and new in one browser, in at least a dozen pairs per view. Add a view that shouldn't change, and report the spread.
- Use a quiet computer. Other work, heat and low memory shift results by 5 to 10% or more.
- Make the page say which version it runs. One "no difference" had timed the same version twice.
- Run long enough. One minute of travel showed no late frames, and thirty minutes showed 36.
- A local server hides network delay. Add some.
- Never use a software renderer's frame times.

## Building the export

- **Rebuild only blocks whose inputs changed.** Take a fingerprint of triangles, materials, sign pixels and shader code with the values that it uses. Shared inputs such as terrain rebuild everything, so gather those changes into one release.
- **Two identical runs should give the same bytes.** Some ground textures here differ by a few hundred bytes from run to run, so don't compare raw bytes of those.
- **Write to a new folder and swap it in after success.** Exit with an error otherwise.
- **Release model, blocks and walking data from one commit.** Mark trial builds as prereleases, so that no app picks them up.
