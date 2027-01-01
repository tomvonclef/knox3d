import assert from 'node:assert/strict';
import test from 'node:test';
import { Document } from '@gltf-transform/core';
import sharp from 'sharp';
import { formats, mipChain } from '../src/blockTextures.js';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { exportArguments } from '../tools/city/build.mjs';
import { ktx2Blocks } from '../tools/city/check.mjs';
import { collectParts, convertBlock, isGlossy, meanColors, paletteRows } from '../tools/city/convert.mjs';
import { collect, filesOf } from '../tools/city/pack.mjs';

// A block as Knox3D exports it: ground and walls on sheets, and a plain color as a tiny patch of a sheet
async function exportedBlock() {
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene();
  const image = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#b5892f' } }).png().toBuffer();
  const sheet = name => doc.createMaterial(name).setBaseColorTexture(doc.createTexture(`${name}_color`).setImage(image).setMimeType('image/png'));
  const night = doc.createTexture('block_sheet0_night').setImage(image).setMimeType('image/png');
  const ground = sheet('block_ground'), walls = sheet('block_sheet0').setEmissiveTexture(night).setExtras({ nightEmissiveStrength: 4 }), corners = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const add = (name, material, uv) => {
    const attribute = (type, values) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(new Float32Array(values));
    const shape = doc.createPrimitive().setMaterial(material).setAttribute('POSITION', attribute('VEC3', corners)).setAttribute('TEXCOORD_0', attribute('VEC2', uv));
    const node = doc.createNode(name).setMesh(doc.createMesh().addPrimitive(shape));
    scene.addChild(node);
    return node;
  };
  const painted = [0, 0, 1, 0, 0, 1], plain = [.5, .5, .51, .5, .5, .51];
  add('house', walls, painted);
  add('door', walls, plain);
  add('terrain', ground, painted);
  for (const name of ['trees', 'parked_cars', 'sunsphere', 'roof_units']) add(name, walls, painted);
  add('henley_street_crossover_canopies', doc.createMaterial('henley_glass_22').setAlphaMode('BLEND').setBaseColorFactor([0, 1, 0, .82]).setExtras({ nightEmissiveFactor: [0, 1, 0], nightEmissiveStrength: 1 }), painted);
  add('window', doc.createMaterial('glass').setAlphaMode('BLEND'), painted);
  add('steel', walls, painted).setTranslation([5, 0, 0]);
  add('lake', doc.createMaterial('lake_water').setBaseColorFactor([0, 0, 1, 1]), painted);
  return doc;
}

test('a converted block has its ground first and the Sunsphere and rooftop units last, and no trees or cars', async () => {
  const [ground, walls, plain, canopies, water, sphere, units, ...others] = await collectParts(await exportedBlock());
  assert.equal(others.length, 0);
  assert.ok(ground.ground && ground.exact);
  assert.equal(walls.indices.length, 6); // the house and the steel, each one triangle
  assert.equal(Math.max(...walls.position), 6);
  assert.deepEqual(plain.colors, [0xb5892f]);
  assert.deepEqual([ground, walls, plain, sphere, units].map(part => !!part.landmark), [false, false, false, true, false]);
  assert.deepEqual(canopies.colors, [0x00ff00]);
  assert.deepEqual(canopies.night, { colors: [0x008900], strength: 4 }); // a quarter of its light, which the strength puts back
  assert.ok(water.water && !plain.water);
  assert.deepEqual(water.colors, [0x0000ff]);
  assert.ok(units.roofUnits && !units.image);
  assert.deepEqual(units.colors, [0xb5892f]);
  assert.equal(sphere.indices.length, 3);
  assert.deepEqual([ground, walls, plain, units].map(part => part.night?.strength), [undefined, 4, 4, undefined]);
});

test('small lit pieces keep their night light beside pieces of the same color that stay dark', async () => {
  const doc = await exportedBlock(), root = doc.getRoot(), lit = await sharp({ create: { width: 24, height: 64, channels: 3, background: '#ffd280' } }).png().toBuffer();
  const half = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#000' } }).composite([{ input: lit, left: 0, top: 0 }]).png().toBuffer();
  root.listTextures().find(texture => texture.getName() === 'block_sheet0_night').setImage(half);
  const door = root.listNodes().find(node => node.getName() === 'door').getMesh(), bulb = door.listPrimitives()[0].clone();
  bulb.setAttribute('TEXCOORD_0', doc.createAccessor().setBuffer(root.listBuffers()[0]).setType('VEC2').setArray(new Float32Array([.25, .25, .26, .25, .25, .26])));
  door.addPrimitive(bulb);
  const [, , plain] = await collectParts(doc);
  assert.deepEqual(plain.colors, [0xb5892f, 0xb5892f]); // two places in the palette
  assert.equal(new Set(plain.uv.filter((_, i) => i % 2 === 0)).size, 2);
  const [dark, bright] = plain.night.colors;
  assert.equal(dark, 0);
  assert.equal(bright, 0xffd280);
  assert.equal(plain.night.strength, 4);
});

