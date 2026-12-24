# From open data to the map

These scripts turn OpenStreetMap, USGS LiDAR and USDA aerial photos into `public/data`. No picture from a photo ends up in the model; the photos are only measured.

They need Python with numpy, scipy, Pillow, shapely, pyproj, rasterio, laspy and scikit-image, and a work folder with room for the downloads.

Run them in this order: `2_city.py`, `1c_lean.py`, `2_city.py` again, `2a_trees.py`, `2b_land.py`, `2f_ground.py`, `2d_tone.py`, `2e_cars.py`, `2c_mats.py`, `3_surround.py`.

## What each one does

- `0_*`, `1_*` fetch and grid the sources. `2_city.py` fuses OpenStreetMap, USDA aerial photos and USGS LiDAR into terrain, buildings, bridges and routes, carries each bridge on to its abutment where the map stops it short, digs out the ground under bridges, which the LiDAR counts as solid, and carries the level at the foot of each wall in under its building, so the 4 m ground mesh doesn't poke out through it. It brings the foot of an upper storey down to the lowest roof under its edge, so that no wall hangs in the air. `1b_missing.py` traces buildings that OpenStreetMap lacks, from the spots in `seeds.json`; run it by hand only when those change, and carry over each entry's `n` in `missing.json`. A building's `n` seeds its look and its place in the list is its number, so an entry you take out must leave its place free (kind `free`).
- `2a_trees.py` finds every tree on the aerial photo, taught by the LiDAR, with its height, spread and colour.
- `2b_land.py` decides what each patch of ground is made of, telling dry October grass from old asphalt with a classifier taught by the ground OpenStreetMap already names (hidden ground round small houses is taken for yard, and a steep bank is never paved), and finds the things lying on it: tracks, boats, pools, fountains, courts, playgrounds, tables. `2c_mats.py` packs the scanned materials. `3_surround.py` does the land beyond the map. 
- `traced.json` holds what the open map draws wrongly and was put right by hand from the LiDAR and the aerial: footways whose height was read off the roof above them, a building cut into its wings or metres out of place, crosswalks that aren't there, medians, planting beds and paving, and the flats off Hall of Fame Drive, block by block. A building cut into more pieces than it had says how many to `keep` in their old places; the rest go to the end of the list, so that no other building is renumbered. `2_city.py` reads it, and `2f_ground.py` stamps its ground shapes over what `2b_land.py` learned, drawn at 12 cm so that a path a metre wide survives in half-metre pixels. It then measures every kerb from the outline of the streets itself, for `kerb.webp`: worked out from half-metre pixels, kerbs came out wavy at eye level.
- `1c_lean.py` straightens the aerial photo, in which tall things lean east. It needs a first run of `2_city.py`; everything after it reads the straightened photo.
- A roof on posts starts at its eaves in `city.dat`, so a person can walk under it.
- `roofs.py` fits a gable, cross gable, hip or skirt to each building's LiDAR, and `2_city.py` gives it the colour seen in the photo. The river's edge comes from the photo's infrared band.
- `2d_tone.py` measures how light or dark each stretch of paving is. `2e_cars.py` finds the parked cars, the rows of stalls they stand in and the orange tailgate tents. It leaves alone the lawns and beds in `traced.json`. A car counts only in a lot, along the kerb of a street or in a wide open yard: elsewhere it is a planter, a railing or a strip of white sidewalk.
- `2g_walk.mjs` writes `src/walk.js` from the model itself: the footbridges, stairs, rails and fences that the map data leaves out, for a walker to stand on or bump into.
