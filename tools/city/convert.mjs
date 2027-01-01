// Converts the solid, unmoving part of one of Knox3D's exported blocks into shapes that Babylon Lite streams (.mlod)
// and compressed textures.
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { Document, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
import { Box3, Color, Matrix3, Matrix4, Vector3 } from 'three';
import { formats, liveMap, sheetName, swatchSurface } from '../../src/blockTextures.js';
import { NUMBERS, SPOT, usesOwn } from '../../src/surfaceRows.js';
import { tableBytes } from '../../src/roadTable.js';
import { inspectMlod, ktx2Blocks, mixedColors } from './check.mjs';
import { packSigns } from './signs.mjs';

const run = promisify(execFile);
const pack = promisify(gzip);
const io = new NodeIO();

// Each has its own parts, last in the block, so that a game whose Sunsphere moves, or whose rooftop equipment breaks, can leave them out
const LANDMARK = 'sunsphere', ROOF_UNITS = 'roof_units';
// What stands at the tower's foot, in pieces that a game can move. They have no sheet: the little concrete in them gets its mean color.
const BASE = 'sunsphere_base';

const under = (node, names) => {
  for (let n = node; n; n = n.getParentNode()) if (names.test(n.getName())) return true;
  return false;
};
// Games place their own cars, and plant the trees from the shapes and kinds that src/trees.js gives them.
const excluded = node => under(node, /^(trees|parked_cars)$/i);
const isSign = (node, material) => under(node, /^signs$/i) || /^sign_/i.test(material?.getName() ?? '');
// The glass and screens of the Henley Street Crossover are mostly solid. Nothing see-through can stream, so they become solid.
const isScreen = material => /^henley_(glass|screen)/.test(material?.getName() ?? '');

// MeshLoD carries UVs, but no glTF COLOR_0. Give each color its own cell and
// every triangle one point at the middle of it. The converter keeps the borders
// between those points, and a texture lookup can't reach a neighboring cell.
const cell = 4,
  columns = 64;
export const paletteRows = colors => Math.ceil(colors.length / columns);
function swatches(colors) {
  const width = cell * columns,
    height = cell * paletteRows(colors);
  const bytes = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = Math.floor(y / cell) * columns + Math.floor(x / cell);
      bytes.writeUIntBE(colors[Math.min(colors.length - 1, i)] & 0xffffff, (y * width + x) * 3, 3);
    }
  }
  return sharp(bytes, { raw: { width, height, channels: 3 } });
}

// Glass and trim can share a plain color, so a shiny one counts as another color, marked by a bit above the 24 of its color.
// sheens: the roughness and metalness of the triangles of each, summed, with their number
const SHINY = 1 << 24, GLOSSY = 128; // of 255. Anything less rough is shiny
function addSheen(sheens, color, roughness, metalness) {
  const key = roughness < GLOSSY ? color + SHINY : color;
  if (!sheens.has(key)) sheens.set(key, [0, 0, 0]);
  const sum = sheens.get(key);
  sum[0] += roughness;
  sum[1] += metalness;
  sum[2]++;
  return key;
}
// What a plain color shines with at night counts too, above the bit for shiny ones. Bulbs, lit panes and trim beside a lamp are too small
// for a picture of their own. It keeps all 8 bits a channel: lamplight on a wall is dim here and drawn four times as bright, so a channel
// that is a few steps off tints the wall.
const LIT = 1 << 25, DARK = 16; // of 255: light too weak to keep, as in writeNight
const lightKey = rgb => (Math.max(...rgb) < DARK ? 0 : rgb.reduce((key, value) => key * 256 + Math.round(value), 0) * LIT);
const lightOf = key => Math.floor(key / LIT);

// The same cells as the palette's, with full occlusion in red, roughness in green and metalness in blue
const sheenOf = (key, sheens) => {
  const [roughness, metalness, count] = sheens.get(key % LIT) ?? [255, 0, 1];
  return 0xff0000 + Math.round(roughness / count) * 256 + Math.round(metalness / count);
};

