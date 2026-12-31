// Fine patterns must reach the converted city: baked with enough pixels, or marked so that a game can draw them. See src/brick.js.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Document } from '@gltf-transform/core';
import sharp from 'sharp';
import { brickMap, filesOf } from '../src/blockTextures.js';
import { brickShare, COURSES, FACADE, kindList, markPiece, MOST_KINDS, SIDING } from '../src/brick.js';
import { BRICK_WGSL, brickPlugin, DRAWN, packKinds } from '../src/brickPlugin.js';
import { WALL } from '../src/facade.js';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { collectParts, writeBrick } from '../tools/city/convert.mjs';
import { pixelsPerMeter } from '../tools/density.js';
import { landmarkMeshes } from '../tools/level.js';

// The patterns of src/common.js without brick: meters from one row, seam or square to the next
const ROWS = { 1: .9, 2: .105, 3: .42, 4: 1.2, 6: 1.2, 8: .5, 13: .62, 15: 1.25, 18: .44, 19: .52, 20: 2.44, 33: .076 };
// Speckle, stains and wear, which have no rows to lose. 9 and 25 are numbers that no shader paints.
const GRAIN = [0, 5, 7, 9, 14, 25, 29, 30, 32, 34, 35, 36, 41, 42, 45, 46, 47, 48];
// Too fine for the pictures, and not marked. Don't add any: list the pattern in src/brick.js and draw it in src/brickPlugin.js.
// 33 is the wood tiles of the courtyard at Regas Square, which its own shader paints.
const LOST = [33];

test('every fine pattern on a landmark is baked sharply enough or marked for games to draw', async () => {
  const { meshes } = await landmarkMeshes(), density = Math.min(...BLOCKS.map(b => b.density ?? 16)), pixels = pixelsPerMeter('prop', density), area = new Map();
  for (const m of meshes) {
    const kind = m.geometry.attributes.aM; if (!kind) continue;
    for (let i = 0; i < kind.count; i += 3) { const p = Math.round(kind.getW(i)); area.set(p, m.name || m.parent?.name || 'a mesh without a name'); }
  }
  assert.ok(area.size > 20);
  for (const [p, name] of area) {
    if (GRAIN.includes(p) || COURSES[p]) continue;
    assert.ok(ROWS[p], `pattern ${p} on ${name} is new: add its rows to src/brick.js if it is fine, or say here how far apart they are`);
    assert.ok(ROWS[p] * pixels >= 2 || LOST.includes(p), `pattern ${p} on ${name} gets ${(ROWS[p] * pixels).toFixed(1)} pixels a row: at least 2 are needed to show it. Mark it in src/brick.js`);
  }
  for (const [p, row] of Object.entries(COURSES)) assert.ok(row * pixels < 2, `pattern ${p} no longer needs a map`);
  for (const p of LOST) assert.ok(area.has(p) && !COURSES[p], `take ${p} out of LOST`);
});

test('the walls that facade.js paints dim their brick and boards, and only those, when the export asks', () => {
  assert.ok(pixelsPerMeter('building', 16) * COURSES[FACADE] < 2);
  assert.equal([...WALL.matchAll(/u\/\.215,v\/([.\d]+)/g)][0][1] * 1, COURSES[FACADE]);
  assert.equal(+WALL.match(/fract\(v\/([.\d]+)\); w\*=1\.-\.3\*lap/)[1], COURSES[SIDING]);
  assert.equal(WALL.split('uDimBrick').length, 3);
  assert.match(WALL, /if\(br\)\{[^]*?w\*=1\.-\.5\*uDimBrick; \}[^]*?else if/);
});

test('surfaces keep the sharpness that they had', () => {
  assert.deepEqual([['prop'], ['deck'], ['building', { style: 1 }], ['building', { style: 1, side: 1 }], ['building', { style: 1, side: 2 }], ['building', { style: 20 }], ['building', { style: 0, glass: 1 }], ['building', { style: 0, side: 2, glass: 1 }]]
    .map(([kind, wall]) => +pixelsPerMeter(kind, 8, wall).toFixed(2)), [6.4, 16, 8, 6, 2.88, 3.36, 24, 2.88]);
});

test('the share of brick comes from how much a pixel darkens', () => {
  const srgb = v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)), pixel = (...c) => c.map(srgb);
  const brick = [.3, .1, .07], glass = [.05, .07, .09], mix = (k, dim) => pixel(...brick.map((v, i) => v * dim * k + glass[i] * (1 - k)));
  for (const k of [0, .25, .5, 1]) {
    const lit = k * .47 / (k * .47 + (1 - k) * .21); // the part of the light that comes off the brick
    assert.ok(Math.abs(brickShare(mix(k, 1), mix(k, .5), 0) - lit) < .03, `${k}`);
  }
  assert.equal(brickShare([0, 0, 0], [0, 0, 0], 0), 0);
});

test('a piece of brick keeps to its own place, and its edge doesn’t fade', () => {
  const map = { width: 16, height: 8, data: new Uint8Array(128) }, list = kindList();
  // 3 pixels of padding round a wall of 10 x 6, with a window in the middle
  const wall = (x, y) => (x < 5 || x >= 15 || y < 3 || y >= 9 ? -1 : x >= 9 && x < 11 ? 0 : 1);
  markPiece(map, { x: 2, y: 0, w: 16, h: 12 }, wall, () => list.slot(16));
  const row = j => Array.from(map.data.subarray(j * 16, j * 16 + 10));
  assert.deepEqual(row(3), [0, 31, 31, 31, 24, 24, 31, 31, 31, 0]);
  assert.deepEqual(row(0).slice(2, 4), [31, 31]);
  assert.ok(map.data.subarray(6 * 16).every(v => !v));
  markPiece(map, { x: 20, y: 0, w: 8, h: 8 }, () => .1, () => assert.fail('hardly any brick'));
});

