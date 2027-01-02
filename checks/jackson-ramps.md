# West Jackson Avenue at Gay Street

Directed inspection following a reported issue. The old ground mesh sloped from the shopfronts to the lot across the carriageway. Aerial vehicle detections placed cars across the ramp. The two Gay Street sidewalk traces overlapped the travel lanes.

The [references](../references/old-city/railroad.md#jackson-avenue-ramps-at-gay-street) include 2016 LiDAR predating replacement. Median road heights at 20, 40, 60, 80 and 100 m from Gay on the two sides were approximately 29.2–29.3, 27.9–28.0, 26.7, 25.5–25.6 and 24.4–24.5 m. The shared profile approximates both ramps. Paver dimensions, lamp spacing, pier bays and recessed walls are estimates. The photos best document the west ramp.

Recheck from both approaches and the north lot with cars enabled. Use cameras `57,26,-731,0,30,-685`, `-74,26,-629,-6,30,-680` and `-56,27,-660,-27,27,-668`. In BikeKnox sample both ways from −106 to +106 m along the road at 0.1 m intervals. In Sunsphere Siege, cross on foot in both lanes. Keep the rail solid and the apron below the deck. Regenerate the shared walk data with `node pipeline/2g_walk.mjs`.

## Color of the brick

Compare `48,27.6,-722.5,8,29.8,-694@0@55` on the east ramp and `-55,27.7,-643.5,-15,30.2,-672@0@55` on the west with the January 2021 photographs. The owner describes the brick as red or maroon, but not bright. In a midday render red should be about 2.5 to 3 times green in linear light. It was 4.6 when the brick was too bright, and at 1.4 it had too little color. Look for grime in broad patches, pale scuffs, some bricks toward purple and dark joints. After a change, make the same one to pattern 31 in `src/brickPlugin.js`, and check that the brick keeps its color as it fades with distance.

## Underpass follow-up

Two user screenshots showed a van on a false embankment, a parking meter in the drive and parked vehicles across the approach. The user confirmed through access beneath Gay Street. The earlier roadway checks missed the lower route. Keep the intersection on its own slab and the abutment behind the drive. The wall detail, opening width and interpolated elevation under the bridge are estimates. Reference screenshots are not redistributed.

Check the drive on foot and by bicycle in both directions along u = −60 to +60 at v = −9 to −6 m in the Jackson frame. Approach views use `-34.8,25.6,-668.4,-11.1,25.4,-686.8` and `12.6,25.3,-705.2,-11.1,25.4,-686.8`. Also check from the west lot at `-46,25.4,-686,-17,26,-680`. The old parking assertion at v = −10 fell inside the drive. The parking control is now beyond it at v = −13.

## Jackson Terminal loading dock

Directed follow-up from the user's view at the west end. Recheck from `-7.6,25.63,-697.6,27,25.6,-723` and `-3,28,-690,1,24,-708`. The eastern parking control at Jackson ramp coordinates (35, −13) actually falls on the terminal walk at (−43.14, 77.61) in the depot frame. Keep the western control in the lot. Exclude car bodies overlapping the raised platform, stairs or porch. The west pad meets the gable at u = −52.4 and steps down 15 cm onto the covered walk. Check the clear aisle from v = 77 to 78 in the depot frame. The [2019 photograph](../references/old-city/railroad.md#jackson-terminal-loading-dock) supports seating under the eastern lights. Furniture placement and the cut through the terrain under the pad are approximate.

## North Gay stair and parking

Directed check at the Jackson end. The [aerial and LiDAR](../references/old-city/railroad.md#north-gay-viaduct-at-jackson-terminal) show two angled parking strips and a stepped projection about 8–12 m along the east side. LiDAR samples at 12–15 m from the centerline rise from about 23.8 m in the lot to 28–30.4 m on the upper flights. Check from the terminal at `1.1,25.4,-701.6,-4.1,27.3,-698` and above at `-3,39,-689,-5,29,-697`. Follow the runs around the core to the gap beside the parallel bay. The flight count, riser spacing, colors and exact landing dimensions are estimates.

View north from `-13,33,-687,-38,32,-719`. On the first 49 m check the empty accessible bay, the back-in direction on both sides and the two clear through lanes. Occupancy, stripe widths, stop lines, curb radii and the tactile paving are approximate. Game clients may substitute their own population of cars.

## Painted stair entrance

Directed comparison against the [street and aerial references](../references/old-city/railroad.md#jackson-terminal-painted-stairs). Check from the south looking toward the west gable and from directly above. The orange STAIRS OPEN sign belongs on the left rail when descending. The sidewalk must be continuous through the parapet opening. Check for an unobstructed descent and return across all nine runs using the regenerated walking data. Check the bottom turn against the edge of the dock. The design renderings in the March article predate installation, so use the August photo for the colored risers, profiles and lighting. The lower panels and the hidden faces are approximate. The smallest text below OPEN could not be verified and was omitted.

Recheck the entrance at `-10.76,32.8,-688.36,-6.1,31.5,-696.01@0@33` with and without parked vehicles. Compare overhead at `-6,65,-697,-6,26,-697.01@0@54`. In the bike collision probe all 1,092 center samples on both sidewalks were clear. Check Jackson coordinates (−9.3, −2) too. Extending the first parapet segment to the bridge origin previously blocked this lane.

The entrance blade was initially parallel to the parapet. At the street camera above, compare the exposed striped left return, the six stacked condensed capitals and the smaller OPEN line. The close-up shows the sign bottom following the short black return rail. The panel now faces Jackson along the viaduct. Its estimated 61 cm width and 24 mm thickness replace the deep cabinet that obscured the lettering. Compare the edge against the rail at `-10.76,32.8,-688.36,-6.39,32.68,-695.84@0@17`. The worn area below OPEN and the arrow are approximate. The January 2021 ramp views in Inside of Knoxville did not resolve the small print.

For the close crop use `-15.906,33.99,-673.833,-5.773,31.46,-696.336@0@5.35` at 780 × 862. Compare the end of the slotted concrete, the short black guard reaching the pillar, the angled grip and the separate notice. Check the full entrance at `-10.76,32.8,-688.36,-5.52,31.58,-696.55@0@32` and the landing from above at `-5,51,-696,-5,25,-696.01@0@43`.

The earlier 72 cm link made the stair stand away from the deck. The stair now abuts the edge at 9.45 m from the centerline. The upper landing widens 54 cm toward Jackson to keep the descending grip visible through the opening. The west flights are 1 m wide. The concrete stays in line with the viaduct. Only the black guard spans the meter from the bridge edge to the core. These are model estimates. Check both sidewalk directions, the wider landing and the nine flights independently after regenerating the walking data.

## West Depot Avenue opposite Jackson Terminal

The lots described here gave way to the [building site](../references/old-city/west-depot.md#west-depot-and-central-december-28-2026) in December 2026. The check is kept as a record. Directed check of the [preconstruction lots](../references/old-city/west-depot.md#100-west-depot-before-construction). Look southeast from `-3,112,-1033,95,24,-920@0@43` and overhead from `95,165,-925,95,22,-925.01@0@62`. Check the opening between the station and Central, the long platform roof and the opposing diagonal stripes. Both the podium and taller block were present. Recheck surface height, navigation, GIS footprints and minimap together.
