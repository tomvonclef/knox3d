// The wear, tar, drives, covers and paved crossings that roadPaint() lays on the ground, the surfaces of bridges, and Neyland Stadium's
// seats and field, as a game needs them to draw them up close: one table for each block. tools/bake.js packs it and groundPlugin.js reads it.
//
// The table is 32-bit numbers. First come the corners, 16 floats each: x, z, y and a mark, then aA, aB and aC of roadPaint().
// The mark is 1 on a bridge. A piece of a bridge has aD of deckMat() for aA and nothing more. In the stadium that is what seats() takes,
// or field() where the mark is 1. After the corners come the triangles, three corners each by number: LISTS in order, and the paint in the
// order it is laid.
export const CORNER = 16;
export const LISTS = ['decks', 'stands', 'paint'];

// lists: { decks, stands, paint }, each triangles of three corners, and each corner [x, z, y, mark, ...aA, ...aB, ...aC]
export function packRoads(lists) {
  const corners = [], known = new Map(), numbers = [], counts = LISTS.map(name => {
    const before = numbers.length;
    for (const triangle of lists[name] ?? []) {
      const [a, b, c] = triangle;
      if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) < 1e-9) continue;
      for (const corner of triangle) {
        const row = corner.map(Math.fround), key = row.join();
        if (row.length !== CORNER || !row.every(Number.isFinite)) throw new Error('Not a corner of road paint');
        if (!known.has(key)) known.set(key, corners.push(row) - 1);
        numbers.push(known.get(key));
      }
    }
    return [name, (numbers.length - before) / 3];
  });
  const data = new Uint32Array(corners.length * CORNER + numbers.length);
  new Float32Array(data.buffer).set(corners.flat());
  data.set(numbers, corners.length * CORNER);
  return { corners: corners.length, ...Object.fromEntries(counts), data };
}

export const tableBytes = sizes => (sizes.corners * CORNER + LISTS.reduce((sum, name) => sum + sizes[name], 0) * 3) * 4;

function viewBytes(input) {
  if (!ArrayBuffer.isView(input)) return { buffer: input, byteOffset: 0, byteLength: input.byteLength };
  if (input.byteOffset % 4 === 0) return { buffer: input.buffer, byteOffset: input.byteOffset, byteLength: input.byteLength };
  const copy = new Uint8Array(input.buffer, input.byteOffset, input.byteLength).slice();
  return { buffer: copy.buffer, byteOffset: 0, byteLength: copy.byteLength };
}

// What to draw, from the file: { decks, stands, paint }, each { positions, normals, uvs, indices } or null. Triangles run clockwise as seen from
// above, and uvs holds each corner's number, by which the shader finds the rest in the table.
export function roadShapes(buffer, sizes) {
  const { buffer: raw, byteOffset, byteLength } = viewBytes(buffer);
  if (byteLength !== tableBytes(sizes)) throw new Error('Unexpected size of a table of road paint');
  const cornerValues = sizes.corners * CORNER;
  const rows = new Float32Array(raw, byteOffset, cornerValues), numbers = new Uint32Array(raw, byteOffset + cornerValues * 4, (byteLength - cornerValues * 4) / 4);
  const shape = (first, count) => {
    if (!count) return null;
    const own = new Map(), indices = new Uint32Array(count * 3), slopes = new Map(), at = n => [rows[n * CORNER], rows[n * CORNER + 2], rows[n * CORNER + 1]];
    for (let t = 0; t < count; t++) {
      const three = Array.from(numbers.subarray((first + t) * 3, (first + t) * 3 + 3)), [a, b, c] = three.map(at), u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (n[1] > 0) three.reverse(); else n = n.map(w => -w);
      three.forEach((corner, j) => {
        if (!own.has(corner)) own.set(corner, own.size);
        indices[t * 3 + j] = own.get(corner);
        const key = at(corner).join(), sum = slopes.get(key) ?? slopes.set(key, [0, 0, 0]).get(key);
        n.forEach((w, i) => { sum[i] += w; });
      });
    }
    const positions = new Float32Array(own.size * 3), normals = new Float32Array(own.size * 3), uvs = new Float32Array(own.size * 2);
    for (const [corner, i] of own) {
      const place = at(corner), slope = slopes.get(place.join()), length = Math.hypot(...slope);
      positions.set(place, i * 3);
      normals.set(length > 0 ? slope.map(w => w / length) : [0, 1, 0], i * 3);
      uvs[i * 2] = corner;
    }
    return { positions, normals, uvs, indices };
  };
  let first = 0;
  return Object.fromEntries(LISTS.map(name => [name, shape((first += sizes[name]) - sizes[name], sizes[name])]));
}
