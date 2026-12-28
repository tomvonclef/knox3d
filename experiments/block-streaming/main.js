import {
  addToScene, createDirectionalLight, createEngine, createFreeCamera, createHemisphericLight,
  createSceneContext, loadGltf, onEngineDeviceLost, onEngineGpuError, registerScene,
  removeFromScene, renderFrame, resizeEngine, setMeshVisible, whenSceneBuildsComplete,
} from '@babylonjs/lite';
import blocks from '../../tools/blocks.json';
import { blockWindow, column, downtown, NORTH, row, SIDE, SIZE, WEST } from './window.js';

const canvas = document.querySelector('canvas');
const panel = document.querySelector('#problem');
const mode = document.querySelector('#mode');
const repeat = new URLSearchParams(location.search).has('repeat');
if (repeat) {
  mode.href = location.pathname;
  mode.textContent = 'Repeating grid · Return to city';
}
let stopped = false;
function fail(error) {
  stopped = true;
  panel.hidden = false;
  panel.textContent = error.message || String(error);
  console.error(error);
}

async function run() {
  if (!navigator.gpu) throw new Error('Open this preview in a WebGPU browser on localhost or HTTPS.');
  const engine = await createEngine(canvas, { msaaSamples: 1, maxDevicePixelRatio: 1.5 });
  onEngineDeviceLost(engine, fail);
  onEngineGpuError(engine, fail);
  resizeEngine(engine);
  const scene = createSceneContext(engine);
  scene.clearColor = { r: .58, g: .72, b: .78, a: 1 };
  const camera = createFreeCamera({ x: 0, y: 180, z: 110 }, { x: 0, y: 30, z: 0 });
  camera.nearPlane = 1;
  camera.farPlane = 1000;
  camera.fov = .75;
  scene.camera = camera;
  addToScene(scene, createHemisphericLight([0, 1, 0], 1.2));
  addToScene(scene, createDirectionalLight([.55, -1, .35], 1.65));
  await registerScene(scene);

  // Only the navigation coordinates grow. The camera and GLB roots move
  // together into a new local frame whenever we cross a block boundary.
  let x, z, originX, originZ, height = 160;
  const lookup = downtown(blocks, repeat);
  const stream = blockWindow(lookup, async (tile, signal) => {
    const response = await fetch('/out/block-streaming/' + tile.name + '.glb', { signal });
    if (!response.ok) throw new Error(tile.id + ' · HTTP ' + response.status);
    const bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    const model = await loadGltf(engine, bytes);
    const place = () => model.entities[0].position.set(tile.dx - originX, 0, tile.dz - originZ);
    const dispose = () => removeFromScene(scene, model);
    try {
      // Don't display a partial block in a frame that may already have moved.
      setMeshVisible(model.entities[0], false);
      addToScene(scene, model);
      await whenSceneBuildsComplete(scene);
      place();
      if (!signal.aborted) setMeshVisible(model.entities[0], true);
      return { place, dispose };
    } catch (error) {
      dispose();
      throw error;
    }
  });

  function move(east, south) {
    const clamp = (value, start) => repeat ? value : Math.max(start, Math.min(start + SIDE * SIZE - .01, value));
    x = clamp(east, WEST);
    z = clamp(south, NORTH);
    const shifted = originX !== WEST + column(x) * SIZE || originZ !== NORTH + row(z) * SIZE;
    originX = WEST + column(x) * SIZE;
    originZ = NORTH + row(z) * SIZE;
    stream.move(x, z);
    if (shifted) for (const { asset } of stream.active.values()) asset.place();
  }

  const buttons = new Map();
  for (const { id, name, box } of blocks) {
    const button = document.createElement('button');
    button.title = name.slice(3).replaceAll('-', ' ');
    button.textContent = id;
    button.onclick = () => id === 'b3' ? move(-246, 82) : move(box[0] + SIZE / 2, box[1] + SIZE / 2);
    document.querySelector('#grid').append(button);
    buttons.set(id, button);
  }
  buttons.get('b3').click();

  const keys = new Set();
  window.addEventListener('keydown', e => keys.add(e.key.toLowerCase()));
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());
  canvas.onpointerdown = e => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = e => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      const scale = height / canvas.clientHeight;
      move(x - e.movementX * scale, z - e.movementY * scale * 1.25);
    }
  };
  canvas.onwheel = e => {
    e.preventDefault();
    height = Math.max(65, Math.min(240, height * Math.exp(e.deltaY * .001)));
  };

  const stats = document.querySelector('#stats'), coords = document.querySelector('#location');
  const { active, pending, failed, stats: counts } = stream;
  function display() {
    const states = new Map();
    for (const { tile } of active.values()) states.set(tile.id, 'ready');
    for (const { tile } of pending.values()) states.set(tile.id, 'loading');
    const current = lookup(column(x), row(z));
    for (const [id, button] of buttons) {
      button.dataset.state = states.get(id) || '';
      button.setAttribute('aria-current', id === current.id);
    }
    stats.textContent = `${active.size} resident · ${pending.size} loading\n${counts.loaded} loaded · ${counts.released} released`;
    coords.textContent = `${scene.meshes.length} meshes · ${current.id.toUpperCase()}\nX ${Math.round(x)} m   Z ${Math.round(z)} m`;
    panel.hidden = !failed.size;
    if (!failed.size) panel.replaceChildren();
    if (failed.size && !panel.childElementCount) {
      panel.textContent = failed.values().next().value.message;
      const button = document.createElement('button');
      button.textContent = 'Retry';
      button.onclick = () => { panel.replaceChildren(); stream.retry(); };
      panel.append(button);
    }
  }

  let last = performance.now(), shown = -Infinity;
  function frame(now) {
    if (stopped) return;
    const dt = Math.min(100, now - last);
    last = now;
    const dx = keys.has('d') - keys.has('a'), dz = keys.has('s') - keys.has('w');
    if (dx || dz) move(x + dx * dt * .15, z + dz * dt * .15);
    const u = x - originX, v = z - originZ;
    camera.position.set(u, 30 + height, v + height * .7);
    camera.target.set(u, 30, v);
    resizeEngine(engine);
    try { renderFrame(engine, dt); } catch (error) { return fail(error); }
    if (now - shown > 125) { display(); shown = now; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
run().catch(fail);