// Lamplight on a wall is this faint in the block's pictures, and games draw it four times as bright. A channel that is 2 off tints the wall.
test('small pieces keep the exact color of faint lamplight, and drop what writeNight would', async () => {
  for (const [color, kept] of [[[47, 41, 34], true], [[22, 19, 14], true], [[12, 12, 12], false]]) {
    const doc = await exportedBlock(), night = doc.getRoot().listTextures().find(texture => texture.getName() === 'block_sheet0_night');
    night.setImage(await sharp({ create: { width: 64, height: 64, channels: 3, background: { r: color[0], g: color[1], b: color[2] } } }).png().toBuffer());
    const [, , plain] = await collectParts(doc);
    if (kept) assert.deepEqual([16, 8, 0].map(shift => plain.night.colors[0] >> shift & 255), color);
    else assert.ok(!plain.night?.colors.some(Boolean));
  }
});

test('b0 keeps the sign and fabric at 517 without pinning other walls or changing the part count', async () => {
  const doc = await exportedBlock(), root = doc.getRoot();
  const mesh = doc.createMesh();
  for (const name of ['house', 'door']) {
    mesh.addPrimitive(root.listNodes().find(node => node.getName() === name).getMesh().listPrimitives()[0].clone());
  }
  // Both instances have the same name and share their mesh. Only the flat triangle on the storefront goes into the exact part.
  for (const y of [36.6, 41]) {
    const row = doc.createNode('north_gay_517_and_adjoining_roofs').setMesh(mesh).setScale([.1, .1, .1]);
    root.listScenes()[0].addChild(row.setTranslation([-212, y, -1010]));
  }
  const ordinary = await collectParts(doc);
  const converted = await collectParts(doc, BLOCKS.find(block => block.id === 'b0'));
  assert.equal(converted.length, ordinary.length);
  const [ground, walls, plain, exact] = converted;
  assert.ok(ground.ground && walls.image && !walls.exact);
  assert.equal(walls.indices.length, 12);
  assert.ok(!plain.exact && exact.exact);
  assert.equal(plain.indices.length, 6);
  assert.equal(exact.indices.length, 6);
  assert.ok(plain.position.includes(41));
  assert.ok(!exact.position.includes(41));
  assert.deepEqual(exact.colors, [0x00ff00, 0xb5892f]);
});

test('b1 preserves the textured walls beside the church and still simplifies solid colors', async () => {
  const doc = await exportedBlock();
  const ordinary = await collectParts(doc);
  const summit = await collectParts(doc, BLOCKS.find(block => block.id === 'b1'));
  assert.ok(ordinary.some(part => part.image && !part.exact));
  assert.ok(summit.some(part => part.colors && !part.exact));
  assert.deepEqual(summit, ordinary.map(part => part.image ? { ...part, exact: true } : part));
});

test('a landmark painted on two sheets keeps a part for each', async () => {
  const doc = await exportedBlock();
  const [walls, sphere] = ['house', 'sunsphere'].map(name => doc.getRoot().listNodes().find(node => node.getName() === name).getMesh().listPrimitives()[0]);
  const image = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#2f58b5' } }).png().toBuffer();
  const texture = doc.createTexture('block_sheet1_color').setImage(image).setMimeType('image/png');
  const second = sphere.clone().setMaterial(doc.createMaterial('block_sheet1').setBaseColorTexture(texture));
  doc.getRoot().listNodes().find(node => node.getName() === 'sunsphere').getMesh().addPrimitive(second);
  const parts = (await collectParts(doc)).filter(part => part.landmark);
  assert.deepEqual(parts.map(part => part.image), [walls.getMaterial().getBaseColorTexture().getImage(), texture.getImage()]);
});

test('a compressed texture of the wrong size or kind is refused', () => {
  for (const format of formats) assert.throws(() => ktx2Blocks(new Uint8Array(200), format, [64, 64]), /Invalid KTX2/);
});

test('mip levels follow each other down to one block, with nothing between them', () => {
  for (const format of formats) {
    const { levels, bytes } = mipChain(2048, 1024, format);
    assert.equal(levels.length, 12);
    assert.equal(levels.reduce((end, { offset, size }) => { assert.equal(offset, end); return end + size; }, 0), bytes);
    assert.equal(levels.at(-1).size, format.bytes);
  }
});

