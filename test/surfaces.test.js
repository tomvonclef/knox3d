// Fine patterns must reach the converted city: baked with enough pixels, or recorded so that a game can draw them with the shaders here.
// See src/surfaceRows.js, src/roadTable.js and tools/surfaces.mjs.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Document } from '@gltf-transform/core';
import sharp from 'sharp';
import { filesOf, liveMap, LIVE_SHADERS } from '../src/blockTextures.js';
import { propMat, SKY } from '../src/common.js';
import { GROUND_WGSL, groundPlugin, roadTexture } from '../src/groundPlugin.js';
import { OWN_PAINT } from '../src/ownPaint.js';
import { CORNER, packRoads, roadShapes, tableBytes } from '../src/roadTable.js';
import { liveTextures, surfacePlugin, surfaceWgsl } from '../src/surfacePlugin.js';
import { FACADE, facadeRow, fits, fitWall, markPiece, NUMBERS, PATTERN, patternRow, rowList, SPOT, usesOwn, wallAt } from '../src/surfaceRows.js';
import { collectParts, writeLive } from '../tools/city/convert.mjs';
import { pixelsPerMeter } from '../tools/density.js';
import { CALLERS, copiedSize, lentComponents, NAMES, RULES, sources } from '../tools/surfaces.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the shaders can still be translated for games', () => {
  const found = sources(); // throws where a rule no longer applies, or a pattern measures a pixel in a way that no rule covers
  assert.deepEqual(Object.keys(found).map(name => `${name}.wgsl`), LIVE_SHADERS);
  assert.ok(new Set(RULES.map(([part]) => part)).size > 4);
  for (const [name, { glsl, roots }] of Object.entries(found)) {
    assert.equal(glsl.split('{').length, glsl.split('}').length, name);
    for (const root of roots) assert.match(glsl, new RegExp(`(vec3|void) ${root}\\(`), `${name} lacks ${root}()`);
  }
  // Each compiles only what it draws
  assert.doesNotMatch(found.ground.glsl, /vec3 deck\(/);
  assert.doesNotMatch(found.deck.glsl, /vec3 ground\(/);
  assert.doesNotMatch(found.ground.glsl + found.deck.glsl, /void road\(/);
  for (const [name, { glsl }] of Object.entries(found)) assert.doesNotMatch(glsl, /\b(texture\w*|texelFetch)\(t[A-Z]\b/, `${name} reads a texture without a sampler`);
});

test('no shader does what browsers refuse although naga lets it pass', () => {
  assert.deepEqual(lentComponents('float f(vec2 w,inout float x){ return x; } void main(){ vec3 L; float a=f(w,L.b)+f(vec2(1.,2.),a); }'), ['f(w,L.b)']);
  for (const [name, { glsl }] of Object.entries(sources())) assert.deepEqual(lentComponents(glsl), [], name);
});

// In characters of GLSL with every function copied into each place that calls it, as GPU compilers do. On a Windows laptop the wall shader
// froze the game for 7 seconds when it was at 157,000. Before raising one of these, see "GPU compilers copy every function" in docs/architecture.md.
const LIMITS = { walls: 64000, landmarks: 106000, ground: 123000, deck: 12500, stadium: 10000, road: 66000 };

test('no shader grows so large that games freeze while it is prepared', () => {
  const twice = 'float f(vec2 p){ return p.x; } // f(p)\nvec3 g(vec3 c, float x){ for(;;){ c.x=f(c.xy)+f(c.yz); } return c; } void main(){ g(vec3(0.),1.); }';
  assert.equal(copiedSize(twice, 'let a = knox_g(b, 1.);'), '{ for(;;){ c.x=f(c.xy)+f(c.yz); } return c; }'.length + 2 * '{ return p.x; }'.length);
  const found = sources();
  assert.deepEqual(Object.keys(LIMITS), Object.keys(found));
  for (const [name, { glsl }] of Object.entries(found)) {
    const size = copiedSize(glsl, CALLERS[name]);
    assert.ok(size <= LIMITS[name], `${name} has grown to ${size}, past ${LIMITS[name]}`);
    assert.ok(size > LIMITS[name] * .7, `${name} has shrunk to ${size}. Lower its limit to keep it there`);
  }
});

test('patterns ask for no more noise than there is room for', () => {
  const [, room] = /vec3 need\[(\d+)\]; float got\[\1\];/.exec(SKY);
  for (const [name, { glsl }] of Object.entries(sources())) for (const [use, i] of glsl.replace(/vec3 need\[.*?; float got\[.*?;/, '').matchAll(/\b(?:need|got)\[(\d+)\]/g)) assert.ok(+i < +room, `${name}: ${use}`);
});

test('landmarks with colors of their own take them along', () => {
  const { landmarks, walls } = sources();
  OWN_PAINT.forEach((glsl, i) => {
    assert.equal(typeof glsl, 'string');
    assert.equal(OWN_PAINT.indexOf(glsl), i);
    assert.ok(landmarks.glsl.includes(`void own${i + 1}(){`));
  });
  assert.doesNotMatch(walls.glsl, /void own1\(/); // most sheets need none of them, and a GPU compiles this faster
  // The export finds a landmark by the code that its material holds
  const { ownPaint, paint, scaled } = propMat({ color: OWN_PAINT[1], scaled: { 13: [2, 3, 2] } }).userData;
  assert.deepEqual([ownPaint, paint, scaled], [OWN_PAINT[1], false, { 13: [2, 3, 2] }]);
  assert.equal(propMat().userData.paint, true);
  const row = own => patternRow({ kind: PATTERN, perPixel: 1, pattern: 0, color: [1, 1, 1], roughness: 1, metalness: 0, glow: 0, own, inverse: Array(16).fill(0) });
  assert.deepEqual([[row(0)], [row(0), row(3)]].map(rows => usesOwn(Float32Array.from(rows.flat()))), [false, true]);
});

test('surfaces keep the sharpness that they had', () => {
  assert.deepEqual([['prop'], ['deck'], ['building', { style: 1 }], ['building', { style: 1, side: 1 }], ['building', { style: 1, side: 2 }], ['building', { style: 20 }], ['building', { style: 0, glass: 1 }], ['building', { style: 0, side: 2, glass: 1 }]]
    .map(([kind, wall]) => +pixelsPerMeter(kind, 8, wall).toFixed(2)), [6.4, 16, 8, 6, 2.88, 3.36, 24, 2.88]);
});

test('a wall’s meters follow from the place, and one that bends is refused', () => {
  const places = [[10, 2, 5], [16, 2, 13], [10, 8, 5]], along = [[1, 0], [11, 0], [1, 6]], fit = fitWall(places, along);
  assert.ok(fits(fit, places, along));
  const [u, v] = wallAt(fit, [13, 5, 9]);
  assert.ok(Math.abs(u - 6) < 1e-6 && Math.abs(v - 3) < 1e-6);
  assert.ok(!fits(fit, [[13, 5, 9]], [[7, 3]]));
  assert.equal(fitWall([[0, 0, 0], [1, 0, 0], [2, 0, 0]], along), null);
  const row = facadeRow({ perPixel: .125, color: [.1, .2, .3], style: [1, 2, 3, 4], length: 20, height: 9, fit });
  assert.deepEqual([row.length, row[0]], [NUMBERS, FACADE]);
});

test('a sheet lists each surface once, and a piece keeps to its own place', () => {
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], row = pattern => patternRow({ kind: PATTERN, perPixel: .15, pattern, color: [.3, .1, .1], roughness: .9, metalness: 0, glow: 0, inverse: identity });
  const { number, rows } = rowList();
  assert.deepEqual([number(row(16)), number(row(24)), number(row(16))], [1, 2, 1]);
  assert.deepEqual([rows.length, rows[0].length], [2, NUMBERS]);
  assert.throws(() => number(row(NaN)), /Not a row/);
  const map = { width: 16, height: 8, data: new Uint16Array(128) };
  markPiece(map, { x: 0, y: 0, w: 24, h: 16 }, 3, 1);
  markPiece(map, { x: 24, y: 0, w: 24, h: 16 }, 3, 2);
  assert.deepEqual(Array.from(map.data.subarray(16, 28)), [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2]);
  assert.ok(map.data.subarray(4 * 16).every(v => !v));
});

const corner = (x, z, y = 0, a = 0) => [x, z, y, 0, a, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const bridge = [corner(0, 0, 9), corner(4, 0, 9), corner(0, 4, 9)], under = [corner(0, 0), corner(4, 0), corner(0, 4)], over = [corner(0, 4), corner(4, 0), corner(4, 4, 1)];

test('the table of road paint keeps bridges apart from what lies on them, in the order it is laid', () => {
  const { data, ...sizes } = packRoads({ decks: [bridge], paint: [under, over, [corner(1, 1), corner(2, 2), corner(3, 3)]] });
  assert.deepEqual(sizes, { corners: 7, decks: 1, stands: 0, paint: 2 }); // two corners are shared, and the line has no area
  assert.equal(data.byteLength, tableBytes(sizes));
  const { decks, paint } = roadShapes(data.buffer, sizes);
  assert.deepEqual([decks.indices.length, paint.indices.length, paint.positions.length], [3, 6, 12]);
  assert.deepEqual(Array.from(decks.positions).filter((_, i) => i % 3 === 1), [9, 9, 9]);
  // Clockwise from above, and corners that share a place share a normal
  for (const { positions: p, indices } of [decks, paint]) for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(k => indices[t + k] * 3);
    assert.ok((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]) < 0);
  }
  for (let i = 0; i < paint.normals.length; i += 3) assert.ok(paint.normals[i + 1] > .9 && Math.abs(Math.hypot(...paint.normals.subarray(i, i + 3)) - 1) < 1e-6);
  // The shader finds each corner by its number
  const rows = new Float32Array(data.buffer);
  for (let i = 0; i < 4; i++) assert.equal(rows[paint.uvs[i * 2] * CORNER], paint.positions[i * 3]);
  assert.equal(roadShapes(packRoads({ paint: [under] }).data.buffer, { corners: 3, decks: 0, stands: 0, paint: 1 }).decks, null);
  assert.throws(() => packRoads({ paint: [[corner(0, 0), corner(1, 0), [...corner(0, 1), 0]]] }), /Not a corner/);
  assert.throws(() => roadShapes(new ArrayBuffer(16), sizes), /Unexpected size/);
});

test('the plugins hand a material what its shader reads', () => {
  const { data, ...sizes } = packRoads({ decks: [bridge], paint: [under] }), table = {};
  for (const kind of ['ground', 'deck', 'stadium', 'road']) {
    const made = groundPlugin({ kind, shaders: '', table, maps: { edges: 1, kinds: 2, shade: 3, tone: 4 }, scans: { colors: 5, bumps: 6 }, perPixel: .125 });
    const fields = made.getUniforms().ubo.map(({ name }) => name), code = JSON.stringify(made.getCustomCode('fragment')), numbers = new Float32Array(8), bound = [];
    made.writeUbo(numbers, new Map([[fields[0], 16]])); // bytes
    assert.deepEqual([fields.length, numbers[4]], [1, .125]);
    assert.ok(code.includes(`material.${fields[0]}`) && code.includes(`knox_${kind}(`));
    made.bindTextures(bound);
    const slots = made.getSamplers().map(({ texture }) => texture);
    assert.equal(bound.length, slots.length);
    assert.ok(Object.values(NAMES).every(name => slots.includes(name.replace(/Sampler$/, ''))));
    const passed = (made.getVaryings?.() ?? []).map(({ name }) => name), vertex = JSON.stringify(made.getCustomCode('vertex'));
    assert.deepEqual([slots.includes('groundRoads'), vertex !== 'null', passed.length > 0], Array(3).fill(kind !== 'ground'));
    for (const name of passed) assert.ok(vertex.includes(`out.${name} =`) && code.includes(`input.${name}`));
    assert.equal(GROUND_WGSL[kind].split('{').length, GROUND_WGSL[kind].split('}').length);
  }
  for (const own of [false, true]) assert.equal(surfaceWgsl(own).split('{').length, surfaceWgsl(own).split('}').length);
  assert.equal(roadTexture(data.buffer, sizes).data.length, 1024 * 16);
  // Every wall shares one shader
  const wall = (rows, own) => JSON.stringify(surfacePlugin({ own, shaders: '', map: {}, rows, scans: { colors: 5, bumps: 6 }, light: [0, 1, 0, 0] }).getCustomCode('fragment'));
  assert.equal(wall({}), wall({ other: 1 }));
  assert.ok(wall({}, true).includes('knox_own(') && !wall({}).includes('knox_own('));
});

// A sheet of 32 pixels, half of it a wall, as the exporter writes it
const wallRow = facadeRow({ perPixel: .125, color: [.1, .2, .3], style: [1, 2, 3, 4], length: 20, height: 9, fit: fitWall([[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 0], [1, 0], [0, 1]]) });
const base64 = numbers => Buffer.from(numbers.buffer, numbers.byteOffset, numbers.byteLength).toString('base64');
async function sheetWith(extras, { name = 'house', spot = 1 } = {}) {
  const doc = new Document(), buffer = doc.createBuffer(), side = 32 / SPOT, picture = (size, pixel) => sharp(Buffer.from(Array.from({ length: size * size }, (_, i) => pixel(i)).flat()), { raw: { width: size, height: size, channels: 3 } }).png().toBuffer();
  const attribute = (type, values) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(new Float32Array(values));
  const material = doc.createMaterial('b_sheet0').setBaseColorTexture(doc.createTexture('b_sheet0_color').setImage(await picture(32, i => [i % 200, 90, 80])).setMimeType('image/png')).setExtras(extras);
  doc.createTexture('b_sheet0_surfaces').setImage(await picture(side, i => [i % side < side / 2 ? spot : 0, 0, 0])).setMimeType('image/png');
  const shape = doc.createPrimitive().setMaterial(material).setAttribute('POSITION', attribute('VEC3', [0, 0, 0, 1, 0, 0, 0, 1, 0])).setAttribute('TEXCOORD_0', attribute('VEC2', [0, 0, 1, 0, 0, 1]));
  doc.createScene().addChild(doc.createNode(name).setMesh(doc.createMesh().addPrimitive(shape)));
  return doc;
}
const wallExtras = { surfaceRows: base64(Float32Array.from(wallRow)) };

test('the converter carries what a sheet records beside it, and refuses what doesn’t fit', async () => {
  const [part] = await collectParts(await sheetWith(wallExtras)), dir = await mkdtemp(join(tmpdir(), 'live-')), size = 32 / SPOT;
  try {
    const { live } = await writeLive(part.live, join(dir, 'b-0'), { width: 32, height: 32 });
    assert.deepEqual(live, { size: [size, size], rows: 1 });
    const file = gunzipSync(await readFile(liveMap(join(dir, 'b-0'))));
    assert.deepEqual([file.length, file[0], file[size]], [size * size * 2 + NUMBERS * 4, 1, 0]);
    assert.doesNotThrow(() => liveTextures(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), live));
    await assert.rejects(writeLive(part.live, join(dir, 'b-1'), { width: 64, height: 32 }), /must match/);
    const [wrong] = await collectParts(await sheetWith(wallExtras, { spot: 2 }));
    await assert.rejects(writeLive(wrong.live, join(dir, 'b-1'), { width: 32, height: 32 }), /not there/);

    const { data, ...sizes } = packRoads({ decks: [bridge], paint: [under] }), roads = { ...sizes, pixels: [16, 16, 0], data: base64(data) };
    const [ground] = await collectParts(await sheetWith({ roads }));
    assert.deepEqual((await writeLive(ground.live, join(dir, 'g-0'), { width: 32, height: 32 })).live, { ...sizes, pixels: [16, 16, 0] });
    assert.equal(gunzipSync(await readFile(liveMap(join(dir, 'g-0')))).length, tableBytes(sizes));
    await assert.rejects(writeLive({ roads: { ...roads, paint: 9 } }, join(dir, 'g-1'), {}), /Unexpected size/);
    assert.deepEqual(filesOf({ parts: [{ file: 'b-0.mlod', albedo: 'b-0', sheet: [32, 32], live }, { file: 'b-1.mlod', albedo: 'b-1.webp' }] }).live, ['b-0-live.gz.bin']);
  } finally { await rm(dir, { recursive: true }); }
});

test('a piece with a plain picture stays sharp if it is large enough to notice', async () => {
  const count = async (scale, options) => {
    const doc = await sheetWith(wallExtras, options), [shape] = doc.getRoot().listMeshes()[0].listPrimitives();
    shape.getAttribute('TEXCOORD_0').setArray(new Float32Array([.25, .5, .26, .5, .25, .51])); // a third of a pixel
    shape.getAttribute('POSITION').setArray(new Float32Array([0, 0, 0, scale[0], 0, 0, 0, scale[1], 0]));
    return (await collectParts(doc)).map(part => !!part.live);
  };
  assert.deepEqual(await count([1, .1]), [true]);
  assert.deepEqual(await count([.3, .1]), [false]);
  assert.deepEqual(await count([1, .02]), [false]);
  assert.deepEqual(await count([1, .1], { spot: 0 }), [false]); // nothing recorded there
});

test('the Sunsphere keeps to its picture', async () => {
  const [part] = await collectParts(await sheetWith(wallExtras, { name: 'sunsphere' }));
  assert.ok(part.landmark && !part.live);
});

test('exports for other programs stay as they were', () => {
  assert.match(read('../tools/export.mjs'), /live: \{ type: 'boolean', default: false \}/);
});
