# Streets beside walls and under wide decks

`src/streetBeds.js` sets the height of the pavement along these stretches. Widths are as mapped. Found on a drive along the main roads on January 1, 2027, at eye height, one picture every 30 m.

**Source.** USGS 3DEP Eastern Tennessee 2016 survey (`TN_Eastern_TN_LiDAR_2016_B16`, public domain): the returns classed as ground, in cross sections 4 m apart. They show each street nearly level from curb to curb, with the wall or bank starting right behind the curb. The model's ground has one height every 4 m, so it drew that step as a slope that began in the lane.

| Stretch | x, z | Largest error at the lane's edge before |
|---|---|---|
| Neyland Drive, James White Parkway and three ramps under Knoxville Station | (483…601, -280…-170) | 8.7 m too high |
| World's Fair Park Drive above the railroad cut | (-441…-463, -138…-202) | 3.8 m too low |
| World's Fair Park Drive under Western Avenue | (-472…-482, -229…-265) | 1.2 m too high |
| World's Fair Park Drive under Broadway's ramps | (-483…-445, -336…-393) | 2.6 m too high |
| Cumberland Avenue under the railroad | (-243…-290, 347…360) | 1.1 m too high |
| Lane from Henley Street to Summit Hill Drive | (-234…-254, -180…-220) | 1.4 m too low |
| Western Avenue at three bridge ends | (-464…-424, -250), (-592…-611, -210), (-945…-963, -268…-284) | 1.5 m too low |
| South Gay Street south of the bridge | (596…605, 698…718) | 0.9 m |
| Ramp from Neyland Drive to Henley Street | (79…70, 495…503) | 1.3 m |

**Estimated.** The survey can't see under Knoxville Station. Only the two ends of each street there are measured, and the height between them is a straight line. The slope of the ground between those streets, 1 m up for each meter across, is also an estimate. The four trees taken out from under the station were second copies of trees that stand on the platform above.

**Behind a bridge.** The ramp beside James White Parkway passes right below the end of East Church Avenue's bridge at (602, -235). The corners of the ground that hold up the first 6 m of a street behind a bridge, and its sidewalks, may rise for a stretch below but not fall. Walkers keep their height on the last meters of such a bridge, which the 2 m and 4 m height maps don't follow to the end of the deck.

**Still wrong.**

- At (581, -253) and (569, -274) a service loop lies 8 m above the ramp and right beside it. The grid can't hold both heights, so the bank still reaches the ramp's edge line. The same happens beside World's Fair Park Drive at (-470, -238), by 0.8 m.
- At (-431, -237) the bank below Western Avenue now reaches about 1 m into the edge of the parking lot.
- OpenStreetMap has two tunnels under the crossing of Henley Street, Western Avenue and Summit Hill Drive: way 49827563 from (-382, -283) to (-320, -225), and way 49827564 from (-244, -213) to (-368, -302). Each has two lanes one way. `pipeline/2_city.py` leaves tunnels out, so the ramps into them end at a bank. Beside the first, a wall about 6.7 m high stands 3 m from the southbound lanes of Henley Street, and that lane still leans down toward it. Portals and a wall built like the one in `src/parkwayWall.js` would fix both.
