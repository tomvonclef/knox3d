# Credits

## Map data

- Streets, building footprints, water and place names: © OpenStreetMap contributors, available under the Open Database License (https://www.openstreetmap.org/copyright). Everything in `public/data` and `gis`, except the terrain and the materials, is derived from that data and offered under the same licence.
- Aerial photography: USDA National Agriculture Imagery Program, October 2025, and USGS imagery for the surroundings. Public domain. Used only to measure what is on the ground (grass, asphalt, concrete, tracks, boats, pools, markings, the river's edge, the shade of paving, roof colours, the place and colour of parked cars and tents, and the place, spread and colour of trees). No part of any photo is in the model.
- Photographs of downtown, mostly from Wikimedia Commons: looked at to model the buildings, the stage, the fountain and the trees. None of them is in the model.
- Elevation, rooftops, bridges, the stadium's shape, tree heights and buildings missing from OpenStreetMap: USGS 3D Elevation Program LiDAR, 2016. Public domain.
- Horizon: Mapzen terrain tiles, built on USGS 3DEP and SRTM data.

## Ground and roof materials, from Patch's asset library

- "Asphalt 02" by Rob Tuytel (Poly Haven, https://polyhaven.com/a/asphalt_02), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Aerial Asphalt 01" by Rob Tuytel (Poly Haven, https://polyhaven.com/a/aerial_asphalt_01), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Asphalt 04" by Jenelle van Heerden and Sergej Majboroda (Poly Haven, https://polyhaven.com/a/asphalt_04), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Floor Bricks 02" by Rob Tuytel (Poly Haven, https://polyhaven.com/a/floor_bricks_02), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Grass 004" by ambientCG (ambientCG, https://ambientcg.com/a/Grass004), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected from the zip, credit added to each file.
- "Leafy Grass" by Charlotte Baglioni (Poly Haven, https://polyhaven.com/a/leafy_grass), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Forest Leaves 02" by Rob Tuytel (Poly Haven, https://polyhaven.com/a/forest_leaves_02), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Gravel Stones" by Amal Kumar (Poly Haven, https://polyhaven.com/a/gravel_stones), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Gravel Floor" by Jenelle van Heerden and Matterfield (Poly Haven, https://polyhaven.com/a/gravel_floor), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Grey Roof 01" by Rob Tuytel (Poly Haven, https://polyhaven.com/a/grey_roof_01), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.
- "Rocky Gravel" by Dario Barresi and Dimitrios Savva (Poly Haven, https://polyhaven.com/a/rocky_gravel), licensed CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Changed by Patch: 1K JPEG maps selected, credit added to each file.

`pipeline/2c_mats.py` packs these at 512 px into two images, recolours them, and blends them with its own wear, stains, joints and paint.

## Reference views

The following photographs were used for visual checks. No photograph or part of one ships in the model. The model's lettering, geometry and materials are drawn in code.

- Antony-22, CC BY-SA 4.0, photographed [the Burwell from Clinch](https://commons.wikimedia.org/wiki/File:The_Burwell_2025a.jpg), [the view along Gay](https://commons.wikimedia.org/wiki/File:The_Burwell_2025b.jpg), [the Holston](https://commons.wikimedia.org/wiki/File:The_Holston_2025d.jpg) (also views a–c and e), [Downtown Knoxville](https://commons.wikimedia.org/wiki/File:Downtown_Knoxville_2025a.jpg) (also b), [TVA Headquarters](https://commons.wikimedia.org/wiki/File:TVA_Headquarters_2025.jpg) and [Knoxville L&N Station](https://commons.wikimedia.org/wiki/File:Knoxville_L%26N_Station_2025a.jpg) (also b–d) in 2025.
- Antony-22, CC BY-SA 4.0, [the Arcade Building](https://commons.wikimedia.org/wiki/File:Gay_Street_Knoxville_2025b.jpg) and [Gay Street opposite Krutch Park](https://commons.wikimedia.org/wiki/File:Gay_Street_Knoxville_2025e.jpg). Brian Stansberry, CC BY 3.0, [the Riviera](https://commons.wikimedia.org/wiki/File:Riviera-theatre-knoxville-tn1.jpg) and [the block from the park](https://commons.wikimedia.org/wiki/File:Gay-street-opposite-krutch-tn1.jpg). The [Downtown Knoxville directory](https://www.downtownknoxville.org/dicarlos-pizza/) identifies DiCarlo’s at 524 S Gay.
- Antony-22, CC BY-SA 4.0, [Henley Street Bridge](https://commons.wikimedia.org/wiki/File:Henley_Street_Bridge_2025a.jpg) (also b) and [Gay Street Bridge](https://commons.wikimedia.org/wiki/File:Gay_Street_Bridge_Knoxville_2025c.jpg) (also a, b and d–g). AppalachianCentrist, CC BY-SA 4.0, [Knoxville skyline from Tennessee River](https://commons.wikimedia.org/wiki/File:Knoxville_skyline_from_Tennessee_River.jpg). The [University of Tennessee](https://utsports.com/sports/2017/6/14/history-traditions-html.aspx) describes the game-day boats.
- Wikionright, [Tennessee Theatre 2019](https://commons.wikimedia.org/wiki/File:Tennessee_Theatre_2019.png), and Michaelkaplan22, [Tennessee Theatre Vertical Sign](https://commons.wikimedia.org/wiki/File:Tennessee_Theatre_Vertical_Sign.jpg), both CC BY-SA 4.0. Robbielc3, [Tennessee Theatre 2012](https://commons.wikimedia.org/wiki/File:Tennessee_Theatre_2012.JPG), CC BY-SA 3.0.
- Brian Stansberry, CC BY 3.0, [the theatre entrance](https://commons.wikimedia.org/wiki/File:Tennessee-theatre-entrance-knoxville-tn1.jpg), [Farragut Hotel](https://commons.wikimedia.org/wiki/File:Farragut-hotel-knoxville-tn1.jpg), [its façade](https://commons.wikimedia.org/wiki/File:Farragut-building-knoxville-tn2.jpg), [the TVA towers](https://commons.wikimedia.org/wiki/File:TVA-towers-tennessee-river-tn1.jpg), [L&N Station](https://commons.wikimedia.org/wiki/File:Louisville-and-nashville-station-knoxville-tn1.jpg) and [the Hall of Fame](https://commons.wikimedia.org/wiki/File:Womens-basketball-hall-of-fame-tn1.jpg). The [Farragut floor plan](https://commons.wikimedia.org/wiki/File:Farragut_Hotel_typical_floor_plan.png) dates to 1919. The Women's Basketball Hall of Fame's [about](https://wbhof.com/about) and [visit](https://wbhof.com/visit) pages show the current entrance. Its [home page](https://wbhof.com/) confirms the motto.
- Ɱ, CC BY-SA 4.0, [Sunsphere 01](https://commons.wikimedia.org/wiki/File:Sunsphere_01.jpg), [Knoxville Amphitheater](https://commons.wikimedia.org/wiki/File:Knoxville_Amphitheater.jpg) and [L&N Station](https://commons.wikimedia.org/wiki/File:L%26N_Station_(Knoxville).jpg). Burdettekevin, CC BY-SA 4.0, [Tennessee Amphitheater 1](https://commons.wikimedia.org/wiki/File:TN_ampitheater_1.jpg) and [2](https://commons.wikimedia.org/wiki/File:TN_ampitheater_2.jpg). Bigmacthealmanac, [Tennessee Amphitheater in Knoxville, 2015](https://commons.wikimedia.org/wiki/File:Tennessee_Amphitheater_in_Knoxville,_2015.jpg). Gary Todd, [Tennessee Ampitheatre](https://commons.wikimedia.org/wiki/File:Tennessee_Ampitheatre.jpg), CC0.
- w_lemay, [The Sunsphere](https://commons.wikimedia.org/wiki/File:The_Sunsphere,_Knoxville,_TN_-_52473764359.jpg), [the L&N sign](https://commons.wikimedia.org/wiki/File:L%26N_Sign,_Old_Louisville_and_Nashville_Railroad_Passenger_Station,_Henley_Street_and_Western_Avenue,_Knoxville,_TN.jpg) and [the L&N passenger station](https://commons.wikimedia.org/wiki/File:Old_Louisville_and_Nashville_Railroad_Passenger_Station,_Henley_Street_and_Western_Avenue,_Knoxville,_TN_-_52472990762.jpg), and Doug Kerr, [Sunsphere](https://commons.wikimedia.org/wiki/File:Sunsphere_-_Knoxville,_Tennessee_(14670635981).jpg), all CC BY-SA 2.0. WeaponizingArchitecture, [Knoxville in 2024](https://commons.wikimedia.org/wiki/File:Knoxville,_Tennessee_(2024).jpg), CC BY 4.0.
- Quintin Soloviev, CC BY 4.0, [Aerial view of Neyland Stadium, home of Tennessee Volunteers](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Neyland_Stadium,_home_of_Tennessee_Volunteers.jpg). Nascarking, CC BY-SA 3.0, [Neyland Stadium south end](https://commons.wikimedia.org/wiki/File:Neyland_Stadium_south_end.jpg).
- CaptainTeebs, CC0, [Neyland Stadium Checkered, 2024](https://commons.wikimedia.org/wiki/File:Neyland_Stadium_Checkered,_2024.jpg). Neomrbungle, CC BY-SA 4.0, [Neyland aerial view of checkerboard](https://commons.wikimedia.org/wiki/File:Neyland_aerial_view_of_checkerboard.jpg).
- Antony-22, CC BY-SA 4.0, Knoxville City-County Building [from the river side](https://commons.wikimedia.org/wiki/File:Knoxville_City-County_Building_2025a.jpg), [from the west](https://commons.wikimedia.org/wiki/File:Knoxville_City-County_Building_2025b.jpg), [across the lawn](https://commons.wikimedia.org/wiki/File:Knoxville_City-County_Building_2025c.jpg) and [at the entrance](https://commons.wikimedia.org/wiki/File:Knoxville_City-County_Building_2025d.jpg).
- University of Tennessee Athletics, [Wayne G. Basler Boathouse](https://utsports.com/facilities/wayne-g-basler-boathouse/17), for the facility name and the wood siding, gable windows and ROWING lettering. The exterior view did not have location metadata.

### Repeating the comparisons

The first pair of numbers below gives the recorded GPS position converted to map `x,z` in metres. For the last column use the argument as written with `node tools/photo.mjs` and the indicated aspect ratio. These are working views. A fourth field after the last `@` gives roll when available. The location stored in the file can differ from the location that matches the buildings or piers. The Sunsphere view is on the upper deck. The Henley view moves a few metres from the fitted position to clear tree branches.

| View | GPS x,z | Aspect | Camera argument |
|---|---:|---:|---|
| Gay Street 2025b, Arcade | 280.2, −125.7 | 3:2 | `277.49,36.00,-110.11,295.28,39.81,-118.42@0@53.040` |
| Gay Street 2025e, Krutch Park | 240.3, −194.3 | 3:2 | `233.433,38.400,-187.923,243.581,40.721,-205.157@.1@49.191@-2.19` |
| The Burwell 2025a | 258.9, −170.9 | 2:3 | `241.68,37.3,-170.13,265.99,49.86,-164.32@0@69.69` |
| The Burwell 2025b | 243.2, −200.6 | 4:3 | `230.54,37.37,-204.4,264.01,47.02,-167.26@.3@53.37` |
| TVA Headquarters 2025 | 82.5, −286.0 | 3:2 | `92.06,38.9,-287.121,20.488,64.635,-356.959@0@39.561` |
| The Sunsphere | −186.9, 42.5 | 4:3 | `-178.93,31.10,53.875,-254.57,57.02,100.78@.5@49.15` |
| Tennessee Amphitheater 2 | −328.7, 103.7 | 3:2 | `-324.9,25.04,103.82,-316.6,22.55,150.25@0@42.95` |
| Gay Street Bridge 2025c | 381.1, 438.4 | 3:2 | `374.73,2.74,433.96,470.85,8.70,461.55@0@48.75` |
| Henley Street Bridge 2025a | 307.4, 436.8 | 3:2 | `295.4,10.53,444.74,240.15,13.07,528.1@0@51.4` |
| Hall of Fame, west side | no GPS | 1280:623 | `422.028,34.125,-47.232,822.022,35.935,-44.962@.6@5.84` |
| L&N Station 2025a | −362.6, −238.2 | 4:3 | `-361.57,27.97,-236.89,-358.52,31.41,-197.16@0@84.478` |
| L&N Station 2025b | −339.0, −238.7 | 4:3 | `-336.48,28.96,-239.54,-353.03,36.26,-203.86@0@51.464` |
| L&N Station 2025c | −311.5, −260.1 | 4:3 | `-310.37,29.95,-262.95,-332.17,35.67,-229.91@0@52.428` |
| The Holston 2025d | 242.7, −210.2 | 2:3 | `242.72,37.76,-210.98,227.38,65.99,-163.39@.6@70.66` |
| Downtown Knoxville 2025a | 211.1, 252.5 | 3:2 | `212.02,34.95,252.62,352.82,71.62,110.58@.5@52.601` |
| Skyline from the river | −196.1, 1261.7 | 16:9 | `-194.16,1.7,1255.99,-183.63,14.97,1156.54@0@39.66@.845` |
| Neyland Stadium aerial, February 2026 | −306.8, 1021.3 | 7:5 | `-306.91,194.38,1021.00,-386.30,78.14,908.82@0@42.135` |
| Neyland Stadium south end, October 2013 | −347.9, 1085.4 | 627:840 | `-338.69,21.28,1089.68,-359.64,45.61,974.05@0@45.221` |
| City-County Building 2025a | 310.2, 460.6 | 3:2 | `312.6,16.95,423.3,328,27.12,337.37@0@46.473` |
| City-County Building 2025b | 237.4, 294.5 | 3:2 | `221.02,31.82,292.48,310.17,48.94,304.77@.5@51.101` |
| City-County Building 2025c | 211.1, 252.6 | 3:2 | `186.26,34.36,218.54,268.27,45.48,255.61@.5@36.194` |
| City-County Building 2025d | 285.8, 148.6 | 3:2 | `283.93,33.05,150.13,299.19,34.93,187.12@0@37.85` |

The GPS timestamps in Gay Street 2025b and 2025e precede the shutter times by about 25 minutes. The Arcade camera uses the stepped parapet. The Krutch Park view is approximate. The cornices and lintels along the block disagree by up to 14 pixels at 1280 pixels wide, so the survey controls the dimensions. The October 11, 2025 NAIP frame `tn_m_3508301_ne_17_030_20251011` gives the north turn lanes on Gay Street Bridge.

The skyline photograph dates to August 2, 2020. The canopy on the Neyland Drive bank uses USGS tile `2570589NE` and the October 2025 NAIP frame above. The aerial also shows open water across the gap in survey coverage south of the stadium. The model follows the banks there and estimates the bed below the water.

The February 24, 2026 aerial view has GPS coordinates without a GPS timestamp. The October 3, 2013 south view has a GPS fix one second before exposure. Both heights were adjusted using the stadium structure. The south camera is approximate. USGS tile `2570589NE` resolves the ramp and the 39.96 m wide south board. The north display and terrace postdate that survey. The 2026 photograph supplies the jersey numbers and sponsor names on the river side. The checkerboard crowd follows the earlier game-day photos. The exported field and seating textures are renders of the same code used in the browser.

The lawn wall in Downtown Knoxville 2025a uses the 2016 crest returns and the 2025 aerial for its corner. Its panel joints follow the street photograph.

The four April 1, 2025 City-County Building files have GPS fixes 24 to 33 minutes older than the shutter times. The views above use the surveyed corners. In 2025a the initial alignment at `308.69,16.90,425.34` put a girder in front of the camera. The comparison camera moves to a clear line of sight on the bridge. The office parapet reaches 61.06 m in the survey. The glass and outer panels on the west arc have radii of about 25.0 and 25.7 m. The trees use positions from the 2016 returns and crown dimensions estimated from the 2025 views.

At 400 Main Street, the 2025d GPS time precedes the shutter by 24 minutes and 36 seconds. The comparison uses the arch and the two bollards to refine the camera. In USGS tile `2584597SW` the curved roof fits a radius of 5.97 m and reaches 42.88 m above river level. The building name, address, notices, six tree positions and the brick crossing follow the photograph and survey. The street sign faces away from the camera, so its pedestrian symbol is inferred. The directory uses the model’s own street and river data for a small schematic map. The curb follows the mapped road edge, which appears slightly farther away in the comparison view. Pale paving and tree shadows account for six false vehicle detections in the October 2025 aerial.

The walk across West Hill Avenue has an upper surface near 35.1 m in the survey, with a parapet at 36.15 m. The lower concrete band and glazing are visible from the west in 2025b. The column spacing, blinds, glazing on the east and the details beneath the walk are estimates. The first flight starts at 31.61 m to meet the local ground grid, about half a metre above the surveyed plaza.

The 2020 river skyline photo also shows the south and east faces of Tickle Engineering and the water side of Basler Boathouse. Their roofs, walls and the rail approaches at Second Creek use USGS tile `2570589NE`. The engineering building stands below the Sunsphere in this view. To inspect that part of the skyline with a narrower field of view, use `-194.16,1.7,1255.99,-213.18,18.7,784@0@6.8@.845` at 16:9.

The south lawn at Tickle Engineering uses the October 11, 2025 NAIP frame and ground returns from `2570589NE`. The curb around the grass has a radius of about 10.6 m. The survey shows ledges at 8.89 and 7.32 m above the model datum. Five clusters of returns stand above the planting bed with tops between 12.56 and 13.77 m. The western transition to the slope, the tree shapes and the ground under the concrete are estimates. The same frame was checked against 74 parking detections between Tickle and Second Creek. Uncertain detections were left alone.