test('Neyland Drive and Knoxville Station share a continuous block with the edges of d2 and e3', () => {
  const box = id => BLOCKS.find(block => block.id === id).box;
  const [, north, west, south] = box('d2');
  const [left, top, east] = box('e3');
  assert.deepEqual(box('e2'), [west, north, east, south]);
  assert.equal(left, west);
  assert.equal(top, south);
});

test('the Coliseum, Hill Avenue and Highland blocks meet their neighbors along shared edges', () => {
  const box = id => BLOCKS.find(block => block.id === id).box;
  for (const [id, below] of [['f2', 'f3'], ['e4', 'e5'], ['x3', 'x4'], ['y3', 'y4']]) {
    const [west, north, east] = box(below);
    assert.deepEqual(box(id), [west, north - 256, east, north]);
  }
  for (const [left, right] of [['e2', 'f2'], ['d4', 'e4'], ['x3', 'y3'], ['y3', 'a3']]) {
    const [, north, east, south] = box(left);
    assert.deepEqual(box(right), [east, north, east + 256, south]);
  }
  assert.equal(box('e3')[3], box('e4')[1]);
  assert.equal(box('x3')[0], -1024);
  assert.equal(box('f2')[2], 1024);
});

test('four 128 m blocks line up with Knoxville Station, the Coliseum and Green Magnet', () => {
  const block = id => BLOCKS.find(b => b.id === id);
  const [schoolWest, , schoolEast, north] = block('f1').box;
  for (const [neighbor, left, right] of [['e2', 'e1a', 'e1b'], ['f2', 'f1a', 'f1b']]) {
    const { box: [west, south, east], ground } = block(neighbor);
    assert.deepEqual(block(left).box, [west, north, west + 128, south]);
    assert.deepEqual(block(right).box, [west + 128, north, east, south]);
    for (const id of [left, right]) {
      assert.equal(block(id).ground / 128, ground / (east - west), id);
    }
  }
  assert.equal(block('e1a').box[0], block('d1').box[2]);
  assert.equal(block('e1b').box[0], schoolWest);
  assert.equal(block('e1b').box[2], block('f1a').box[0]);
  assert.equal(block('f1b').box[2], schoolEast);
});

test('the south bank and the north edge have no gaps between the blocks', () => {
  const covered = (x, z) => BLOCKS.some(({ box: [w, n, e, s] }) => x >= w && x < e && z >= n && z < s);
  const missing = ([west, north, east, south]) => {
    const gaps = [];
    for (let z = north; z < south; z += 128) for (let x = west; x < east; x += 128) if (!covered(x + 64, z + 64)) gaps.push([x, z]);
    return gaps;
  };
  assert.deepEqual(missing([-256, 640, 768, 896]), []); // Second Creek to the south riverfront
  assert.deepEqual(missing([0, 896, 768, 1024]), []); // the railway bridge to Flagship Way
  assert.deepEqual(missing([512, -896, 640, -384]), []); // Hall of Fame Drive, between d0 and f1
  assert.deepEqual(missing([-384, -1024, 1024, -896]), []); // North Gay Street, Covenant Health Park and First Creek
});

test('a 128 m block has as many ground pixels to the meter as a 256 m one', () => {
  for (const { id, box: [west, , east], ground } of BLOCKS) if (east - west === 128) assert.equal(ground / 128, 2048 / 256, id);
});

test('the blocks are squares that never overlap, each named for its id', () => {
  for (const { id, name, box: [west, north, east, south] } of BLOCKS) {
    const over = BLOCKS.filter(({ box: [w, n, e, s] }) => w < east && e > west && n < south && s > north);
    assert.deepEqual(over.map(other => other.id), [id]);
    assert.ok(name.startsWith(`${id}-`));
    assert.ok(east - west === south - north && east > west);
    assert.ok([west, north, east, south].every(edge => edge % 128 === 0)); // games lay their river in squares of this size
  }
});

test('a block without its own texture settings leaves them to the exporter', () => {
  const name = 'x', box = [0, 1, 2, 3];
  assert.deepEqual(exportArguments({ name, box }), ['x', '0,1,2,3', '--marks', '--live']);
  assert.deepEqual(exportArguments({ name, box, density: 8, ground: 2048 }), ['x', '0,1,2,3', '--density', '8', '--ground', '2048', '--marks', '--live']);
});

