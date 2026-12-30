# Riverboat landing at the east end of the waterfront parking lot

The old 34.8 × 19.1 m hip roof on part 1033 extended over the berth.
The [April 2023 NAIP flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237221,3983401,237285,3983461/1024x960.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows a white vessel alongside the
landing. The [October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237221,3983401,237285,3983461/1024x960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2016 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237221,3983401,237285,3983461/1024x960.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show water there. All three show the two gangways and a narrow landing.
The latest image supplies the red hips, pale center, two small housings
and red band. The short projection to the west varies between dates and
is left out along with the vessel.

## Measured surfaces

Use [USGS eastern Tennessee 2016 lidar](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
in the project frame (EPSG 26917, east 236623, north 3983755, datum
247.72 m). The landing centerline runs upstream 0.412 radians north of
east. In `src/riverboatLanding.js`, u runs along that axis from (630,326)
and v points toward the river. The two tips in 2023 fall within 0.4 m
of the survey positions. Both appear about 1.6 m farther east in 2025.
Keep the lidar registration for the deck, roofs and ramp joints.

- The 34.6 × 10 m float at +0.86 carries an upper platform at +3.70.
  Keep one footprint in the building list for this structure.
  The 8.3 m square hips peak at +7.28 and +7.37 before the small caps.
  Inside 4 m of each center on both axes, returns between +5.6 and +7.6
  give median absolute vertical errors of 3.4 cm west (223) and 3.0 cm
  east (197). For 994 returns in the full roof interior between +3.2
  and +8.8, median absolute error drops from 1.51 to 0.05 m.
- Keep the common model water plane at +0.15. The local 2016 water
  returns have a median of −0.50. The float and gangways represent
  one position, without simulating drift or seasonal motion.
- The upper quay at +2.94 turns at the west end. The walk alongside
  the wall descends to the two gangways 14 m apart. The lower path
  and gangways are 1.65 m and 1.8 m wide respectively. The modeled
  retaining wall sits about 0.9 m riverward of the surveyed rail so
  the 4 m terrain triangles stay below the lower path. The 106 low
  returns within the gangways have 7 cm median absolute error.
- Fit the bank locally at 23 vertices. Use class 2 returns between
  u −27.6 and 9.25, v −14.78 and −10, excluding 1.24 m on either
  side of the gangway axes. Reserve every fifth source index before
  fitting. Use 259 points for the constrained least squares fit with
  a shoreline slope prior and clearance under both gangways and walk.
  For the 53 excluded points the median absolute vertical error
  drops from 1.12 to 0.08 m and the 90th percentile from 2.90 to
  0.17 m. The outer bank still uses the coarse terrain grid.

The aerials do not resolve every side opening, column, railing or
fixture under the roofs. The open sides, post spacing and thin cap
profiles are estimates. The two-meter surface raster keeps the
principal top surfaces and excludes thin railings. The walking data
includes the nine floor strips, retaining wall, rails and lower posts.
Run `node pipeline/2g_walk.mjs` after changing those dimensions, then
`node --test test/riverboatLanding.test.js` to check the path surfaces,
terrain clearance, roof heights and open berth.
