# Flat roofs and mechanical rooms

The October 11, 2025 [USDA NAIP photograph](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011) covers the original sixteen sites. NAIP imagery provided by USDA Farm Service Agency, public domain. Compare the red, green and blue bands at the original 30 cm spacing. The [2016 USGS Eastern Tennessee returns](https://usgs-lidar-public.s3.amazonaws.com/USGS_LPC_TN_Eastern_2_16_B16_Del2_2016_LAS_2017/ept.json) give heights and separate equipment from its shadows. Both surveys are also sources of the original city.

The earlier model put eight elevated wooden tanks and fifteen cooling towers on these roofs according to age, size and chance. None of the eight tank locations shows a matching tank in the photograph. In 1.8 m circles at the old centers, the first seven below have 22–56 laser returns each and less than half a meter between the 10th percentile and maximum. At the eighth the beam hits the sloping red roof. This check says nothing about tanks elsewhere in the city.

Use the frame centers in [roofLayouts.js](../src/roofLayouts.js). For each aerial comparison take a 96 m square and allow for relief displacement. The initial east shift is building height times `0.178 + 0.000108 x`, and the south shift is −0.02 times height, as in [the pipeline](../pipeline/1c_lean.py). Register tall roofs by their own edges. In particular the top of First Tennessee Plaza leans farther than the height of the upper GIS part alone suggests. Measure local u east along the turned roof and v across it, with x = x₀ + u cos a + v sin a and z = z₀ − u sin a + v cos a. Elevations below are meters above the river.

| Part | Old tank x, z | Evidence and interpretation |
|---|---|---|
| 39, Massey Hall | −1018.08, 715.80 | Paired dark housings across the spine at both ends. The outer pair reaches 59.8, the next pair 60.8–60.9 and the narrow central run 59.7. Fit the west ends inside the existing coping. |
| 343, Gay Street | 2.14, −644.76 | The white roof has scattered small penetrations. Even the upper returns stay near 40. |
| 372, Depot area | 265.97, −931.52 | The long line of small units is visible in 2025. The 2016 raised rectangle at local u 0.5–4.1, v −8.2 to −3.9 reaches 40.1. |
| 718, Old City | 202.91, −580.99 | Keep the broad dark fields open. The small room near the inside corner reaches 42.35. The underlying fitted part still simplifies several adjoining levels. |
| 225, State Street area | 301.41, −163.65 | Small groups at the back and east edge of the pale roof. Exclude the much higher neighboring walls from height estimates. |
| 695, downtown | 200.90, −6.97 | Two parallel lines of short projections on the light membrane. Returns near v −5 to 4 reach roughly 47.2. |
| 743, west of the park | −811.70, −293.46 | The clear plane falls from 31.8 to 30.8 across the short axis. The light patch at one end has no comparable height step. |
| 414, former City Hall | −216.15, −324.39 | The two east hips have distinct ridges near 55.6 and 56.5 and a lower link west. The central valley falls to 48.2 between shoulders at 49.16 and 48.93. Two rows of pale covers flank the valley. Two larger caps at v 9.4 reach 49.44. |

## Entries by place

Each entry covers one place. Add a new one to the file for its area.

| File | Covers |
|---|---|
| [Roofs downtown](roof-layouts/downtown.md) | Hilton Knoxville; Clinch Avenue garage; West drive; South Central Street near the James White Parkway ramps; House at (169, 124); Summit Towers Apartments south of West Vine Avenue (G5); Market Street at Cumberland · part 692; Walnut Street at Clinch · part 960; Wall Avenue at Strong Street; Commerce and State • J5b |
| [Roofs in Fort Sanders and by World’s Fair Park](roof-layouts/campus.md) | Stepped gables north of Hedge Avenue; The pair of long gables north of Highland Avenue; Grand Avenue east of 13th Street; James Agee Street south of Forest; 12th Street south of Forest; 12th Street at Laurel; West of the tracks at World’s Fair Park Drive · part 483; L&N depot on World’s Fair Park Drive, part 271; Clinch Avenue west of 13th Street · part 878; World’s Fair Park Drive at the rail yard (E5); James Agee Street south of Highland; 11th Street above World’s Fair Park Drive |
| [Roofs north of downtown](roof-layouts/north.md) | Tulip Avenue Northwest and Heins Street; Arthur Street at Callaway Avenue; West Jackson Avenue opposite the railway; Clark Street north of Tulip Avenue; Pale strip near (131, −378), part 796; Houses with yard inside their outlines; Pitched roofs half in shade; Arthur Street south of West 5th Avenue (A1); West side of North Broadway at the north edge of the map; Warehouse east of Van Street; Clark Street between McGhee and Cinderella; Warehouses beside Ramsey Street; Shed south of the Oak Avenue viaduct; Blackstock Avenue west of Van Street · part 632; Cooper Street and Daniels Avenue, part 971; North Broadway just north of I-40; Cooper Street siding warehouse (E3) |
| [Roofs by the river](roof-layouts/riverfront.md) | West Hill Avenue at South Broadway (H12); 303 Flats on West Blount Avenue; Volunteer Landing Lane (O10); Tickle Engineering above Neyland Drive; South Bell Street apartments (P1) |

## Towers and screens

| Parts | What to look for |
|---|---|
| 54–55, McClung Tower | The square central room is parallel to the tower and reaches 89.62. The tall narrow return on the east side peaks near 94.3. |
| 95–98, Stokely Management Center | On a roof near 61.28, two D-shaped enclosures face inward with flat ends at u −15.6 and 17.4. Each has 134 returns above 65.9, with medians of 66.40 and 66.43. The separate rounded north room is lower at 65.52, with fixtures reaching 67.2. |
| 141, 167–168, 1016 and 1294, Hilton | [Tower, garage, pool terrace and service yard](roof-layouts/downtown.md#hilton-knoxville). The east shaft continues the wall of the projecting bay. |
| 236–238, Henley area | A central room at 85.83, narrow strip at 86.96, reddish west cap at 82.64 and south mechanical court with four visible fan circles. |
| 296, Arnstein Building | The west and south edges have the largest clusters. Keep the taller south room near 72.8 and the central projections lower. |
| 328, First Tennessee Plaza | The [central drum and screen](gay-street.md#first-tennessee-plaza) stand between four low gridded frames in the newer image. The small east housing has a median return near 128.3. The drum reaches down to the drawn roof at 126.5. |
| 543, Residence Inn | The flight in 2016 predates the current hotel. Use the 2025 image for the small group near the north end and the largely open white roof. |
| 700, Clinch area | Two separate raised groups. The south room reaches 82.08 and the machinery within the northern screen reaches about 84.4. |

The small fittings, casing types, fans, trim, finishes and frame sections are estimates. Some membrane elevations differ from the measured levels because the generic wall geometry subtracts a standard parapet depth. Attach fittings to that rendered surface. The original GIS envelopes and routing grids remain in the bake. The Hilton corrections below apply at load time. See the [comparison cameras and checks](../checks/roof-layouts.md).