// Knox3D bakes each plain color into an 8-pixel cell of the sheet and maps
// triangles to about one pixel inside it. Those cells blur together in a smaller
// sheet or a distant mipmap, so read their color from the original.
function flatColors(sheet, uv, index, surface, sheens, night) {
  const { data, width, height } = sheet;
  const colors = new Float64Array(index.length / 3).fill(-1);
  for (let t = 0; t < colors.length; t++) {
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    for (let k = 0; k < 3; k++) {
      const u = uv[2 * index[3 * t + k]] * width,
        v = uv[2 * index[3 * t + k] + 1] * height;
      left = Math.min(left, u);
      right = Math.max(right, u);
      top = Math.min(top, v);
      bottom = Math.max(bottom, v);
    }
    if (right - left >= 1.4 || bottom - top >= 1.4) continue;
    const x = Math.round((left + right) / 2),
      y = Math.round((top + bottom) / 2);
    const read = (data, c) => {
      let sum = 0;
      for (const [i, j] of [
        [x - 1, y - 1],
        [x, y - 1],
        [x - 1, y],
        [x, y],
      ]) {
        const px = Math.min(width - 1, Math.max(0, i)),
          py = Math.min(height - 1, Math.max(0, j));
        sum += data[3 * (py * width + px) + c];
      }
      return Math.round(sum / 4);
    };
    colors[t] = read(data, 0) * 65536 + read(data, 1) * 256 + read(data, 2);
    if (surface) colors[t] = addSheen(sheens, colors[t], read(surface, 1), read(surface, 2));
    if (night) colors[t] += lightKey([0, 1, 2].map(c => read(night, c)));
  }
  return colors;
}

// One color for each triangle, the mean of its picture
export function meanColors({ data, width, height }, uv, index) {
  const steps = 6, points = [];
  for (let a = 0; a < steps; a++) for (let b = 0; a + b < steps; b++) points.push([(a + 1 / 3) / steps, (b + 1 / 3) / steps]);
  return Int32Array.from({ length: index.length / 3 }, (_, t) => {
    const [a, b, c] = [0, 1, 2].map(k => [uv[2 * index[3 * t + k]] * width, uv[2 * index[3 * t + k] + 1] * height]), sum = [0, 0, 0];
    for (const [i, j] of points) {
      const [x, y] = [0, 1].map(k => Math.floor(a[k] + (b[k] - a[k]) * i + (c[k] - a[k]) * j));
      const at = 3 * (Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x)));
      for (let k = 0; k < 3; k++) sum[k] += data[at + k];
    }
    return sum.reduce((color, value) => color * 256 + Math.round(value / points.length), 0);
  });
}

// The exporter keeps what shines at night in the emissive slot, switched off, with its strength in the extras.
function nightOf(material) {
  const image = material?.getEmissiveTexture()?.getImage(), strength = material?.getExtras().nightEmissiveStrength;
  return image && strength ? { image, strength } : null;
}

// Red is occlusion, green roughness and blue metalness, in the exporter's sheet that matches the colors.
const surfaceOf = material => material?.getMetallicRoughnessTexture()?.getImage() ?? null;

// Glass has no sheet, and one light for all of it, kept as brightly as the sheets keep theirs.
const SHEET_STRENGTH = 4;
function lightOfGlass(material) {
  const { nightEmissiveFactor, nightEmissiveStrength = 1 } = material?.getExtras() ?? {};
  if (!nightEmissiveFactor || material.getEmissiveTexture()) return 0;
  const { r, g, b } = new Color().fromArray(nightEmissiveFactor).multiplyScalar(nightEmissiveStrength / SHEET_STRENGTH).convertLinearToSRGB();
  return lightKey([r, g, b].map(value => Math.min(255, value * 255)));
}

// The map of which surface lies where on the sheet, which no material uses, and the numbers that each is drawn from (src/surfaceRows.js)
function liveOf(material, sheet, root) {
  const { surfaceRows: rows, roads } = material?.getExtras() ?? {};
  if (roads) return { roads };
  if (!rows) return null;
  const map = root.listTextures().find(texture => texture.getName() === sheet.getName().replace(/_color$/, '_surfaces'));
  if (!map?.getImage()) throw new Error('A sheet of surfaces without its map');
  return { image: map.getImage(), rows };
}

