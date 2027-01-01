import assert from 'node:assert/strict';
import test from 'node:test';
import { faultsIn, readBlock } from '../tools/bakeCheck.js';
import { Glb } from '../tools/glb.js';

function makeGlb({ withBaseColor = true, withNight = false, withUv = true, rootTranslation = [10, 0, -20] } = {}) {
  const glb = new Glb();
  const pos = new Float32Array([0, 0, 0, 2, 0, 0, 0, 2, 0]);
  const nor = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]);
  const uv = withUv ? new Float32Array([0, 0, 1, 0, 0, 1]) : undefined;
  const idx = new Uint16Array([0, 1, 2]);
  const pbr = { baseColorFactor: [1, 1, 1, 1] };
  if (withBaseColor) {
    const tex = glb.texture(new Uint8Array([1, 2, 3, 4]), 'image/png', 'day');
    pbr.baseColorTexture = { index: tex };
  }
  const mat = { pbrMetallicRoughness: pbr, extras: { nightEmissiveStrength: 4, nightEmissiveFactor: [0.5, 0.25, 0] } };
  if (withNight) {
    const night = glb.texture(new Uint8Array([5, 6, 7, 8]), 'image/png', 'night');
    mat.emissiveTexture = { index: night };
  }
  const material = glb.material(mat);
  const mesh = glb.mesh('test_landmark', [{ position: pos, normal: nor, uv, index: idx, material }]);
  const root = glb.node({ name: 'root', translation: rootTranslation });
  glb.node({ name: 'test_landmark', mesh }, root);
  return glb.done();
}

function stubImageGlobals(t, pixelsByLength) {
  const prevBitmap = globalThis.createImageBitmap;
  const prevCanvas = globalThis.OffscreenCanvas;
  t.after(() => {
    if (prevBitmap === undefined) delete globalThis.createImageBitmap;
    else globalThis.createImageBitmap = prevBitmap;
    if (prevCanvas === undefined) delete globalThis.OffscreenCanvas;
    else globalThis.OffscreenCanvas = prevCanvas;
  });
  globalThis.createImageBitmap = async blob => {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return { width: 2, height: 2, firstByte: bytes[0] };
  };
  globalThis.OffscreenCanvas = class {
    constructor(width, height) { this.width = width; this.height = height; }
    getContext() {
      let drawn = null;
      return {
        drawImage(img) { drawn = img; },
        getImageData: () => ({
          data: pixelsByLength.get(drawn.firstByte) ?? new Uint8ClampedArray(this.width * this.height * 4),
        }),
      };
    }
  };
}

test('readBlock skips primitives without baseColorTexture or TEXCOORD_0 without crashing', async t => {
  stubImageGlobals(t, new Map());
  const noBase = await readBlock(makeGlb({ withBaseColor: false }));
  assert.equal(noBase.size, 0);
  const noUv = await readBlock(makeGlb({ withUv: false }));
  assert.equal(noUv.size, 0);
});

test('readBlock extracts textured triangles, root translation, and night metadata', async t => {
  const dayPx = new Uint8ClampedArray(16).fill(180);
  const nightPx = new Uint8ClampedArray(16).fill(90);
  stubImageGlobals(t, new Map([[1, dayPx], [5, nightPx]]));

  const withFactor = await readBlock(makeGlb({ withBaseColor: true, withNight: false, rootTranslation: [10, 5, -20] }));
  assert.ok(withFactor.has('test_landmark'));
  const entries = [...withFactor.get('test_landmark').values()].flat();
  assert.equal(entries.length, 1);
  assert.deepEqual(entries[0].corners[0].p, [10, 5, -20]);
  assert.equal(entries[0].look.day.width, 2);
  assert.equal(entries[0].look.day.data, dayPx);
  assert.equal(entries[0].look.night, null);
  assert.equal(entries[0].look.strength, 4);
  assert.deepEqual(entries[0].look.even, [0.5, 0.25, 0]);

  const withNight = await readBlock(makeGlb({ withBaseColor: true, withNight: true }));
  const nightEntry = [...withNight.get('test_landmark').values()].flat()[0];
  assert.equal(nightEntry.look.night.data, nightPx);
  assert.equal(nightEntry.look.even, null);
});

test('faultsIn filters out leftOut murals, small deltas, and relative matches', () => {
  const rows = [
    { name: 'ok_small', off: 0.01, city: 0.02, block: 0.01, leftOut: false },
    { name: 'ok_ratio', off: 0.2, city: 0.6, block: 0.5, leftOut: false },
    { name: 'mural', off: 0.5, city: 0.5, block: 0, leftOut: true },
    { name: 'missing_light', off: 0.5, city: 0.5, block: 0.01, leftOut: false },
    { name: 'extra_light', off: 0.3, city: 0.01, block: 0.31, leftOut: false },
  ];
  assert.deepEqual(faultsIn(rows).map(r => r.name), ['missing_light', 'extra_light']);
});
