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

## What is still missing

- **Covenant Health Park,** x = 384 to 768 and z = −1024 to −896. The model draws the site as one flat roof, with no field or stands, and part of it lies beyond the map's edge.
- **Fort Sanders north of Highland,** x = −1024 to −512 and z = −1024 to −128.
- **The hillside east of Hill Avenue and the riverfront below it,** x = 768 to 1024 and z = 128 to 1024.
- At about 690, 960 the roof of a low building meets the hillside behind it at grade, and its rooftop units stand at eye level.
