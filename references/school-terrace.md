# Walters, Green Magnet and the City County terrace

Checked 27 December 2026. Heights are metres above the river. The three frames below give x, z and yaw in radians. Local u runs along the building and v across it. Use x = x₀ + u cos θ + v sin θ and z = z₀ − u sin θ + v cos θ.

## Evidence

- [USGS 3DEP, Eastern Tennessee 2016, delivery 2](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json), public domain. Read the overlapping EPT nodes at all depths, transform horizontal coordinates from EPSG:3857 to EPSG:26917 and subtract 247.72 m from elevation. Compare class 6 in local strips to the GIS rings. The original model draws on the same flight.
- [USDA NAIP, 11 October 2025, 30 cm](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011), public domain. Compare band 1–3 crops centred on the three targets below, with half widths of 61, 82 and 100 m. Use the point cloud for positions because tall roofs lean in the aerial.
- [Brian Stansberry, City County Building, 17 April 2010](https://commons.wikimedia.org/wiki/File:Knoxville-city-county-building-tn1.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The view across the river shows glazing, a low transparent guard with a metal cap, furniture and a central covered section with columns. The later sources show open paving there. Do not restore the old cover or use this as a calibrated camera. No reference image is distributed.
- Searches by school name, including Walters Life Sciences, and nearby Commons and Panoramax results yielded no verified permissively licensed ground photograph of either school. Street renders below check the model only. The facades, entry details and ground connections remain unverified.

## Walters Academic Building · b0049

Frame `-708.5,568.5,.4`. The main membrane returns near 37.52. Parts 50 and 51 used to draw two brick rooms with windows and a tank. Even a metre inside their fitted rectangles the lower quartiles are 37.53 and 37.55. The southern rectangle also turns across the rows in the aerial. The two main banks have tops near 41.45, with separate high returns near (23,30) and (31,30) around 43.5. The aerial confirms the gap, east runs and shorter transverse casings. The model groups contiguous returns, with approximate casing ends, colours, curbs and cap edges. Individual ducts and fan designs are unresolved.

## Green Magnet Academy · b0170

Frame `748.3,-675.6,.531`. Class 6 samples inside the roofs give these medians. The bright aerial shows the long break between the two intermediate roofs. Preserve the high L and the open play yard. The stepped edges are simplified to straight runs and the fascia colour is estimated.

| u | v | Returns | Median |
|---|---|---:|---:|
| 2–20 | 3–48 | 1,733 | 67.79 |
| 72–130 | 26–37 | 1,413 | 68.57 |
| 87–120 | 40–53 | 928 | 69.32 |
| 20–72 | 58–78 | 2,277 | 71.63 |

## City County Building · b0625

Frame `264.805,290.653,.425248`. Check all returns at y 33–43 in metre strips. At u 65–82 the last high points are near v 30, with exposed deck at 35.1–35.2 beyond. At u 85, 89 and 93 the roof reaches v 49.4, 51.2 and 49.9 respectively. The curved edge belongs to the eastern room. The surveyed rail line rises to about 36.2 near v 52.7. The aerial confirms a pale central paved area with inset green margins. The ellipse, rail spacing, frames and bed edges are fits. The model leaves out transparent infill and movable furnishings. The lower garage and parking layout were outside this repair.

## Repeat the comparison

Use `node tools/photo.mjs out/review_ 720x480` with the cameras in [the inspection log](../checks/locations.json). The main views before and after used the same midday lighting.

| Target | Camera | Calls before → after | Triangles before → after |
|---|---|---:|---:|
| Walters | `-598,108,649,-670,37,586` | 150 → 152 | 2,785,250 → 2,780,522 |
| Green | `907,157,-574,828,68,-666` | 182 → 184 | 2,559,235 → 2,557,411 |
| Terrace | `391,90,382,363,28,323` | 208 → 208 | 3,184,561 → 3,185,653 |

Trees partly obscure the low river approach. It exceeds the street target in both versions (479 → 480 calls and 5,224,591 → 5,224,511 triangles). Use `382,49,348,354,36,300` to inspect the paving and curved return above the trees. That view also exceeds the target at 449 calls and 5,745,476 triangles.

Run `node --test test/schoolTerrace.test.js` for vertical rays, ownership and blocked walk cells. The visible repairs leave city.dat, surf.dat, nav.dat and GIS unchanged. These remain coarse proxies, unsuitable for rooftop navigation or measuring the new details. The schools stream in y5 and f1. The terrace is in d4, also checked in stock three.js and Blender.

## Follow-up on windows and materials

### City County Building photographs

The supplied 3,905 × 2,599 PNG has identical RGB pixels to Stansberry’s [straight-on photograph](https://commons.wikimedia.org/wiki/File:Knoxville-city-county-building-tn1.jpg). Count it once. Three more views by Brian Stansberry, all [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), help distinguish structure from reflections.

- [Gay Street Bridge and buildings](https://commons.wikimedia.org/wiki/File:Gay-street-bridge-buildings-knoxville-tn1.jpg) and [the wider bridge view](https://commons.wikimedia.org/wiki/File:Gay-street-bridge-knoxville-tn1.jpg), 17 April 2010. The lamps interrupt the view. Check the regular divisions on the right above the CITY COUNTY BUILDING sign, the darker inset and the projecting edge. These are related views from the same day.
- [South waterfront at night](https://commons.wikimedia.org/wiki/File:Knoxville-south-waterfront-night-tn1.jpg), 26 December 2011. Lighted interiors separate the three upper stories and the continuous story beneath. The orange cast is unsuitable for colour sampling.

The upper outside corner panes are about half width. In the supplied original the first left edge is near column 304, the next verticals are at 321, 355, 388 and 421, and the recess starts near 1699. On the right the last narrow pane ends near 3660. The top floor’s divisions align down three stories. The bridge angles confirm the same module. The lower uninterrupted band beneath the overhang has partly obscured ends, so its count is a fit. On the podium the left run spans columns 146–1601 and the right 2362–3648. Ignore the flagpole near 2270 when counting the row below.

| River elevation | Earlier bays | Revised bays |
|---|---:|---:|
| Each projecting floor, west / recess / east | 33 / 11 / 34 | 42 / 14 / 42 |
| Continuous floor below the projection | 75 | 92 |
| Terrace level, west / east | 33 / 28 | 41 / 34 |
| Continuous podium row | 77 | 96 |

The frames now have relief. Their 90 mm face, projection 81 mm beyond the glass and 62 mm transoms are estimates. Reflected trees and sky change the apparent glass colour across the same row. Keep the existing palette and do not paint those reflections into a texture. These counts concern the straight river-facing rows only. The old canopy, temporary furniture and other pre-2016 details do not establish the present layout.

### Comparison camera

With a centred principal point, fit the parapet and underside corners, top and bottom recess edges, podium corners and two upper terrace corners. In the original image, approximate left/right controls in pixels are (303,515)/(3661,513), (300,839)/(3654,855), (1699,575)/(2174,575), (1699,826)/(2174,833), (146,962)/(3652,986), (146,1193)/(3648,1230) and (1601,974)/(2362,980). The 14-point least squares fit has maximum residual 2.67 pixels at width 1280. These are fitted coordinates, not GPS. Use 3:2 and `590.192,25.101,665.13,372.751,26.89,329.397@0@14.35@.696`. The comparison checks the large edges independently of the pane count. It does not date the glass or measure the frame sections.

### School sight lines and dated aerials

The [February 2026 stadium frame](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Neyland_Stadium,_home_of_Tennessee_Volunteers.jpg) by Quintin Soloviev stops short of a useful Walters elevation. Harrison Keely’s [November 2026 campus panorama](https://commons.wikimedia.org/wiki/File:Aerial_of_the_University_of_Tennessee_Knoxville_campus_near_downtown_Knoxville_9.jpg) and surrounding sequence look across the west campus. Distance and intervening buildings preclude identifying panes. Lee Ann Ratledge’s [December 2014 Coliseum view](https://commons.wikimedia.org/wiki/File:Knoxville_Civic_Auditorium_and_Coliseum_-_Knoxville,_Tennessee_-_December_27,_2014.jpg) does not isolate Green Magnet behind the auditorium. All three are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Stansberry’s [Hall of Fame Drive](https://commons.wikimedia.org/wiki/File:Knoxville-hall-of-fame-drive-tn1.jpg), 28 December 2011, CC BY 3.0, faces downtown at night. No school facade was inferred from these images.

Additional public-domain USDA NAIP frames from [18 April 2016](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_1_20160418), [3 April 2021](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_060_20210403) and [11 April 2023](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_060_20230411_20240104) were compared with October 2025. Use the same centres as above with crop radii 60, 87 and 98 m respectively for Walters, Green and City County. The 2016 tile is 1 m per pixel and the two intermediate tiles 0.6 m.

Walters shows separate equipment banks throughout. Bright roof finishes and shadows vary between flights. Green’s light wings enclose a partly open yard. The yard and playground surfaces changed between 2021 and 2023. The 2023 shadows make the intermediate roof breaks particularly clear. None of these views resolves the schools’ wall materials, arched openings, door surrounds or window counts. All four flights show the open City County court and the smaller curved east edge.

The fitted eye is inside the modeled bridge structure. The full-scene check raises both eye and target 6.899 m, to `590.192,32,665.13,372.751,33.789,329.397@0@14.35@.696`. It retains the framing horizontally but shifts the facade vertically. Lamps and trees obscure parts of the podium. Do not infer a bridge grade from this fit. The raised view draws 343 calls and 4,604,305 triangles, just over the 340-call target. Use `398,48,398,354,45,302@0@26` for a closer check. The refreshed d4 imports with 180,484 triangles in both stock three.js and Blender.

## School roof edges and street checks · 27 December 2026

The 2016 USGS returns and October 2025 NAIP frame above are the sources for these changes. Use all return classes for thin edges. The scan predates the aerial, so compare the stepped outlines in both. Keep positions on the current wall rings where roof lean or survey offsets would otherwise leave unsupported strips.

**Walters.** Filter y to 38.17–38.65 and compare with the membrane at 37.52. The west strip (u −1 to 0.8, v 2–69) has 87 returns with median 38.40. Across the east projection (u 59–61, v 18–52) 65 give 38.41. The two narrow end projections at u 38–44 have medians 38.45 and 38.41. The old bare edge omitted this rise. The new parapet follows the setbacks. Its 34 cm width, 14 cm inset, 7 cm coping, colours and continuity across sparse samples are estimates. The plant and roof datum stay fixed.

**Green Magnet.** For u 88–118, retain y 68–70 in one-metre v strips. At v 26–27 and 37–38, 70 and 62 returns give medians 68.52 and 68.63. At v 40–41 and 53–54, 67 and 60 give 69.20 and 69.47. Fit rises of 1 and 2 cm per metre respectively. The first roof continued west beyond the old u 70 cutoff. At u 67–69.9 and v 26–35, 56 returns have median 68.59. At u 67–71.8 and v 36.9–39.3, 26 have median 67.59. Extend only to the wall step, leaving the play yard open. Fascia colours and exact seams remain estimates.

**Ground views checked for discrepancies only.** The CC BY-SA 2.0 views by w_lemay from [Circle Drive](https://commons.wikimedia.org/wiki/File:Student_Union_from_Circle_Drive,_University_of_Tennessee_at_Knoxville,_Fort_Sanders,_Knoxville,_T.jpg), [Cumberland Avenue](https://commons.wikimedia.org/wiki/File:Cumberland_Avenue_Pedestrian_Bridge,_University_of_Tennessee_at_Knoxville,_Fort_Sanders,_Knoxville,_TN.jpg) and [Alumni Memorial](https://commons.wikimedia.org/wiki/File:Alumni_Memorial_Building,_University_of_Tennessee_at_Knoxville,_Fort_Sanders,_Knoxville,_TN_-_52497733055.jpg) show adjacent structures and foliage. No clear, positively identified Walters window run. The [renovation report](https://theatre.utk.edu/walters-renovations-completed/) mentions bridge access but illustrates an interior. At Green, the [crossing](https://www.kcdc.org/signalized-crosswalk-opens-for-schoolchildren-living-at-first-creek-at-austin/), [garden](https://knoxgardenalliance.org/member/green-magnet-academy/) and [July 2026 sign](https://www.reutersconnect.com/item/green-magnet-academy-in-knoxville-on-july-14-2026/dGFnOnJldXRlcnMuY29tLDIwMjY6bmV3c21sX01UMVVTQVRPREFZMjkzODQyOTI) views do not establish the wall treatment. No geometry, colours or textures came from these photos. Both schools still need clear elevations to check glazing, entrances and grade.

## Green Magnet court and play area

The [October 11, 2025 USDA NAIP aerial](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/237389,3984413,237449,3984473/600x600.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) shows blue ends on pale paving around (788.2, −685.5), with the slide and swings on green ground to the southeast. The centre, 30° rotation, 19.2 × 13 m pad and blue arcs are estimates from that image. The play set is a generic model placed 14 m from the centre along the short axis. Its dimensions and orientation are estimates.

The same flight shows green surfaces at the [north](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236200,3983833,236240,3983873/400x400.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) and [south](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236119,3983707,236159,3983747/400x400.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917) park play areas. Their map outlines and equipment positions are unchanged. The surface tints approximate the aerial colours without matching shadows.
