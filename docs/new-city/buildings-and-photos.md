# Buildings and photographs

Part of [Model a new city](README.md). Before: [Streets and ground](streets-and-ground.md). Next: [Light, distance and walking](light-and-walking.md).

## What to generate and what to model by hand

| Level | For | Comes from |
|---|---|---|
| Plain block with a fitted roof | Everything | Outline, survey heights, aerial roof color |
| Styled block | Most of the city | The same, plus a guessed facade by size, use and age |
| Sketched front | Streets that people walk | One licensed photograph: bays, floors, wall color, awnings |
| Landmark | What people know the city by, and what stands at eye level on the main walks | Raw survey points, several photographs, solved cameras |

- Roofs and heights are *measured* everywhere. Most walls are *guessed*. Say so where people can find it. [`ACCURACY.md`](../../ACCURACY.md) does this by part of the city, and `W.evidence()` does it by building.
- **Model by hand in the order that people see things:** the main square, the main street, the skyline, then the rest. A plain building beside a detailed one is fine. A wrong one isn't.
- **List what a generic building carried before you replace it:** roof units, top heights, collision, outline, trees hidden under it. One hotel lost six surveyed roof structures this way, and people fell through its new roof.
- **Never delete a building from a list whose order matters.** See [Randomness](pipeline.md#randomness).

## Walls and outlines

- **Set walls from raw survey points, not from the map outline.** On one street the outlines were 0.9 to 2.3 m off. Cameras that were fitted to them missed by only a pixel and still made the street 1.2 m too short. Plot the points from above, colored by height. Parapets show the walls, and even a 2.5 m garden wall stands out.
- **Take a building's angle from its own walls,** not from the map's axes.
- **Check map outlines against dated aerials** for demolished, rebuilt and unfinished buildings. [`find_changes.py`](../../pipeline/find_changes.py) gives a first list. A demolished garage and a new building still got past it. Also flag roofs at ground level, and search planning and demolition records.

## Roofs

1. Fit roof planes (flat, gable, cross gable, hip) to raw building returns.
2. Sample each outline at 1 m and count the samples more than 2 m from the survey.
3. Sort by that count, and look at the worst in an aerial.
4. Repair, rerun and repeat. What remains mostly lies along roof edges.

| Fault | Sign | Fix |
|---|---|---|
| A rectangle around an L- or U-shaped upper floor | A light court is filled in | Trace the upper floor |
| A flat lid over pitched wings | A large error over one wing | Fit each wing |
| Ridge too high | Steep roofs on small houses | Don't take the top percentile of the returns. It holds trees and chimneys. |
| A terrace one story too high | It lies on a 2 m grid cell across a step | Use raw points |
| A wire or crane read as the roof | One thin spike | Ask for enough returns at that height |
| A roof over an open parking deck | Cars and ramps are missing | Model decks and ramps |

Agreement with the survey that you fitted to shows only that the fit works. It means nothing for a building newer than the survey.

### Roof color

Take it from the aerials, and send generic buildings *and* landmarks through one function. Traps: half of the sample lies in shade, tall buildings lean out of their outline, trees and equipment mix in, and haze lightens everything. Sample the sunny, open part. Compare several years, because one of them may have a low sun. Color only the top, never the walls. Clearly wrong roofs fell from 23 to 6 of 297 after this. `node tools/roofs.mjs` lists the largest differences.

### Don't invent what stands out

A generator scattered rooftop water tanks by age, size and chance. Not one of the eight tanks stood on the real roof. Generate only small, neutral fittings. Anything that changes the skyline or hangs over a sidewalk needs evidence at that place. When you remove something, write down what you couldn't rule out.

Small roof parts also get windows and doors as if they were houses. A rule by size didn't work, because it flattened real stair towers. Mark such housings one by one.

## Trees

- **Find crowns in the survey and check them in the four-band aerial.** One tree per detected crown leaves woods bare: canopy cover was 68%. Filling the surveyed canopy with 737 more trees brought it to about 84%.
- **Green isn't a tree.** Grass and brush pass too. Plant only where the survey shows a crown *and* no later aerial shows bare earth, mown grass or lawn.
- **Very tall trees may be wires.** The returns of a wire form a line, and those of a crown spread out. The first repair lowered 72 trees, and 37 of those were wrong: 25 had only estimated heights, ten were real tall crowns and two weren't trees ([pull request #193](https://github.com/tomvonclef/knox3d/pull/193)). It had asked only whether a gap lay under the highest returns.
- **Doubtful trees:** put several years of aerials and the survey heights on one sheet. Let someone judge it who doesn't know the earlier verdict, and mix in cases with a known answer. Keep each decision in a file.
- **Give trees seasons from the start,** landmark trees included.

## Photographs: solve the camera

Comparing two pictures taken from different spots gives a vague list and repeated work. Find out first where the photographer stood.

1. Read the original file: position, direction, lens, time. Cropped or messaged copies lose these.
2. **Fix the field of view** at the lens's true value. A 24 mm-equivalent phone lens held sideways sees 56.6° from bottom to top. A free lens zooms a little to hide a wrong position, by 1 to 3 m here.
3. Mark eight or more points at different depths and across the whole frame. Roof corners measured by the survey are best.
4. Solve position, aim and roll. The eye should come out about 1.6 m above the walk. The points should fit within 3 pixels at 1,280 wide.
5. **Hold points back,** best of all a whole feature, and measure the error there. Report the median *and* the worst point.
6. Freeze that camera, picture size, light and season. Use it for every later render.

[`tools/fit-camera.mjs`](../../tools/fit-camera.mjs) does steps 3 to 5. [Fitting a camera](../photo-comparison/fitting-a-camera.md) explains it.

**Signs that a good score is wrong**

| Sign | Likely cause |
|---|---|
| One feature keeps missing while the rest fit | The building is wrong, not the camera |
| The eye stands in a wall, in a river or 3 m up | Wrong matches, or a free lens |
| The points used in the fit improve and the held-back points get worse | The camera is bending to fit a wrong model |
| A front matches head-on and slides from the side | Wrong depth. You need a second angle. |

- **Never fit to points that you measured from the same photograph.**
- **Use a second, clearly different angle.** Rays within about 3° of each other don't fix a depth.
- **Solve neighboring photographs together.** Then check against the survey. One joint solve cut the disagreement between photographs from 5.82 to 3.27 pixels and raised the error at held-back survey points from 5.17 to 7.07. It was rejected.
- **Use the phone's sensors to catch gross errors only.** Over 28 photographs, positions were off by 2.7 m in the median and 15 m at worst. Compass headings were good to about 3°, but 11 were a quarter turn off. [The table](../photo-comparison.md#check-against-the-phones-sensors) has more.
- **Start simple** (*advice*): known lens, eight points, one script. Build a joint solver only when several photographs of one place contradict each other.

## Measure from a photograph

- **Flatten the wall.** Resample the photograph onto the wall's plane in a scratch folder, print a ruler on it, and read windows, pipes and letters in meters. Do the same with a second photograph. One front that was read by day and by night agreed within 10 cm.
- **Trust directions along the ground, not distances.** From eye height one pixel is worth 0.75 m at 30 m. Put the object on a known curb or wall line and take only its direction from the photograph.
- **Use things of known size:** a door leaf of about 0.9 m, a 10 ft barrier, the regular spacing of crosswalk bars, brick courses between two known heights.
- **Use what the picture doesn't show.** An object that would stand in front of another camera can't be there.
- **Look straight down.** Lay your plan over a public-domain aerial. It takes a minute and shows any error over a meter. A road edge that was 6 m off had looked right from the sidewalk.
- **Count windows** on a straight-on photograph before you change their spacing. Judge the depth of an entrance from its ceiling and side walls. One was first built 1.08 m deep and ended at about 4.6 m.

## Compare

1. Match the season, sky, sun and exposure first. Otherwise half of the differences aren't in the model.
2. Split both pictures into 4 × 4 tiles and compare each pair at full size. Pairs that look finished at a third of the size still hid dozens of differences.
3. Write each difference as a list entry: tile, what is seen, what it should be, which view could disprove it. Then fix them. A list alone improves nothing.
4. When camera and model both change, keep three renders: old model with old camera, old model with new camera, new model with new camera. Otherwise a better camera passes for a better model.
5. Look at the place from above, from the side, from behind and at night.

Edge-matching scores help you choose which tiles to look at. Don't use them as a pass mark: branches, bricks and shadows move them.

[Photo comparison](../photo-comparison.md) has the details for curbs, stairs, fences, signs and night views.

## Materials and colors

- **Start every color about a third darker and grayer than the photograph looks.** Daylight and tone mapping lift it. Red brick is the exception here.
- **Take wall colors from street photographs,** not from aerials, whose tinted shadows turned walls orange.
- **Glass shows sky and trees.** Don't paint their color onto it.
- **Brick: measure the course height.** A modern course is about 8 cm. One painted wall had courses of 4.4 cm and 14 stray stripes from an older drawing. The test confirmed the joints and never looked at the stripes.
- **Fade fine patterns** before they get as small as a pixel, or they shimmer. See [Distance](light-and-walking.md#distance).
- **Solve both walls of a corner from one line.** Otherwise brick cuts through a door.

## Signs, murals and lettering

- **Draw them in code.** That keeps photographs out of the repository and the letters sharp.
- **Draw distinctive letters as shapes.** The words may be right and the sign still wrong: an open A or a hooked T gives it away.
- **Board or paint?** Mortar lines that run through the letters mean paint on the wall. Two signs here were first built as boards.
- **Pin the fonts** in every build, and print their checksum. Signs are drawn with them.
- **Murals: flatten, rule, then draw back to front.** Real courses and window openings cut out of the paint make it read as a mural, not a poster.
- **Record the artist or owner,** and keep the work out of your open license. See [Licenses](plan-and-sources.md#licenses).
- **Keep a list of every mesh that carries a sign.** Letters drawn as strokes can't be found by searching for text.

## Facts, estimates and dates

- Mark each dimension as measured, read from a photograph or estimated, in the code or in [`references/`](../../references/README.md). You will look for the estimates when a better picture turns up. One photograph moved an entrance by a whole bay.
- Give a landmark a date. Keep to it, and don't mix a sign from 2015 with a front from 2026.
- Record searches that found nothing, and say which view would settle the question. The next person then doesn't repeat them.
- When raw survey points and one photograph point disagree, keep the survey and write the conflict down. First check that the building hasn't changed since.

## Building the mesh

- **One plan per landmark.** Mesh, top heights, walking decks, fences, map outline and GIS all read the same measurements. [`src/farragutPlan.js`](../../src/farragutPlan.js) is an example.
- **Nothing floats.** Join the triangles that touch and list groups that reach neither the ground nor the rest. This found in six seconds what hundreds of reviewed pictures had missed.
- **Seat objects at several points** under the base, and sink them a few centimeters into the lowest one.
- **Give thin things about 2 cm of thickness.** Flat signs vanish from behind, and two faces in one place shade each other.
- **No zero-area triangles or zero normals.** They show as black specks. Exporters may hide them, so test before the export.
- **Move the whole building or nothing.** Once the glass stayed behind when the walls moved.
- **Don't cap a landmark's triangles in the master.** Look for waste instead, such as repeated or hidden faces. Budgets belong to the export.