test('a city is packed only when every block is there and from the same version', () => {
  const records = BLOCKS.map(({ id }) => ({ source: 'a', tile: { id, parts: [] } }));
  assert.equal(collect(records).source, 'a');
  assert.throws(() => collect(records.with(3, null)), new RegExp(`Not converted yet: ${BLOCKS[3].id}`));
  assert.throws(() => collect(records.with(3, { ...records[3], source: 'b' })), /different versions: a, b/);
});

test('full-size textures, surface sheets and live surfaces are kept apart from the files that every game needs', () => {
  const parts = [{ file: 'c2-1.mlod', albedo: 'c2-1', sheet: [2048, 2048], full: [4096, 4096], night: [1024, 1024], surface: [1024, 1024], live: { size: [1024, 1024], rows: 3 } }, { file: 'c2-2.mlod', albedo: 'c2-2.webp' }];
  assert.deepEqual(filesOf({ parts }), {
    base: ['c2-1.mlod', 'c2-1.astc.gz.bin', 'c2-1.bc1.gz.bin', 'c2-1-night.astc.gz.bin', 'c2-1-night.bc1.gz.bin', 'c2-2.mlod', 'c2-2.webp'],
    full: ['c2-1-full.astc.gz.bin', 'c2-1-full.bc1.gz.bin'],
    surface: ['c2-1-surface.astc.gz.bin', 'c2-1-surface.bc1.gz.bin'],
    live: ['c2-1-live.gz.bin'],
  });
  assert.deepEqual(filesOf({ parts: [{ file: 'c2-2.mlod', albedo: 'c2-2.webp', surface: [256, 4] }] }).surface, ['c2-2-surface.webp']);
  // rows from before there were surface sheets
  assert.deepEqual(filesOf({ parts: [{ file: 'c2-2.mlod', albedo: 'c2-2.webp' }] }).surface, []);
});

test('walls, the Sunsphere and shiny plain colors carry their roughness and metalness, and the ground does not', async () => {
  const doc = await exportedBlock();
  const image = await sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 255, g: 20, b: 150 } } }).png().toBuffer();
  for (const material of doc.getRoot().listMaterials().filter(material => /^block_/.test(material.getName()))) {
    material.setMetallicRoughnessTexture(doc.createTexture(`${material.getName()}_orm`).setImage(image).setMimeType('image/png'));
  }
  const [ground, walls, plain, , , sphere, units] = await collectParts(doc);
  assert.deepEqual([walls, sphere].map(part => part.surface), [image, image]);
  assert.deepEqual([ground, units].map(part => part.surface), [undefined, undefined]);
  assert.deepEqual(plain.surface, [0xff1496]);
});

test('glass keeps apart from trim of the same plain color', async () => {
  const doc = await exportedBlock(), root = doc.getRoot(), door = root.listNodes().find(node => node.getName() === 'door');
  const left = Buffer.from([255, 20, 150]), right = Buffer.from([255, 230, 0]); // glass on the left of the sheet, trim on the right
  const pixels = Buffer.concat(Array.from({ length: 64 * 64 }, (_, i) => (i % 64 < 24 ? left : right)));
  const image = await sharp(pixels, { raw: { width: 64, height: 64, channels: 3 } }).png().toBuffer();
  const shape = door.getMesh().listPrimitives()[0], material = shape.getMaterial();
  material.setMetallicRoughnessTexture(doc.createTexture('block_sheet0_orm').setImage(image).setMimeType('image/png'));
  const uv = doc.createAccessor().setBuffer(root.listBuffers()[0]).setType('VEC2').setArray(new Float32Array([.25, .5, .26, .5, .25, .51]));
  door.getMesh().addPrimitive(shape.clone().setAttribute('TEXCOORD_0', uv));
  const plain = (await collectParts(doc)).find(part => part.colors.some(color => (color & 0xffffff) === 0xb5892f) && !part.roofUnits);
  assert.deepEqual(plain.colors.map(color => color & 0xffffff), [0xb5892f, 0xb5892f]);
  assert.deepEqual(plain.surface.toSorted(), [0xff1496, 0xffe600]);
  assert.equal(new Set(plain.uv.filter((_, i) => i % 2 === 0)).size, 2); // a cell for each
});

test('a sheet gets a surface sheet only if some of it is glossy', async () => {
  const sheet = panes => {
    const pixels = Buffer.alloc(100 * 100 * 3, 230);
    for (let i = 0; i < panes; i++) pixels[i * 3 + 1] = 20;
    return sharp(pixels, { raw: { width: 100, height: 100, channels: 3 } }).png().toBuffer();
  };
  assert.equal(await isGlossy(await sheet(0)), false);
  assert.equal(await isGlossy(await sheet(10)), false);
  assert.equal(await isGlossy(await sheet(500)), true);
});

