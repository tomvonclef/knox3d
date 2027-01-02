# Light, distance and walking

Part of [Model a new city](README.md). Before: [Buildings and photographs](buildings-and-photos.md). Next: [Performance and export](performance.md).

## Color and daylight

- **Fix the light before you tune colors.** Choose one tone mapping, one sky and one sun, then judge materials. Each later change to the light shifts every color.
- **Compare a patch of ground and a patch of white paint** in the photograph and the render. They show exposure and white balance. Only then blame a material.
- **Take the lightness of paving from aerials as one value per area,** not per pixel. That leaves out shadows and cars.
- **Random grain hides real detail.** When paving joints don't show, reduce the grain before you enlarge the texture.
- **Stripes on flat shaded walls** may come from ambient occlusion computed at half size, when each sample falls between two pixels. Check that before you blame the model or the graphics card.

## Night

- **Keep apart what gives light and what is lit.** A mural or white planter isn't a lamp. If an export guesses from the color, pale things glow. Store a surface's own light separately and let lamplight fall on everything by one function.
- **Recognize it:** at night a painted wall is brighter than the wall beside it.
- **Strong lights turn white.** A red signal whose strength is above the screen's range becomes cream. Scale by the strongest channel and keep the hue. Then look for every producer: generated signals and hand-modeled ones needed separate repairs here.
- **Dark values need all 8 bits.** Colored patches on dim walls came from rounding and from sharing nearly equal patches. Store night pictures without loss.
- **Repair lost light before you turn up the strength.** A correction factor hides the fault and is wrong once the fault is repaired.
- **Lamps light their surroundings.** A bright bulb with a dark ceiling and dark paving looks wrong. Match the lamp, the surface it lights and the shadow separately.
- **Everything that draws into the picture needs the night:** haze, dust, sprites, far land.

## Level faces flicker

Two faces of different colors at the same height flicker as the camera moves. The first scan of the landmarks found about 3,300 spots. Scan from the first landmark on, and move one of the two faces by 2 cm. `test/level.test.js` keeps the old spots in a list that may only shrink.

Buildings that are drawn twice flicker in the same way. It happens at the edges of blocks when two programs use different rules for who owns a building. Share one rule.

## Distance

- **Fade fine patterns to their average color** before one repeat gets near two pixels. Measure it: move the camera slowly and take the average change from frame to frame. Look up what else uses the same constant. One number here also faded window bars and carved stone.
- **Detail changes should be hard to see.** Walk toward an object and back. Look for holes, changed outlines and a changed footing. Exchange trees over a zone, part by part, not whole crowns at once.
- **Far land must meet the city's edge exactly,** with the same points, heights and normals.
- **Objects on far land stand on the land that is *drawn* there,** not on finer survey heights. Otherwise trees and houses float.
- **A near clipping distance that is too small** causes streaks on distant faces.

## Seasons and trees

- Leaf-off and leaf-on are two models of one tree. Set the season before you compare with a photograph.
- Dense woods cost time through leaves that lie behind each other, not through triangles. See [Trees cost more than buildings](performance.md#trees-cost-more-than-buildings).

## Walking

The drawn city and the walkable city are two models. They drift apart without anyone noticing, because pictures show only one of them.

| Fault | Sign | Cause and fix |
|---|---|---|
| Hovering | People stand 18.9 m above a courtyard | One height for a building that has a court. Give the court its own surface. |
| Falling through | A roof or a steep stand lets people drop | The landmark's drawing was replaced and its surface wasn't. Use one plan for both. |
| Invisible wall | People stop in the open | Collision of a part that is no longer drawn. Remove both in one change. |
| Ghost | People walk through a tower, a gate or a planter | New geometry without a barrier |
| Trapped | Nobody can leave a yard or a field | A gap was closed where the real place has a gate |
| Hidden lower level | The floor under an overhang is gone | One height per place. Add a deck for the lower level and a fence along the wall. |
| Road under a bridge | People jump up to the deck, or fall off it | Use decks with their own heights, and choose the level nearest the walker |

**Rules**

- **What people stand on comes from what is drawn.** Compare the walking height with the drawn surface over the whole map. Rank the differences by area times height.
- **Generate the walking data and never edit it.** Run the generator after any change to a bridge, stair, fence or patio. Here that is `node pipeline/2g_walk.mjs`.
- **A 2 m grid is wrong at roof edges.** Use decks and fences with exact outlines wherever people can reach.
- **Ask two questions after adding a wall:** can anyone fall in, and can everyone get out? One correct stadium wall left no way out in any of 120 directions.
- **Barriers should stop people from outside only.** Someone who ends up inside a column must be able to walk out.
- **Fences open gaps where the ground bends.** Set posts closer there. Limit the gap under a fence, for example to 15 cm.
- **Seats, stages and benches need heights too.**

### Test it with simulated walks

- Walk with a body 25 to 50 cm wide, not with a point.
- Start hundreds of random walks on each roof, court, stand and bridge, walking and jumping. Count who ends inside a building, in the air or below a surface. On one hotel roof about 50 of 300 walks ended inside the building before the repair, and none after.
- Spread out from inside each fenced yard, with the gates open and then shut.
- Step along every sidewalk and list ledges, and things that the picture shows and the barriers don't. The first such run found stage towers and a gateway that people could walk through, and a level stage floor on sloping ground ([issue #263](https://github.com/tomvonclef/knox3d/issues/263)).
