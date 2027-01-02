# Exporting and streaming

How to export glTF 2.0 blocks from Knox3D, convert them to `.blend` or OpenUSD, and build or download streaming blocks for Babylon Lite.

## Export a block

The exporter runs the city in a headless browser, so it needs Playwright once:

```bash
npm install
npx playwright install chromium
```

Then export blocks by their ID in `tools/blocks.json`, or any square by its west, north, east and south edges in map meters:

```bash
node tools/export.mjs c2 b3
node tools/export.mjs my-block 0,-384,256,-128 --density 16
```

For **World's Fair Park**, export the four blocks around the lake, the Sunsphere, the Tennessee Amphitheater and the Henley Street Crossover together at their original coordinates. The `--cars` option adds the parked cars that the files in `scenes/` leave out:

```bash
node tools/export.mjs a3 b3 a4 b4 --cars --out out/park
```

The Hill lies south of the sixteen downtown blocks. To export all four campus buildings in one 256 m square (at this density the brickwork looks smoother up close than in the browser):

```bash
node tools/export.mjs the-hill -664,500,-408,756 --density 12 --ground 2048
```

For **Neyland Stadium**, include both ends of the bowl and its south ramp in the same block. The field and seats each get a continuous texture so the white lines and crowd pattern carry over to glTF:

```bash
node tools/export.mjs stadium -576,704,-256,1024 --out out
```

Allow several minutes per block without a graphics card. Exporting several blocks in one command lets the browser finish each block before starting the next.

| Option | Default | What it sets |
|---|---|---|
| `--density` | 16, or the block's own in `tools/blocks.json` | texture pixels per meter on street fronts. Most sides, back walls and roofs get fewer. The fine arches on the old courthouse use up to three times the setting, with the boost capped at 24 pixels per meter. |
| `--sheet` | 4096 | size of each texture sheet |
| `--ground` | 4096, or the block's own | size of the ground's texture |
| `--live` | off | record how each surface is painted, for games that run this repository’s shaders themselves (`src/surfaceRows.js`, `src/roadTable.js`). No other program reads it. |
| `--blank` | none | marks to leave out, separated by commas, for a caller to put its own there. `BLANKABLE` in `src/neylandField.js` lists them: only `neyland_pilot` for now. |
| `--cars` | off | include parked cars. Each body style shares geometry, with a separate node per vehicle. Allow roughly 4,900 drawn triangles per car. |

### How baking works

Most of what you see in the browser is painted by shader code as each frame is drawn: bricks, windows, paving, road wear. No other program can read that. The exporter lays every surface out flat on a texture sheet, runs the same code over it once, and saves the result as pictures.

- Landmarks place their lamps, wear and brick courses in their own coordinates (`vOb` and `vOn`). A moved or turned landmark is laid out by its place on the map, so `tools/ownFrame.js` hands the shaders its own coordinates and matrix again. Without that, its lamps light the wrong spot or nothing.
- Street furniture and rooftop units pack each normal into four numbers. The bake keeps three (`sizeInSoup` in `tools/ownFrame.js`). If the two are mixed up, pieces get each other's normals, so traffic signals show two lights or none and lamps glow unevenly.
- Small pieces of one color share a patch of a sheet. Only those that give light of the same strength and color at night share one, and a large piece that a lamp lights unevenly gets a picture of its own.
- The pictures of night light hold a quarter of the real light, so a lamplit wall is dark in them, and small errors become patches of pink, green and violet. So they are PNGs, a patch is shared only by pieces whose light is within 2 of 255 (`tools/nightLight.js`), and the converted city keeps all 8 bits of each channel.
- In the night pictures, red and amber traffic signals shine an eighth as brightly as those can hold, and green ones a sixteenth (`SIGNAL_LIGHT` in `tools/nightLight.js`). At full strength, green ones turned white at night in a game, and so did red ones beside a street lamp. The same goes for signals modeled by hand if `Geo.lens()` marks their lenses, so call it for any lens that glows more strongly than about 1. By day a lit green lens gets no more light than the color picture can hold. At full strength its green was cut off and its blue wasn't, so it looked cyan in a game. The viewer keeps its full strength.
- A picture only a few texels wide picks up its neighbors' colors from afar. So the slivers of a nearly flat surface, such as a sidewalk that follows the ground, share one picture.
- After changing the bake or a landmark's lights, run [`node tools/bake-check.mjs`](checks.md#light-and-color-in-exports) for its block.
- With both `--live` and `--marks`, Neyland’s five-yard lines, hashes and outlined midfield mark use the exact palette, 2 cm above the field. The stadium sheet keeps the border, numbers and the line segments beneath the sideline logos. `tools/fieldMarks.js` follows the local coordinates and night lighting in `src/neylandField.js`. Other exports keep the markings in the sheet.
- The exporter bakes lane markings onto the matching bridge deck. Normal maps include explicit tangent frames. The exporter recovers missing normals on thin trim from the winding of each triangle before merging vertices.
- With `--cars`, each vehicle belongs to the block containing its center after parking adjustments. Paint is rounded to five bits per color channel and windows use dark reflective glass.
- New exports include separate `lake`, `pond_*` and `river` meshes wherever the block contains these water surfaces. The ripples line up across blocks. The ground stops at the walls round the creeks and the World's Fair Park ponds, so without these meshes you look through it there. The water is still and reflects the lighting you supply. For a section of the Tennessee River, use `node tools/export.mjs riverfront -256,768,0,1024 --density 8 --ground 2048`.
- The Henley Street Crossover's glass canopy and perforated screens and the Regas Square balcony and courtyard guards use double-sided materials with alpha blending. The GLB carries the Regas panes with the building at 19% opacity. The converted city omits these clear panes and retains the opaque posts, handrails and masonry. Signs with cutout letters, such as the JFG rooftop sign, keep their transparent backgrounds.

