# Claxton Hall, Immaculate Conception and Radius

The comparison on 27 December 2026 checks the same cells that raised the three questions. The first two models now follow the measured roof planes. At the hotel the older survey saw an office roof before the rooftop lounge opened.

| Original area | One-metre cells | Median absolute height difference, before → after | Sum of absolute differences × 1 m², before → after |
|---|---:|---:|---:|
| [Claxton Hall](../references/university/cumberland-and-west.md#claxton-hall-and-the-education-wings), low wing | 494 | 4.19 → 0.16 m | 2,758 → 318 m³ |
| [Immaculate Conception](../references/summit-hill.md), nave | 515 | 3.73 → 0.20 m | 2,241 → 158 m³ |
| [Embassy Suites](../references/gay-street.md#embassy-suites-pool-deck), upper deck | 356 | 4.00 → 4.01 m | 1,749 → 1,763 m³ |

## How the comparison works

1. Use the highest visible opaque triangle at each one-metre cell centre in the 2,048 m square, excluding instances, water and transparent effects. Put the mesh and 2016 USGS heights on the same vertical datum. Apply a 3 × 3 median filter to each surface separately.
2. Keep the original building mask. For each sign of error, select cells more than 2.5 m apart vertically in the mapped buildings. Both surfaces must be above 230 m elevation. Open the mask with a 3 × 3 square and label connected components with four neighbours. Retain components with at least 65 cells and at least 52% surveyed roof coverage. The original dominant part numbers here are 14, 397 and 774.
3. Freeze those cell positions before subdividing the old outlines. Recompute the absolute differences at exactly those positions after the repairs. A small number of trees, equipment and edge cells can still inflate the totals. These figures measure disagreement with a historical surface. They cannot establish floor area, occupied volume or survey accuracy.
4. Cross-check the 2021 and 2025 aerials and dated exterior photographs linked above. At Radius the newer evidence takes precedence. The raised fascia adds a little more difference from the office roof. The 2016 difference remains visible in the table so a later comparison can identify the same change of use.

The survey also informed the geometry, so these are fit measurements. For a broader check, all cells with roof returns inside the original part footprints give median absolute differences of 1.50 → 0.13 m at Claxton (1,679 cells) and 3.67 → 0.20 m at the church (571 cells).

## Checking the surrounding streets

Opening the church forecourt admitted one extra utility pole on West Vine Avenue. Choosing its height and lean advanced the random sequence for 462 later poles. The generator now skips the candidate before either draw. All 610 wooden poles have the same placement, height and lean as in `dd69336`. The regression test compares the pole placements with the entrance open and with the former wall height.

For a wider check, group the visible opaque, non-instanced triangles by the 8 m square containing each centroid. Compare counts and order-independent checksums of the three world-space vertices rounded to millimetres. Of 123,148 occupied squares, 91 changed. The changed squares cover Claxton Hall (55), the church (23) and Embassy Suites (13). This check tests the geometry. The separate car, sign and equipment comparisons below cover the game scenery.

## Streaming the windows beside the church

The larger church changed how the converter simplified b1. In the first converted view from West Vine, the horizontal window bands on Crowne Plaza to the left of the church bent diagonally across the wall. They stayed bent after twelve frames at that position and straightened after moving closer and returning. The original GLB and the same view on `dd69336` both had straight windows.

For the phone check, load `?q=phone&blocks=b1,c2,x6&bare&debug` in Sunsphere Explorer at 480 × 270. Start with `app.look("eye=-157.44,70.63,-627.5&at=-94.64,64,-486.46&fov=65")`. Keep the same page open. Pass the following queries to `app.look()` in order, allowing several frames at each position. The first and last views in this list should agree.

1. `eye=-131.535,57.43,-569.321&at=-94.64,64,-486.46&fov=65`
2. `eye=-110.34,46.63,-521.72&at=-94.64,64,-486.46&fov=65`
3. `eye=-131.535,57.43,-569.321&at=-94.64,64,-486.46&fov=65`

Keeping the 4,060 textured triangles in b1 at full detail fixes the first view. The mesh file stays at 192 KiB. It now uses one page with 256 KiB resident on the GPU, compared with 192 KiB initially and 320 KiB when fully loaded before. The 78,062 triangles in the large solid-color part still use multiple levels of detail.

## Repeating the model checks

- Use the [incremental bake](../pipeline/README.md#claxton-immaculate-conception-and-the-radius-pool-deck) to verify the generated data. Only the two original footprint records changed in place. Seventeen new parts use the existing three building IDs. All other GIS features and the ground grid are unchanged.
- Use the camera arguments in the linked references with `node tools/photo.mjs`. In the two rooftop views look for daylight through the cabana, the raised rim and entry steps, stair rails, glazed doors and timber shower recess. The wide view also checks the relative heights of the sign wall, entrance fascia and cabana.
- Use `node --test test/landmarkSections.test.js` for the surface, mesh, entry, GIS and equipment checks. [Blender checks](../docs/checks.md#export-checks) cast rays against the exported b1 and c2 meshes. Export the [campus cutout](../docs/landmarks-park-and-campus.md#claxton-hall) separately to check the dormers and taller flat strips in Blender.
- In Blender Cycles, inspect the raised rim at the step and the timber above the service door. The section test samples six spots around the coping and one on the timber. Each ray must hit just one exposed face at the surface. Separate rays check the transparent layer at all four rail positions in the viewer.

## Export and game checks

Use the [converted city](https://github.com/tomvonclef/knox3d/releases) for the exact commit pinned by Sunsphere Explorer. The installed package and the full 33-block manifest must agree. The check covers 185 mesh files and the complete mip chains in 304 compressed texture files.

| Place | GLB | Triangles on import |
|---|---|---:|
| Immaculate Conception | `b1-tva-towers.glb` | 117,308 |
| Embassy Suites | `c2-market-square.glb` | 505,640 |
| Claxton Hall | `claxton-hall.glb` from the campus cutout command | 33,052 |

These figures count the whole exported scene, including trees. The first Claxton cutout contained 33,276 triangles and Blender imported 33,248. Three gable edges had been drawn twice and adjoining lengths of trim shared end caps. The revised cutout joins the straight runs and omits the internal edges. It has no repeated triangle indices, and Blender and the stock glTF viewer both report 33,052 triangles. The mesh test also rejects repeated faces by vertex position.

In Explorer, compared with the converted city at `dd69336`, eight false cars disappear and every other car record is byte-for-byte unchanged. Claxton's previous roof unit is replaced by four groups. The 264 shop signs are unchanged.
