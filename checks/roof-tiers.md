# G10, North Gay and Convention Center checks

On 27 December 2026 we compared the model at [709aff7](https://github.com/tomvonclef/knox3d/commit/709aff7e578f04d64903e161c196b6daa174b3a7) with the same survey cells after the repairs. See the [photographs and measurements](../references/roof-tiers.md) for the evidence at each site and the [pipeline notes](../pipeline/README.md#g10-north-gay-and-the-convention-center) for the data rebuild.

## Height differences on the five original patches

| Site | 1 m cells | Original median, model minus survey | Mean absolute difference, before → after | Sum of absolute differences × 1 m², before → after | Cells still over 2.5 m |
|---|---:|---:|---:|---:|---:|
| G10, north ramp | 1,474 | −3.60 m | 3.59 → 0.06 m | 5,284.7 → 89.1 m³ | 5 |
| North Gay at 517 | 1,154 | −3.76 m | 3.82 → 0.11 m | 4,403.6 → 129.6 m³ | 0 |
| Convention Center, three lower areas | 634 | +6.00 m | 5.98 → 0.17 m | 3,789.0 → 106.6 m³ | 2 |
| **Combined** | **3,262** | | **4.13 → 0.10 m** | **13,477.3 → 325.3 m³** | **7** |

This is a 97.6% reduction in the integrated height difference over the original problem areas. The absolute values prevent high and low roofs from cancelling each other. The result measures agreement with the survey used to fit the roofs. It cannot establish enclosed volume, independent accuracy, hidden floor layouts or the current condition of every roof.

### Repeat the comparison

1. Transform the Eastern Tennessee point cloud to EPSG:26917 in plan. Keep NAVD88 elevations from 230 to 480 m and omit noise classes 7 and 18. Within each 1 m cell take the highest return and separately record whether a class 6 roof return exists.
2. Use the high-detail model. At each cell centre sample the highest opaque triangle in world space, skipping instances, water and transparent effects. Add 247.72 m to model heights. Include a margin beyond the detailed map when filtering the model. Apply a 3 × 3 median separately to the survey and model surfaces.
3. Use the **old** `city.dat` rings, with the highest overlapping part on top. At cell `[j,i]`, sample `x = i − 1023.5` and `z = j − 1023.5`. In mapped buildings with both surfaces above 230 m, select differences over 2.5 m separately for each sign. Apply a 3 × 3 binary opening and label four-connected patches. Keep patches of at least 65 cells with at least 52% class 6 coverage.
4. Freeze the positions before changing the buildings. The three Convention Center patches contain 255, 232 and 147 cells. Their respective totals go from 1,528.0, 1,357.6 and 903.4 m³ to 28.6, 49.9 and 28.1 m³. Take the same samples from the new model, including cells that are now below the selection threshold.

Five residuals straddle the ramp and level aisle at G10. Raw returns put the break near local u = 33 m. At u = 33.2–33.5 m the level aisle is already visible. Moving the edge to fit the filtered grid would cover it. Two residuals sit along the cooling screen and the north parapet. The 2 m game surface cannot resolve every thin rail or coping.

As a wider check, take class 6 returns at least 1.5 m inside the revised footprints. Include both ends of G10 and the North Gay return beyond the map edge. Use the corresponding unfiltered 1 m mesh sample. Mean absolute differences drop from 1.95 to 0.06 m at G10, 3.19 to 0.10 m on North Gay and 1.76 to 0.28 m across the Convention Center. The last figure includes the existing glazed frontage. The dome profile was fitted separately to 402 returns above the ledge, including 142 class 6 returns. Median absolute radial residual is 0.028 m.

### Checking individual North Gay readings

After the first pass at the row, ten building-class readings were still more than 0.5 m from a face near v = −13.1. Two more were beside a flat-topped unit. The raised cross strips and a pitched housing remove those twelve outliers. The 1,154 original squares on North Gay contain 4,114 direct returns, including 1,736 marked class 6. The median distance from a return to the nearest triangle in the finished building is 0.078 m. The mean absolute vertical gap on class 6 returns is 0.099 m. All 1,736 are within 0.5 m of a face.

For this check include the row and its attached roof units. Exclude the ground. Use the exact position of each point, transformed to the building frame. Measure the nearest triangle in three dimensions. Separately, cast a ray vertically down from 150 m above the model datum at the point's plan coordinates. The first distance can be to a wall or an underside. The second can pick up a higher roof. A ray can also miss, as it did for two class 2 ground points outside the Broadway wall.

For the housing, use the 67 returns inside the [recorded bounds](../src/roofTiers.json) from 40.71 to 42.09 m above the model datum. The average absolute vertical difference drops from 0.73 m for the provisional flat unit to 0.03 m with the pitched cover. A separate test on the 164 high points along the [showroom coping](../references/roof-tiers.md#raised-edges-and-the-northern-setback) gives 0.57 m before and 0.05 m after. Both groups were used to determine the shape. On the short northern return, check for space beside the wall at u = 39.4, v = −71 and for a roof over u = 39.4, v = −55.

### Where the row continues beyond the terrain

Repeat the opening on a 256 m square centred at x = −243, z = −1015 with the outlines of parts 969 and 970 at 709aff7. The largest low patch has 3,370 cells. It overlaps the North Gay patch above, so do not add this result to the five-patch total. Its mean absolute difference fell from 3.95 to 0.14 m.

On this larger patch, the [first roof](https://github.com/tomvonclef/knox3d/commit/e0ce7f9109d9c3c993d8f82a1fc57446f2f8fc40) gave 0.13 m with six cells over 2.5 m. The setback leaves 19 over that threshold. All 13 additional cell centres lie within 0.51 m of the revised GIS boundary. Twelve squares contain both roof returns above 39 m and lower returns below 36 m. The square at x = −219.5, z = −1082.5, for instance, includes heights of 35.36 and 40.24 m. The filtered grid can carry the roof across the wall onto the pavement.

Keep the setback where the direct measurements and overhead views put it. For the 3,150 centres at least 1 m inside the new outline, the mean absolute difference improved from 0.116 to 0.109 m with no cells over 2.5 m on either pass.

## Visual and movement checks

Use the [camera table](../references/roof-tiers.md) at 960 × 640 and the same time of day on both revisions. North-up checks use 170 m squares centred at (−312, 948), (−245, −1009) and (−199, 166).

- At G10 the old flat structure hid the long slot. From the greenway the four gaps now expose slab soffits, lights and posts. From above, follow the ramp down to the central landing and up to the second end. The vehicles and temporary tents in the October 2025 aerial are transient. Check the west cover from the approach and the ground under the bridge separately. From the west, the pavement should meet the full width of the deck. At the north edge of the joint, the coarse terrain alone is about 45 cm too low. The test samples five lines across the approach and both sides of the joint. In Blender the ray at (−376.113, 1006.899) hits the apron at 20.31 m. Check that the pavement stays below the south corner, where it first protruded by 18 mm.
- At North Gay the showroom sits below the next roof. Look for the striped valance, warm recessed displays and cooler glazed entrance, then the extra lower level on Broadway. Compare the five light patches on the south membrane with the three recent aerials. A parked vehicle can obscure the displays in a street view. The painted cutouts sit just above the fluted fascia. The street tree can hide the right side.
- At the Convention Center keep the water-side wall and entrance spine in view. From above, the lower roof is visible around the north projection, along the east room, and inside the mechanical screen. Check the new south edge from the drop-off and the cap against the octagonal ledge from the street. A walker can pass under the two canopies. Ten individual posts and the pavilion wall remain solid.

`node --test test/roofTiers.test.js` checks the three original GIS groups, deck gradients, openings and bridge rails, canopy clearance, display recesses, low roofs, dome, equipment ranges and mesh integrity. The data rebuild changes nine original parts and adds sixteen. The other building IDs, roads, trees, terrain, original car detections and navigation heights are unchanged. Splitting the G10 footprint initially placed 22 generic cooling units on the adjoining arena beyond the detailed map. Each new unit sat on a generic roof near 20 m. For 21 of the 22 positions the median class 6 return within 5 m exceeds 50 m in the model frame. The renderer now skips that pass on the arena continuation. The distant arena is still represented by its old simplified mass. Its full roof is outside this repair and outside the 1,024 m terrain boundary. Compare the lower adjoining roofs on North Gay separately. The shorter footprint changes the arrangement of their generic fixtures.

To check for changes outside these buildings, compare the visible opaque, non-water instances in the high-detail city and landmark groups. Use the world matrix of each instance rounded to four decimal places, along with its position and index counts. Preserve duplicates when comparing. Of 47,703 original placements, 47,701 match. The two removed instances were at (−421, 1194.75) and (−295.45, 993.23) near G10. The former was a second, low-detail representation of the garage. The separate parked-car check excludes a detection at the bridge entrance. See the [bake notes](../pipeline/README.md#g10-north-gay-and-the-convention-center) for how the other parked cars and tents keep their positions.

## The showroom front at 517

Compare the [street and close views](../references/roof-tiers.md#lettering-and-awning-at-517) with [521e5ac](https://github.com/tomvonclef/knox3d/commit/521e5ac6ceede40a6ee88f07a39033ec53b754e7). That version has the striped canopy but projects the red face about 14 cm from the sheet. It also repeats a bright shallow room in each window and closes the entrance with an opaque blue panel.

- Look across the left edge and below the foot of the F. The black, ivory and red regions share the same depth. When the light changes sides the black stays at lower left. Only the thin cutout casts a moving shadow. The holes in the a and O reveal the ribs.
- Look from the street at the pale chair and sofa on the left, then the darker sofa, low table and red OPEN tubes in the second display. Look through the entrance to the blue frame. Cars, a street lamp and trees can obstruct the view.
- `test/roofTiers.test.js` checks these sight lines, the depth and painted area of the cutouts, wear, fabric order and scallops. The [Blender check](../tools/check_landmarks.py) casts fourteen rays west through the exported sign, awning and shopfront. Its 5 mm tolerance tests the export against the master. The depth and layout are visual estimates.
- Comparing positions, normals, colours and materials leaves 15,574 triangles unchanged, including the striped canopy, roof and equipment. Every change is in the showroom bay. The row including equipment goes from 27,272 to 40,802 triangles. The b0 export below has 314,444 triangles. No survey, collision, walking or navigation data changed.

### Streaming the storefront in b0

The [b0 settings](../tools/city/blocks.mjs) preserve the narrow stripes and the painted cutouts. A second small box keeps the OPEN tubes legible. Both apply only to the named row. The showroom furniture and the rest of the row can still simplify.

- `npm run city -- b0` includes lane markings. The six parts contain 321,445 triangles. The full-detail colour part holds 7,001 road triangles and 21,008 storefront triangles. The main plain-colour part streams 243,827 triangles.
- `test/city.test.js` checks that the converter distinguishes two placements of one mesh and keeps textured triangles on their sheet. `test/roofTiers.test.js` checks the actual sign, tube strokes and all 1,848 fabric triangles against the map-space boxes.
- Compare `?bare&blocks=b0&eye=-202.98,35.66,-1009.44&at=-213.1,37,-1009.35&time=0.23&fov=51` at laptop and phone settings. Try `?bare&blocks=b0&eye=-208.94,35.33,-1008.8&at=-214.27,35.17,-1009.64&time=0.23&fov=39` for the second window. The streamed renderer has darker shading. It retains the chipped paint in the triangles. Only the master and classic renderer add the finer surface grain at close range.

## Blender

The glass frontage in b3 had 6,958 triangles in glTF and 6,918 after a Blender import. Five frame rails had been drawn twice at the folds in the glass spine. Each repeated bar had eight triangles. After removing the second copy, all 6,918 unique triangles still have exactly the same vertex coordinates, winding, normals and material attributes. The mesh test now covers the front as well as the four new meshes. The Blender check samples the ridge at three points.

The updated b4 contains the podium, new roofs and dome. The two edge blocks can be generated on demand. Run these commands from the repository root.

```bash
node tools/export.mjs b3 b4 --out out/tiers
node tools/export.mjs b0-gay-street-viaduct -384,-1024,0,-640 --density 8 --ground 2048 --out out/tiers
node tools/export.mjs a6-neyland-stadium -640,640,-256,1024 --density 8 --ground 2048 --out out/tiers
blender -b --factory-startup --python-exit-code 1 -P tools/check_landmarks.py -- --tiers out/tiers
```

The Blender check reads the tracked central scenes and additional a6 and b0 files from the supplied directory. It casts rays into `neyland_parking_garage`, `north_gay_517_and_adjoining_roofs`, `building_b0203`, `knoxville_convention_center_roofs` and `convention_center_dome`. Check the separate `roof_units` mesh as well when inspecting a block. The outside ends are held in the same block as the rest of each building even where the terrain grid stops.
