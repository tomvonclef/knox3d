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
