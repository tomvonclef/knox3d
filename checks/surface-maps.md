# Roughness, metalness and sharper ground in the streamed city

On 27 December 2026 we compared ways to improve the surfaces that `tools/city/` gives to games ([issue 79](https://github.com/tomvonclef/knox3d/issues/79)). We exported and converted c2 (Market Square) and b3 (Sunsphere) and drew them in a local copy of [Sunsphere Explorer](https://github.com/tomvonclef/sunsphere-explorer) at `70a4536`, with Babylon Lite 1.48.0, on an Apple M3 Mac. The rest of the city came from the release for `a63c4f1`.

## What the export holds

- **Wall sheets:** roughness and metalness separate glass from brick sharply. The normal maps are nearly blank, about ±3 of 128 on most sheets.
- **Ground:** roughness is almost uniform, 226 ± 10 of 255 in c2, so a constant of about .89 does as well.
- **Plain colors:** much of the shiny surface isn't on a sheet at all. By area, 14,500 of 21,800 m² in c2 and 24,300 of 42,600 m² in b3 is on triangles that the converter turns into plain colors. Shiny means a roughness under half.

## Cost of each option

Downloads count both formats, ASTC and BC1, since a site has to hold both. A device fetches one. GPU memory is for ASTC, with BC1 in brackets.

| Option | c2 | b3 | Whole city, projected | GPU memory, whole city | Decision |
|---|---:|---:|---:|---:|---|
| Roughness and metalness, 1024 | 1.20 MB | 0.89 MB | 10 MB | 11 MiB (23) | Added, optional |
| The same for plain colors | 6 KB | 4 KB | under 0.3 MB | under 10 MiB | Added, optional |
| The same, 2048 | 4.0 MB | 3.2 MB | 35 MB | 45 MiB (91) | Not worth it |
| `full` ground, 4096 | 12.3 MB | – | 12.3 MB | 4 MiB (8) more | Added, for c2 alone |
| `full` ground in every block | 12.3 MB | | about 500 MB | 160 MiB (320) more | Too big for GitHub Pages |
| Normal maps, 2048 | 1.0 MB | 0.3 MB | 8 MB | 45 MiB (91) | Left out: nearly blank |

The wall figure is projected from all 16 downtown blocks, whose 21 sheets come to 4.56 MB. The b3 figures count its sheet twice, because the Sunsphere has a copy. The ground in every other block is exported at 2048 or less, so a `full` copy there would need a new export too.

The converted city grows from 652 MB to about 674 MB. The Explorer site measured 664 MB on the same day, which would become about 686 MB of the 1 GB that GitHub Pages allows.

## Frame time

GPU time for a frame at 1280 × 720, `laptop` quality, with c2 and b3 loaded. All the variants stayed open and drew in turn for 30 rounds, and each figure is the median change from the baseline in the same round. The baseline ran twice as a control.

| View | Baseline again | Roughness and metalness | With the 4096 ground |
|---|---:|---:|---:|
| Market Square front | +0.11 ms | +0.06 ms | −0.04 ms |
| Over Market Square | +0.03 ms | +0.21 ms | +0.64 ms |

The Mac was in use at the time and single rounds varied by more than these differences, so read them as "no more than a few tenths of a millisecond". A shorter run with the normal maps showed no change that we could tell from the noise. We haven't measured a phone.

## How it looks

- **Glass** reflects more of the sky. The gain is modest at midday and clearest at sunrise and in late light, seen from above.
- **Paving joints** survive in the 2048 sheet, and compression keeps most of their contrast (69% of the 4096 export's fine detail, against 75% before compression and 94% for the compressed 4096 sheet). Explorer hides them itself: `sun-shadows.wgsl.js` darkens nearby level ground by up to 20% with random grain, while the joints are only a few percent darker than the slabs. With the grain at 5%, slabs and cracks on Gay Street show again, and the 4096 sheet makes them visibly crisper.

A tiling detail texture for the ground wasn't tried. It would add grain, which is what hides the joints now, and it can't follow joints that change from street to street.

## Cameras

Append these to the game's address:

```
?bare&blocks=c2,b3&eye=122.58,38.26,-230.51&at=129.84,46.32,-285&fov=52&robot=300,300,0,30
?bare&blocks=c2,b3&eye=250,75,-330&at=170,45,-230&fov=50&time=1&robot=300,300,0,30
?eye=20,75,-150&at=110,40,-260&fov=55&time=4&robot=300,300,0,30
?eye=226,40.2,-190&at=222,37.5,-206&fov=60&robot=300,300,0,30
```

[Back to the checks](../docs/checks.md)