// A small piece has a patch of plain color for a picture. Most of them join the parts in plain colors, which games stream. But those can't be
// drawn sharply up close, so a trim or a strip of paving would be a smooth band among bricks or grit. A piece that is long and wide enough
// to notice stays on its sheet if the map says what it is. In meters:
const NOTICED = { long: .5, wide: .05 };
function staysSharp({ data, width, height }, uv, index, position, t) {
  const at = k => index[3 * t + k], mean = c => (uv[2 * at(0) + c] + uv[2 * at(1) + c] + uv[2 * at(2) + c]) / 3;
  const spot = 3 * (Math.min(height - 1, Math.floor(mean(1) * height)) * width + Math.min(width - 1, Math.floor(mean(0) * width)));
  if (!data[spot] && !data[spot + 1]) return false;
  const [a, b, c] = [0, 1, 2].map(k => new Vector3().fromArray(position, 3 * at(k)));
  const long = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
  return long >= NOTICED.long && b.sub(a).cross(c.sub(a)).length() / long >= NOTICED.wide;
}

function vertexColor(primitive) {
  const colors = primitive.getAttribute('COLOR_0');
  const factor = new Color().fromArray(primitive.getMaterial()?.getBaseColorFactor() ?? [1, 1, 1]);
  const rgb = new Color(),
    value = [], light = lightOfGlass(primitive.getMaterial());
  return i => {
    rgb.copy(factor);
    if (colors) {
      colors.getElement(i, value);
      rgb.r *= value[0];
      rgb.g *= value[1];
      rgb.b *= value[2];
    }
    return rgb.getHex() + light;
  };
}

// One MeshLoD arena per sheet, including its single- and double-sided surfaces.
// Weld vertices only where position, normal and UV or color all match. The same
// point can have several of each.
function combine({ entries, image, night, surface, live, ground, exact, landmark, piece, roofUnits, water }, sheens) {
  const position = [], normal = [], uv = [], indices = [], palette = new Map();
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const p = [a, b, c], n = [new Vector3(), new Vector3(), new Vector3()], face = new Vector3();
  const welded = new Map(), key = new Float32Array(8), bytes = Buffer.from(key.buffer);
  for (const { primitive, matrix, index, colors } of entries) {
    const pos = primitive.getAttribute('POSITION').getArray();
    const nor = primitive.getAttribute('NORMAL')?.getArray();
    const tex = primitive.getAttribute('TEXCOORD_0')?.getArray();
    if (image && !tex) throw new Error('Baked texture without TEXCOORD_0');
    const normals = new Matrix3().getNormalMatrix(matrix);
    const mirrored = matrix.determinant() < 0;
    const paint = image ? null : colors ? (_, t) => colors[t] : vertexColor(primitive);
    for (let t = 0; t < index.length / 3; t++) {
      for (let k = 0; k < 3; k++) p[k].fromArray(pos, 3 * index[3 * t + k]).applyMatrix4(matrix);
      face.crossVectors(new Vector3().subVectors(b, a), new Vector3().subVectors(c, a));
      if (face.lengthSq() <= 1e-18) continue;
      face.normalize();
      if (mirrored) face.negate();
      const corners = [0, 1, 2].map(k => {
        const i = index[3 * t + k];
        if (nor) n[k].fromArray(nor, 3 * i).applyMatrix3(normals).normalize();
        else n[k].copy(face);
        p[k].toArray(key, 0);
        n[k].toArray(key, 3);
        if (image) key.set([tex[2 * i], tex[2 * i + 1]], 6);
        else {
          const color = paint(i, t);
          if (!palette.has(color)) palette.set(color, palette.size);
          key.set([palette.get(color), 0], 6);
        }
        if (!key.every(Number.isFinite)) throw new Error('Non-finite GLB attributes');
        const id = bytes.toString('latin1');
        let vertex = welded.get(id);
        if (vertex === undefined) {
          welded.set(id, (vertex = position.length / 3));
          position.push(key[0], key[1], key[2]);
          normal.push(key[3], key[4], key[5]);
          uv.push(key[6], key[7]);
        }
        return vertex;
      });
      if (mirrored) corners.reverse();
      indices.push(...corners);
    }
  }
  const colors = [...palette.keys()], lights = colors.map(lightOf);
  if (!image) {
    // Colors are known now. Point each vertex at the middle of its cell.
    if (colors.length > columns * 1024) throw Error('Too many colors for a palette');
    for (let i = 0; i < uv.length; i += 2) {
      uv[i + 1] = (Math.floor(uv[i] / columns) + 0.5) / paletteRows(colors);
      uv[i] = ((uv[i] % columns) + 0.5) / columns;
    }
  }
  return {
    position: new Float32Array(position),
    normal: new Float32Array(normal),
    uv: new Float32Array(uv),
    indices: new Uint32Array(indices),
    image,
    ground,
    exact,
    landmark,
    piece,
    roofUnits,
    water,
    night: image ? night : lights.some(Boolean) ? { colors: lights, strength: entries.find(({ strength }) => strength)?.strength ?? SHEET_STRENGTH } : undefined,
    live,
    surface: image ? surface : colors.some(color => color & SHINY) ? colors.map(color => sheenOf(color, sheens)) : undefined,
    colors: colors.map(color => color % LIT),
  };
}

