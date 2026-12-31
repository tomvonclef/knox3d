import assert from 'node:assert/strict';
import test from 'node:test';
import { Document } from '@gltf-transform/core';
import sharp from 'sharp';
import { collectParts } from '../tools/city/convert.mjs';
import { shelves } from '../tools/city/signs.mjs';

const WHITE = [255, 255, 255, 255], CLEAR = [0, 0, 0, 0];

// Signs a meter square, facing +z, each with a 64-pixel picture: paint(x, y) gives red, green, blue and alpha
async function signsOf(...signs) {
  const doc = new Document(), buffer = doc.createBuffer(), group = doc.createNode('signs');
  doc.createScene().addChild(doc.createNode('walls')).addChild(group);
  const attribute = (type, values) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(new Float32Array(values));
  for (const [i, { paint, night = 0, light, cutoff, at = [0, 0, 0] }] of signs.entries()) {
    const picture = paint => sharp(Buffer.from(Array.from({ length: 64 * 64 }, (_, k) => paint(k % 64, k >> 6)).flat()), { raw: { width: 64, height: 64, channels: 4 } }).png().toBuffer();
    const image = await picture(paint);
    const material = doc.createMaterial(`sign_${i}`).setBaseColorTexture(doc.createTexture(`sign_${i}`).setImage(image).setMimeType('image/png')).setExtras({ nightEmissiveStrength: night });
    if (light) material.setEmissiveTexture(doc.createTexture(`sign_${i}_night`).setImage(await picture(light)).setMimeType('image/png'));
    if (cutoff) material.setAlphaMode('MASK').setAlphaCutoff(cutoff);
    const shape = doc.createPrimitive().setMaterial(material)
      .setAttribute('POSITION', attribute('VEC3', [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0])).setAttribute('NORMAL', attribute('VEC3', [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]))
      .setAttribute('TEXCOORD_0', attribute('VEC2', [0, 1, 1, 1, 1, 0, 0, 0])).setIndices(doc.createAccessor().setBuffer(buffer).setType('SCALAR').setArray(new Uint16Array([0, 1, 2, 0, 2, 3])));
    group.addChild(doc.createNode(`sign ${i}`).setMesh(doc.createMesh().addPrimitive(shape)).setTranslation(at));
  }
  const parts = await collectParts(doc);
  assert.equal(parts.length, 1);
  return parts[0];
}

// The color of the sheet at one vertex
async function colorAt(image, [u, v]) {
  const { data, info } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const x = Math.min(info.width - 1, Math.floor(u * info.width)), y = Math.min(info.height - 1, Math.floor(v * info.height));
  return [...data.subarray(3 * (y * info.width + x), 3 * (y * info.width + x) + 3)];
}

const area = ({ position: p }) => {
  let sum = 0;
  for (let i = 0; i < p.length; i += 9) sum += ((p[i + 3] - p[i]) * (p[i + 7] - p[i + 1]) - (p[i + 4] - p[i + 1]) * (p[i + 6] - p[i])) / 2;
  return sum;
};

test('painted signs share one sheet, each with its own picture, place and night light', async () => {
  const red = [200, 0, 0, 255], blue = [0, 0, 200, 255];
  const part = await signsOf({ paint: () => red, night: 2 }, { paint: () => blue, at: [5, 0, 0] });
  assert.ok(part.signs && part.exact);
  assert.equal(part.indices.length, 12);
  assert.equal(part.night.strength, 2);
  for (let i = 0; i < 12; i++) {
    const uv = part.uv.subarray(2 * i, 2 * i + 2), first = part.position[3 * i] < 2;
    assert.deepEqual(await colorAt(part.image, uv), first ? [200, 0, 0] : [0, 0, 200]);
    assert.deepEqual(await colorAt(part.night.image, uv), first ? [200, 0, 0] : [0, 0, 0]); // the blue one is dark at night
  }
});

test('a painting under a lamp keeps the light where it falls', async () => {
  const shade = value => [value, value, value, 255], part = await signsOf({ paint: () => WHITE, light: (x, y) => shade(y < 32 ? 128 : 32), night: 4 });
  const seen = async v => (await colorAt(part.night.image, [(part.uv[0] + part.uv[2]) / 2, part.uv[1] + (part.uv[5] - part.uv[1]) * v]))[0];
  const light = async v => part.night.strength * (await seen(v) / 255) ** 2.2, expected = value => 4 * (value / 255) ** 2.2;
  for (const [v, value] of [[.8, 128], [.2, 32]]) assert.ok(Math.abs(await light(v) - expected(value)) < .1 * expected(value), `${await light(v)} is not ${expected(value)}`);
  assert.ok(await seen(.8) > 250, 'the brightest part uses the whole range');
});

test('signs that never shine have no night picture', async () => {
  assert.equal((await signsOf({ paint: () => WHITE })).night, undefined);
});

test('lettering without a background becomes shapes, holes and all, facing the way the sign does', async () => {
  // a ring: 32 pixels across with a hole of 16
  const within = (x, y, a, b) => x >= a && x < b && y >= a && y < b;
  const part = await signsOf({ cutoff: .5, paint: (x, y) => (within(x, y, 16, 48) && !within(x, y, 24, 40) ? WHITE : CLEAR) });
  assert.ok(Math.abs(area(part) - (32 ** 2 - 16 ** 2) / 64 ** 2) < .01, `area ${area(part)}`);
  for (let i = 0; i < part.position.length; i += 3) {
    const [x, y] = part.position.subarray(i, i + 2);
    assert.ok(x > .24 && x < .76 && y > .24 && y < .76);
  }
  assert.deepEqual(await colorAt(part.image, part.uv), [255, 255, 255]); // no dark edge from the see-through pixels
});

test('pictures on the sheet never overlap, and too many are refused', () => {
  const sizes = [[30, 10], [40, 25], [40, 20], [20, 25]], places = shelves(sizes, 64, 64);
  for (let i = 0; i < sizes.length; i++) {
    for (let j = 0; j < i; j++) {
      assert.ok([0, 1].some(k => places[i][k] + sizes[i][k] <= places[j][k] || places[j][k] + sizes[j][k] <= places[i][k]));
    }
  }
  assert.equal(shelves(sizes, 64, 40), null);
  assert.equal(shelves([[65, 2]], 64, 64), null);
});
