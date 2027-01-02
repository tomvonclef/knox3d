# Twelve views of Jackson, Central and Williams

The owner’s December 28, 2026 photographs extend the [original seven views](old-city/jackson-and-central.md#december-28-entrances). The local report uses upright copies at 1,200 pixels on the long side for the original seven and 1,024 for the five additions. Photo observations are expressed on the 1,200 pixel render grid. No reference image is distributed.

## What the other angles show

- **IMG_8348 and 8350** look across Williams toward the garage and down the alley. The nearer pole is estimated by intersecting rays about 32° apart. Its base is near (−32.61, −939.84). The secondary pole, attachment across the street, spans, sag and hardware are estimates. Both images show a double yellow line. The alley gate has open pickets and unequal leaves. Its walking barrier stays closed. The dark return covers the existing building at part 973, which still appears too tall. The adjacent steps and interior ramp remain uncertain.
- **IMG_8375** shows four separate pink-framed bays including two doors, a heart bracket, a lamppost and three pairs of upper sashes. The wide IMG_8376 places them beside the courtyard. Use the shop sign and arch sill to check the two views. The depth of the side return, holiday displays, rear rail curves, branches and roof hardware are estimates.
- **IMG_8404** sees the pub’s Jackson wall across the street. The second black circular window projects to about 21.05 m along the wall in 8377 and 21.34 m in 8404. The model uses 21.39 m, well beyond the old 16.62 m opening. The first is at 9.79 m and the arched service recess at 19.17 m. The figures are original simplified drawings. Cars obscure the lower wall.
- **IMG_8406** sees the two tactile fields on different sides of the curb return. Extend the sidewalk around the planter at local (−7.82, 12.98) and turn the ramp toward Central. Intersect the rays through (493, 730) and (347, 715) in the 1,024 × 768 copy with the road to estimate the two iron covers. The night spill, spiral wraps and shop lighting are visual estimates. The opposite buildings are still compressed in this pose.

Earlier public cross-checks include Warren LeMay’s 2022 [crossing arms](https://www.flickr.com/photos/warrenlemay/52489637427/) and [wall return](https://www.flickr.com/photos/warrenlemay/52490594220/) (CC BY-SA 2.0) and Col919’s [Jackson Avenue](https://commons.wikimedia.org/wiki/File:Jackson_Avenue.jpg) (CC BY-SA 4.0). Use them for context on the older layout. The measured image points and December details come from the owner’s photographs.

## Camera trials

Use [twelve.json](../checks/camera-registration/twelve.json) with the [joint fit instructions](../docs/photo-comparison.md) and the model at e54fad3. The original seven start at the previous joint comparison poses. The new views start at preliminary fits. There are 59 shared tracks and 30 paired image checks. The weight-250 trial flagged seven weak tracks. Keep the image files and depth captures local.

```sh
bundle=checks/camera-registration/twelve.json
python3 tools/fit_multiview.py "$bundle" > /tmp/no-edges.json
for weight in 25 80 250
do
  python3 tools/fit_multiview.py "$bundle" --frames private --edge-weight "$weight" > "/tmp/trial-$weight.json"
done
```

[Selected cameras](../checks/camera-registration/recommended.json) are per-view choices. Interpolate in the solver’s pose and log-focal coordinates. Use weight 250 for 8348, 8351, 8375 and 8404, weight 80 for 8350, and 40% of the move toward 80 for 8376. Use half the move toward 250 for 8378, 8379 and 8419. For 8377 take the midpoint of the trials without edges and at weight 250. Keep 8405 fixed. In 8378 forcing the distant sills to agree moved entrance marks by up to 33 pixels. Keep the foreground fit.

The starting fit for 8406 put the eye at y = 23.78 m. Refit with a prior of 24.64 m, roll 0° and vertical field 30.30°. Use points 0, 1, 5, 6, 7, 9 and 10 in the new match file. The selected eye is at y = 24.60 m. Checks used in that refit or to select trials are diagnostic. The 54 reference marks stay at their old world coordinates even when the model changes.

| View | Starting edges % | Camera change only % | Final edges % | Landmark RMS before → after, px | Draw calls before → after | Submitted triangles before → after |
|---|---:|---:|---:|---:|---:|---:|
| 8351 | 56.67 | 59.28 | 57.36 | 5.06 → 5.71 | 272 → 272 | 3547179 → 3543355 |
| 8376 | 52.23 | 52.52 | 51.63 | 3.78 → 4.00 | 349 → 350 | 5354629 → 5371179 |
| 8377 | 51.02 | 52.09 | 53.31 | 5.80 → 5.11 | 367 → 367 | 5186519 → 5203155 |
| 8378 | 44.50 | 44.69 | 44.53 | 2.42 → 2.46 | 241 → 241 | 3427486 → 3442042 |
| 8379 | 33.63 | 33.66 | 36.49 | 3.80 → 4.00 | 161 → 161 | 3144157 → 3151177 |
| 8405 | 37.66 | 37.66 | 38.13 | 7.04 → 7.04 | 140 → 141 | 2729201 → 2794758 |
| 8419 | 53.59 | 57.01 | 57.49 | 7.06 → 6.39 | 225 → 225 | 3050382 → 3046786 |
| 8404 | 12.80 | 13.14 | 22.16 | 30.54 → 30.07 | 198 → 198 | 2400250 → 2412174 |
| 8406 | 10.05 | 18.37 | 27.54 | 61.61 → 58.74 | 220 → 220 | 2905221 → 2923617 |
| 8375 | 20.43 | 22.05 | 29.20 | 15.26 → 12.03 | 177 → 182 | 2936975 → 2943661 |
| 8348 | 39.90 | 42.23 | 43.97 | 3.49 → 4.03 | 426 → 426 | 5682496 → 5678660 |
| 8350 | 16.83 | 19.64 | 26.11 | 7.59 → 8.02 | 296 → 296 | 3888861 → 3885277 |

Landmark RMS at width 1,280 changed from 5.17 to 5.08 px for the original 34 checks and from 19.84 to 18.92 px for all 54. The median over all marks rose from 4.58 to 5.13 px. Paired image RMS fell from 14.18 to 13.13 px. Edge rates compare both ways at 1,200 pixels on the long side with the standard tile scorer. The camera and model gains differ, particularly at the garage. The wide courtyard lost 0.60 percentage points overall.

The last two columns use the same selected camera on each model, high detail and cars, with the viewer’s capture path and matching overcast or night presets. Wall culling on and off produced identical pixels at all twelve final poses. The new openings retain opaque backings or use existing open spans. The separate walk build was unchanged.

| Packed mesh | Triangles before → after | Buffer bytes before → after |
|---|---:|---:|
| Central west | 58537 → 62433 | 3758158 → 4344268 |
| Courtyard | 206684 → 210084 | 16615836 → 16940972 |
| Central east | 10319 → 12239 | 940662 → 1052022 |
| Crossing | 89974 → 90134 | 9182120 → 9189760 |
| Regas and Williams walk | 136716 → 134940 | 14694204 → 14211080 |

The west mesh passed the 16-bit index limit. The packing checks retained the added detail. The wire runs and open gate fit within the former Regas triangle count.

## Jackson and Central follow-up at the same twelve cameras

Compared with b13be98. IMG_8377 tile D1 shows a continuous curb behind the
round planter to the utility cabinet. IMG_8406 separates the two ends of
the south crossing, the double yellow centerline and the pub ramp. The
centerline offset of 2.32 m and the longer curb tapers are estimates.
Use the two pub photographs and the brick courses for the level painted
name. A model view from the opposite direction checks the relationship
to the cornice. Its apparent slope in IMG_8378 is still imperfect.

The owner’s overhead model crop revealed a gap between two crossing strips.
It identifies a defect in the mesh, without giving a real-world measurement.
The northeast and southeast curb radii, the three eastern warning pads
and the position of the northeast lamp foot are inferred. Keep the shade
center at (7.278, −5.689) and the foot at (9.57, −5.21) in the Jackson
frame. The pink shop lamp meets the extended walk at y = 23.577 m.
The cover generator was run on the new walks. Only covers whose centers
or footprint corners intersect a changed walking height were refreshed
in city.dat (ten removed, one added). Other blocks retain their records.

| Model inspection | Camera for tools/photo.mjs |
|---|---|
| Whole junction | `207,69,-855,207,22,-854.99@0.05@46@0` |
| Northeast landing | `211.108247,34,-863.641076,211.114457,22,-863.633238@0.05@48@0` |
| Looking toward the ramp | `209.843095,24.35,-857.025232,210.669969,22.64,-865.079969@0.05@66@0` |

Edge agreement against IMG_8377 rose from 42.39% to 54.74% in D1 and
53.31% to 53.94% across the frame. Full-frame agreement fell from 44.53%
to 44.09% in IMG_8378 and from 27.54% to 25.89% in IMG_8406. The night
view still differs in brightness, curb projection and storefront depth.
The crossing mesh grew from 90,134 to 100,706 triangles and from 9,189,760
to 10,175,040 packed bytes. Each truncated dome uses an open base buried
in the panel and a four-triangle top. The crossing, court and west pub
batches had no duplicate triangle positions.

At 960 × 720 with cars and high detail, `tools/photo.mjs` reported
125 calls overhead (2,284,088 → 2,305,102 triangles) and 367 at IMG_8377
(5,202,701 → 5,223,715). The twelve 1,200 px comparisons were pixel
identical with wall culling on and off. Of the eight additional model
views, one differed by at most one channel value and the rest matched.

## West Jackson garden entrance and shop signs

IMG_8379 shows three exposed brick edges on the Jackson approach. At
1,200 × 900 the top edge runs approximately from (133,617) to (470,628),
the middle from (80,662) to (475,676) and the bottom from (3,712) to
(462,735). The right ends are partially obscured by the guard. Projecting
the endpoints onto trial heights of 23.56, 23.40 and 23.25 m gives longer
runs at the left. The landing cap, two lower treads and tapered cheek
meet a low mixed course continuing into the herringbone apron. The brick
count, individual wear, hairline cracks, concrete color, pale mortar
and leaf placement are estimates. The slope at the toe still differs.
The lighter sidewalk material is confined to the court entrance.

IMG_8375 shows an oversized P shared with the smaller parking lettering,
a bent left arrow, a second restriction sign, the Tesoro heart and the
Melting Pot hood with a bowl, handle and two curls of steam. The menu
rows stand in for unreadable text. IMG_8378 shows a flat upper word,
a hooked gold J, a low ampersand, crossed instruments over a tartan
field and an arched lower legend. The guitar head passes the gold rim.
The signs are drawn in code. Fine instrument details and the shapes of
small letters are interpretations. No source artwork is embedded.

Compared with b5462d5 at the same fitted cameras, edge agreement in
IMG_8379 rose from 36.48% to 38.85%. D1 rose from 29.7% to 50.9% and
D2 from 40.7% to 54.3%. IMG_8375 rose from 28.54% to 29.67%, IMG_8378
from 44.09% to 44.37%, and the wider IMG_8376 fell from 51.63% to
51.54%. Wall culling on and off produced the same pixels at all twelve
photo poses and four additional stair views. Packing the court retained
205,991 triangles, down from 210,084, with 16,418,448 bytes of geometry
buffers, down from 16,940,972. The shop signs share a 1,024 × 2,048
texture. The pub sign texture is 2,048 × 2,048.

At 1,200 × 900 with high detail and cars, the official IMG_8379 capture
submitted 161 → 162 calls and 3,172,647 → 3,164,469 triangles. The
batched shop plates cost one extra call from the garden camera. In the
matched shop view the frame went from 182 to 180 calls.

## December 28 detail crops

The twelve cameras stayed at the [selected poses](../checks/camera-registration/recommended.json).
Refitting the eye, aim, roll and log focal length against the training
points and verticals improved the check points in 8348, 8377 and 8419.
Both the full update and a quarter step reduced the agreement with
photographic edges in all three. Keep the previous poses for comparisons.
The street views at night still have large check residuals, particularly
8406 at 58.74 pixels RMS at width 1,280.

- IMG_8375, 768 × 1,024, rectangle (346,686) to (558,896). The snowman
  wears a black hat above the rail. A penguin holds a pink cone across
  from a green sleeve. The writing on the posted notices is unresolved.
  The side of the green heart is visible in IMG_8376. The estimated
  blade yaw is 1.54 radians from the shop wall and thickness is 64 mm.
  The lettering and banner are drawings based on these two views.
- IMG_8378, 1,200 × 900, rectangle (393,121) to (721,382). Each
  bell-shaped shade has a separate pivot above the gold border. The
  mounting depth and tilt are estimates. Check the glass beneath the
  lettering against 8377 and the street at night in 8406.
- In 8405 the chairs rise toward the service door. Compare the gaps
  between tables against 8379 in daylight. The individual chair angles
  and 33 mm increase in seat height per chair are estimates.
- The tinted glazing in 8351, 8350 and 8348 reflects pale sky, with
  shades behind it. The skyline, window spacing across the street and
  material response are estimates. The modeled sky and a procedural
  street supply the reflections. No photograph supplies texture pixels.

At fixed poses compared with f74ebea, full-frame edge agreement rose
from 29.67% to 32.80% in 8375, from 44.37% to 44.86% in 8378 and from
57.36% to 57.87% in 8351. Six views improved, five declined and one
stayed level. The largest decline was 8376, from 51.54% to 50.69%.
Toggling wall culling preserved every pixel in all twelve views.
The court's packed opaque geometry grew from 205,991 to 206,687
triangles and from 16,418,448 to 16,460,652 bytes. The pub went from
62,433 to 62,529 triangles and from 4,344,216 to 4,340,272 bytes.
The official 900 × 1,200 capture of IMG_8375 submitted 180 draws in
both revisions and 2,955,519 → 2,957,019 triangles. Four rails buried
inside the transom trim were removed. The window drawings and lettering
still fit in the existing atlases.
