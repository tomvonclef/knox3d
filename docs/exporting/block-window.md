# The moving block window

Part of [Exporting and streaming](../exporting.md).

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

Each scene [shares a source](../../experiments/block-streaming/shared.js) by block ID, including downloads in progress. Each address keeps its own translation, reflection and visibility. Removing one copy leaves its neighbours intact. Cancelling the last request aborts any outstanding download. Once the last placement and pending request leave, the preview releases the source. A later visit loads it again. The previews keep their existing meshes, texture resolutions and detail settings.

Infinity uses `useHighPrecisionMatrix` and `useFloatingOrigin`. Navigation, the camera and mesh positions stay in absolute metres. The engine subtracts the eye before packing GPU translations. Try [the Sunsphere in a distant copy](http://localhost:5173/experiments/block-streaming/?infinity&repeat&view=8589934345.875,-8589934509.625,160) or set `view=x,z,height` yourself. The URL accepts coordinates up to ±10 billion metres.

### Compare the Infinity block scheduler

Build the fork at [ebba80a2](https://github.com/tomvonclef/babylon-lite-infinity/commit/ebba80a2a78bc48cec45567ecc965ab25c3c094e) or a revision containing that change. It keeps predicted downloads going when input arrives less often than frames, such as 60 Hz input on a 120 Hz display. Run the preparation steps above. Open [the city](http://localhost:5173/experiments/block-streaming/?infinity&scheduler) or [the four-copy corner](http://localhost:5173/experiments/block-streaming/?infinity&scheduler&repeat&view=-512,-640,160). Remove `&scheduler` for the default window in a fresh session. Both use the same geometry, texture resolution, visibility tests and terrain.

The [adapter](../../experiments/block-streaming/engine-window.js) sends the projected ground bounds to Infinity once per frame. It limits reservations to 24 placements, prepares up to three sources and stages up to six hidden placements at a time. The engine favors visible blocks, then a 16 m warm band and up to five predicted arrivals. Staged and resident blocks can stay up to 56 m beyond the view and don't count toward those five. After submitting the scene the preview confirms the frame. Use `&noPredict` to disable prediction. The loading count includes reservations waiting for an available slot.

The [request limits](../../experiments/block-streaming/stream-limits.js) allow six simultaneous startup geometry reads and six for detail refinement across the session. Refinement reads ask the browser for low priority, because browsers open at most six connections to an HTTP/1.1 server and blocks still missing should get the next free one. This pilot requires uncompressed HTTP 206 ranges with a known length up to 4 MiB each. HTTP errors keep their status, so MeshLoD retries only the ones that can recover. A 60 second network deadline starts at dispatch. The scheduler requests 128 KiB initially, or up to 2 MiB for fully pinned exact or single-page parts. For the 343 parts in this release, a scan of file headers predicts 431 startup range requests instead of 686 if each part loads once, with no extra geometry bytes. Up to four files of a block load at once: the geometry and material of each part, then the plants. If one fails, the adapter cancels the others and waits for them to settle before freeing partial results. The default window still loads one file at a time.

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

The [default scheduler](../../experiments/block-streaming/window.js) loads blocks within the projected ground view first, then blocks under 192 m from the target. It keeps warm blocks for another 56 m when space allows. The full city uses a [spatial index](../../experiments/block-streaming/city.js) of 128 m cells to find nearby blocks. The camera narrows its field of view to keep the projected half-width within 256 m.

While travelling, both modes look one second ahead, up to 256 m. The scheduler checks the path swept by the projected view and preloads up to three extra blocks in order of arrival. Adaptive scheduling allows up to five along a diagonal where a new row and column can enter together. One speculative download runs at a time unless a second block will enter during the first quarter of the sweep and frames are healthy. Turning back cancels obsolete work. Clicks and long jumps reset the estimate. Append `&noPredict` to switch prediction off.

Up to two distinct source blocks can load at once. When two placements share a download, a third placement can use the other slot for a different source. Infinity reserves this extra slot for blocks in view so an offscreen preload cannot expand a batch at their expense. The loading counter counts placements, including cancelled work until it settles. Downloads time out after 60 seconds and can be retried. A fatal renderer error stops navigation, cancels pending requests and releases resident placements. Lite uses the original GLB hierarchy for one placement and clones its nodes for others, sharing GPU geometry and materials. The original stays hidden and available for reuse if its placement leaves first. This bounds block count, while actual bytes depend on local complexity and GPU retirement timing.

Both previews [pace new requests](../../experiments/block-streaming/pacing.js) for a 60 Hz display. A frame interval above 22 ms or a CPU render call above 12 ms reduces concurrency to one until eight consecutive healthy frames pass. Work already in flight continues. A visible block can still use the second slot when the first request is offscreen. In this recovery period Infinity also spreads new block texture uploads across frames with a 2 MiB allowance. A single larger texture can go first to ensure progress. MeshLoD still manages its own geometry pages. Append `&noAdapt` to compare with fixed concurrency and unrestricted texture uploads. The memory limit applies in either case.

During each Infinity load the engine checks elapsed time before decoding each pinned geometry page. After 4 ms it lets the browser run other work. Metadata parsing and a single page can each take longer. The preview requests compressed texture sheets with `?gzip` so Vite can identify the HTTP encoding and the browser can decompress the response outside the rendering thread. Other servers can still serve the raw file. Direct downloads and geometry range requests are unchanged.

Infinity registers each placement's parts together. Copies share each part's MeshLoD asset, material, texture and page cache capped at the manifest's `total`. They also share the source plant data, with separate transforms for reflected plants. The panel counts registered parts and plants per placement. It reads triangle and resident page totals once per shared asset. Trees use the viewer's distant crowns and shrubs use their detailed shapes. Shared instance buffers are repacked only when plants enter or leave. Both previews omit navigation and collisions.

Infinity projects each part's bounds through the tilted camera, including roofs and overhangs. GPU detail selection starts 24 m before the part enters view. Hidden parts stay loaded and keep their budget reservation until the block leaves the window.

An 8 m terrain grid covers the city and extends 512 m past its edges. It sits beneath the detailed ground so a jump, a missing survey block or a tight budget still shows land. In repeat mode 16 patches of 512 m follow the same reflections as the detailed blocks. Only nearby patches draw. Try `?infinity&repeat&budget=1` to see the fallback alone. Buildings and street detail still need their own blocks.

**Reserved** shows the shared Infinity streaming budget. Set it in MiB with `?infinity&budget=512` (the default). Each pending or resident source reserves its full GPU geometry cache and daytime texture bytes once. Each placement adds an [estimate](../../experiments/block-streaming/budget.js) for draw, selection and plant buffers. A pending copy reserves space during loading. If cancelled before the renderer starts building it, the copy returns its share when cleanup finishes. MeshLoD can grow its draw buffers as soon as a build starts. Until the last copy leaves, the budget covers the peak number of copies that were resident or being built at once. If a visible block was excluded, the scheduler checks the budget again after releasing the last copy of a multi-placement batch. A smaller group can then load without another camera move. Driver overhead, render targets and resources awaiting GPU retirement can raise actual memory usage above the estimate. A tight budget can exclude blocks in view. The panel reports how many, and moving or raising the budget can bring them back.

Plant instance reservations allow for buffer growth. Those buffers retain their peak capacity for reuse. The shared plant shapes, leaf texture and fallback terrain stay outside the per-block budget. The terrain takes about 11 MiB in the full city and 7 MiB in repeat mode.

Expand **Performance** to see the last 120 frame intervals, their 95th percentile and the slowest frame. The graph guides mark 16.7 and 33.3 ms. **Last block load** measures the latest successful request from its start until the block is ready to display. Higher-detail pages can arrive later. The counters track explicit allocations and destruction through the GPU device after startup. Texture size estimates include mip levels, compression block padding, array layers and samples. Depth formats use nominal sizes. Missing instrumentation or an unknown live format gives a dash for unavailable bytes. Driver overhead, swap-chain images and pre-existing allocations are outside these totals.

**Retirements** counts outstanding engine cleanup callbacks, including page holds. One callback may release several resources or none. Their allocations remain in the live totals until destruction. The benchmark and stall logs show draw and thin-instance buffers as subsets of buffer bytes. `retainedCopyBytes` estimates the share of the reservation held for unused peak placement capacity. Neither the subsets nor reservations should be added to the tracked total.

**Save stalls** downloads `knox3d-stalls.json` with the session count and latest 120 foreground intervals over 33 ms. Each event records the camera, time spent moving and rendering on the CPU, callback delay, overlapping browser long tasks when available, completed loads, pending and missing blocks, pacing and tracked GPU memory changes. Timestamps are milliseconds since the page's time origin. A tab switch resets the interval clock.

Use these signals together. A high `renderMs` means the previous render call took time on the main thread, including any wait inside WebGPU. A large `queueDrainMs` means the GPU queue completion callback took time to arrive **after** the slow interval. This includes browser scheduling delay and cannot isolate GPU execution time. The preview probes at most once per 250 ms and never waits to draw. A missing, throttled or unfinished measurement is `null`. Long tasks may also arrive after export.

### Check the experiment

The window and terrain tests compare source coordinates and fallback heights along reflected edges, including distant copies. They also check that tall roofs and overhangs stay in view.

The [diagnostics test](../../test/streamDiagnostics.test.js) uses whole-millisecond timestamps to verify that an interval of exactly 33 ms is excluded from the stall report and a 67 ms interval is recorded.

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