## Convert to `.blend` or OpenUSD

```bash
pip install bpy
python tools/convert.py scenes/c2-market-square.glb
```

## Try the moving block window

From a Git checkout with `scenes/` present and Node.js 22.12 or newer, run `npm ci` and `npm run dev:stream`. Open the local `/experiments/block-streaming/` page in a WebGPU browser. The first run prepares copies of the 16 downtown GLBs in `out/block-streaming/`, keeping the geometry and limiting texture dimensions to 1,024 pixels. It leaves the source exports and normal viewer alone.

In the preview copies, trees and shrubs sharing a mesh within a block use `EXT_mesh_gpu_instancing`. Each plant keeps its translation, rotation and scale. Babylon Lite can then remove a whole group together when a block leaves the window. The mesh count on screen counts the groups, so it can fall substantially without any loss of trees.

### Add the Infinity comparison

To try dynamic MeshLoD registration, build [Babylon-Lite-Infinity](https://github.com/tomvonclef/babylon-lite-infinity) alongside Knox3D. From the Knox3D root after `npm ci`, with pnpm available, run

```sh
git clone https://github.com/tomvonclef/babylon-lite-infinity.git ../babylon-lite-infinity
(cd ../babylon-lite-infinity && pnpm install --frozen-lockfile && pnpm build:lib)
npx playwright install chromium
npm run prepare:infinity -- ../babylon-lite-infinity
npm run prepare:city
npm run dev:stream
```

If you already have the built fork, pass its location to `prepare:infinity`. That step bundles the fork and the preview's MeshLoD loader separately from the npm version of Lite. Repeat it after changing either. The city step downloads the latest base release (about 505 MB) to `out/block-streaming-city/`. To pin a particular release, use `npm run prepare:city -- <full commit SHA>`.

For the default comparison use Infinity [12a6ec3b](https://github.com/tomvonclef/babylon-lite-infinity/commit/12a6ec3be28ba9f1235e5c19b37b5efaf9ce1673) or later. This version supports floating-origin MeshLoD scenes, skips GPU selection for fully hidden batches and can yield between pinned pages. After updating an older checkout, rerun `pnpm build:lib` in the fork and `npm run prepare:infinity -- ../babylon-lite-infinity` in Knox3D.

The preparation step also runs the Knox3D viewer in headless Chromium to collect tree and shrub transforms and tints. It saves shared shapes, the leaf texture, per-block placements and a coarse terrain mesh's height and color maps under `out/block-streaming-infinity/`. These come from the local checkout. For the closest match, use the corresponding city release. A pinned older release can have different planting sites or ground heights.

Choose **Infinity · LoD** or open `/experiments/block-streaming/?infinity` in a WebGPU browser with ASTC or BC texture compression. The collapsible map shows all 63 blocks at their actual sizes. Empty spaces are gaps in the release. **Lite · GLB** covers the 16 downtown blocks. Switching modes keeps the zoom, repeat setting and camera target within the shared area. Elsewhere the GLB view stops at its boundary. Infinity uses the release's daytime textures and requests geometry pages by HTTP range. Differences in detail, vegetation and materials affect timing, so use the comparison to judge the whole experience.

### Travel and measure

Drag or use WASD to travel, scroll to zoom and click a block to jump there. Start by visiting **c2**, then **d1**, then **c2** again. The outline marks the block under the camera target. Amber blocks are loading, green ones are resident and dark ones are unloaded. Use **Retry** after a failed download.

**Try repeating terrain** repeats the same 16 downtown blocks in both modes. Travel west from the Sunsphere through a3 into a reflected copy of a3. Each crossing joins the same surveyed edge to itself, so elevations match even at corners. The pattern repeats every 2,048 m along each axis. Lettering can read backwards, streets can turn back on themselves and structures extending across the edge can overlap. The original city and exported assets stay unchanged. The GLB preview moves its local origin one block at a time.

The map has one button per source block. If several copies share a button, it stays green while any copy is resident. The resident, loaded and released counts include every placement. At the [northwest corner](http://localhost:5173/experiments/block-streaming/?infinity&repeat&view=-512,-640,160) four placements of a1 use one source.

Each scene [shares a source](../experiments/block-streaming/shared.js) by block ID, including downloads in progress. Each address keeps its own translation, reflection and visibility. Removing one copy leaves its neighbours intact. Cancelling the last request aborts any outstanding download. Once the last placement and pending request leave, the preview releases the source. A later visit loads it again. The previews keep their existing meshes, texture resolutions and detail settings.

Infinity uses `useHighPrecisionMatrix` and `useFloatingOrigin`. Navigation, the camera and mesh positions stay in absolute metres. The engine subtracts the eye before packing GPU translations. Try [the Sunsphere in a distant copy](http://localhost:5173/experiments/block-streaming/?infinity&repeat&view=8589934345.875,-8589934509.625,160) or set `view=x,z,height` yourself. The URL accepts coordinates up to ±10 billion metres.

### Compare the Infinity block scheduler

Build the fork at [ebba80a2](https://github.com/tomvonclef/babylon-lite-infinity/commit/ebba80a2a78bc48cec45567ecc965ab25c3c094e) or a revision containing that change. It keeps predicted downloads going when input arrives less often than frames, such as 60 Hz input on a 120 Hz display. Run the preparation steps above. Open [the city](http://localhost:5173/experiments/block-streaming/?infinity&scheduler) or [the four-copy corner](http://localhost:5173/experiments/block-streaming/?infinity&scheduler&repeat&view=-512,-640,160). Remove `&scheduler` for the default window in a fresh session. Both use the same geometry, texture resolution, visibility tests and terrain.

The [adapter](../experiments/block-streaming/engine-window.js) sends the projected ground bounds to Infinity once per frame. It limits reservations to 24 placements, prepares up to three sources and stages up to six hidden placements at a time. The engine favors visible blocks, then a 16 m warm band and up to five predicted arrivals. Staged and resident blocks can stay up to 56 m beyond the view and don't count toward those five. After submitting the scene the preview confirms the frame. Use `&noPredict` to disable prediction. The loading count includes reservations waiting for an available slot.

The [request limits](../experiments/block-streaming/stream-limits.js) allow six simultaneous startup geometry reads and six for detail refinement across the session. Refinement reads ask the browser for low priority, because browsers open at most six connections to an HTTP/1.1 server and blocks still missing should get the next free one. This pilot requires uncompressed HTTP 206 ranges with a known length up to 4 MiB each. HTTP errors keep their status, so MeshLoD retries only the ones that can recover. A 60 second network deadline starts at dispatch. The scheduler requests 128 KiB initially, or up to 2 MiB for fully pinned exact or single-page parts. For the 343 parts in this release, a scan of file headers predicts 431 startup range requests instead of 686 if each part loads once, with no extra geometry bytes. Up to four files of a block load at once: the geometry and material of each part, then the plants. If one fails, the adapter cancels the others and waits for them to settle before freeing partial results. The default window still loads one file at a time.

Downloads overlap, but their work on the main thread takes turns. The adapter hands over one finished geometry read or texture per browser task, so frames can run in between. Don't use background tasks or idle callbacks for this. While a game loop is running, Firefox [drops frames or stalls](#loading-a-blocks-files-together) with them. Safari 27.3 has no `scheduler.postTask`, so the adapter posts itself a message there. Chained timers would delay each download by several milliseconds. A block also uploads its textures one at a time, because the engine accepts one pending upload per source.

The preview starts up to five new MeshLoD batches per healthy frame, eight if admitted visible blocks are still missing and one during slow-frame recovery. Copies sharing a batch return duplicate build slots. Texture uploads get 8 MiB per frame, or 2 MiB during recovery, with an oversized first texture allowed. With `useSpareUploadBudget`, up to eight texture writes can use remaining bytes after a healthy frame is confirmed. Queued work takes precedence. Background writes can use spare capacity once visible placements are ready. Here `&noAdapt` keeps the normal limits. Geometry pages use the renderer's own upload path.

**Deferred in view** counts visible placements waiting for admission, including those blocked by reservations still draining. The failure panel counts failed placements still tracked by the engine. Look in the browser console for the source and error. Retry clears failures and lets the scheduler reconsider those placements.

### Jump recovery measurements

Run `npm run bench:stream -- --mode=infinity --stress --seconds=60` and repeat with `--mode=scheduler`. Each lap includes two jumps. The following paired runs used local assets in Chromium 153 at 1280 × 720. The runs predate Infinity ebba80a2. The benchmark now delivers both windows' camera changes at the same point in the host frame. Previously the original window could start a frame earlier.

| One-minute stress run | Original window | Infinity scheduler |
| --- | ---: | ---: |
| Median jump recovery, six jumps | 167 ms | 167 ms |
| Slowest jump | 200 ms | 167 ms |
| Frames missing detail during jumps | 58 | 52 |
| Median source preparation | 64.4 ms | 67.3 ms |
| 99th percentile frame interval | 16.8 ms | 16.8 ms |
| Peak tracked memory | 348.91 MiB | 329.18 MiB |

Both maintained 60 FPS with no intervals over 33 ms, no travel misses and no incomplete jumps. Don't compare the windows by `loadMs`. The original window starts timing a placement when it gets a loading slot, so copies that waited for one can report almost nothing. The scheduler includes a copy's wait for a shared download. The scheduler also waits for frame boundaries to stage and show placements. Profiling identified additional waits for texture uploads and serial geometry and material reads. Use `sourceMs` to compare preparation once per successful shared source and jump recovery to compare time to visible detail.

| Stress condition | Original window | Infinity scheduler |
| --- | ---: | ---: |
| 25 ms latency, cache disabled, 20 s | 1,600 ms worst jump, 149 travel misses | 733 ms worst jump, 2 travel misses |
| 6× CPU slowdown, 40 s | 850 ms worst jump, 22 frames over 33 ms | 483 ms worst jump, 28 frames over 33 ms |
| 256 MiB reservation limit, 20 s | 344 deferred frames, 344 travel misses | 344 deferred frames, 350 travel misses |

Travel misses count frames with any missing detailed block. All jumps completed. Under CPU throttling the original averaged 59.28 FPS and the scheduler averaged 59.10 FPS. Both stayed within the 256 MiB reservation limit, peaking at 255.70 MiB reserved. At 1 MiB the stationary scheduler showed fallback terrain alone. Keep the scheduler opt-in while slow frames under CPU pressure remain a concern. These short comparisons exclude game startup, collision and shadows. Use `--seconds=360` for 18 laps and 36 jumps per window.

### Loading a block's files together

These runs compare the scheduler before and after it loaded up to four files of a block at once. Both used Infinity [3254a022](https://github.com/tomvonclef/babylon-lite-infinity/commit/3254a022) on an Apple M3 at 1280 × 720 with the stress route. Each row covers two runs per version, in both orders, except for five with the game load in Safari. Game load means a loop that spends 10 ms of every frame on the main thread, standing in for gameplay.

| Browser and condition | Median jump, before | After | Frames over 33 ms per run, before | After |
| --- | ---: | ---: | ---: | ---: |
| Firefox 161, game load, 60 s | 208 ms | 150 ms | 1, 2 | 1, 3 |
| Firefox 161, 25 ms latency, 40 s | 508 ms | 333 ms | 0, 0 | 0, 0 |
| Firefox 161, 40 s | 133 ms | 133 ms | 0, 0 | 0, 0 |
| Safari 27.3, game load, 40 s | 459 ms | 440 ms | 0, 5, 1, 6, 0 | 2, 7, 0, 3, 0 |
| Safari 27.3, 25 ms latency, 40 s | 525 ms | 385 ms | 0, 4 | 0, 9 |
| Safari 27.3, 40 s | 328 ms | 226 ms | 0, 3 | 0, 0 |
| Chromium 153, game load, 40 s | 217 ms | 167 ms | 0, 0 | 0, 0 |
| Chromium 153, 25 ms latency, 40 s | 567 ms | 392 ms | 0, 0 | 0, 0 |
| Chromium 153, 60 s | 150 ms | 150 ms | 0, 0 | 0, 0 |
| Chromium 153, `--cpu-rate=6`, 180 s | 400 ms | 333 ms | 2, 0 | 1, 5 |

Network delay matters most, because each file loaded in turn adds its own round trips. A local server hides that cost. Every jump loaded the same number of geometry ranges, and full detail arrived no later. Settled views matched pixel for pixel in Chromium and Firefox. In Safari at most 0.007% of color values were more than 16 levels out of 255 away.

Safari's pacing is noisy with either version. Its slow frames often came while nothing was loading, and the game load averaged 2.4 per run both before and after. The Safari canvas was 1281 × 720.

These alternatives were worse:

- **Eight files, handed over in background tasks:** 34 and 43 frames over 33 ms in Firefox with the game load, and slower jumps.
- **Eight files, handed over at once:** 43 and 44 in Chromium at 6× CPU slowdown.
- **Timers in Safari:** 535 ms median jumps in a 20 second run, against 267 ms for serial loading.
- **`requestIdleCallback`:** Firefox almost never reported idle time during the game load, so jumps did not finish within their two seconds.
- **A fixed number of downloads per frame:** two per frame slowed jumps to 567 ms in Chromium at 6×, and four dropped 8 frames in 40 seconds.

### Default window and shared rendering behavior

The [default scheduler](../experiments/block-streaming/window.js) loads blocks within the projected ground view first, then blocks under 192 m from the target. It keeps warm blocks for another 56 m when space allows. The full city uses a [spatial index](../experiments/block-streaming/city.js) of 128 m cells to find nearby blocks. The camera narrows its field of view to keep the projected half-width within 256 m.

While travelling, both modes look one second ahead, up to 256 m. The scheduler checks the path swept by the projected view and preloads up to three extra blocks in order of arrival. Adaptive scheduling allows up to five along a diagonal where a new row and column can enter together. One speculative download runs at a time unless a second block will enter during the first quarter of the sweep and frames are healthy. Turning back cancels obsolete work. Clicks and long jumps reset the estimate. Append `&noPredict` to switch prediction off.

Up to two distinct source blocks can load at once. When two placements share a download, a third placement can use the other slot for a different source. Infinity reserves this extra slot for blocks in view so an offscreen preload cannot expand a batch at their expense. The loading counter counts placements, including cancelled work until it settles. Downloads time out after 60 seconds and can be retried. A fatal renderer error stops navigation, cancels pending requests and releases resident placements. Lite uses the original GLB hierarchy for one placement and clones its nodes for others, sharing GPU geometry and materials. The original stays hidden and available for reuse if its placement leaves first. This bounds block count, while actual bytes depend on local complexity and GPU retirement timing.

Both previews [pace new requests](../experiments/block-streaming/pacing.js) for a 60 Hz display. A frame interval above 22 ms or a CPU render call above 12 ms reduces concurrency to one until eight consecutive healthy frames pass. Work already in flight continues. A visible block can still use the second slot when the first request is offscreen. In this recovery period Infinity also spreads new block texture uploads across frames with a 2 MiB allowance. A single larger texture can go first to ensure progress. MeshLoD still manages its own geometry pages. Append `&noAdapt` to compare with fixed concurrency and unrestricted texture uploads. The memory limit applies in either case.

During each Infinity load the engine checks elapsed time before decoding each pinned geometry page. After 4 ms it lets the browser run other work. Metadata parsing and a single page can each take longer. The preview requests compressed texture sheets with `?gzip` so Vite can identify the HTTP encoding and the browser can decompress the response outside the rendering thread. Other servers can still serve the raw file. Direct downloads and geometry range requests are unchanged.

Infinity registers each placement's parts together. Copies share each part's MeshLoD asset, material, texture and page cache capped at the manifest's `total`. They also share the source plant data, with separate transforms for reflected plants. The panel counts registered parts and plants per placement. It reads triangle and resident page totals once per shared asset. Trees use the viewer's distant crowns and shrubs use their detailed shapes. Shared instance buffers are repacked only when plants enter or leave. Both previews omit navigation and collisions.

Infinity projects each part's bounds through the tilted camera, including roofs and overhangs. GPU detail selection starts 24 m before the part enters view. Hidden parts stay loaded and keep their budget reservation until the block leaves the window.

An 8 m terrain grid covers the city and extends 512 m past its edges. It sits beneath the detailed ground so a jump, a missing survey block or a tight budget still shows land. In repeat mode 16 patches of 512 m follow the same reflections as the detailed blocks. Only nearby patches draw. Try `?infinity&repeat&budget=1` to see the fallback alone. Buildings and street detail still need their own blocks.

**Reserved** shows the shared Infinity streaming budget. Set it in MiB with `?infinity&budget=512` (the default). Each pending or resident source reserves its full GPU geometry cache and daytime texture bytes once. Each placement adds an [estimate](../experiments/block-streaming/budget.js) for draw, selection and plant buffers. A pending copy reserves space during loading. If cancelled before the renderer starts building it, the copy returns its share when cleanup finishes. MeshLoD can grow its draw buffers as soon as a build starts. Until the last copy leaves, the budget covers the peak number of copies that were resident or being built at once. If a visible block was excluded, the scheduler checks the budget again after releasing the last copy of a multi-placement batch. A smaller group can then load without another camera move. Driver overhead, render targets and resources awaiting GPU retirement can raise actual memory usage above the estimate. A tight budget can exclude blocks in view. The panel reports how many, and moving or raising the budget can bring them back.

Plant instance reservations allow for buffer growth. Those buffers retain their peak capacity for reuse. The shared plant shapes, leaf texture and fallback terrain stay outside the per-block budget. The terrain takes about 11 MiB in the full city and 7 MiB in repeat mode.

Expand **Performance** to see the last 120 frame intervals, their 95th percentile and the slowest frame. The graph guides mark 16.7 and 33.3 ms. **Last block load** measures the latest successful request from its start until the block is ready to display. Higher-detail pages can arrive later. The counters track explicit allocations and destruction through the GPU device after startup. Texture size estimates include mip levels, compression block padding, array layers and samples. Depth formats use nominal sizes. Missing instrumentation or an unknown live format gives a dash for unavailable bytes. Driver overhead, swap-chain images and pre-existing allocations are outside these totals.

**Retirements** counts outstanding engine cleanup callbacks, including page holds. One callback may release several resources or none. Their allocations remain in the live totals until destruction. The benchmark and stall logs show draw and thin-instance buffers as subsets of buffer bytes. `retainedCopyBytes` estimates the share of the reservation held for unused peak placement capacity. Neither the subsets nor reservations should be added to the tracked total.

**Save stalls** downloads `knox3d-stalls.json` with the session count and latest 120 foreground intervals over 33 ms. Each event records the camera, time spent moving and rendering on the CPU, callback delay, overlapping browser long tasks when available, completed loads, pending and missing blocks, pacing and tracked GPU memory changes. Timestamps are milliseconds since the page's time origin. A tab switch resets the interval clock.

Use these signals together. A high `renderMs` means the previous render call took time on the main thread, including any wait inside WebGPU. A large `queueDrainMs` means the GPU queue completion callback took time to arrive **after** the slow interval. This includes browser scheduling delay and cannot isolate GPU execution time. The preview probes at most once per 250 ms and never waits to draw. A missing, throttled or unfinished measurement is `null`. Long tasks may also arrive after export.

### Check the experiment

The window and terrain tests compare source coordinates and fallback heights along reflected edges, including distant copies. They also check that tall roofs and overhangs stay in view.

The [diagnostics test](../test/streamDiagnostics.test.js) uses whole-millisecond timestamps to verify that an interval of exactly 33 ms is excluded from the stall report and a 67 ms interval is recorded.

Run `node --test test/blockWindow.test.js test/cityIndex.test.js test/stream*.test.js`. With the preview running, install Chromium once with `npx playwright install chromium`, then run `node experiments/block-streaming/check.mjs http://localhost:5173` using Vite's actual origin. Append `--infinity` to check the fork after preparing it or `--scheduler` for the pilot. The GLB check compares plant meshes and transforms with the sources across all 16 blocks. The Infinity check confirms geometry range responses, rendered triangles and visits to the smaller northern and southern blocks.

At the northwest corner, both checks confirm four placements use one GLB or one copy of the first texture sheet. They compare the image after leaving one placement in view and returning, then verify a fresh request after full eviction.

Both checks save views in `out/block-check/`, exercise the performance counters, cross the western boundary in repeat mode and check two round trips for matching object and texture counts. They wait up to 15 seconds for previously submitted GPU work. GLB buffer counts and bytes must match exactly. Infinity waits for 200 ms without draw vertex buffer changes before the GPU wait so a resize can retire the old allocation. It allows up to 5% growth over the first visit because page requests and buffer retirement can finish at different times.

The Infinity check also verifies plants at the park and textured terrain with no detailed blocks. It compares the same quarter-metre camera move locally and at offsets of ±2³³ m on both axes. The image difference between copies must stay below one tenth of the difference caused by the move. It then deliberately stalls the main thread to check throttling and the downloaded diagnostic report.

### Benchmark a repeatable route

With the prepared preview running, use Vite’s origin. The first command runs the same 20-second lap three times per renderer on the repeating downtown grid. The next two compare prediction in the full city. The last pair compares adaptive and fixed scheduling under stress on the default port.

```sh
npm run bench:stream -- http://localhost:5173
npm run bench:stream -- http://localhost:5173 --mode=city
npm run bench:stream -- http://localhost:5173 --mode=city --no-predict
npm run bench:stream -- --mode=city --stress --cold --seconds=40
npm run bench:stream -- --mode=city --stress --cold --seconds=40 --no-adapt
```

Choose `--mode=glb`, `--mode=infinity` or `--mode=scheduler` to run one repeating renderer. Use `--seconds=3600` for an hour of continuous travel. The regular route starts at Market Square, heads to d1, passes the Sunsphere, crosses the western downtown boundary and returns. Keep other GPU workloads steady when comparing results.

The 20-second `--stress` lap reverses at 288 m/s, zooms between 65 and 240 m, jumps twice with two-second holds and travels 1,536 m across downtown. `--cold` disables Chromium's HTTP cache for the entire run. The initial view settles before timing begins. Use `--latency-ms=25` to apply Chromium network latency after the initial view settles. Throughput remains unrestricted. Use `--cpu-rate=6` separately to slow the renderer CPU. For Infinity, `--budget=256` sets the block reservation limit in MiB (1–8192, default 512). This leaves hardware and browser memory limits unchanged. `--no-adapt` disables adaptive scheduling.

Each JSON report under `out/block-benchmark/` includes frame and successful load percentiles, a one-second memory timeline and settled before/after buffer totals. The report counts all intervals over 33 and 50 ms. `stalls` records the first 120 over 33 ms with CPU render times on both sides. `diagnostics` includes the last 120 during the drive. Subtract `routeStartMs` from an event's `now` and divide by 1,000 to align it with the timeline in seconds.

`loadMs` measures successful placements including repeats. With `scheduler`, a copy is timed from when it joined the shared download, or from when that download began if later. For Infinity, `sourceMs` measures successful preparation through geometry, material and plant loading, before instantiation. `framesDeferred` counts frames with at least one visible placement deferred by admission limits, even if only fallback terrain fits.

A frame counts toward `framesMissingVisible` if any released block in the projected ground rectangle is unready. This conservative measure includes corners outside the actual camera frustum. It excludes gaps in the source survey. The same resident blocks can hold different geometry pages after travel, so check the trend across laps as well as the final difference.

`framesMissingTravel` counts ordinary travel misses. `travelMisses` locates the first 120 such episodes. `framesMissingJump` counts misses while waiting at a jump destination. `jumpRecoveryMs` measures time to the first ready frame and `incompleteJumps` counts jumps still waiting when the hold or test ended.

### Compare travel with a stationary camera

Run the same renderer and duration with and without `--stationary`, keeping other workloads steady. The control renders the initial view without moving the camera. Add `--host` to both runs to sample aggregate CPU usage about every two seconds. On macOS the runner also queries `vm_stat` for bytes compressed during each interval and `ioreg` for a snapshot of the busiest GPU. Unavailable counters are null. No process identities are collected.

Each `host` interval ends at `elapsed` seconds and counts every frame over 50 ms ending in that interval, even after the detailed stall log fills. `slowFrames` lists their end times. Coincidence with heavy system activity cannot establish a cause. Reverse run order for a second comparison. Compare `peakTrackedBytes` (buffers plus texture estimates sampled together), peak pending callbacks and settled memory at the same camera across laps.

For a short diagnostic run add `--profile` to save a Chromium renderer CPU profile beside the report. Open the `.cpuprofile` in DevTools and inspect page decoding, checksums and rendering. Profiling, tracing and CPU throttling can all change timing, so measure normal travel separately.

### Trace a long frame in Chromium

```sh
npm run bench:stream -- --mode=city --seconds=1200 --trace
npm run bench:stream -- --mode=city --seconds=60 --trace --cpu-rate=6
```

`--trace` keeps a rolling 32 MiB Chromium trace. The first interval over 50 ms marks **Knox3D first frame over 50 ms** and stops collection. Otherwise the trace ends with the drive. The renderer keeps running the full route. Load the adjacent `.trace.json.gz` into the Performance panel in Chrome DevTools. Inspect the renderer main thread, GPU process, requests and garbage collection around the mark. Older events can roll out of the buffer. Check `trace.dataLossOccurred` in the report before interpreting gaps.

`--cpu-rate=6` requests a sixfold slowdown of the test page's CPU work. Use this to reproduce expensive work, and measure ordinary pacing separately without tracing or throttling. To compare an interval with a system monitor, add `timeOriginMs`, `routeStartMs` and `elapsed * 1000` for its ending time in Unix milliseconds. Concurrent load can affect both frame intervals and the time a block takes to arrive.

## Stream the city in Babylon Lite

The [streaming export](../tools/city/blocks.mjs) converts 63 blocks for [Babylon Lite](https://www.npmjs.com/package/@babylonjs/lite). Together they cover 81.640625% of the 2,048 m × 2,048 m map. The 16 downtown blocks in `scenes/` form the core.

- Four 128 m squares cover the basketball courts and Civic garages north of Knoxville Station and the Coliseum. From west to east, they are `e1a`, `e1b`, `f1a` and `f1b`. The eastern three border Green Magnet (`f1`). Each square uses a 1,024 × 1,024 ground texture, matching the eight pixels per meter of the blocks to the south.
- East of Knoxville Station (`e2`), the Civic Coliseum block (`f2`) reaches the map edge.
- Hill Avenue (`e4`) fills the gap between James White’s Fort (`e3`) and the Gay Street Bridge (`e5`).
- The Highland blocks (`x3` and `y3`) extend the Art Museum row west through Fort Sanders to the map edge.
- The mouth of Second Creek (`b6`) holds Tickle Engineering and the Basler Boathouse. `c6` carries the Henley Street Bridge across the river and `d6` holds Riverwalk Apartments.
- Six 128 m squares follow the map's south edge from the railway bridge to Flagship Way: `c7a`, `c7b`, `d7a`, `d7b`, `e7a` and `e7b`.
- Six more fill the north: `c0a`, `c0b` and `d0a` from The Mill & Mine to East Jackson Avenue, and `e0a`, `e0b` and `e0c` down Hall of Fame Drive.
- Three 128 m squares hold Covenant Health Park at the north edge: `d0b` with the Beauford Delaney Building, `e0d` with the ballpark and `f0a` with Yardley Flats. Home plate and the main stands lie past the edge of the map, and stream whole with `e0d`. Outside z = −1024 a game has to draw its own land, as it does around the other edges. [The block check](../checks/edge-blocks.md) lists the gaps that remain.
- `f0b` and `f0c` carry First Creek on from `f0a` to the edge of the map. The ground ends at the creek's walls, so without them a game's own land meets the end of the water with an open gap.

When a push to `main` changes the model or tools, [the city workflow](../.github/workflows/city.yml) publishes a [release](https://github.com/tomvonclef/knox3d/releases) tagged `city-<full commit SHA>`. Prereleases are trial builds from other branches. A game can download the release that matches its version of Knox3D.

Each release contains all 63 blocks. The workflow first compares a hash of the inputs that all blocks share with the one in the latest release from `main`. If it differs, every block has to be rebuilt, so all of them start at once, the slowest first. The tests and the scan run beside them. If it matches, the blocks wait for the scan, which says which ones to build.

The scan reads each block’s triangles, materials and sign pixels, with the marks that blocks leave `blank` left out. The workflow compares those inputs and the block settings with the latest release. It rebuilds new or changed blocks and copies the rest, including full-size textures, after verifying the archives. In `city.json`, `shared` is the hash of the shared inputs, `inputs` stores each block’s fingerprint and `reusedFrom` identifies the release commit that supplied each copied block.

Nothing is released unless the tests, the scan and every block that had to be built succeeded for that commit.

Changes to shared inputs such as terrain, shaders, map data, dependencies and export tools rebuild the whole city. [The planner](../tools/city/plan.mjs) treats new files as shared. Add a builder to `scanned` only if the scan captures everything it contributes to the export. The scan reads each material’s shader code, so a landmark’s lamps and paint count, but not what its uniforms hold. `market.js` and `stadium.js` are still shared too. To see the fingerprints locally, install Playwright Chromium and run `node tools/city/scan.mjs`.

If the previous release is missing, incompatible or damaged, the workflow rebuilds every block. Releases from before `shared` was kept count as different too. If the scan fails, nothing is released: run the failed job again, but only if no newer commit on `main` has been released since. Otherwise the older city would become the latest. To force a full build, select **full** under **Run workflow**. If the commit already has a release, the workflow checks the build and packaging and leaves the published release intact.

[`install-browser.sh`](../tools/city/install-browser.sh) installs the browser with the fonts that signs are drawn with. The workflow caches the packages for each version of GitHub’s runner image, because Ubuntu’s servers sometimes take minutes to send them. If the cached packages don’t give the same fonts as the full install that they came from, the script does a full install. Each job prints a checksum of its fonts, which should be the same in every block’s log.

```js
import { downloadCity, latestCity } from 'knox3d/downloadCity.js';
await downloadCity(commit, 'public/mesh', { full: true, surface: true, live: true }); // about 800 MB, or 505 MB without any of the three
```

- `latestCity()` returns the commit of the newest release from `main`. Use the same commit for the package, so that walls and walking surfaces match.
- `downloadCity()` skips archive downloads only when `manifest.json` matches the requested commit and the `full`, `surface` and `live` settings and every geometry and texture file it names is present. If any asset is missing, it re-downloads and repairs the folder. Before modifying the destination, it verifies that unpacked archives match the manifest with no missing or unexpected entries and refuses to overwrite existing unowned files. During a refresh, it records owned assets in `manifest.json.prev` before removing `manifest.json` so a retry after an interrupted refresh can still retire stale files, removes only stale assets owned by the previous installation (respecting its `full` and `surface` settings), leaves unrelated files and subdirectories untouched, and writes `manifest.json` last before removing `manifest.json.prev`.
- `manifest.json` lists each block's parts. `file` is its shapes. `albedo` is a WebP of plain colors, or with `sheet` a compressed texture of that size, whose layout and file names are in `src/blockTextures.js`. `full` is the size of the larger copy for laptops, of buildings, signs and any ground exported above 2048 pixels (only c2 today). `night` is the size of a picture of the windows and signs that shine after dark, and `nightStrength` how many times brighter than its colors they are. A part in plain colors has them too if any of its small pieces shine, such as bulbs, panes and trim beside a lamp: that picture is always a compressed texture, laid out like the WebP. `total` and `pinned` are bytes of GPU memory, for everything and for what always stays loaded.
- `surface` is the size of a picture of how rough and how metallic the part is, so that glass and polished metal can shine beside brick. It is optional and comes only with `surface: true`, in an archive of its own, so phones and existing games can do without. Red is 255, green is roughness and blue is metalness, as in glTF, so it can go straight into a material's occlusion, roughness and metalness slot with both factors at 1. The values are linear: upload the compressed ones with `gpuLinear` from `src/blockTextures.js`. Beside a compressed `albedo` it is a compressed texture named `-surface`, up to 1024 pixels. Beside a WebP of plain colors it is a WebP with the same cells, named by `swatchSurface()`. Parts where nothing is shiny have none, the ground included. Give those a roughness of about .89. [The measurements](../checks/surface-maps.md) show what each option costs.
- In [the block list](../tools/blocks.json), `exactSheets: true` keeps the original triangles for textured surfaces in that block. Use it when simplification distorts a painted surface, as it did at [Crowne Plaza beside the church](../checks/claxton-immaculate-radius.md#streaming-the-windows-beside-the-church). It leaves ordinary solid colors eligible for simplification. The option affects the streamed mesh only. The GLB, texture sizes and ground stay the same.
- Shapes simplify with distance according to [`street-detail.patch`](../tools/city/street-detail.patch) in the converter: color borders never merge, hard edges may, and pieces too small to see drop out. The patch turns off meshoptimizer's sloppy fallback, which tore holes in the Truist tower and made the Min Kao windows flicker. Conversion fails if any triangle in a plain-colored part spans two colors, which indicates the fallback ran. After changing the patch, compare a5, b3, c2 and d3 against their full detail at the distances where the shapes change.
- In [the city block settings](../tools/city/blocks.mjs), `exactColors` protects small areas of solid colour. Give the GLB node name and two opposite corners, `min` and `max`, in map x, y, z. Triangles centred inside the box share the full-detail palette with lane markings. In [b0 at 517 North Gay](../checks/roof-tiers.md#the-showroom-front-at-517) one box protects the painted lettering and the narrow stripes on the awning. A smaller box keeps the red OPEN tubes at the second sill. The furniture and the rest of the row can still simplify. In the same block, the plain-colour triangles of the two Marble City Market doors stay at full detail from the terrace to the transom. The surrounding Regas Square shops still stream.
- Parts with `landmark: 'sunsphere'` are the Sunsphere alone, so a game whose Sunsphere moves can leave them out.
- Parts with `landmark: 'sunsphere_base'` are what stands at its foot, one for each `piece`, so that a game can move them: `house` (the Welcome Center, the ring walk and the service rooms), `bridge` (the deck from Clinch Avenue), `canopy` (the solar panels over it) and `struts` (the blue braces). The landing at Clinch Avenue stays in the block, with a closed edge where the bridge meets it. In three.js, `entry.visible` on what `buildLandmarks()` returns shows or hides the four together. The pieces are in plain colors, always at full detail, so the concrete in them has one color without grain. In the blocks they are `sunsphere_base_house` and so on. Without a game that moves them, draw them like any other part.
- Parts with `water: true` are the lake, ponds and river, for a game to make shiny.
- Parts with `roofUnits: true` are the rooftop cooling equipment, in plain colors, so a game where it breaks can put its own there. The exported blocks hold it as `roof_units`.
- Lane lines, stop bars and crossings are thin shapes 2 cm above the ground, so they stay sharp up close. They belong to the first part in plain colors. Parking lines are thinner and stay in the ground's texture. `tools/roadMarks.js` traces the shapes from the paint that `src/land.js` draws, and `node tools/export.mjs ... --marks` does the same for a block of your own. The files in `scenes/` have all paint in the texture.
- `live` says that a part can be drawn sharply up close, by the shaders that paint it in the viewer. It comes only with `live: true`, in an archive of its own, `city-live-surfaces.tar`, which also holds the shaders: `walls.wgsl`, `landmarks.wgsl`, `ground.wgsl`, `deck.wgsl`, `stadium.wgsl` and `road.wgsl`. Each part’s record is in `-live.gz.bin`. In Babylon Lite, call `enableMaterialPlugins(scene)` and `enablePbrMaterialPluginVertexData()`. Lite allows no plugins on streamed meshes, so load these parts as ordinary ones.
  - A sheet of walls has `size` and `rows`: a map of which surface lies at each spot of 4 × 4 pixels, then a row of numbers for each surface. Make the textures with `liveTextures()` and put `surfacePlugin()` in the material’s `plugins` (both in `src/surfacePlugin.js`). Pieces over 50 cm long and 5 cm wide, such as trims and strips of paving, stay on their sheet for this even where the picture is one plain color. Smaller ones join the parts in plain colors. Give it the text of `walls.wgsl` as `shaders`. A sheet with `own` holds a landmark with colors of its own, and needs `landmarks.wgsl` and `own: true` instead.
  - The ground has `corners`, `decks`, `stands`, `paint` and `pixels`, the pixels a meter of the pictures of the ground, of bridges and of the stadium as exported. Put `groundPlugin({ kind: 'ground' })` (`src/groundPlugin.js`) on the ground itself. `roadShapes()` (`src/roadTable.js`) gives the meshes to blend over the pictures: the surfaces of the block’s bridges (`kind: 'deck'`), Neyland Stadium’s seats and field (`kind: 'stadium'`), and last the road paint, with wear, tar, lines, drives, covers and crossings (`kind: 'road'`). They read the maps in `public/data`, which `src/groundMaps.js` finishes.
  - Each hands over to the picture where a screen pixel covers more than one of the picture’s, and at 16 cm at most. The Sunsphere has no record. These shaders are large. Apple’s GPUs take six to eight times as long over them where each pixel has four samples, so paint them in a pass with one sample and copy the result into a smoothed picture, as Sunsphere Explorer’s `painted.js` does.
- Parts with `signs: true` are the painted signs, all of a block's on one sheet, so a game that hangs its own there can leave them out. Draw them single-sided, or they read backwards from behind. A flag brings its own back as a second set of triangles. Lettering without a background is traced into shapes (`tools/city/signs.mjs`). In `night`, each sign shines as brightly as `paintSign` in `src/signs.js` was told. Signs with `userData.bakeNight` and paintings beside a lamp have a night picture of their own.
- `blank` on a block names the real marks that it leaves out, so that a game can hang its own there: a6 has `['neyland_pilot']`, the Pilot logo on Neyland Stadium’s field and south board. `stadium.wgsl` leaves it out too. `pilotPlaces()` in `src/neyland.js` gives the places. To leave out another, teach the code that draws it about `blank`, add its name to `BLANKABLE` and to its block in `tools/city/blocks.mjs`.
- The glass and screens of the Henley Street Crossover are drawn solid. Other see-through surfaces, such as shop windows' reflections and the fountains' jets, aren't included.
- Parked cars and trees aren't included, because a game draws them as copies of a few shapes. `buildCity()` returns where they stand: `city.cars`, and `city.trees`, whose groups each give a `kind` and an instanced mesh `hi`. Import `treeShapes` from `src/trees.js` and call `const { hi, lo } = treeShapes(46)`. Use `hi[kind]` near the camera and `lo[kind]` farther away. The optional argument controls foliage density for nearby trees. The viewer uses 22 for low, 34 for medium and 46 for high. Calling `treeShapes()` defaults to 46. Don't plant from `trees.dat` alone. It holds under half of the trees and shrubs, and some of its crowns are moved or replaced in code. [Sunsphere Explorer](https://github.com/tomvonclef/sunsphere-explorer)'s `tools/scenery.mjs` saves both lists for a game that doesn't build the city itself.

To make it yourself on Linux x64, with Node 24, CMake, a C++ compiler and `npx playwright install chromium`:

```bash
npm run city -- b3
```

That exports the block and converts it into `out/city/blocks/`. `all` does every block and the shaders that `live` surfaces need, which `npm run city -- shaders` makes alone, and `npm run city:pack` then makes the archives in `out/city/release/`. It refuses blocks from different commits. `tools/city/blocks.mjs` lists the blocks.

[Back to the README](../README.md)
