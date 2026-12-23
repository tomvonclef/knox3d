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
