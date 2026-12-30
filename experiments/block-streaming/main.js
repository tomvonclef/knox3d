import blocks from '../../tools/blocks.json';
import { MiB } from './budget.js';
import { cityIndex } from './city.js';
import { createGrid } from './grid.js';
import { createMetrics } from './metrics.js';
import { createPacing } from './pacing.js';
import { sharedBlocks } from './shared.js';
import { blockWindow, column, downtown, footprint, forecast, maySeePart, NORTH, row, SIDE, SIZE, TARGET, TILT, WEST } from './window.js';

const canvas = document.querySelector('canvas');
const panel = document.querySelector('#problem');
const mode = document.querySelector('#mode');
const params = new URLSearchParams(location.search);
const repeat = params.has('repeat'), infinity = params.has('infinity');
const scheduled = infinity && params.has('scheduler');
const currentEngine = document.querySelector(infinity ? '#infinity' : '#glb');
currentEngine.setAttribute('aria-current', 'page');
currentEngine.href = location.href;
const compare = document.querySelector(infinity ? '#glb' : '#infinity');
function route(lod, tiled) {
  const options = [];
  if (lod) options.push('infinity');
  if (lod && params.has('scheduler')) options.push('scheduler');
  if (tiled) options.push('repeat');
  if (params.has('noPredict')) options.push('noPredict');
  if (params.has('noAdapt')) options.push('noAdapt');
  if (params.has('budget')) options.push('budget=' + encodeURIComponent(params.get('budget')));
  return location.pathname + (options.length ? '?' + options.join('&') : '');
}
compare.href = route(!infinity, repeat);
mode.href = route(infinity, !repeat);
if (repeat) mode.textContent = 'Repeating grid · Return to city';
const session = new AbortController();
const listen = (target, event, handle) => target.addEventListener(event, handle, { signal: session.signal });
function fail(error) {
  if (session.signal.aborted) return;
  session.abort();
  document.querySelector('#grid').inert = true;
  panel.hidden = false;
  panel.textContent = error.message || String(error);
  console.error(error);
}

