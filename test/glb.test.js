import assert from 'node:assert/strict';
import test from 'node:test';
import { Glb, weld } from '../tools/glb.js';

async function parseGlb(blob) {
  const buf = await blob.arrayBuffer();
  const dv = new DataView(buf);
  const magic = dv.getUint32(0, true);
  const version = dv.getUint32(4, true);
  const length = dv.getUint32(8, true);
  const jsonLen = dv.getUint32(12, true);
  const jsonType = dv.getUint32(16, true);
  const jsonBytes = new Uint8Array(buf, 20, jsonLen);
  const binLen = dv.getUint32(20 + jsonLen, true);
  const binType = dv.getUint32(24 + jsonLen, true);
  return {
    buf,
    magic,
    version,
    length,
    jsonLen,
    jsonType,
    jsonBytes,
    json: JSON.parse(new TextDecoder().decode(jsonBytes)),
    binLen,
    binType,
  };
}

test('Glb writes valid 4-byte aligned header, JSON/BIN chunks, bounds, and extensionsUsed', async () => {
  const glb = new Glb({ copyright: 'CC0' });
  // Odd byte length (5 bytes) to force BIN padding to 8 bytes
  const tex = glb.texture(new Uint8Array([1, 2, 3, 4, 5]), 'image/png', 'pic', true);
  const mat = glb.material({
    pbrMetallicRoughness: { baseColorTexture: { index: tex } },
    extensions: { KHR_materials_emissive_strength: { emissiveStrength: 4 } },
  });
  const mesh = glb.mesh('tri', [{
    position: new Float32Array([-1, 2, -3, 4, -5, 6, 0, 1, 2]),
    normal: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]),
    uv: new Float32Array([0, 0, 1, 0, 0, 1]),
    index: new Uint16Array([0, 1, 2]),
    material: mat,
  }]);
  const root = glb.node({ name: 'root' });
  glb.node({ name: 'child', mesh }, root);

  const parsed = await parseGlb(glb.done());
  assert.equal(parsed.magic, 0x46546c67);
  assert.equal(parsed.version, 2);
  assert.equal(parsed.length, parsed.buf.byteLength);
  assert.equal(parsed.jsonType, 0x4e4f534a);
  assert.equal(parsed.jsonLen % 4, 0);
  assert.equal(parsed.binType, 0x004e4942);
  assert.equal(parsed.binLen % 4, 0);
  assert.equal(parsed.json.asset.copyright, 'CC0');
  assert.deepEqual(parsed.json.extensionsUsed, ['KHR_materials_emissive_strength']);
  assert.equal(parsed.json.textures[0].sampler, 1);

  const posAccessor = parsed.json.accessors[parsed.json.meshes[0].primitives[0].attributes.POSITION];
  assert.deepEqual(posAccessor.min, [-1, -5, -3]);
  assert.deepEqual(posAccessor.max, [4, 2, 6]);
  assert.equal(parsed.json.nodes[root].children.length, 1);
});

test('Glb.done() is non-destructive and idempotent', async () => {
  const glb = new Glb();
  glb.node({ name: 'empty' });
  const first = new Uint8Array(await glb.done().arrayBuffer());
  const second = new Uint8Array(await glb.done().arrayBuffer());
  assert.deepEqual(first, second);

  // Internal arrays remain intact so callers can keep inspecting or appending
  assert.ok(Array.isArray(glb.j.images));
  assert.ok(Array.isArray(glb.j.textures));
  assert.ok(Array.isArray(glb.j.materials));
  assert.ok(Array.isArray(glb.j.meshes));
  glb.texture(new Uint8Array([9, 8, 7]), 'image/png', 'late');
  const third = await parseGlb(glb.done());
  assert.equal(third.json.images.length, 1);
});

test('weld merges matching vertices within quantization tolerance and preserves chart seams via groups', () => {
  const position = new Float32Array([
    0, 0, 0,  1, 0, 0,  0, 1, 0,
    0.0002, 0, 0,  1, 0, 0,  0, 1, 0,
  ]);
  const normal = new Float32Array([
    0, 0, 1,  0, 0, 1,  0, 0, 1,
    0, 0, 1,  0, 0, 1,  0, 0, 1,
  ]);
  const uv = new Float32Array([
    0, 0,  1, 0,  0, 1,
    0, 0,  1, 0,  0, 1,
  ]);

  const merged = weld({ position, normal, uv });
  assert.ok(merged.index instanceof Uint16Array);
  assert.equal(merged.position.length / 3, 3);
  assert.deepEqual([...merged.index], [0, 1, 2, 0, 1, 2]);

  const split = weld({ position, normal, uv }, [0, 1]);
  assert.equal(split.position.length / 3, 6);
  assert.deepEqual([...split.index], [0, 1, 2, 3, 4, 5]);
});

test('weld promotes indices from Uint16Array to Uint32Array at 65,535 unique vertices', () => {
  const makeSoup = count => {
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      position[i * 3] = i;
      normal[i * 3 + 1] = 1;
    }
    return { position, normal };
  };
  assert.ok(weld(makeSoup(65534)).index instanceof Uint16Array);
  assert.ok(weld(makeSoup(65535)).index instanceof Uint32Array);
});
