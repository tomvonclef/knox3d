// Packs a block's painted signs into one sheet, so that they stream like any other part. The sheet has no see-through
// pixels, so lettering without a background is traced into shapes.
import sharp from 'sharp';
import { Matrix3, Vector3 } from 'three';
import { clipTriangle } from '../deckPaint.js';
import { fill, outlines, simplify } from '../roadMarks.js';

const PAD = 8; // pixels round each picture, repeated from its edge, so that neighbors don't blur into it
const SHEETS = [512, 1024, 2048, 4096].flatMap(size => [[size, size / 2], [size, size]]);
const SHARPEST = [Infinity, 512, 384, 256, 192, 128, 96, 64, 48, 32]; // the most pixels to a meter that a picture keeps, tried in turn until all of them fit

const corner = (array, size, i) => Array.from(array.subarray(size * i, size * (i + 1)));

// Rows of pictures, the tallest first. Returns where each goes, or nothing if they don't fit.
export function shelves(sizes, width, height) {
  const places = [], order = sizes.map((_, i) => i).sort((a, b) => sizes[b][1] - sizes[a][1] || a - b);
  let x = 0, y = 0, row = 0;
  for (const i of order) {
    const [w, h] = sizes[i];
    if (x + w > width) [x, y, row] = [0, y + row, 0];
    if (w > width || y + h > height) return null;
    places[i] = [x, y];
    x += w;
    row = Math.max(row, h);
  }
  return places;
}

function layOut(pictures) {
  for (const most of SHARPEST) {
    const sizes = pictures.map(({ width, height, density }) => [width, height].map(side => Math.max(2, Math.round(side * Math.min(1, most / density)))));
    const padded = sizes.map(size => size.map(side => side + 2 * PAD));
    for (const [width, height] of SHEETS) {
      const places = shelves(padded, width, height);
      if (places) return { width, height, places, sizes };
    }
  }
  throw new Error('The signs of this block do not fit on a sheet');
}

// Gives the see-through pixels round the lettering its color, or a dark edge would show
function spread({ data, width, height }, cutoff, steps = 6) {
  const known = Uint8Array.from({ length: width * height }, (_, i) => data[4 * i + 3] >= cutoff);
  for (let step = 0; step < steps; step++) {
    const found = [];
    for (let i = 0; i < known.length; i++) {
      if (known[i]) continue;
      const x = i % width, near = [x && i - 1, x < width - 1 && i + 1, i >= width && i - width, i < width * (height - 1) && i + width];
      const from = near.find(j => j !== false && known[j] && j !== i);
      if (from !== undefined) found.push([i, from]);
    }
    for (const [i, from] of found) {
      for (let c = 0; c < 3; c++) data[4 * i + c] = data[4 * from + c];
      known[i] = 1;
    }
  }
}

// The triangles of a picture that are at least as solid as the cutoff, in pixels
export function traceLetters({ data, width, height }, cutoff) {
  const solid = Float32Array.from({ length: width * height }, (_, i) => data[4 * i + 3]);
  const loops = outlines(solid, width, height, cutoff).map(loop => simplify(loop, .3)).filter(loop => loop.length > 2);
  return fill(loops, 2).map(triangle => triangle.map(([x, y]) => [x + .5, y + .5]));
}

// A night picture that uses all of its range, and the strength that takes. The brightest hundredth may clip: right under a lamp
// it is white anyway, and the other signs on the sheet have to share its range.
async function stretch(image, { glow, width, height }) {
  const night = await sharp(image).removeAlpha().resize(width, height, { fit: 'fill' }).raw().toBuffer(), brightest = [];
  for (let i = 0; i < night.length; i += 3) brightest.push(Math.max(night[i], night[i + 1], night[i + 2]));
  const shining = brightest.filter(value => value > 8).sort((a, b) => a - b), top = shining[Math.floor(shining.length * .99)] ?? 0;
  return { glow: glow * (top / 255) ** 2.2, night: top ? night.map(value => Math.min(255, value * 255 / top)) : undefined };
}

