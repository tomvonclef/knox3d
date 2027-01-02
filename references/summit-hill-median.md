# The median of West Summit Hill Drive

Seven raised islands divide the street between Henley Street and Central
Street. OpenStreetMap has only the two roadways. Their mapped widths, 9.1 and
13 m, reached into the median, and `pipeline/2h_widths.py` fills gaps of less
than 9 m between two roads, so the model paved nearly all of it.

## Sources

- The 2016 USGS LiDAR: curb lines from the step in height, about 15 cm, and
  from the brightness of the returns. It also shows the trees.
- USDA NAIP aerials of
  [October 2025](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236763,3984295,236913,3984435/1050x980.png?collection=naip&item=tn_m_3508301_ne_17_030_20251011&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917)
  and [April 2023](https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/236763,3984295,236913,3984435/1050x980.png?collection=naip&item=tn_m_3508301_ne_17_060_20230411_20240104&assets=image&asset_bidx=image%7C1%2C2%2C3&coord_crs=EPSG:26917&dst_crs=EPSG:26917).
  They agree with the survey to about half a meter. Buildings shade the south
  side between x 30 and 100 in the 2025 one.

## Islands

`src/summitMedian.json` has the edges of each island and the outer curbs.

| Island | From | To | Surface |
|---|---|---|---|
| 1 | (−283, −242) | (−160, −285) | 1 m of concrete as far as x −231, then lawn, widening to 10 m |
| 2 | (−149, −301) | (−97, −397) | Lawn and trees |
| 3 | (−78, −415) | (−2, −455) | Lawn and trees |
| 4 | (2.5, −458) | (48, −483) | Lawn and trees |
| 5 | (53, −480) | (95.5, −502) | Lawn and trees |
| 6 | (112, −510.5) | (153, −553) | Mulch and trees, opposite Cradle of Country Music Park |
| 7 | (156, −564.5) | (248.5, −664) | Lawn as far as x 231, then 1 m of concrete |

Islands 3 and 4 stand on either side of the brick crossing at x 0. Traffic
can turn between 4 and 5. The tips where people cross are concrete.

Each half has two lanes, 7.2–7.6 m from curb to curb, and widens to as much as
11.7 m for a turn lane near Henley, Walnut, Gay and Central. The mapped
centerlines lie about 1.2 m too close to the median. `src/hillMedian.js` moves
the paint to the middle between the measured curbs. The mapped points stay,
because the spacing of street furniture depends on them.

East of Central there is no median, only a double yellow line.

## Trees

The model already had eleven of the trees. Twenty more in `src/trees.js` have
their places and crowns from the two aerials, good to about a meter. Heights
are from the survey where the tree already stood in 2016 and from the shadow
otherwise, good to about 2 m.

## Posts

Generated meters, lamps, benches and bins lined both roadways on both sides,
so many stood in the median. Neither aerial shows a parking lane anywhere on
this stretch, so its meters are gone. Lamps and furniture stay on the two outer
sidewalks, moved to the measured curb.

Five signals stand on the tips of the median: two at Walnut, one at Gay and two
at the opening near (150, −557). One of them, at (157.5, −567.8), has its shadow
in the October 2025 aerial.
Seven others and three lamps stood in crossings or lanes, where neither the
survey nor an aerial shows a pole, so `src/streetClear.js` leaves them out.
The survey and the 2025 aerial both show the mast for the crossing at Central on the
southeast corner, near (278.3, −658.7), not in the road east of Central.

## Markings

The left-turn lane at Henley has two arrows in the October 2025 aerial, near
(−265, −242) and (−250, −240). The other turn lanes lie in shade there.

## Estimates

- The curbs are 15 cm high and round at the tips. The exact shape of each tip is a guess.
- Nobody measured the outer curb beside the ramp from Locust (island 1) or at
  the fork to the south (island 7). The mapped one stays there.
- The mulch, grass and concrete follow the colors in the aerials.