async function run() {
  if (!navigator.gpu) throw new Error('Open this preview in a WebGPU browser on localhost or HTTPS.');
  // Keep the optional local build out of the GLB dependency graph.
  const moduleURL = '/out/block-streaming-infinity/infinity.js';
  const lite = infinity ? await import(/* @vite-ignore */ moduleURL).catch(cause => {
    throw new Error('Infinity unavailable. Run npm run prepare:infinity with the fork path and reload.', { cause });
  }) : await import('@babylonjs/lite');
  const {
    addToScene, createDirectionalLight, createEngine, createFreeCamera, createHemisphericLight,
    createSceneContext, loadGltf, onEngineDeviceLost, onEngineGpuError, registerScene,
    removeFromScene, renderFrame, resizeEngine, setMeshVisible, whenSceneBuildsComplete,
  } = lite;
  const engine = await createEngine(canvas, {
    msaaSamples: 1, maxDevicePixelRatio: 1.5,
    useHighPrecisionMatrix: infinity, useFloatingOrigin: infinity,
  });
  const metrics = createMetrics(engine, sample);
  const pacing = scheduled || params.has('noAdapt') ? null : createPacing();
  const bench = params.has('benchmark') ? {} : null;
  onEngineDeviceLost(engine, fail);
  onEngineGpuError(engine, fail);
  resizeEngine(engine);
  session.signal.addEventListener('abort', lite.enableSurfaceResizeObserver(engine));
  const scene = createSceneContext(engine);
  scene.clearColor = { r: .58, g: .72, b: .78, a: 1 };
  const camera = createFreeCamera({ x: 0, y: 180, z: 110 }, { x: 0, y: 30, z: 0 });
  camera.nearPlane = 1;
  camera.farPlane = 1000;
  scene.camera = camera;
  addToScene(scene, createHemisphericLight([0, 1, 0], 1.2));
  addToScene(scene, createDirectionalLight([.55, -1, .35], 1.65));
  const city = infinity && await lite.cityLoader(engine, scene, session.signal, repeat, pacing);
  if (session.signal.aborted) return;
  if (repeat) await lite.enableMirroredMeshes(scene);
  await registerScene(scene);
  if (session.signal.aborted) return;

  // Only GLB shifts its camera and roots by hand. Infinity keeps absolute
  // positions and subtracts the eye in double precision before GPU upload.
  let x, z, originX = 0, originZ = 0, height = 160, projection;
  const index = city && !repeat ? cityIndex(city.tiles) : null;
  const downtownTiles = city ? blocks.map(block => {
    const tile = city.tiles.find(t => t.id === block.id);
    if (!tile) throw new Error('Missing downtown block ' + block.id);
    return { ...block, ...tile };
  }) : blocks;
  const lookup = index || downtown(downtownTiles, repeat);
  const [west, north, east, south] = index?.bounds || [WEST, NORTH, WEST + SIDE * SIZE, NORTH + SIDE * SIZE];
  const budget = Number(params.get('budget') ?? 512);
  if (infinity && (!Number.isSafeInteger(budget) || budget < 1 || budget > 8192)) {
    throw new Error('Choose a streaming budget between 1 and 8192 MiB.');
  }
  async function prepareGlb(tile, signal) {
    const response = await fetch('/out/block-streaming/' + tile.name + '.glb', { signal });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    const model = await loadGltf(engine, bytes);
    const root = model.entities[0];
    root.scaling.set(tile.sx, 1, tile.sz);
    async function attach(entity, node) {
      setMeshVisible(node, false);
      try {
        addToScene(scene, entity);
        await whenSceneBuildsComplete(scene);
      } catch (error) {
        removeFromScene(scene, entity);
        throw error;
      }
    }
    // Keep the original available for cloning until the last copy leaves.
    // It also serves as the first placement and can be reused after eviction.
    let inUse = false;
    await attach(model, root);
    return { instantiate, dispose: () => removeFromScene(scene, model) };

    async function instantiate(copy) {
      const node = inUse ? lite.cloneTransformNode(root) : root;
      node.scaling.set(copy.sx, 1, copy.sz);
      if (node === root) inUse = true;
      else await attach(node, node);
      setMeshVisible(node, true);
      return {
        place: (ox, oz) => node.position.set(copy.dx - ox, 0, copy.dz - oz),
        dispose() {
          if (node !== root) return removeFromScene(scene, node);
          setMeshVisible(root, false);
          inUse = false;
        },
      };
    }
  }
  const predict = !params.has('noPredict');
  function loaded(elapsed, id) {
    metrics.loaded(elapsed, id);
    bench?.onLoad?.(elapsed);
  }
  if (scheduled && !lite.engineWindow) throw new Error('Rebuild the preview with the Infinity block scheduler first.');
  if (bench && city) {
    const prepare = city.prepare;
    city.prepare = async (...args) => {
      const start = performance.now();
      const source = await prepare(...args);
      bench.onPrepare?.(performance.now() - start);
      return source;
    };
  }
  const load = !scheduled && sharedBlocks(city ? city.prepare : prepareGlb);
  async function loadPlacement(tile, signal, onInstantiate) {
    const start = performance.now();
    const asset = await load(tile, AbortSignal.any([signal, AbortSignal.timeout(60000)]), onInstantiate);
    if (!signal.aborted) {
      try { asset.place(originX, originZ); }
      catch (error) { asset.dispose(); throw error; }
      loaded(performance.now() - start, tile.id);
    }
    return asset;
  }
  const stream = scheduled ? lite.engineWindow(engine, city, lookup, budget * MiB, predict, !params.has('noAdapt'), loaded)
    : blockWindow(lookup, loadPlacement, infinity ? budget * MiB : Infinity, pacing);
  session.signal.addEventListener('abort', stream.stop);

  // Reading layout after the HUD changes forces a synchronous reflow.
  let aspect = canvas.clientWidth / canvas.clientHeight;
  let lastMove = -Infinity, predicting = false, moveMs = 0;
  function move(nextX, nextZ, now) {
    const start = performance.now();
    const clamp = (value, low, high) => repeat ? value : Math.max(low, Math.min(high - .01, value));
    const u = clamp(nextX, west, east), v = clamp(nextZ, north, south);
    // Keep velocity on the input clock. The delay between rAF and callback
    // execution varies even when the camera is moving at a constant speed.
    const lead = !scheduled && predict && forecast(u - x, v - z, now - lastMove);
    predicting = !!lead;
    lastMove = now ?? -Infinity;
    x = u;
    z = v;
    const cellX = WEST + column(x) * SIZE, cellZ = NORTH + row(z) * SIZE;
    projection = footprint(height, aspect);
    camera.fov = projection.fov;
    stream.move(x, z, projection, scheduled ? now === undefined : lead);
    if (city) city.terrain.update(cellX, cellZ);
    else if (originX !== cellX || originZ !== cellZ) {
      originX = cellX;
      originZ = cellZ;
      for (const { asset } of stream.active.values()) asset.place(originX, originZ);
    }
    moveMs += performance.now() - start;
  }

  const buttons = createGrid(index ? city.tiles : downtownTiles, index?.bounds,
    (id, x, z) => id === 'b3' ? move(-246, 82) : move(x, z));
  const view = params.get('view')?.split(',').map(Number);
  if (view?.length === 3 && view.every(n => Number.isFinite(n) && Math.abs(n) <= 1e10)) {
    height = Math.max(65, Math.min(240, view[2]));
    move(view[0], view[1]);
  } else buttons.get('b3').click();
  listen(compare, 'click', () => {
    const url = new URL(compare.href);
    url.searchParams.set('view', [x, z, height].join(','));
    compare.href = url;
  });

  const keys = new Set();
  listen(window, 'keydown', e => keys.add(e.key.toLowerCase()));
  listen(window, 'keyup', e => keys.delete(e.key.toLowerCase()));
  listen(window, 'blur', () => keys.clear());
  listen(window, 'resize', () => {
    aspect = canvas.clientWidth / canvas.clientHeight;
    move(x, z);
  });
  listen(canvas, 'pointerdown', e => canvas.setPointerCapture(e.pointerId));
  listen(canvas, 'pointermove', e => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      const scale = height / canvas.clientHeight;
      move(x - e.movementX * scale, z - e.movementY * scale * 1.25, e.timeStamp);
    }
  });
  listen(canvas, 'wheel', e => {
    e.preventDefault();
    height = Math.max(65, Math.min(240, height * Math.exp(e.deltaY * .001)));
    move(x, z);
  });

  const stats = document.querySelector('#stats'), coords = document.querySelector('#location');
  const { active, pending, failed, stats: counts } = stream;
  function sample() {
    return {
      x, z, height, moveMs, pending: pending.size, resident: active.size, failed: failed.size,
      loaded: counts.loaded, released: counts.released, pacing: pacing?.stats ?? stream.pacing ?? null,
      ...metrics.memory, retainedCopyBytes: counts.retainedCopyBytes,
      missingVisible: stream.missingVisible, deferredVisible: counts.deferred, reservedBytes: infinity ? counts.reservedBytes : null,
      budgetBytes: infinity ? counts.budgetBytes : null,
    };
  }
  if (bench) {
    // Give both loaders the new view at the same point in the next host frame.
    bench.move = (east, south, zoom = height, now) => { bench.input = { east, south, zoom, now }; };
    bench.sample = sample;
    bench.diagnostics = metrics.diagnostics;
    window.streamBench = bench;
  }
  listen(panel.querySelector('button'), 'click', stream.retry);
  function display() {
    const states = new Map();
    for (const { tile } of active.values()) states.set(tile.id, 'ready');
    for (const { tile } of pending.values()) if (!states.has(tile.id)) states.set(tile.id, 'loading');
    const current = index ? index.at(x, z) : lookup(column(x), row(z));
    for (const [id, button] of buttons) {
      const state = states.get(id) || '', selected = String(id === current?.id);
      if (button.dataset.state !== state) button.dataset.state = state;
      if (button.getAttribute('aria-current') !== selected) button.setAttribute('aria-current', selected);
    }
    stats.textContent = `${active.size} resident · ${pending.size} loading\n${counts.loaded} loaded · ${counts.released} released`;
    if (infinity) {
      metrics.budget(counts.reservedBytes, counts.budgetBytes);
      if (counts.deferred) stats.textContent += '\nDeferred in view: ' + counts.deferred;
    }
    let detail = `${scene.meshes.length} meshes`;
    if (infinity) {
      let parts = 0, pages = 0, triangles = 0, plants = 0;
      const seen = new Set();
      for (const { asset } of active.values()) {
        plants += asset.plants;
        for (const item of asset.loaded) {
          parts++;
          // Asset diagnostics already aggregate all placements in the batch.
          if (seen.has(item.asset)) continue;
          seen.add(item.asset);
          pages += item.asset.diagnostics.residentPageCount;
          triangles += item.asset.diagnostics.renderedTriangleCount;
        }
      }
      detail = `${Math.round(triangles / 1000)}k triangles\n${parts} parts · ${pages} pages\n${plants} plants`;
    }
    coords.textContent = `${detail} · ${current?.id.toUpperCase() || 'Survey gap'}\nX ${Math.round(x)} m   Z ${Math.round(z)} m`;
    panel.hidden = !failed.size;
    if (failed.size) panel.querySelector('span').textContent = scheduled
      ? 'Block placements that failed to load: ' + failed.size
      : failed.values().next().value;
  }

  let last = performance.now(), shown = -Infinity, previousRender = null;
  listen(document, 'visibilitychange', () => {
    last = performance.now();
    // A background tab may not get another frame before the request timeout.
    if (document.hidden) pacing?.resume();
  });
  function frame(now) {
    if (session.signal.aborted) return;
    metrics.frame(now);
    moveMs = 0;
    const interval = Math.max(0, now - last), dt = Math.min(100, interval);
    last = now;
    const dx = keys.has('d') - keys.has('a'), dz = keys.has('s') - keys.has('w');
    if (bench?.input) {
      const input = bench.input;
      bench.input = null;
      height = input.zoom;
      move(input.east, input.south, input.now);
    } else if (dx || dz) move(x + dx * dt * .15, z + dz * dt * .15, now);
    else if (predicting && now - lastMove > 200) move(x, z);
    const u = x - originX, v = z - originZ;
    camera.position.set(u, TARGET + height, v + height * TILT);
    camera.target.set(u, TARGET, v);
    if (scheduled) {
      const start = performance.now();
      try { stream.update(now, interval, previousRender); } catch (error) { return fail(error); }
      moveMs += performance.now() - start;
    }
    if (city) for (const { tile, asset } of active.values()) {
      for (const item of asset.loaded) item.instance.visible = maySeePart(item.asset.metadata, tile, projection, x, z);
    }
    resizeEngine(engine);
    const start = performance.now();
    try { renderFrame(engine, dt); } catch (error) { return fail(error); }
    const renderMs = performance.now() - start;
    previousRender = renderMs;
    stream.confirm?.();
    metrics.rendered(renderMs);
    if (!document.hidden) pacing?.frame(dt, renderMs);
    if (bench) bench.renderMs = renderMs;
    if (now - shown > 125) { display(); shown = now; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
run().catch(fail);