// entries: { primitive, matrix, index } of each sign, as collectParts() finds them. Returns one part, or nothing without signs.
export async function packSigns(entries) {
  const pictures = new Map(), triangles = [];
  for (const { primitive, matrix, index } of entries) {
    const material = primitive.getMaterial(), texture = material?.getBaseColorTexture(), uvs = primitive.getAttribute('TEXCOORD_0')?.getArray();
    if (!texture?.getImage() || !uvs) throw new Error('A sign without a picture');
    const cutoff = material.getAlphaMode() === 'MASK' ? 255 * material.getAlphaCutoff() : 0;
    const lit = material.getEmissiveTexture(), key = lit && lit !== texture ? material : texture; // a picture can have another for the night
    if (!pictures.has(key)) {
      const { data, info } = await sharp(texture.getImage()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const picture = { data, width: info.width, height: info.height, cutoff, glow: material.getExtras().nightEmissiveStrength ?? 0, density: 1 };
      if (key === material && picture.glow) Object.assign(picture, await stretch(lit.getImage(), picture));
      if (cutoff) {
        picture.letters = traceLetters(picture, cutoff);
        spread(picture, cutoff);
      }
      pictures.set(key, picture);
    }
    const picture = pictures.get(key), { width, height } = picture;
    const positions = primitive.getAttribute('POSITION').getArray(), normals = primitive.getAttribute('NORMAL')?.getArray();
    const turn = new Matrix3().getNormalMatrix(matrix), mirrored = matrix.determinant() < 0;
    for (let t = 0; t < index.length; t += 3) {
      const ids = mirrored ? [index[t], index[t + 2], index[t + 1]] : [index[t], index[t + 1], index[t + 2]];
      const P = ids.map(i => new Vector3(...corner(positions, 3, i)).applyMatrix4(matrix));
      const facing = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])), area = facing.length();
      const N = ids.map(i => (normals ? new Vector3(...corner(normals, 3, i)).applyMatrix3(turn) : facing.clone()).normalize());
      const UV = ids.map(i => corner(uvs, 2, i).map((v, k) => v * [width, height][k]));
      const pixels = Math.abs((UV[1][0] - UV[0][0]) * (UV[2][1] - UV[0][1]) - (UV[1][1] - UV[0][1]) * (UV[2][0] - UV[0][0]));
      if (area < 1e-9 || pixels < 1e-6) continue;
      // pixels to a meter where the picture is largest
      const density = Math.sqrt(pixels / area);
      picture.density = picture.used ? Math.min(picture.density, density) : density;
      picture.used = true;
      if (!cutoff) {
        triangles.push({ picture, P, N, UV });
        continue;
      }
      const under = UV.flatMap(([u, v]) => [u, 0, v]), sum = (rows, w) => rows[0].clone().multiplyScalar(w[3]).addScaledVector(rows[1], w[4]).addScaledVector(rows[2], w[5]);
      for (const letter of picture.letters) {
        const cut = clipTriangle(letter.flatMap(([x, y]) => [x, 0, y]), under);
        const points = cut.map(w => ({ p: sum(P, w), n: sum(N, w).normalize(), uv: [0, 1].map(k => w[3] * UV[0][k] + w[4] * UV[1][k] + w[5] * UV[2][k]) }));
        for (let i = 2; i < points.length; i++) {
          let piece = [points[0], points[i - 1], points[i]];
          const face = piece[1].p.clone().sub(piece[0].p).cross(piece[2].p.clone().sub(piece[0].p));
          if (face.length() < 1e-9) continue;
          if (face.dot(facing) < 0) piece = [piece[0], piece[2], piece[1]];
          triangles.push({ picture, P: piece.map(({ p }) => p), N: piece.map(({ n }) => n), UV: piece.map(({ uv }) => uv) });
        }
      }
    }
  }
  if (!triangles.length) return null;

  const used = [...pictures.values()].filter(picture => picture.used), { width, height, places, sizes } = layOut(used);
  const strength = Math.max(...used.map(({ glow }) => glow)), day = [], night = [];
  await Promise.all(used.map(async (picture, i) => {
    const [w, h] = sizes[i], [left, top] = places[i];
    const fit = (data, channels) => sharp(data, { raw: { width: picture.width, height: picture.height, channels } }).removeAlpha().resize(w, h, { fit: 'fill' }).extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, extendWith: 'copy' }).raw().toBuffer();
    const tile = await fit(picture.data, 4);
    const size = { width: w + 2 * PAD, height: h + 2 * PAD, channels: 3 };
    day[i] = { input: tile, raw: size, left, top };
    // One strength covers the whole sheet, so a dimmer sign gets a darker picture
    const dim = strength ? (picture.glow / strength) ** (1 / 2.2) : 0;
    const lit = picture.night ? await fit(picture.night, 3) : tile;
    night[i] = { input: Buffer.from(lit.map(value => value * dim)), raw: size, left, top };
    Object.assign(picture, { place: ([x, y]) => [(left + PAD + x / picture.width * w) / width, (top + PAD + y / picture.height * h) / height] });
  }));
  const sheet = tiles => sharp({ create: { width, height, channels: 3, background: '#000' } }).composite(tiles).png({ compressionLevel: 1 }).toBuffer();
  const position = [], normal = [], uv = [];
  for (const { picture, P, N, UV } of triangles) {
    for (let k = 0; k < 3; k++) {
      position.push(...P[k].toArray());
      normal.push(...N[k].toArray());
      uv.push(...picture.place(UV[k]));
    }
  }
  return {
    position: new Float32Array(position), normal: new Float32Array(normal), uv: new Float32Array(uv),
    indices: Uint32Array.from({ length: position.length / 3 }, (_, i) => i), colors: [],
    image: await sheet(day), night: strength ? { image: await sheet(night), strength } : undefined, exact: true, signs: true,
  };
}
