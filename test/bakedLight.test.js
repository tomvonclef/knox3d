import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Document } from '@gltf-transform/core';
import sharp from 'sharp';
import { GROUND_WGSL } from '../src/groundPlugin.js';
import { collectParts } from '../tools/city/convert.mjs';
import { Geo } from '../src/common.js';
import { crossingSignal } from '../src/fixtures.js';
import { GLOW, lightGroup, lightLenses, SIGNAL_LIGHT } from '../tools/nightLight.js';

const read = path => readFile(new URL(path, import.meta.url), 'utf8'), numbers = list => list.split(',').map(Number);

// tools/bake-check.mjs compares the light itself, but it needs a browser.
test('the bake writes what a surface gives off at night as it is', async () => {
  const code = await read('../tools/bake.js'), written = code.match(/vec3 bE=totalEmissiveRadiance;([^\n]*?)bk3=vec4\(([^;]*)\);/);
  assert.ok(written);
  assert.equal(written[1].trim(), ''); // no paler, no dimmer
  assert.equal(written[2], 'bkS(bE/${GLOW}.),bA');
});

test('Neyland gives games the floodlight that the viewer has', async () => {
  const code = await read('../src/stadium.js'), glow = GROUND_WGSL.stadium.match(/look\.glow = look\.color \* mix\(vec3f\(([^)]*)\), vec3f\(([^)]*)\), mark\);/);
  assert.ok(glow);
  const lights = [...code.matchAll(/totalEmissiveRadiance\+=diffuseColor\.rgb\*vec3\(([^)]*)\)\*uNight\*([\d.]+);/g)].map(([, color, strength]) => numbers(color).map(v => v * strength));
  assert.equal(lights.length, 2); // the seats, then the field
  lights.forEach((light, i) => numbers(glow[i + 1]).forEach((v, k) => assert.ok(Math.abs(v - light[k]) < 1e-6)));
});