test('a sheet lists each kind once, and only so many', () => {
  const { kinds, slot } = kindList();
  assert.deepEqual([slot(16), slot(31, .66), slot(16), slot(31, .6605), slot(31, 1)], [1, 2, 1, 2, 3]);
  for (let i = 0; i < 40; i++) assert.ok(slot(24, i / 10) <= MOST_KINDS);
  assert.equal(kinds.length, MOST_KINDS);
});

test('every kind of brick that the export marks is drawn up close', () => {
  assert.deepEqual([...DRAWN].sort((a, b) => a - b), Object.keys(COURSES).map(Number).sort((a, b) => a - b));
  assert.equal(BRICK_WGSL.split('{').length, BRICK_WGSL.split('}').length);
});

test('a kind keeps its pattern and its turn in one number', () => {
  const packed = packKinds([[16, 0], [24, .422], [64, -1.153], [31, 2 * Math.PI]]), turnOf = value => (value % 1) / .999 * 2 * Math.PI;
  assert.equal(packed.length, MOST_KINDS + 1);
  assert.deepEqual(Array.from(packed, Math.trunc).slice(0, 5), [16, 24, 64, 31, 0]);
  assert.ok(Math.abs(turnOf(packed[1]) - .422) < 1e-4);
  assert.ok(Math.abs(turnOf(packed[2]) - (2 * Math.PI - 1.153)) < 1e-4);
});

test('the plugin hands its kinds and its map to the material, and every wall shares one shader', () => {
  const map = {}, plugin = brickPlugin(map, [[16, 0], [23, 0], [24, 0], [31, 0], [40, 0]]), data = new Float32Array(24), bound = [], fields = plugin.getUniforms().ubo.map(({ name }) => name);
  plugin.writeUbo(data, new Map(fields.map((name, i) => [name, 32 + i * 16]))); // bytes
  assert.deepEqual(Array.from(data.subarray(8, 14)), [16, 23, 24, 31, 40, 0]);
  plugin.bindTextures(bound); assert.equal(bound[0].texture, map);
  const code = JSON.stringify(plugin.getCustomCode('fragment'));
  assert.equal(code, JSON.stringify(brickPlugin({}, [[64, 0]]).getCustomCode('fragment')));
  for (const name of fields) assert.ok(code.includes(`material.${name}`));
  assert.equal(plugin.getCustomCode('vertex'), null);
});

// A sheet of 32 pixels, half of it brick, as the exporter writes it
async function sheetWithBrick(kinds, name = 'house') {
  const doc = new Document(), buffer = doc.createBuffer(), gray = (side, value) => sharp(Buffer.from(Uint8Array.from({ length: side * side }, value)), { raw: { width: side, height: side, channels: 1 } }).png().toBuffer();
  const attribute = (type, values) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(new Float32Array(values));
  const material = doc.createMaterial('b_sheet0').setBaseColorTexture(doc.createTexture('b_sheet0_color').setImage(await gray(32, (_, i) => i % 200)).setMimeType('image/png')).setExtras({ brickKinds: kinds });
  doc.createTexture('b_sheet0_brick').setImage(await gray(16, (_, i) => (i % 16 < 8 ? 31 : 0))).setMimeType('image/png');
  const shape = doc.createPrimitive().setMaterial(material).setAttribute('POSITION', attribute('VEC3', [0, 0, 0, 1, 0, 0, 0, 1, 0])).setAttribute('TEXCOORD_0', attribute('VEC2', [0, 0, 1, 0, 0, 1]));
  doc.createScene().addChild(doc.createNode(name).setMesh(doc.createMesh().addPrimitive(shape)));
  return doc;
}

test('the converter carries the map beside its sheet, and refuses one that doesn’t fit', async () => {
  const [part] = await collectParts(await sheetWithBrick([[16, 0]])), dir = await mkdtemp(join(tmpdir(), 'brick-'));
  try {
    const { brick } = await writeBrick(part.brick, join(dir, 'b-0'), { width: 32, height: 32 });
    assert.deepEqual(brick, { size: [16, 16], kinds: [[16, 0]] });
    const spots = gunzipSync(await readFile(join(dir, brickMap('b-0'))));
    assert.deepEqual([spots.length, spots[0], spots[7], spots[8]], [256, 31, 31, 0]);
    assert.deepEqual(filesOf({ parts: [{ file: 'b-0.mlod', albedo: 'b-0', sheet: [32, 32], brick }, { file: 'b-1.mlod', albedo: 'b-1.webp' }] }).brick, ['b-0-brick.gz.bin']);
    await assert.rejects(writeBrick(part.brick, join(dir, 'b-1'), { width: 64, height: 32 }), /must match/);
    await assert.rejects(writeBrick({ ...part.brick, kinds: [[99, 0]] }, join(dir, 'b-1'), { width: 32, height: 32 }), /not there/);
  } finally { await rm(dir, { recursive: true }); }
});

test('the Sunsphere gets no map from the walls that share its sheet', async () => {
  const [part] = await collectParts(await sheetWithBrick([[16, 0]], 'sunsphere'));
  assert.ok(part.landmark && !part.brick);
});

test('exports for other programs stay as they were', () => {
  assert.match(readFileSync(new URL('../tools/export.mjs', import.meta.url), 'utf8'), /bricks: \{ type: 'boolean', default: false \}/);
});
