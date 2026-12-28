# Citywide parking review

I compared the high-detail viewer’s parked car centers with the model’s own [October 11, 2025 USDA NAIP frame](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011). NAIP imagery provided by USDA Farm Service Agency, public domain. The 30 cm pixels resolve the two edges of a barrier, white pavement stripes and the shadows of elevated roads. A long line of detections can follow one of those edges for an entire block.

Of 15,225 raw candidates, 13,609 distinct centers matched active aerial spots. I screened those for repeated image patterns about 4.2 m to either side and for vegetation in the near infrared. I reviewed crops and checked nearby detections in the areas below. Long trailers by the river can look like repeated stripes too. I left the industrial yard and the Sterchi court out of this pass. The screening was a way to find candidates. The 1,693 exclusions in `pipeline/parking.py` are specific to this frame. Recheck them if the aerial changes. Trees and shadows can conceal real vehicles and some false positives may remain.

| Overhead camera for tools/photo.mjs | Evidence |
| --- | --- |
| `-590,87,-723,-590,18,-744@0@52` | Two strings of cars between the highway decks follow the two margins of one continuous shadow. |
| `342,99,-788,342,22,-813@0@55` | The roof beside the pool, its eastern wall and the narrow gap between ramps have no parking stalls. |
| `-509,82,-371,-509,18,-392@0@55` | The apparent cars over the tracks line up with the highway edges and shadows. |

The high-detail fleet went from 14,298 to 12,605 cars. The spot sequence and every surviving paint match the previous build. With fewer overlaps, the existing collision adjustment changes 45 body choices and shifts 23 centers.