// Signals turn white or yellow at night in a game if they fill the night picture. By day red and amber need the viewer's strength.
test('traffic signals keep their colors in the pictures of an export', async () => {
  const street = await read('../src/street.js'), [, greenByDay, day, green, others] = SIGNAL_LIGHT.match(/^mix\(id>11\.5\?([\d.]+):([\d.]+),id>11\.5\?([\d.]+):([\d.]+),uNight\)$/); // 10 is red, 11 amber, 12 green
  assert.match(street, /totalEmissiveRadiance\+=diffuseColor\.rgb\*\(on\*SIGNAL_LIGHT\)/);
  assert.equal(street.match(/SIGNAL_LIGHT: '([\d.]+)'/)[1], day);
  assert.deepEqual([+green, +others], [GLOW / 16, GLOW / 8]);
  assert.ok(+greenByDay + +street.match(/diffuseColor\.rgb\*=([\d.]+); \}'/)[1] < 1.03); // with its own paint, or its green is cut off and its blue isn't
  assert.match(await read('../tools/bake.js'), /b\.defines = \{[^\n]*?m\.defines\?\.SIGNAL_LIGHT && \{ SIGNAL_LIGHT \}/);
});

test('signals modeled by hand shine like the others in an export', async () => {
  const G = new Geo(); crossingSignal(G, 0, 0, 0, 0, Math.PI / 2);
  const { color, aM } = G.done().attributes, lit = new Set(), marked = new Set();
  for (let i = 0; i < aM.count; i++) { const at = [color.getX(i), color.getY(i)].map(v => v.toFixed(2)).join(); if (aM.getZ(i)) lit.add(at); if (aM.getZ(i) && Math.abs(aM.getW(i) - .25) < .1) marked.add(at); }
  assert.equal(lit.size, 2); // red and green
  assert.deepEqual(marked, lit);
  const plain = 'void main(){ #include <lights_physical_fragment> }', prop = 'varying vec4 vM; ' + plain, dim = lightLenses(prop);
  assert.equal(lightLenses(plain), plain); // buildings and the ground have no such numbers
  assert.ok(dim.indexOf('totalEmissiveRadiance=diffuseColor.rgb/max(diffuseColor.r,diffuseColor.g)*' + SIGNAL_LIGHT) < dim.indexOf('#include'));
  assert.match(dim, /if\(vM\.z!=0\.&&abs\(vM\.w-\.25\)<\.1\)\{.*if\(uNight>\.5\|\|id>11\.5&&vM\.z>0\.\)/);
  for (const file of ['bake', 'bakeCheck']) assert.match(await read(`../tools/${file}.js`), /lightLenses\(s\.fragmentShader\)/);
  for (const file of ['baker', 'bijou', 'depotWires', 'sterchi']) assert.match(await read(`../src/${file}.js`), /\.lens\(\)/);
});

// JPEG halves the resolution of colors, which tints dim lamplight.
test('the night picture of a block is stored without loss', async () => {
  const code = await read('../tools/bake.js');
  assert.match(code, /glb\.texture\(e, 'image\/png', nm \+ '_night'\)/);
  assert.match(code, /glb\.texture\(lit, 'image\/png', `sign_\$\{made\.length\}_night`\)/); // a sign's own night picture, from the same run()
  assert.match(code, /type: q \? 'image\/jpeg' : 'image\/png'/);
  assert.match(code, /await picture\(px, w, h, \[\.9, \.84, \.88\]\[p\]\)/); // the night picture is the fourth, so it has no quality
});

// The next test groups the light itself, so it can't tell whether the bake still does it the same way.
test('the bake shares patches of light by lightGroup', async () => {
  assert.match(await read('../tools/bake.js'), /const k = \[S\.mat\.id, [^\n]*?lightGroup\(\[0, 1, 2\]\.map\(/);
});

const toLight = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
const toScreen = v => { v = Math.min(1, v); return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); };

test('lamplight on a pale wall keeps its color from the bake to the converted city', async () => {
  // The Bijou's cream front, made of small faces, between the warm lamps of its marquee and its white sign, from dim to bright
  const wall = [188, 186, 174].map(toLight), warm = [1, .82, .62], white = [.92, .97, 1], drawn = [], patches = new Map();
  for (let light = .06; light < .6; light *= 1.06) for (let share = 0; share <= 1; share += .05) {
    const real = wall.map((v, k) => v * (warm[k] * share + white[k] * (1 - share)) * light), stored = real.map(v => Math.round(toScreen(v / GLOW))), key = lightGroup(stored);
    if (!patches.has(key)) patches.set(key, stored);
    drawn.push({ real, stored: patches.get(key) });
  }
  // The converter reads each patch from the night picture and gives it a cell in the palette
  const side = 256, pixels = Buffer.alloc(side * side * 3), color = Buffer.alloc(side * side * 3, 180), shades = [...patches.values()];
  shades.forEach((rgb, i) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) rgb.forEach((v, k) => { pixels[((Math.floor(i / 32) * 8 + y) * side + i % 32 * 8 + x) * 3 + k] = v; }); });
  const png = bytes => sharp(bytes, { raw: { width: side, height: side, channels: 3 } }).png().toBuffer(), doc = new Document(), buffer = doc.createBuffer();
  const texture = async (name, bytes) => doc.createTexture(name).setImage(await png(bytes)).setMimeType('image/png'), attribute = (type, values) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(new Float32Array(values));
  const material = doc.createMaterial('block_sheet0').setBaseColorTexture(await texture('block_sheet0_color', color)).setEmissiveTexture(await texture('block_sheet0_night', pixels)).setExtras({ nightEmissiveStrength: GLOW });
  const position = shades.flatMap((_, i) => [i, 0, 0, i + 1, 0, 0, i, 1, 0]), uv = shades.flatMap((_, i) => { const u = (i % 32 * 8 + 4) / side, v = (Math.floor(i / 32) * 8 + 4) / side; return [u, v, u + .002, v, u, v + .002]; });
  doc.createScene().addChild(doc.createNode('wall').setMesh(doc.createMesh().addPrimitive(doc.createPrimitive().setMaterial(material).setAttribute('POSITION', attribute('VEC3', position)).setAttribute('TEXCOORD_0', attribute('VEC2', uv)))));
  const [part] = await collectParts(doc), columns = 64, rows = Math.ceil(part.colors.length / columns), kept = new Map();
  for (let v = 0; v < part.position.length / 3; v++) {
    const cell = Math.floor(part.uv[v * 2 + 1] * rows) * columns + Math.floor(part.uv[v * 2] * columns), face = Math.floor(part.position[v * 3]);
    if (part.position[v * 3 + 1] === 1) kept.set(shades[face].join(), [16, 8, 0].map(shift => part.night.colors[cell] >> shift & 255)); // the corner that no neighbor has
  }
  assert.equal(kept.size, shades.length);
  const tints = drawn.map(({ real, stored }) => { const off = kept.get(stored.join()).map((v, k) => toScreen(toLight(v) * GLOW) - toScreen(real[k])); return Math.max(...off) - Math.min(...off); });
  assert.ok(Math.max(...tints) < 6 && tints.reduce((sum, v) => sum + v) / tints.length < 2.5, `tinted by ${Math.max(...tints).toFixed(1)} levels at most, ${(tints.reduce((sum, v) => sum + v) / tints.length).toFixed(1)} on average`);
});