// Thin stripes and letter edges can stretch when simplified. Test triangle
// centres in map coordinates, leaving the rest of the building free to stream.
function splitDetails(entry, areas) {
  const { primitive, matrix, index, colors, strength } = entry;
  const boxes = areas.map(({ min, max }) => new Box3(new Vector3(...min), new Vector3(...max)));
  const positions = primitive.getAttribute('POSITION').getArray(), centre = new Vector3(), v = new Vector3();
  const plain = { primitive, matrix, index: [], colors: [], strength }, detail = { primitive, matrix, index: [], colors: [], strength };
  for (let t = 0; t < colors.length; t++) {
    const i = 3 * t;
    centre.set(0, 0, 0);
    for (let j = i; j < i + 3; j++) centre.add(v.fromArray(positions, 3 * index[j]));
    centre.multiplyScalar(1 / 3).applyMatrix4(matrix);
    const part = boxes.some(box => box.containsPoint(centre)) ? detail : plain;
    part.index.push(index[i], index[i + 1], index[i + 2]);
    part.colors.push(colors[t]);
  }
  return [plain, detail];
}

export async function collectParts(doc, { exactSheets = false, exactColors = [] } = {}) {
  const root = doc.getRoot();
  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  if (!scene) throw new Error('Missing GLB scene');
  const sheets = new Map(), sheens = new Map(), jobs = [], signs = [];
  scene.traverse(node => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const skip = excluded(node), [, piece] = node.getName().match(`^${BASE}_(\\w+)$`) ?? [], areas = exactColors.filter(area => area.node === node.getName());
    const matrix = new Matrix4().fromArray(node.getWorldMatrix());
    for (const primitive of mesh.listPrimitives()) {
      if (primitive.getMode() !== 4) throw new Error('Expected TRIANGLES in Knox3D export');
      const vertices = primitive.getAttribute('POSITION').getCount();
      const index = primitive.getIndices()?.getArray() ?? Uint32Array.from({ length: vertices }, (_, i) => i);
      if (index.length % 3) throw new Error('Incomplete triangle in Knox3D export');
      if (index.some(i => i >= vertices)) throw new Error('Invalid triangle index');
      const mat = primitive.getMaterial();
      if (skip) continue;
      if (isSign(node, mat)) {
        signs.push({ primitive, matrix, index });
        continue;
      }
      if (isScreen(mat)) {
        jobs.push({ primitive, matrix, index });
        continue;
      }
      if (mat && mat.getAlphaMode() !== 'OPAQUE') continue;
      const sheet = mat?.getBaseColorTexture();
      if (sheet && !sheets.has(sheet)) {
        if (!sheet.getImage()) throw new Error('Missing embedded texture');
        sheets.set(sheet, null);
      }
      jobs.push({ primitive, matrix, index, sheet, night: nightOf(mat), surface: surfaceOf(mat), live: sheet && liveOf(mat, sheet, root), areas, piece,
        landmark: node.getName() === LANDMARK, roofUnits: node.getName() === ROOF_UNITS });
    }
  });

  const groups = new Map();
  const add = (kind, props, entry) => {
    const key = props.piece ? `${BASE} ${props.piece}` : props.landmark ? `${LANDMARK} ${typeof kind === 'string' ? kind : kind.getName()}` : props.roofUnits ? ROOF_UNITS : kind;
    if (!groups.has(key)) groups.set(key, { entries: [], ...props });
    groups.get(key).entries.push(entry);
  };
  for (const { primitive, matrix, index, sheet, night, surface, live, areas, landmark, piece, roofUnits } of jobs) {
    if (!sheet && /_water$/.test(primitive.getMaterial()?.getName())) {
      add('water', { exact: true, water: true }, { primitive, matrix, index });
      continue;
    }
    if (!sheet) {
      add('exact', { exact: true, landmark, roofUnits }, { primitive, matrix, index });
      continue;
    }
    const image = sheet.getImage(),
      ground = /_ground_color$/.test(sheet.getName());
    const uv = primitive.getAttribute('TEXCOORD_0')?.getArray();
    if (!uv) throw new Error('Baked texture without TEXCOORD_0');
    if (ground) {
      add(sheet, { image, ground, live, exact: true }, { primitive, matrix, index });
      continue;
    }
    if (!sheets.get(sheet)) {
      const { data, info: { width, height } } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const measures = surface && await sharp(surface).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      if (measures && (measures.info.width !== width || measures.info.height !== height)) throw new Error('A sheet of roughness must match its colors');
      const lights = night && await sharp(night.image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      if (lights && (lights.info.width !== width || lights.info.height !== height)) throw new Error('A sheet of night light must match its colors');
      const map = live?.image && await sharp(live.image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      sheets.set(sheet, { data, width, height, surface: measures?.data, night: lights?.data, map: map && { data: map.data, ...map.info } });
    }
    if (roofUnits) { // small and seen from afar: plain colors spare the block another texture
      add('flat', { exact: true, roofUnits }, { primitive, matrix, index, colors: meanColors(sheets.get(sheet), uv, index) });
      continue;
    }
    const colors = flatColors(sheets.get(sheet), uv, index, sheets.get(sheet).surface, sheens, sheets.get(sheet).night);
    if (piece) {
      const means = meanColors(sheets.get(sheet), uv, index);
      add('exact', { exact: true, piece }, { primitive, matrix, index, colors: colors.map((color, t) => color < 0 ? means[t] : color), strength: night?.strength });
      continue;
    }
    const { map } = sheets.get(sheet), position = primitive.getAttribute('POSITION').getArray();
    if (map && !landmark) colors.forEach((color, t) => { if (color >= 0 && staysSharp(map, uv, index, position, t)) colors[t] = -1; });
    const pick = flat => index.filter((_, i) => colors[Math.floor(i / 3)] >= 0 === flat);
    const painted = pick(false),
      flat = pick(true);
    // In b1, simplifying the textured triangles folds Crowne Plaza's window bands. The much larger plain part can still stream.
    // The Sunsphere shares a sheet with the walls round it, but games stream it, which rules out a plugin.
    if (painted.length) add(sheet, { image, night, surface, live: landmark ? null : live, ground, landmark, exact: exactSheets }, { primitive, matrix, index: painted });
    if (flat.length) {
      const entry = { primitive, matrix, index: flat, colors: colors.filter(color => color >= 0), strength: night?.strength };
      const [plain, detail] = areas.length ? splitDetails(entry, areas) : [entry];
      if (plain.index.length) add('flat', { exact: !!landmark, landmark }, plain);
      if (detail?.index.length) add('exact', { exact: true, landmark }, detail);
    }
  }
  if (groups.size > 12) throw new Error('Unexpected number of sheets. Repack before converting this block.');
  const parts = [...groups.values()].map(group => combine(group, sheens)).filter(part => part.indices.length), painted = await packSigns(signs);
  if (painted) parts.push(painted);
  if (!parts.length) throw new Error('No usable static geometry');
  // the ground first, for whoever stands on it, and what a game may leave out last
  const order = ({ ground, landmark, piece, roofUnits, signs }) => (ground ? 0 : landmark || piece || roofUnits || signs ? 2 : 1);
  parts.sort((a, b) => order(a) - order(b));
  return parts;
}

async function geometryGlb({ position, normal, uv, indices }) {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const attr = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const primitive = doc
    .createPrimitive()
    .setAttribute('POSITION', attr('VEC3', position))
    .setAttribute('NORMAL', attr('VEC3', normal))
    .setAttribute('TEXCOORD_0', attr('VEC2', uv))
    .setIndices(attr('SCALAR', indices));
  doc.createScene().addChild(doc.createNode().setMesh(doc.createMesh().addPrimitive(primitive)));
  return io.writeBinary(doc);
}

// Sheets are compressed for the GPU, with mipmaps made offline from the full size. ASTC comes straight from the encoder.
// BC1 goes through UASTC, the one route ktx offers.
const SIDE = 2048; // of the ordinary sheets. Laptops get them as exported, up to 4096
const NIGHT_SIDE = 1024; // of the pictures of what shines after dark
const SURFACE_SIDE = 1024; // of the sheets of roughness and metalness. Glass and walls differ by whole panes, so these stay small
const CREATE = ['create', '--assign-primaries', 'bt709', '--generate-mipmap', '--mipmap-filter', 'lanczos4'];

// linear: the picture holds measures, not colors
async function compress(input, stem, temp, ktx, uastcQuality, linear = false) {
  const create = [...CREATE, '--assign-tf', linear ? 'linear' : 'srgb'], kind = linear ? 'UNORM' : 'SRGB';
  const png = join(temp, 'sheet.png'), uastc = join(temp, 'sheet-uastc.ktx2');
  const { width, height } = await input.png({ compressionLevel: 1 }).toFile(png), size = [width, height];
  const packed = Object.fromEntries(formats.map(({ id }) => [id, join(temp, `sheet-${id}.ktx2`)]));
  await run(ktx, [...create, '--format', `ASTC_8x8_${kind}_BLOCK`, '--astc-quality', 'medium', ...(linear ? [] : ['--astc-perceptual']), png, packed.astc]);
  await run(ktx, [...create, '--format', `R8G8B8_${kind}`, '--encode', 'uastc', '--uastc-quality', String(uastcQuality), png, uastc]);
  await run(ktx, ['transcode', '--target', 'bc1', uastc, packed.bc1]);
  for (const format of formats) {
    const blocks = ktx2Blocks(new Uint8Array(await readFile(packed[format.id])), format, size, linear);
    await writeFile(sheetName(stem, format), await pack(blocks, { level: 9 }));
  }
  return size;
}

const within = side => ({ width: side, height: side, fit: 'inside', withoutEnlargement: true });

// What shines after dark: lit windows and signs. Returns its size and strength for the manifest, or nothing if it is all dark.
async function writeNight({ image, strength }, stem, temp, ktx) {
  const { channels } = await sharp(image).removeAlpha().stats();
  if (channels.every(({ max }) => max < 16)) return {};
  const size = await compress(sharp(image).removeAlpha().resize(within(NIGHT_SIDE)), `${stem}-night`, temp, ktx, 0);
  return { night: size, nightStrength: strength };
}

// The same for the cells of the plain colors, each large enough to fill the encoder's blocks
async function writeLights({ colors, strength }, stem, temp, ktx) {
  const cells = await swatches(colors).png().toBuffer(), { width, height } = await sharp(cells).metadata();
  return { night: await compress(sharp(cells).resize(width * 2, height * 2, { kernel: 'nearest' }), `${stem}-night`, temp, ktx, 0), nightStrength: strength };
}

// How rough and how metallic the sheet is, so that glass can shine beside brick. The exporter leaves occlusion near one, so it is
// set to one here. Sheets where nothing is glossy are left out: a game's own roughness does as well for them.
const GLOSSY_SHARE = .002; // the least of the sheet that has to be shiny
export async function isGlossy(surface) {
  const { data } = await sharp(surface).removeAlpha().extractChannel(1).raw().toBuffer({ resolveWithObject: true });
  let glossy = 0;
  for (const roughness of data) if (roughness < GLOSSY) glossy++;
  return glossy >= data.length * GLOSSY_SHARE;
}

async function writeSurface(image, stem, temp, ktx) {
  if (!await isGlossy(image)) return {};
  const input = sharp(image).removeAlpha().resize(within(SURFACE_SIDE)).linear([0, 1, 1], [255, 0, 0]);
  return { surface: await compress(input, `${stem}-surface`, temp, ktx, 1, true) };
}

export async function writeLive({ image, rows, roads }, stem, sheet) {
  if (roads) {
    const { data, ...sizes } = roads, bytes = Buffer.from(data, 'base64');
    if (bytes.length !== tableBytes(sizes)) throw new Error('Unexpected size of a table of road paint');
    await writeFile(liveMap(stem), await pack(bytes, { level: 9 }));
    return { live: sizes };
  }
  const { data, info: { width, height } } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (width * SPOT !== sheet.width || height * SPOT !== sheet.height) throw new Error('A map of surfaces must match its sheet');
  const numbers = Buffer.from(rows, 'base64'), count = numbers.length / 4 / NUMBERS, spots = new Uint8Array(width * height * 2);
  for (let i = 0; i < width * height; i++) {
    if (data[i * 3] + data[i * 3 + 1] * 256 > count) throw new Error('A map of surfaces names a row that is not there');
    spots[i * 2] = data[i * 3];
    spots[i * 2 + 1] = data[i * 3 + 1];
  }
  await writeFile(liveMap(stem), await pack(Buffer.concat([spots, numbers]), { level: 9 }));
  const values = new Float32Array(numbers.buffer.slice(numbers.byteOffset, numbers.byteOffset + numbers.length));
  return { live: { size: [width, height], rows: count, ...(usesOwn(values) && { own: true }) } };
}

// Returns the sizes that the manifest gives for the sheet
async function writeSheets({ image, night, surface, live, landmark }, stem, temp, ktx) {
  const input = () => sharp(image).removeAlpha(), { width, height } = await sharp(image).metadata();
  const large = Math.max(width, height) > SIDE, smaller = input();
  if (large) smaller.resize(within(SIDE)).sharpen({ sigma: .6, m1: .4, m2: 1 });
  const sizes = {
    sheet: await compress(smaller, stem, temp, ktx, 1), ...(night && await writeNight(night, stem, temp, ktx)),
    ...(surface && await writeSurface(surface, stem, temp, ktx)), ...(live && await writeLive(live, stem, { width, height })),
  };
  if (landmark || !large) return sizes;
  return { ...sizes, full: await compress(input(), `${stem}-full`, temp, ktx, 0) };
}

// tools: the paths of mesh-lod-tool and ktx. Returns the block's row of the manifest.
export async function convertBlock({ id, box, input, dir, tools, exactSheets, exactColors }) {
  if (!/^[a-z0-9_-]+$/i.test(id)) throw new Error('Invalid block ID');
  const parts = await collectParts(await io.readBinary(await readFile(input)), { exactSheets, exactColors }), tile = { id, box, parts: [] };
  await mkdir(dir, { recursive: true });
  const temp = await mkdtemp(join(tmpdir(), 'city-'));
  try {
    for (const [i, part] of parts.entries()) {
      const name = `${id}-${i}`, file = `${name}.mlod`, albedo = part.image ? name : `${name}.webp`, triangles = part.indices.length / 3;
      const writeGeometry = async () => {
        const source = join(temp, `${name}.glb`), out = join(dir, file);
        await writeFile(source, await geometryGlb(part));
        // the ground must meet the heights that people walk on from the first frame, so it is never simplified
        await run(tools.mesh, ['--input', source, '--output', out, '--page-target-kib', '256', ...(part.exact ? ['--simplify-ratio', '1'] : [])]);
        const bytes = await readFile(out), geometry = inspectMlod(bytes, triangles), mixed = part.image ? 0 : await mixedColors(bytes);
        if (mixed) throw new Error(`${file}: ${mixed} ${mixed === 1 ? 'triangle spans' : 'triangles span'} two colors. The simplifier has broken its shapes: see street-detail.patch`);
        return geometry;
      };
      const writeTexture = async () => {
        if (part.image) return writeSheets(part, join(dir, name), temp, tools.ktx);
        const { width, height } = await swatches(part.colors).webp({ lossless: true }).toFile(join(dir, albedo));
        const textureBytes = width * height * 4, lit = part.night && await writeLights(part.night, join(dir, albedo), temp, tools.ktx);
        if (!part.surface) return { textureBytes, ...lit };
        await swatches(part.surface).webp({ lossless: true }).toFile(join(dir, swatchSurface(albedo)));
        return { textureBytes, ...lit, surface: [width, height] };
      };
      const work = [writeTexture(), writeGeometry()];
      await Promise.allSettled(work); // both write to temp, which goes away on failure
      const [sizes, geometry] = await Promise.all(work);
      tile.parts.push({ file, albedo, triangles, exact: part.exact, ...(part.landmark && { landmark: LANDMARK }), ...(part.piece && { landmark: BASE, piece: part.piece }), ...(part.roofUnits && { roofUnits: true }), ...(part.water && { water: true }), ...(part.signs && { signs: true }), ...sizes, ...geometry });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  return tile;
}
