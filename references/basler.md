# Wayne G. Basler Boathouse

## Upstream access and rowing float

The [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236481,3982959,236564,3983071/996x1344.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236481,3982959,236564,3983071/996x1344.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
USDA NAIP frames show two separate paths along the bank. The [closer view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236477,3982964,236531,3983015/1080x1020.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows the diagonal link from land disappearing under the ramp. The boats
raft up differently between flights. The fixed structures agree.

[USGS Eastern Tennessee 2016](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
resolves the crossing. In the boathouse frame with u toward the river and v
downstream, there are returns at both 1.54 and 4.0 m near (7, −45).
The lower path follows v ≈ −48.98 + 0.64u down from the bank at 2.95 m.
It meets the fixed walk through an opening beside its broader landing.
The level shore seat extends into the coarse ground grid. Across the middle
1.6 m of the diagonal, the minimum headroom under the ramp is 2.17 m.
The fixed walk ends in a chamfered head upstream and a short return by
the building columns downstream. Its 1.18 m surface has 2 cm median
absolute error on 431 interior returns (10.5 < u < 12.4, −73 < v < −11).

The upper ramp leaves the terrace at 4.02 m and falls 3.40 m over 26 m.
The median absolute error is 5.5 cm on 173 returns between the guards.
A narrower gangway then angles out to a 7.2 m wide float. The survey
classifies much of this low structure as water, about 0.4 m below datum
compared with 0.55–0.57 m below datum in the open river. Set the float
at 0.34 m, 19 cm above the game's river, and bring the gangway toe up
with it. Both flights show the long edge running up to the railway.
The last 4.4 m narrow to keep clear of the existing masonry pier.
The exact shape under the bridge, support spacing, rail sections and
details under moored boats are approximate.

Twenty vertices of the 4 m terrain grid intruded into this reach. Each
has a class 9 return within 1.55 m on each coordinate. Lower those vertices
to −0.55 m to preserve water beneath the float. This value represents a
submerged surface. Riverbed depth is unknown. A 201 by 801
sample grid over each of the two rectangles found no remaining contact.

The laser survey also places a post near (−94.7, 732.5) at 1.9 m.
Both flights show a diagonal connection to the float. Its slope and
section are estimates. Lower four more bank vertices at the edge of
the channel from (−104, 740) to (−92, 728). The last interpolates
between the measured channel and the bank under the canopy.

## Platforms at the building

Use the [north terrace](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236472,3982952,236509,3982989/1036x1036.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [south apron](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236433,3982901,236476,3982935/1118x884.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
to trace the railed edges. The 2016 survey shows the near-level terrace
rising gently upstream and the south apron narrowing to a projecting
strip. Keep the existing building, with short transitions to its sill.
Carry the path next to the railway over Second Creek at 3.1 m.
The lower landing across the mouth of the creek rises from 0.49 to
0.68 m. Six grid vertices beneath it follow the lowest returns with
clearance for the slab. The bed under the building is approximate.

For a repeat check cast vertical rays against the generated triangles.
Within −2.35 < u < 8.55 and −42.6 < v < −26.7, all 673 returns between
3.3 and 4.3 m hit the north platform with median absolute error 3.7 cm.
On the south side, −5.5 < u < 9.5 and 26.7 < v < 33.1, all 199 returns
between 3.35 and 3.8 m hit with median error 7.9 cm. These observations
also guided the fit.

The [spring](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236472,3982952,236509,3982989/1036x1036.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [autumn](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236472,3982952,236509,3982989/1036x1036.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C4%2C1%2C2&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
near-infrared bands show a narrow patch of vegetation beside the
terrace. Use three low clumps there. The foliage outlines, rail profiles
and under-deck supports are estimates.

The game-day runabout at (−120, 781) intersected the new landing.
Move it to (−132.1, 804.65), keeping the other 25 transforms. Bounding
rectangles expanded for drift, rotation and fittings leave 1.79 m to
the nearest deck and 3.01 m to the adjacent boat. Check the paths,
guards and movement with `node --test test/basler*.test.js`.

## Four boats at the upstream landing (H15b)

The second draw at (−32, 816) is open river. Within 20 m the
[2016 USGS survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json)
has 1,962 returns, including 1,705 classed as water, with a median
level of −0.56 m. Keep the model's +0.15 m water plane.

Four white cruisers lie side by side at the upstream landing in the
[11 October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236495,3982946,236543,3983010/864x1152.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
They are absent from the
[April 2023 photograph](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236495,3982946,236543,3983010/864x1152.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
Use the October positions as a game-day snapshot. Starting next to
the walk, the projected lengths including swim steps are 33.5, 28.9,
23.7 and 17.0 m. Retain the dark bands across the cabins and the
pale panels aft. Heights, rail profiles and panel types are estimates.
Only 12 survey returns fall inside the four projected hulls. All
are classed as water and none measures the boats.

On the 864 × 1152 October crop, compare mean RGB ≥160 in the image
to ≥142 in the isolated plan with the river at +0.15 m. Use pixels
x > 90, 149 < y < 952 and x + 0.722 y > 610 to exclude the landing,
then fill enclosed holes. The intersection over union of these masks
increases from 6.6% to 77.3%. At photo thresholds of 145 and 175 the
new overlap is 79% and 77%. The same image guided the fit.

The convex projected meshes leave at least 0.35 m between hulls and
0.37 m to the fixed walk. Remove the two generated craft at
(−97.6, 765) and (−106.1, 781) after their random draws. The runabout
at (−106.6, 797) intersected the outermost swim step. It now moves
at (−116, 803) with at least 1.7 m to its nearest moving neighbor
after expanding hull rectangles for drift. The other 23 animated
placements, including the one moved off the boathouse landing,
stay in place. These small moving boats are game-day scenery.
Check clearance with `node --test test/basler*.test.js test/southBoats.test.js`.
