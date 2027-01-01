// Palette swatch encoding, sheen/light packing, and color sampling for MeshLoD conversion.
import sharp from 'sharp';
import { Color } from 'three';

// MeshLoD carries UVs, but no glTF COLOR_0. Give each color its own cell and
// every triangle one point at the middle of it. The converter keeps the borders
// between those points, and a texture lookup can't reach a neighboring cell.
export const PALETTE_CELL = 4;
export const PALETTE_COLUMNS = 64;
export const paletteRows = colors => Math.ceil(colors.length / PALETTE_COLUMNS);

export function swatches(colors) {
  const width = PALETTE_CELL * PALETTE_COLUMNS;
  const height = PALETTE_CELL * paletteRows(colors);
  const bytes = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = Math.floor(y / PALETTE_CELL) * PALETTE_COLUMNS + Math.floor(x / PALETTE_CELL);
      bytes.writeUIntBE(colors[Math.min(colors.length - 1, i)] & 0xffffff, (y * width + x) * 3, 3);
    }
  }
  return sharp(bytes, { raw: { width, height, channels: 3 } });
}

// Glass and trim can share a plain color, so a shiny one counts as another color, marked by a bit above the 24 of its color.
// sheens: the roughness and metalness of the triangles of each, summed, with their number
export const SHINY = 1 << 24;
export const GLOSSY = 128; // of 255. Anything less rough is shiny

export function addSheen(sheens, color, roughness, metalness) {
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
export const LIT = 1 << 25;
export const DARK = 16; // of 255: light too weak to keep, as in writeNight
export const SHEET_STRENGTH = 4;

export const lightKey = rgb => (Math.max(...rgb) < DARK ? 0 : rgb.reduce((key, value) => key * 256 + Math.round(value), 0) * LIT);
export const lightOf = key => Math.floor(key / LIT);

// The same cells as the palette's, with full occlusion in red, roughness in green and metalness in blue
export const sheenOf = (key, sheens) => {
  const [roughness, metalness, count] = sheens.get(key % LIT) ?? [255, 0, 1];
  return 0xff0000 + Math.round(roughness / count) * 256 + Math.round(metalness / count);
};

// Knox3D bakes each plain color into an 8-pixel cell of the sheet and maps
// triangles to about one pixel inside it. Those cells blur together in a smaller
// sheet or a distant mipmap, so read their color from the original.
export function flatColors(sheet, uv, index, surface, sheens, night) {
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

// Glass has no sheet, and one light for all of it, kept as brightly as the sheets keep theirs.
export function lightOfGlass(material) {
  const { nightEmissiveFactor, nightEmissiveStrength = 1 } = material?.getExtras() ?? {};
  if (!nightEmissiveFactor || material.getEmissiveTexture()) return 0;
  const { r, g, b } = new Color().fromArray(nightEmissiveFactor).multiplyScalar(nightEmissiveStrength / SHEET_STRENGTH).convertLinearToSRGB();
  return lightKey([r, g, b].map(value => Math.min(255, value * 255)));
}

export function vertexColor(primitive) {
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
