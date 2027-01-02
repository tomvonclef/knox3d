# The two tunnels at Henley Street

Two one-way tunnels with two lanes each pass under the crossing of Henley Street, Western Avenue and Summit Hill Drive. `src/henleyTunnels.js` builds their trenches, walls and mouths and a dark box from mouth to mouth. In OpenStreetMap they are ways 49827563, from (-382, -283) to (-320, -225), and 49827564, from (-244, -213) to (-368, -302). `pipeline/2_city.py` leaves tunnels out of `city.dat`.

**Sources.**

- USGS 3DEP Eastern Tennessee 2016 survey (`TN_Eastern_TN_LiDAR_2016_B16`, public domain): the returns classed as ground. They give the lines of the walls, the height of the ramps and the streets above them, and the parapet along Henley Street. The walls are up to 7.5 m tall.
- USDA NAIP, October 2025 (public domain): the pavement in the trenches, which runs from wall to wall, and the lane lines.
- Photographs on Wikimedia Commons by W. Thomas (CC BY-SA 2.0) and LN Station (CC BY-SA 4.0), only looked at: plain concrete walls, the picket fence and square mouths.

**Estimated.**

- The mouths are 5.2 m high. The survey gives only the ramp and the street above, which leave at least 1 m between ceiling and street.
- Each tunnel is straight and its floor falls evenly from mouth to mouth. Over the first 9 m it dips with the ramp, whose middle lies up to 30 cm below its edges. No survey sees inside.
- No lamps are known, so the inside goes dark within about 30 m of each mouth.
- The caps of the walls, the low curbs on those without a parapet and the spacing of the pickets.

**Heights.** Each corner of the ground beside a wall has two heights, one for the street and one for the ramp (`levels` in `src/henleyTunnels.json`). `W.groundAt` uses the one on its side of the wall, and the drawn ground is cut along the wall to match.

**Nobody can go through.** The ground has one height at each spot, and under the crossing that is the street's. You can walk or drive down each ramp to the mouth, where a fence stops you. A way through needs a second floor under the street. `W.walkAt`, the collisions and the route grid would each have to pick a floor by the height of the person or car, and so would every game that uses them.
