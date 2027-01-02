// Converts the solid, unmoving part of one of Knox3D's exported blocks into shapes that Babylon Lite streams (.mlod)
// and compressed textures.
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { Document, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
import { Box3, Matrix3, Matrix4, Vector3 } from 'three';
import { swatchSurface } from '../../src/blockTextures.js';
import { inspectMlod, mixedColors } from './check.mjs';
import {
  LIT,
  PALETTE_COLUMNS,
  SHEET_STRENGTH,
  SHINY,
  flatColors,
  lightOf,
  meanColors,
  paletteRows,
  sheenOf,
  swatches,
  vertexColor,
} from './palette.mjs';
import { isGlossy, writeLights, writeLive, writeSheets } from './sheets.mjs';
import { packSigns } from './signs.mjs';

export { isGlossy, meanColors, paletteRows, writeLive };

const run = promisify(execFile);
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

// The exporter keeps what shines at night in the emissive slot, switched off, with its strength in the extras.
function nightOf(material) {
  const image = material?.getEmissiveTexture()?.getImage(), strength = material?.getExtras().nightEmissiveStrength;
  return image && strength ? { image, strength } : null;
}

// Red is occlusion, green roughness and blue metalness, in the exporter's sheet that matches the colors.
const surfaceOf = material => material?.getMetallicRoughnessTexture()?.getImage() ?? null;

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

// One MeshLoD arena per sheet, including its single- and double-sided surfaces.
// Weld vertices only where position, normal and UV or color all match. The same
// point can have several of each.
function combine({ entries, image, night, surface, live, ground, exact, landmark, piece, roofUnits, water }, sheens) {
  const position = [], normal = [], uv = [], indices = [], palette = new Map();
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const ab = new Vector3(), ac = new Vector3();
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
      face.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a));
      if (face.lengthSq() <= 1e-18) continue;
      face.normalize();
      if (mirrored) face.negate();
      const corners = [0, 1, 2].map(k => {
        const i = index[3 * t + k];
        if (nor) n[k].fromArray(nor, 3 * i).applyMatrix3(normals).normalize();
        else n[k].copy(face);
        p[k].toArray(key, 0);
        n[k].toArray(key, 3);
        if (image) {
          key[6] = tex[2 * i];
          key[7] = tex[2 * i + 1];
        } else {
          const color = paint(i, t);
          if (!palette.has(color)) palette.set(color, palette.size);
          key[6] = palette.get(color);
          key[7] = 0;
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
    if (colors.length > PALETTE_COLUMNS * 1024) throw Error('Too many colors for a palette');
    const rows = paletteRows(colors);
    for (let i = 0; i < uv.length; i += 2) {
      uv[i + 1] = (Math.floor(uv[i] / PALETTE_COLUMNS) + 0.5) / rows;
      uv[i] = ((uv[i] % PALETTE_COLUMNS) + 0.5) / PALETTE_COLUMNS;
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
