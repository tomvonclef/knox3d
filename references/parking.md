# Citywide parking review

I compared the high-detail viewer’s parked car centers with the model’s own [October 11, 2025 USDA NAIP frame](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/tn_m_3508301_ne_17_030_20251011). NAIP imagery provided by USDA Farm Service Agency, public domain. The 30 cm pixels resolve the two edges of a barrier, white pavement stripes and the shadows of elevated roads. A long line of detections can follow one of those edges for an entire block.

Of 15,225 raw candidates, 13,609 distinct centers matched active aerial spots. I screened those for repeated image patterns about 4.2 m to either side and for vegetation in the near infrared. I reviewed crops and checked nearby detections in the areas below. Long trailers by the river can look like repeated stripes too. I left the industrial yard and the Sterchi court out of this pass. The screening was a way to find candidates. The 1,693 exclusions in `pipeline/parking.py` are specific to this frame. Recheck them if the aerial changes. Trees and shadows can conceal real vehicles and some false positives may remain.

| Overhead camera for tools/photo.mjs | Evidence |
| --- | --- |
| `-590,87,-723,-590,18,-744@0@52` | Two strings of cars between the highway decks follow the two margins of one continuous shadow. |
| `342,99,-788,342,22,-813@0@55` | The roof beside the pool, its eastern wall and the narrow gap between ramps have no parking stalls. |
| `-509,82,-371,-509,18,-392@0@55` | The apparent cars over the tracks line up with the highway edges and shadows. |

The high-detail fleet went from 14,298 to 12,605 cars. The spot sequence and every surviving paint match the previous build. With fewer overlaps, the existing collision adjustment changes 45 body choices and shifts 23 centers.

## Second pass for uncertain detections

Starting from the first review, 11,916 active aerial centers remained. I compared 9 × 6 m crops aligned with the detected vehicle axis. I marked clear vehicle examples in a random sample of 900 crops and used local image classifiers to rank the rest. The screening used color and near-infrared contrast, resemblance to clear vehicles and alignment with nearby stalls. I checked samples on both sides of the cutoff, including shadows with raised contrast. I kept the individually surveyed Jackson rows. The six Sterchi court detections are handled separately in the court repair.

This pass favors empty space when the image is inconclusive. It removes 7,755 additional placements, including some that could be real cars hidden by foliage, shade or neighboring vehicles. A location on the list means the evidence was too weak to keep that car. It makes no claim that the pavement was empty. The viewer still generates cars on parking decks separately.

The reviewed positions are in [parking_review.json](../pipeline/parking_review.json). Each key gives the northwest corner of a 128 m tile in map meters. Each pair is an absolute candidate center in decimeters. The pipeline appends them to the existing exclusions without changing the source array. To reconsider a detection, check the aerial, edit its tile and refresh only the omit field of cars.dat. Reassess the list for a new flight.

| Overhead camera | Finding |
| --- | --- |
| `636,89,598,636,8,586@0@58` | The long trailers along the river generated several passenger cars apiece. |
| `-375,74,190,-375,12,176@0@48` | Trees cast a broken line of shadows on the curved drive near the lawn. |
| `220,121,-372,220,42,-394@0@54` | Check the exposed parking rows against the nearby roof edges and deep shade. |

At Atchley, the earlier test point (970.2, 876.8) is in canopy shadow. The distinct vehicle at (957.8, 867.2) in the same lot provides a clearer positive control.

On the fleet from the first pass, applying these exclusions leaves 4,850 of 12,605 cars. All surviving paints match. The overlap solver changes 54 body choices and shifts 36 centers. The riverfront check includes truck cabs, trailer ends and stored equipment. None of those marks should produce a separate passenger car.
