# Modeling workflow

Guides for running random inspections and matching modeled buildings to reference photographs. See [AGENTS.md](../AGENTS.md) for general repository rules and [Map coordinates](../AGENTS.md#map-coordinates) for coordinate conversions.

## Spot checks

- Use `--inspect` on each new random pick. Inspect both the normal and reference images for disappearing objects. Investigate grade and triangle flags, then check the contact between each building and the ground from the side and downhill. Look at entrances, adjoining pavement and the exposed foundation. A hidden story on a slope is common. Preserve it when the visible seams agree with the evidence.
- Always search for reference photos. Check the results in `references.json`, then search by building name, old names, intersecting streets and nearby landmarks in Commons and local archives. Check licenses, dates and sight lines. Compare the highest resolution open originals with matching cameras. When views are blocked, record that and cross-check with dated aerials and LiDAR.
- During modeling, occasionally run `node tools/spot.mjs` for a random street or `node tools/spot.mjs --photo` for a calibrated reference. Run the printed camera command. Check both directions on a street and add an overhead view. Look for independent public imagery or survey measurements, noting when you are rechecking the model's own source. Reconstruct visible features from the highest resolution original data available. Use measured lines, color boundaries and shapes to preserve detail at close range. Record obscured areas and avoid substituting unrelated patterns.
- Review `node tools/spot.mjs --coverage` (or save a clickable map with `node tools/spot.mjs --map > history.html`) and [`checks/locations.json`](../checks/locations.json). Log only completed checks. Keep the date, place, inspected X/Z pair (`at`), camera X/Z pair (`eye`), camera string, reverse camera where applicable, source and finding. Where the camera aims short of a distant subject, use the subject's actual location for `at`. If a street check also examines a nearby site, store the extra X/Z pair in `detail` for proximity filtering. Include residual problems. Append verification to the same entry when returning to a known problem.
- The sampler prefers less visited 512 m districts and skips checked 128 m squares and points within 70 m of a previous camera or subject. The grid covers the full detailed 2,048 m square. Its letters and numbers differ from the 256 m scene names.

## Matching a place to a photograph

Start from the original file's EXIF latitude and longitude where available. Check the GPS timestamp and use the conversion in [Map coordinates](../AGENTS.md#map-coordinates). GPS altitude can differ from the height datum of the model. Compare the resulting position with the ground, the relevant deck and clear lines of sight. Refine it using fixed features. Keep the GPS position and the fitted camera separate in the record.

1. **Measure on the LiDAR first:** outline, eaves, ridges, parapets. Work in a frame turned to the building, `u` along its front and `v` across, and read raw points; the 1 m grids blur every edge. For anything built since 2016, use the aerial photo.
2. **Solve the photo's camera** ([README](../README.md#how-a-photograph-is-measured)) from eight or more roof corners. Accept it when each lands within 3 pixels in a photo 1280 wide. One corner that won't fit usually means the building changed between the LiDAR flight and the photo: leave it out and look for what changed. A small miss on five or six corners proves little. One camera at West Depot missed its points by 2.5 pixels and still stood 3.5 m from its place. Check that the eye is about 1.6 m above the walk, and that things you did not fit land where they should. Where neighboring photographs show the same things (a crane, a lamp, a row of equal blocks), solve their cameras together.
3. **Photograph the model from that camera** with `tools/photo.mjs` (optional roll in degrees after the field of view), before and after, and lay photo, before and after side by side. Take "before" from `git archive HEAD` unpacked in a scratch folder, with its own Vite `cacheDir`. Fix the most glaring difference, and repeat until what's left is weather, season or passing cars.
4. **Look from places the photo doesn't show:** from above, and at 1.7 m from two or three sides.
5. **Compare the cost.** `tools/photo.mjs` prints draw calls and triangles. A street view stays under 340 calls and 5 million triangles.

### What goes wrong most often

- **Colors come out lighter and stronger in the sun than their hex.** Start a third darker and grayer than the photo.
- **Red brick is the exception.** `fired` in `src/common.js` already turns its hex into a real brick's color, about 40% lighter and more orange, so give it the hex you read off the photo. Walls use it through `src/facade.js`, hand-built fronts through pattern 16. `src/facade.js` holds a copy in JavaScript for trim: change both together.
- **Compare at the photo's time of day.** A photo from the east at dawn shows sunlit walls that stand in shade in our midday, and no wall color can make up for that. The exposure, the lift in the shadows by day and the color of the sky's light are in `src/view.js`, the sun's in `LOOK` in `src/common.js`. After changing any of them, look at midday, late sun, dusk, night and sunrise.
- **Wall tops, piers and brackets poke through a sloping roof**, which shows only from above. Stop them 10 cm under its plane.
- **Two faces in one plane flicker.** Keep them 2 cm apart.
- **A `KNOWN` row finds its building by the average of the outline's corners**, not by the center of its area.
- **`nav.dat` follows the map's outline**, not the wings traced under `parts` in `traced.json`. Where the traced wings are the whole building, give the entry `"fit":1` and they become its outline. Where the walls stand well inside the outline, such as under wide eaves, trace it under `outlines`. Commit the new `nav.dat` with `city.dat`, and list the cells that changed for whoever routes crowds over it.
- **Rerunning `2e_cars.py` moves cars all over the city.** Copy only the block you meant to change into the committed `cars.dat`. Do the same with `2f_ground.py` and its images.
- **OpenStreetMap can be ahead of every photo.** `building=construction` is modeled as if finished, with a guessed height. Take stories and materials from the city's planning case.
