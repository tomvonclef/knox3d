# Jones Street loading pier

The source of the old boat detection at (951.5,323.3) is a fixed
loading pier. `src/scenery.js` already filtered that boat. The pier,
the piles to either side and the run of pipes were missing. The tanks
and their upper walks are separate objects in `src/jonesTanks.js`.

[April 2023 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237519,3983399,237647,3983477/1280x780.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237519,3983399,237647,3983477/1280x780.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show
the same pair of offshore structures and the same dogleg in the pipes
beside the service road. Compare the [pier in 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237557,3983412,237591,3983450/816x912.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) with
[the closer 2025 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237557,3983412,237591,3983450/816x912.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). The later flight puts the high
surfaces farther east. Keep the survey alignment, which also follows
the canopy in the earlier flight.

## Survey

Use [USGS eastern Tennessee lidar, 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Reproject into EPSG 26917. Subtract 236623 from easting and subtract
northing from 3983755. Heights here use the model datum 247.72 m.
Local u in `src/jonesPier.js` runs upstream from (947,318), 0.567
radians north of east, and v runs up the bank.

- High returns on either side of the landing locate the two moorings.
  The observed tops reach +7.49 m and +7.89 m. Individual pile angles,
  the number of legs and cap sizes are approximations.
- The deck is at +3.80 m, the canopy at +6.35 m. Comparing vertical
  rays through the model with survey returns inside each part gives
  median absolute errors of 4 cm on the open deck (97 returns), 2 cm
  on the canopy (55) and 2.4 cm on the walkway (33). The last 3 m
  descend to a +3.32 m lip seated in the bank. The guardrails open
  on the land side. Fenders, rail spacing and small fittings are
  estimates from the profiles.
- Pale lines run beside the walk, turn upstream, jog around a recess
  and rise over the drive. The bank run reaches +4.8 m. The crossing
  reaches about +11 m before descending to +8.3 m between the tanks.
  The crossing has two broad bands. Relative to u = 55.75 −
  2.4(v − 24.1)/16.4 the lower band spans −0.66 to +0.03 m and the
  upper spans +0.08 to +1.31 m. Their tops start at +10.86 and
  +11.15 m and fall 0.20 m in 16.4 m. The edges roll down. Bevels,
  undersides, individual pipes and supports are approximate.
- Check 52 < u < 57, 26.1 < v < 40, 10.4 < height < 11.3. The two
  bands meet 108 of the 110 survey points. The two outliers are
  within 0.3 m of each other along the crossing and give no evidence
  of a continuous third band. Using the same split as the bank fit
  below, the 87 fitting samples give top medians of +10.86 and +11.14 m
  after allowing for the slope. All 23 withheld points hit the mesh.
  Median absolute height error is 2.5 cm, the 90th percentile 7.8 cm.
  The underside clears the lane by over 6.4 m between v 27 and 34.
  Ground readings rise steeply beyond it.

## Bank and checks

The old water mask put the river 5 to 7 m inland of the measured bank.
Fit the profile using class 2 points with u between −51 and 69 and v
between 10 and 26.5. Sort distinct survey points by x, z, height and
class, excluding class 7. Withhold every fifth source index. Fit the
4 m terrain triangles to 3,401 points using bounded least squares
with the local median as a prior. Extend the ends to the adjacent
ground readings to avoid an inlet at either seam. The final fit
changes 126 ground vertices in `src/riverBanks.js`. On the 855 withheld
points the median absolute height error falls from 3.32 to 0.04 m
and the 90th percentile from 5.66 to 0.11 m. Survey water returns
center on −0.50 m. The city water surface remains +0.15 m.

Use the previous slope and surface only for choosing seeded shrubs.
Their roots still meet the corrected terrain. The walking data in
`pipeline/2g_walk.mjs` follows the pier, its approach and rails. Run
`node --test test/jonesPier.test.js test/jonesTanks.test.js test/riverBanks.test.js`
to check the moorings, walk, drive clearance and both bank seams.
