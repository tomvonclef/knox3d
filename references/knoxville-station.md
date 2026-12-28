# Knoxville Station on Church Avenue

The canopy rises near the seams in the model. The survey cannot tell us whether a mast stands under each seam or where the columns beneath the bus platform meet the road. The [support check](https://github.com/tomvonclef/knox3d/issues/4) leaves the platform, roofs and supports unchanged.

## What the survey sees

I checked the raw points from [USGS 3DEP, Eastern Tennessee, delivery 2, 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). This public-domain survey also supplied the original roof measurements. I used all point classes and all overlapping EPT levels, transformed EPSG:3857 to EPSG:26917 and applied the [map origin](../AGENTS.md#map-coordinates).

Use the axes in [busstation.js](../src/busstation.js). From (600, −256), u runs along Church Avenue and v points toward the street. Heights below are relative to the platform profile interpolated from `DECK` at each point’s u coordinate. On the open lane between u = −100 and −30 m and v = −36 and −34 m, 493 returns within half a metre of the deck had a median offset of −6 cm.

For each mast row, take a strip 1 m wide from u = −102.3 to 64.02 m. Compare returns more than 3.4 m above the deck within 0.5 m of the modeled seams (every 9.24 m from the west end) and within 0.5 m of the bay centers.

| Row | Median height near seams | Median height at bay centers |
|---|---:|---:|
| North row, v = −25.3 m | 4.73 m (48 points) | 4.44 m (90 points) |
| South row toward Church Avenue, v = −12.8 m | 4.53 m (31 points) | 4.22 m (103 points) |

Neither strip had a return between 0.65 and 2.90 m above the deck. That interval cuts through the modeled mast shafts. Beneath the platform, the rectangle from u = −100 to −30 m and v = −35 to −4 m contained 8,327 returns. The lowest fell just 22 cm below the deck profile. The flight missed the columns and crossbeams in this span.

## Other sources and sight lines

The [USDA NAIP aerial of 11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237070,3983880,237340,3984150/900x900.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the scalloped edges and three links between the roof strips. The fabric hides the mast bases and the platform hides the parkway below. The public-domain image has 30 cm pixels.

[KAT’s June 2024 platform diagram](https://katbus.com/wp-content/uploads/2024/08/KAT-Reimagined-New-Platform-Diagram-as-of-6-28-24.pdf) locates bus stops. It gives no dimensions for the supports. A 400 m Wikimedia Commons search around 35.965239, −83.914194 yielded no usable view of the supports. Panoramax returned no nearby frames. A survey drawing or an openly licensed view along the island and another looking up from James White Parkway would help resolve the spacing.

## Repeat the views

These model views have no matching open street photograph. Number the views from 0 as in the output filenames. The first and last views look along Church Avenue in opposite directions. The platform wall and planting obscure the mast bases. Views 1 and 2 look out from under the deck and back in. View 3 looks along the island between the mast rows. Rotate view 4 half a turn to compare it with the north-up aerial.

```sh
node tools/photo.mjs out/station4/view_ 960x640 \
  "544.3,22.1,-202.6,570,25,-253@0@52" \
  "539.1,16.4,-241.2,523.5,16.7,-268@0@64" \
  "523.5,13.9,-268,539.1,18,-241.2@0@64" \
  "551.2,24.95,-248.3,516,26,-227@0@60" \
  "577,141,-265,577,22,-264@0@70" \
  "593.6,19.7,-231.4,537,24,-217@0@52"
```

Two views exceeded the street-view targets of 340 draw calls and 5 million triangles at high quality with cars. View 3 used 484 calls and 5,935,809 triangles. View 5 used 461 calls and 5,776,383 triangles. The other four stayed within both targets.
