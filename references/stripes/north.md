# Lane lines and crossings north of downtown

Part of [Lane lines, crosswalks, arrows and medians](../stripes.md), which has the sources and estimates that apply everywhere.

## Marion Street at West 5th Avenue

The [October 11, 2025 NAIP frame](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235801,3984701,235879,3984779/800x800.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows the yellow stripes opening around a hatched median above the bend. The extra width becomes a left-turn lane beside the through and right-turn lane. Both arrows and the skew crossing are visible in [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235758,3984645,235938,3984825/300x300.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) as well. The Commons, Panoramax and archive searches yielded no useful street view.

The mapped width is 8.5 m. At z = −980 the east and west edges in the 2025 aerial lie about 11.9 m apart on the x axis. The curb stations in `src/marionCurbs.json` include the flare into West 5th and an estimated transition to its mapped width. The yellow hatch count, the 41 white bars at roughly 60 cm intervals and their clipped ends are estimates. The [2016 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235758,3984645,235938,3984825/400x400.png?collection=naip&item=tn_m_3508301_ne_17_1_20160418&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) predates the road. The USGS ground returns from that year agree with the model terrain to a median of 3 cm along the approach but cannot establish the grade after construction. Compare the 78 m square from `-783,158.4,-984.99,-783,28.4,-985@.25@33.39849`.

## Blackstock Avenue at West 5th Avenue

The [October 2025 approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235823,3984646,235881,3984704/840x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) flares north of the bend. At z = −921 the curb stations are 14.1 m apart along the x axis. The mapped width is 11 m. The [intersection detail](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235831,3984676,235873,3984718/840x840.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows two crossings that the map points alone do not describe. The southern crossing runs about 30 m between the ramps and slopes southeast. The eastern ladder spans about 22 m with diagonal rungs. I estimated 49 white stripes at 60 cm intervals on the x axis and 14 rungs from the bright bands. I shortened the outer tips to fit the ramps, moved the stop line back to the northbound lanes and set four generated signals behind the curbs. The signal bases, tapers into West 5th, and stripe ends are estimates. The lane dividers south of the stop line still follow the mapped road.

For the 42 m square at `-771,98.4,-941.99,-771,28.4,-942@.25@33.39849`, the median absolute terrain difference from 3,108 USGS ground returns is 3 cm. The 2016 survey predates reconstruction, so this comparison cannot establish today's pavement elevations.

## Oak Avenue and Broadway Viaduct

The [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236251,3984172,236311,3984232/1080x1080.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236251,3984172,236311,3984232/1080x1080.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) frames show four
skewed zebras and five approach stop bars at the south end of the viaduct.
Green bicycle markings curve from the viaduct past Oak to World's Fair Park
Drive. The three northern dashes use the viaduct elevation. The rest follow
the ground. End the two decks' centerlines before their stop bars and leave
the short continuation of Oak clear through the junction.

The crossing axes and bar lengths follow the 2025 image. The stripe counts
and endpoints are estimates fitted to the narrower modeled curb openings.
Oak has seven white bars, World's Fair Park eight, South Broadway thirteen
and West Jackson seven. The green color and twelve dash positions are
estimates where traffic or shadow obscures the pavement.

## Western Avenue over Grand Avenue and the railroad

The two rendered road sections narrowed from 27.2 m near the west landing to 20.9 m across most of the bridge. The separate sidewalk records were filtered out as duplicates, and the two road sections met with a 10 cm step. Neither [October 2025 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235999,3983930,236189,3984042/1520x896.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) nor [April 2023 NAIP](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235999,3983930,236189,3984042/1520x896.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows that narrowing.

I checked cross sections at 22 stations against [USGS Eastern Tennessee 2016 LiDAR](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). The median offsets of returns 0.53–1.3 m above the local grade put the rails about 27 m apart. The north edge moves from about 12.8 m off the mapped centerline on the east side to 12.2 m toward the west. [westernBridge.js](../../src/westernBridge.js) follows that drift, with the two sections sharing the same direction and elevation at the seam. The landing widths continue the fit where trees obscure the parapets.

At the 16 unobstructed interior stations the median absolute difference between the modeled edges and those 32 rail measurements fell from 2.99 m to 0.04 m. This measures the fit to the survey, not the absolute position accuracy. The 42 deck triangles and 1,194 structural triangles have no collapsed or duplicate faces. The 926 top-surface cell centers under the deck follow its triangles, allowing for the 2.8 cm render offset. The walking grid below the bridge is unchanged. This correction leaves lane markings and the existing railing style in place.

The crossing over Grand Avenue stands on two piers. Their places come from returns of the same survey below both edges of the deck, good to about 0.5 m along the bridge: centers near (−552.4, −223.2) and (−507.3, −235.8), 46.8 m apart. The [National Bridge Inventory](https://www.fhwa.dot.gov/bridge/nbi.cfm) lists the bridge as 47SR0620015, built in 1994, with three spans, the longest 47.2 m, which fits. Each pier has rectangular columns under one cap as wide as the deck, with rounded openings between the columns and a curved bracket at each end. The west pier's three columns show in two photographs by allen, May 7, 2016, CC BY-SA ([from farther away](https://www.mapillary.com/app/?pKey=452915092616256&focus=photo), [closer](https://www.mapillary.com/app/?pKey=3762678970527094&focus=photo)). Part of the east pier shows in one by [Warren LeMay](https://commons.wikimedia.org/wiki/File:Knoxville_Iron_Foundry_Complex-Nail_Factory_and_Warehouse,_World%E2%80%99s_Fair_Park_Drive,_Knoxville,_TN.jpg), September 11, 2022, CC BY-SA 2.0. Its three columns are an estimate from the matching shape. So are the columns' spacing of 9 m and width of 1.5 m, the thickness of the caps and the size of the curves. The deck here is a plain slab without its steel girders, so the caps sit right under it and about 2 m higher than the real ones.

The lamps on both Western Avenue bridges stand on brackets outside the parapets, mostly in facing pairs 40 to 60 m apart. Fifteen of the 16 positions come from the same survey. At most of them it has only one or two returns, about 9.4 m above the deck, which fits a lamp head over the road. The poles stand at the parapet beside each one, up to 3 m away. The one near (−919.7, −241.5) comes from the October 2025 aerial, where its shadow crosses the deck. Lamps generated along the mapped width stood in the outer lanes once the decks were widened, so none are placed there. The bracket, arm and fixture shapes are estimates.

## North Broadway at Cooper Street and West Depot Avenue

The [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236293,3984490,236337,3984530/1100x1000.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236293,3984490,236337,3984530/1100x1000.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show four marked crossings. In the newer flight the bright centers repeat at about 1.22 m. Read 13 across North Broadway, 12 across the south approach, nine across Cooper and ten across West Depot. The end lengths near the curb ramps, the four pole locations, the western stop bar in shadow and the transitions back to the mapped widths are estimates.

Use the same corner outline for the curb field, printed map, parking exclusion and street fixtures. Keep the lane ribbons clear of all four stops. The first pass clipped the northwest ramp by 12 cm. Moving the endpoint inward left all 7,260 paint samples inside the curb field by at least 11 cm. Painted triangles sit 4.4 to 9.6 cm above the terrain. The average brightness under the modeled paint in the fitting image rose from 181 to 213 on the 0–255 scale. Check the four arms from overhead at (−308, −755) and from Cooper looking east.

## Cooper Street north of I-40

At (−397.4, −876.2), the mapped road covered the sidewalk beside the two
parking lot entrances. The grass edge and concrete walk in the
[October 2025 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236184,3984598,236268,3984664/840x660.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [April 2023 flight](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236184,3984598,236268,3984664/840x660.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
place the center of the straight stretch about 2.7 m southwest. The
[longer view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236106,3984601,236264,3984779/1106x1246.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
shows a double yellow line to the north. Its continuation past the drives
is faded. The transition under I-40 is an estimate.

Each row in `src/cooperNorth.json` pairs the west and east curb points,
from south to north. Use the midpoint for paint and keep street fixtures
off the new asphalt. The first and last two rows overlap the mapped width.
Run 2h before 2j so the driveway cuts follow the moved curb. In the 40 m
stretch from 36 m northwest to 4 m southeast of the check point, the mean
width is 7.29 m, down from 8.50 m.

Check the east gutter against the [2016 USGS ground returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json).
Use eighteen 3 m sections centered from 46 m northwest to 5 m southeast
of the check point. Within 3 m of the former centerline, take the median
offset of the lowest 12% of ground returns per section. The median distance
from these low points to the modeled curb fell from 3.91 m to 0.69 m.
The gutter bottom lies inside the street. Both driveway centers now lie
within 6 cm of the curb in the half-meter distance field.

## Western Avenue at the bridge over I-40

In the October 2025 NAIP aerial one double yellow line runs from the stop
line at Dale Avenue, about (-984, -294), to the bridge at (-949, -270) and
on across it. The map has two one-way halves there, whose own inside lines
crossed each other. `src/yellowJoins.js` leaves those out and draws the
double line.

## Dale Avenue at Western Avenue

The ramp widens north of the intersection in the [October 2025 aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3984019,235655,3984099/840x1200.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and the [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/235599,3984019,235655,3984099/840x1200.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917). Both show a continuous crossing where
the four generated stripes ended short. Fit the five runs to the bright
bands in the 56 × 80 m frame centered on (−996, −304). The visible repeat
in the 2025 flight is about 61 cm. Use 25 bars on the ramp, 32 west,
35 east, 20 south and nine across the slip lane. The 31 cm widths and
counts beneath vehicles are estimates. Equally spaced bars across each
pair of carriageways prevent a half-step at the seam.

Keep the tip of the paved pedestrian island clear of the east and south
walks. Subtract the outline after rounding the junction. Rounding the
corners of the island itself paved over the refuge at (−1006, −291).
Share its boundary between the curb bake, map and traffic checks. Only
the east stop line is clear enough to place. The break at x = −980
keeps it above the grade change. The south approach is partly obscured.

The old white markings overlapped in three triangle pairs. The revised
252 triangles have no area overlap. All 22,932 samples are at least
16 cm inside the curb and 3.5–7.3 cm above grade. Within the image
crop the share of paint samples on bright pixels (8-bit luminance
above 186) rose from 52% to 81% in 2025 and from 56% to 84% in 2023.
These are registration checks on the fitting images. On pavement at
least 0.5 m inside the new curb, the median absolute terrain error
against 7,529 ground returns from the 2016 USGS survey is 2 cm.

## Broadway Viaduct over the tracks (F4)

The [October 2025 span](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236273,3984275,236323,3984415/700x1960.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
and [north approach](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236286,3984380,236341,3984515/770x1890.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show
two southbound lanes and one northbound lane between solid white
bike lane lines. The [April 2023 view](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236286,3984380,236341,3984515/770x1890.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
also shows the yellow hatching where the extra southbound lane
gives way to the northbound left turn. Keep the bridge in place.
Its apparent position shifts between flights with the height above
the tracks. Use the midpoint between the white lines as the datum.

Across 430 sections at 30 cm spacing, the 2025 median white line
separation was 10.43 m. The yellow pair sat 1.68 m east of their
midpoint. The model uses 10.36 and 1.72 m, with a median offset
error of 10 cm. The 14 diagonals and dash phase are estimates.
End each marking on its own side of the skew north deck edge.
At 75,621 sample points the revised deck paint clears the surface
by 4.0–6.4 cm. The 4,550 approach samples clear it by 5.0–6.1 cm.
