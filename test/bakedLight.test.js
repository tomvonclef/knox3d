import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GROUND_WGSL } from '../src/groundPlugin.js';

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
