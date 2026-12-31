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

## Quay downstream of the pier (O11)

The random point (880,368) is open water. Both
[April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237463,3983335,237519,3983405/896x1120.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237463,3983335,237519,3983405/896x1120.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show a third fixed mooring at (864.8,367.64), one span southwest of
the pier's western mooring. The 2016 survey linked above has three
high points here at +3.87, +3.95 and +7.08 m. The modeled brace and
cap follow these heights. The leg arrangement is estimated from the
adjacent pair. The 2025 image places the cap about a meter farther
east than the survey.

[The 2023 quay](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237473,3983339,237509,3983371/1008x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [the 2025 quay](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237473,3983339,237509,3983371/1008x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show the same stepped roof against a paved apron. The former model
had a diagonal cottage with a chimney and one pitched roof. Keep
part 1152 and replace its outline, roof levels, surface cells and
navigation in `src/jonesQuay.js`. The angle is 0.425 radians north of
east. Measure upstream (u) and inland (v) from (863,402). The long
room, the landward room and the small upstream room have recessed
roofs at +7.59, +6.41 and +6.12 m, with parapets to +8.11, +6.90
and +6.57 m. The dark square east of the upper room changes size
and direction between flights. The survey puts it on the apron
at about +3.2 m. The model lets the upper wall cast this shadow.
Brown lines along the south walls in the 2025 frame are tinted shadow,
which concrete edges elsewhere in that frame share, and the 2023 frame has
none. The wall color is an estimate from the gray masonry around it.

Check vertical rays through survey points with −6.5 < u < 8.6,
−5.7 < v < 4.4 and height above +5.9 m. Of 253 returns, 214 met
the old roof, 252 meet the new roofs. The remaining one lies
1.3 cm past the landward edge. Median absolute height error on hits
drops from 57 to 2 cm. The new 90th percentile is 8.5 cm. A few
points at the step between tiers differ by up to 1.71 m.

The apron rises to meet the coarse yard terrain. One hundred forty
returns on the upstream slab give an 11 cm median height error, and
123 on the yard give 9 cm. The 35 cm strip behind the small room is
paved too. The survey gives three points at +3.38 to +3.39 m there.
High points on the river edge locate a curb near +3.47 m and a barrier
near +5.02 m. The opacity of the barrier, supports, wall finishes
and doors cannot be read reliably. Use an open rail and plain walls.
The walking strips end at the rail.

Run `node --test test/jonesQuay.test.js`. Inspect the roof steps from
the yard (902,18,439) toward (866,3,399) and the retaining wall from
the river (803,23,343) toward (866,3,398). The old cottage contributed
four facade occluders. No spans from it remain. Five camera positions
with 240 visibility probes each agree with wall culling on and off.

## Industrial roof inland from the quay (O12)

[October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237470,3983246,237520,3983300/1000x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237470,3983246,237520,3983300/1000x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
show a dark sheet roof with five parallel light seams. The original
generic roof included a parapet, four large units, ducting, vents
and a taller southeast box. Neither flight shows that equipment.
For the [roof comparison](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237471.5,3983246.45,237521.5,3983300.45/1000x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917),
shift the 2025 crop 1.5 m east and 0.45 m north using the roof corners
and seam positions. This adjustment applies to the roof alone.
Seams are about 2.9 m apart. The widths, colors and fascia are estimates.

The [2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
sets the location and heights. In local meters from (870.9, 482.75),
rotate the u axis 0.4036 radians north of east. A least-squares fit
to 1,079 returns above 10 m within |u| < 8.8 and |v| < 14.6 gives
11.247 + 0.00630u + 0.00165v. The outer west edge is about 0.10 m
lower than that continuation. On the same 1,079 points, mean absolute
height differences to the top triangles dropped from 1.205 to 0.013 m.
This is a fit to the survey samples. It does not measure absolute
survey accuracy. The light patch near (876.75, 478.20) has seven returns
within a meter, none over 5 cm above the fit. Leave it flat.

The wall ring moves about a meter to match the roof edges. Preserve
the facade treatment and keep a small overhang. The exact wall setback
is inferred. Update the top surface and the two walking cells that
crossed the north wall. The quay buildings, shoreline plantings and
industrial vehicles are outside this correction.

Run `node --test test/jonesHall.test.js test/jonesQuay.test.js`.