test('paletteRows and meanColors compute expected palette layout and triangle color averages', () => {
  assert.equal(paletteRows([]), 0);
  assert.equal(paletteRows([0x112233]), 1);
  assert.equal(paletteRows(Array(64).fill(0)), 1);
  assert.equal(paletteRows(Array(65).fill(0)), 2);

  // 4x4 sheet: left half red (#ff0000), right half blue (#0000ff)
  const width = 4, height = 4, data = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const o = 3 * (y * width + x);
    if (x < 2) data[o] = 255; else data[o + 2] = 255;
  }
  const uv = new Float32Array([0, 0, 0.4, 0, 0, 0.4, 0.6, 0, 1, 0, 0.6, 1]);
  const index = new Uint16Array([0, 1, 2, 3, 4, 5]);
  assert.deepEqual([...meanColors({ data, width, height }, uv, index)], [0xff0000, 0x0000ff]);
});

test('collectParts and convertBlock reject invalid block inputs cleanly', async () => {
  await assert.rejects(() => convertBlock({ id: '../bad', box: [0, 0, 1, 1], input: 'x', dir: 'y', tools: {} }), /Invalid block ID/);
  await assert.rejects(() => collectParts(new Document()), /Missing GLB scene/);

  const makeDoc = () => {
    const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene();
    const pos = doc.createAccessor().setBuffer(buf).setType('VEC3').setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]));
    const prim = doc.createPrimitive().setAttribute('POSITION', pos);
    scene.addChild(doc.createNode('n').setMesh(doc.createMesh().addPrimitive(prim)));
    return { doc, buf, prim };
  };

  // Non-TRIANGLES mode
  {
    const { doc, prim } = makeDoc();
    prim.setMode(1);
    await assert.rejects(() => collectParts(doc), /Expected TRIANGLES/);
  }
  // Incomplete triangle indices
  {
    const { doc, buf, prim } = makeDoc();
    prim.setIndices(doc.createAccessor().setBuffer(buf).setType('SCALAR').setArray(new Uint16Array([0, 1])));
    await assert.rejects(() => collectParts(doc), /Incomplete triangle/);
  }
  // Out-of-range index
  {
    const { doc, buf, prim } = makeDoc();
    prim.setIndices(doc.createAccessor().setBuffer(buf).setType('SCALAR').setArray(new Uint16Array([0, 1, 9])));
    await assert.rejects(() => collectParts(doc), /Invalid triangle index/);
  }
  // Missing embedded texture image
  {
    const { doc, prim } = makeDoc();
    prim.setMaterial(doc.createMaterial('m').setBaseColorTexture(doc.createTexture('t')));
    await assert.rejects(() => collectParts(doc), /Missing embedded texture/);
  }
  // Baked texture without TEXCOORD_0
  {
    const { doc, prim } = makeDoc();
    const img = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#808080' } }).png().toBuffer();
    prim.setMaterial(doc.createMaterial('m').setBaseColorTexture(doc.createTexture('t_color').setImage(img).setMimeType('image/png')));
    await assert.rejects(() => collectParts(doc), /without TEXCOORD_0/);
  }
  // Empty static geometry (only transparent non-screen mesh)
  {
    const { doc, prim } = makeDoc();
    prim.setMaterial(doc.createMaterial('glass').setAlphaMode('BLEND'));
    await assert.rejects(() => collectParts(doc), /No usable static geometry/);
  }
});

test('the pieces at the foot of the Sunsphere each get a part in plain colors, which needs no sheet', async () => {
  const doc = await exportedBlock(), { length } = await collectParts(doc), [house, door] = ['house', 'door'].map(name => doc.getRoot().listNodes().find(node => node.getName() === name).getMesh());
  const scene = doc.getRoot().listScenes()[0], deck = doc.createMesh().addPrimitive(house.listPrimitives()[0].clone()).addPrimitive(door.listPrimitives()[0].clone());
  scene.addChild(doc.createNode('sunsphere_base_bridge').setMesh(deck)).addChild(doc.createNode('sunsphere_base_house').setMesh(house));
  const parts = await collectParts(doc), pieces = parts.filter(({ piece }) => piece);
  assert.equal(parts.length, length + 2);
  assert.deepEqual(pieces.map(({ piece }) => piece), ['bridge', 'house']);
  assert.ok(pieces.every(({ image, exact, landmark, live }) => !image && exact && !landmark && !live));
  assert.deepEqual(pieces.map(({ indices }) => indices.length), [6, 3]);
  assert.ok(pieces[0].colors.includes(0xb5892f));
});
