// The wear, tar, drives, covers and paved crossings that roadPaint() lays on the ground, packed so that a game can look up what lies at a
// place while it draws the ground there: one table of 32-bit numbers for each block. tools/bake.js packs it and groundPlugin.js reads it.
//
// Four sections follow one another, each padded to whole groups of four numbers:
//   cells      one number for each square meter, row by row from the northwest: first item * 256 + how many
//   triangles  three corners and a spare each, in the order they are painted
//   corners    16 floats each: x, z and two spares, then aA, aB and aC of roadPaint()
//   items      the triangles that touch each cell, by number
export const ACROSS = 1024; // groups of four numbers in a row of the texture
const CORNER = 16;

const grouped = n => Math.ceil(n / 4);
// Where each section starts, in groups of four, and how many there are in all
export function sections({ cells: [w, h], triangles, corners, items }) {
  const first = grouped(w * h), second = first + triangles, third = second + corners * CORNER / 4;
  return { triangles: first, corners: second, items: third, groups: third + grouped(items) };
}

// Whether a triangle reaches into a square: some edge of either would part them if not. corners: three [x, z]
function reaches(corners, x, z, side) {
  const xs = corners.map(p => p[0]), zs = corners.map(p => p[1]);
  if (Math.max(...xs) < x || Math.min(...xs) > x + side || Math.max(...zs) < z || Math.min(...zs) > z + side) return false;
  return corners.every((p, i) => {
    const q = corners[(i + 1) % 3], other = corners[(i + 2) % 3], nx = q[1] - p[1], nz = p[0] - q[0], away = (X, Z) => (X - p[0]) * nx + (Z - p[1]) * nz;
    const inside = Math.sign(away(...other)), far = Math.max(...[[x, z], [x + side, z], [x, z + side], [x + side, z + side]].map(at => away(...at) * inside));
    return far >= 0;
  });
}

// triangles: rows of three corners, [x, z, ...aA, ...aB, ...aC], in the order they are painted. box: [west, north, east, south]
export function packRoads(triangles, [x0, z0, x1, z1]) {
  const w = x1 - x0, h = z1 - z0, cells = Array.from({ length: w * h }, () => []), corners = [], known = new Map(), numbers = [];
  for (const triangle of triangles) {
    const at = triangle.map(([x, z]) => [x, z]), xs = at.map(p => p[0] - x0), zs = at.map(p => p[1] - z0), n = numbers.length / 4;
    if (Math.abs((at[1][0] - at[0][0]) * (at[2][1] - at[0][1]) - (at[2][0] - at[0][0]) * (at[1][1] - at[0][1])) < 1e-9) continue;
    let used = false;
    for (let k = Math.max(0, Math.floor(Math.min(...zs))); k <= Math.min(h - 1, Math.floor(Math.max(...zs))); k++) {
      for (let i = Math.max(0, Math.floor(Math.min(...xs))); i <= Math.min(w - 1, Math.floor(Math.max(...xs))); i++) {
        if (reaches(at, x0 + i, z0 + k, 1)) used = cells[k * w + i].push(n);
      }
    }
    if (!used) continue;
    for (const [x, z, ...rest] of triangle) {
      const row = [x, z, 0, 0, ...rest].map(Math.fround), key = row.join();
      if (row.length !== CORNER || !row.every(Number.isFinite)) throw new Error('Not a corner of road paint');
      if (!known.has(key)) known.set(key, corners.push(row) - 1);
      numbers.push(known.get(key));
    }
    numbers.push(0);
  }
  const items = cells.flat(), sizes = { at: [x0, z0], cells: [w, h], triangles: numbers.length / 4, corners: corners.length, items: items.length };
  const at = sections(sizes), data = new Uint32Array(at.groups * 4);
  let first = 0;
  cells.forEach((list, i) => {
    if (list.length > 255) throw new Error('Too much road paint in one place');
    data[i] = first * 256 + list.length;
    first += list.length;
  });
  data.set(numbers, at.triangles * 4);
  new Float32Array(data.buffer).set(corners.flat(), at.corners * 4);
  data.set(items, at.items * 4);
  return { ...sizes, data };
}
