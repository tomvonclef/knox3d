# Summit Hill

## Immaculate Conception Catholic Church

- Brian Stansberry, [entrance and tower](https://commons.wikimedia.org/wiki/File:Church-of-immaculate-conception-knoxville-tn2.jpg) and [side and rear](https://commons.wikimedia.org/wiki/File:Church-immaculate-conception-tn1.jpg), CC BY 3.0.
- Antony-22, [the church in April 2025](https://commons.wikimedia.org/wiki/File:Church_of_the_Immaculate_Conception_Knoxville_2025.jpg), CC BY-SA 4.0.
- Nheyob, [entrance angle](https://commons.wikimedia.org/wiki/File:Immaculate_Conception_Catholic_Church_%28Knoxville,_Tennessee%29_-_exterior_2.jpg) and [exterior](https://commons.wikimedia.org/wiki/File:Immaculate_Conception_Catholic_Church_%28Knoxville,_Tennessee%29_-_exterior.jpg), September 2016, CC BY-SA 4.0.
- USDA NAIP on [3 April 2021](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236476,3984168,236596,3984288/360x360.png?collection=naip&item=tn_m_3508301_ne_17_060_20210403&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236476,3984168,236596,3984288/360x360.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and the [USGS 2016 point cloud](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json). The photographs were visual checks only.

The previous model lowered the main walls to 52 m, put a second gable over the generic roof and placed the belfry near (−99, −484). In the photographs the clock and spire align with the main portal. The survey puts that centre near (−94.6, −486.5). At local u = −1.45 and v = −15.35 the tower sits ahead of the nave wall. The octagonal spire rises through four gabled clock cases to a cross near 89.5 m. The top return near 89.3 m constrains the height, though it cannot resolve the cross section or clock hands.

The nave runs from v = −17.42 to +14.55 in the (−87, −473) frame, yaw 0.419 radians. Its pitches rise from 56.48 m eaves at roughly 0.98 m/m, then flatten to about 0.31 m/m above 63.06 m, reaching 63.86 m at the ridge. Each long side has seven tall lancets and three low roof vents. The lower rear rooms continue below a faceted upper apse. The brick, stone bands, buttresses, belfry louvers, clock trim, pointed openings, patterned arch surrounds and rear window sizes are approximations. The east return is less visible than the west.

The three doors have separate landings and six descending treads. Their heights and widths are fitted to the sloping ground, with estimated rail dimensions. The landing ends at the back of its first tread so the two surfaces meet without overlap. The coarse grid opens two former wall cells in front and closes five behind. The rear room replaces one false vehicle. The pavement, car positions and utility lines can obscure the bottom of the facade.

In the two entrance views the approach to the middle door is clear. Opening the former wall cells let the street generator place a wooden pole and wires in front of that door. `src/street.js` now excludes that candidate near (−95.83, −493.06) on West Vine Avenue. This coordinate identifies a generated point in the map. The photographs serve as visual checks. The poles on the adjoining spans stay in place.

## Summit Hill Drive over James White Parkway (L3)

[USDA NAIP, 11 October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236965,3984443,237075,3984519/1100x760.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [11 April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236965,3984443,237075,3984519/1100x760.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) show a single bridge between the two ramp junctions. The former pair of road decks overlapped across the centre. Each had sidewalk shading along both sides, with a break in the deck between the two western approaches. The aerial shows two westbound lanes, a double yellow divider and four eastbound lanes. Both outer eastbound lanes carry turn arrows. The left and right separators are solid and the through lanes share a broken line.

In `src/summitBridge.js` the eastbound alignment starts at (351.1, −699.5), with positive transverse distances to the south. The [USGS 2016 survey](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) puts the outside edges at about −17.05 and +11.5 m. The sidewalk steps are near −14.1 and +8.75 m. The crown near the yellow lines at −5.7 m rises from 29.70 m at station 20 to 33.39 m at station 80. A comparison at 5,733 interior survey points found a median absolute elevation difference of 0.017 m. The skewed ends blend into the 4 m terrain grid. Both walks and their parapets have separate collision records.

The 0.13 m curb step, 0.83 m parapet rise, stripe widths and offsets under cars are estimates. The right arrow nearest the eastern abutment sits slightly farther west to fit the graded approach. The four supporting posts beneath the median joint and 1.5 m slab depth are approximations. The airborne survey cannot resolve the structure under the deck. The inferred lamp rows on the former inside edges would stand in traffic and are omitted.

## Cameras

The 2025 camera GPS gives a starting point. The other eyes are approximate model views.

| View | GPS x,z | Aspect | Camera argument |
|---|---|---|---|
| Immaculate Conception entrance axis | — | 3:2 | `-110.294,46.63,-521.739,-94.59,64,-486.478@0.05@61` |
| Immaculate Conception from the cross street | −100.25, −414.21 | 3:2 | `-102.599,45.6,-424.454,-89.134,59,-475.334@0.23@51` |
| Immaculate Conception side and rear | — | 3:2 | `-115.802,46.69,-429.521,-89.134,59,-475.334@0.09@52` |
| Summit Hill Drive over James White Parkway | — | 3:2 | `416.27,34.87,-740.13,394.22,35.47,-730.65@0@58` |
| Bridge plan, 110 × 76 m | — | 55:38 | `397,158.40,-725.99,397,31.73,-726@.25@33.39849` |
