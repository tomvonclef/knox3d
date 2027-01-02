# Blocks along the south bank and the north edge

On 28 December 2026 we added 15 blocks to the streamed city ([issue 95](https://github.com/tomvonclef/knox3d/issues/95)), from 43 to 58. They cover 9.4% more of the detailed map, 79.7% in all.

| Blocks | What they hold |
|---|---|
| `b6`, `c6`, `d6` | Tickle Engineering, the Basler Boathouse, the south half of the Henley Street Bridge, Riverwalk Apartments |
| `c7a`, `c7b`, `d7a`, `d7b`, `e7a`, `e7b` | The south edge, from the railway bridge past 303 Flats to Flagship Way |
| `c0a`, `c0b`, `d0a` | The Mill & Mine, the flour mill on Central Street, East Jackson Avenue |
| `e0a`, `e0b`, `e0c` | East Summit Hill Drive and Hall of Fame Drive, between `d0` and `f1` |

## Checks

- Each of the 15 exported without an error or warning. Their glTF files come to 58 MB before conversion.
- `b6`, `c6`, `d6` and `c0b` were drawn in stock three.js. The boathouse, both bridges, the riverbank and the painted mill front come out whole.
- `node --test test/city.test.js` checks for gaps and overlaps, and that the 128 m squares have as many ground pixels to the meter as the 256 m ones.
- The trial build ran in a local copy of Sunsphere Explorer at `86435db`, `laptop` quality, on an Apple M3 Mac. All 58 blocks loaded without a failed request. Twelve views across the new seams showed no gaps, plain gray squares or doubled decks.
- 303 Flats was drawn as a corrugated metal shed. It now has brick and flat windows, a guess until a photograph turns up.

## Size

A trial build of all 58 blocks at `c3964f1` compares with 43 blocks at `1de68c9` as follows.

| Archive | 43 blocks | 58 blocks |
|---|---:|---:|
| Shapes and 2048 textures | 436 MB | 484 MB |
| Full-size textures | 241 MB | 256 MB |
| Roughness and metalness | 9 MB | 10 MB |
| Together | 686 MB | 750 MB |

GitHub Pages allows 1 GB for the whole Explorer site, which also holds the classic version and the game's own files.

## Frame time

Two copies of Explorer ran side by side at `b5cf393` on an Apple M3 Mac, one with the 15 new blocks left out, and took turns drawing. Each figure is the median time from asking for a frame to the GPU finishing it, over 72 frames.

| View | Laptop, 43 blocks | Laptop, 58 | Phone level, 43 | Phone level, 58 |
|---|---:|---:|---:|---:|
| World's Fair Park | 16.5 ms | 16.5 ms | 15.3 ms | 12.8 ms |
| Over downtown | 24.0 ms | 24.6 ms | 12.6 ms | 12.2 ms |
| Henley Street Bridge, looking south | 15.1 ms | 15.9 ms | 8.1 ms | 8.2 ms |
| Regas Square | 17.3 ms | 16.9 ms | 10.2 ms | 10.5 ms |
| South bank, looking north | 22.0 ms | 24.3 ms | 14.9 ms | 14.9 ms |

The Mac was in use, so read differences under about 2 ms as noise. The phone level ran on the Mac at 390 × 844. No real phone has been tested, and a phone also has to download and hold the extra blocks.

## Covenant Health Park

`d0b`, `e0d` and `f0a` followed on the same day ([issue 101](https://github.com/tomvonclef/knox3d/issues/101)), which makes 61 blocks and 80.9% of the map. They hold the Beauford Delaney Building, the ballpark and Yardley Flats. All three buildings cross the map's north edge and stream whole.

- Each block exported without a warning and was drawn in stock three.js.
- `tools/inspect.mjs` compared ten views with wall culling on and off. Eight had no changed pixel. Two views of Yardley changed by 4 and 5 scattered pixels, below the level that calls for review. The five views of the ballpark took 14 to 27 fewer draws with culling.
- Explorer at `ec0d5bd` ran with the three blocks and six neighbors from a trial build at `e0b8bc6`, at `laptop` quality. Four views showed no gap at the seams, no second building in the same place and no failed request. The ground beyond the edge is Explorer's own. It plants a few shrubs on the left-field terrace, which its woods should leave out. A white cone of ground in front of the creek wall is fixed since.

| Archive | 58 blocks, `3c1fc9c` | 61 blocks, `e0b8bc6` |
|---|---:|---:|
| Shapes and 2048 textures | 488 MB | 507 MB |
| Full-size textures | 257 MB | 266 MB |
| Roughness and metalness | 10 MB | 11 MB |
| Together | 755 MB | 784 MB |

By block, `d0b` takes 8.6 MB, `e0d` 10.7 MB and `f0a` 10.0 MB. Frame times and phones have not been tested with them.

## First Creek east of Yardley Flats

`f0b` and `f0c` make 63 blocks and 81.6% of the map. Until then the creek stopped at the east edge of `f0a`. A game's own land lies lower there and in 8 m steps, so it left openings along the banks and showed the sky beneath the end of the water.

Explorer at `6563344` ran with stand-ins for `f0a`, `f0b` and `f0c` in place of converted blocks. In views from both banks, along the creek and from the air, the water, walls and banks ran on across both seams without an opening. The stand-ins had full detail and simply compressed textures, so they don't show how the converter simplifies the shapes. At z = −1024 the creek still ends in a drop to the game's own land. The exports are 1.4 and 2.0 MB, before conversion.

## Neyland Drive south of the stadium

`b7a` makes 64 blocks and 82% of the map. Nothing held the square between the stadium (`a6`) and the river, so Neyland Drive lost its markings and the railroad its rails at x = −256. The next square east, x = −128 to 0, is left out on purpose: it holds only river.

## What is still missing

- **Fort Sanders north of Highland,** x = −1024 to −512 and z = −1024 to −128, and the interstate next to it, x = −512 to −384 and z = −1024 to −640.
- **The hillside east of Hill Avenue and the riverfront below it,** x = 768 to 1024 and z = 128 to 1024.
- At about 690, 960 the roof of a low building meets the hillside behind it at grade, and its rooftop units stand at eye level.
