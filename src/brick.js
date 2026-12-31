// Brick, and other rows too fine for the converted city's pictures: wood siding, ribbed metal and asphalt shingles. A wall is baked at 3 to
// 13 pixels a meter, and a course is about 8 cm, so the pictures only hold its average color. The export says where the rows are in a map
// beside each sheet, and a game draws them up close. Whatever is said of brick here and in the map's file name goes for all of them.
//
// A map has one byte for every 2 x 2 pixels of the sheet as exported. The high four bits are a slot, from 1, in the sheet's list of
// kinds, and 0 where there is no brick. The low four say how much of the spot is brick, from 0 to 15: the rest is glass or trim.
// A kind is [pattern, turn]. turn is in radians, for level brick: q = (x cos - z sin, x sin + z cos) lies square to its rows.

export const FACADE = 64, SIDING = 65; // stand for the brick and the lapped boards that facade.js paints on walls. The other numbers are patterns in common.js
// Meters from one course, or one paver's narrow side, to the next
export const COURSES = {
  16: .08, 17: .11, 21: .143, 23: .08, 24: .1016, 26: .078, 27: .075, 28: .082, 31: .1016, 37: .0725, 38: .0725, 39: .1, 40: .0725, 43: .068, 44: .0725, [FACADE]: .074, [SIDING]: .115,
};
export const MOST_KINDS = 15, SCALE = 2; // SCALE: pixels of the sheet along each side of a spot

// The sheet's list of kinds, and the slot of each. Only level brick needs a turn: on a wall, rows are level and run along it.
// Shingles follow the slope, whichever way it faces.
export function kindList() {
  const kinds = [];
  return {
    kinds,
    slot(pattern, turn = 0) {
      const at = Math.round(turn * 1000) / 1000, same = kinds.findIndex(([p, t]) => p === pattern && Math.abs(t - at) < .004);
      if (same >= 0) return same + 1;
      if (kinds.length < MOST_KINDS) return kinds.push([pattern, at]);
      return kinds.findIndex(([p]) => p === pattern) + 1; // a turn too many: the wrong way round is better than none
    },
  };
}

const linear = Float32Array.from({ length: 256 }, (_, i) => (i <= 10 ? i / 255 / 12.92 : ((i / 255 + .055) / 1.055) ** 2.4));
// How much of a pixel is brick: 0 to 1. It is baked once as it is and once with the brick at half its brightness.
export function brickShare(plain, dimmed, i) {
  const sum = pixels => linear[pixels[i]] + linear[pixels[i + 1]] + linear[pixels[i + 2]], all = sum(plain);
  return all < .004 ? 0 : Math.min(1, Math.max(0, 2 * (1 - sum(dimmed) / all)));
}

// Marks the brick of one piece of the sheet. map: { data, width, height }. piece: { x, y, w, h } in pixels of the sheet.
// share(x, y): how much of that pixel is brick, or -1 where nothing is drawn. slot(): asked for once, if there is any brick.
export function markPiece(map, { x, y, w, h }, share, slot) {
  const left = Math.ceil(x / SCALE), top = Math.ceil(y / SCALE), right = Math.floor((x + w) / SCALE), bottom = Math.floor((y + h) / SCALE), across = right - left, found = new Int8Array(Math.max(0, across * (bottom - top))).fill(-1);
  let any = false;
  for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) {
    let sum = 0, drawn = 0;
    for (let b = 0; b < SCALE; b++) for (let a = 0; a < SCALE; a++) { const s = share(i * SCALE + a, j * SCALE + b); if (s >= 0) { sum += s; drawn++; } }
    if (!drawn) continue;
    const level = Math.round(sum / drawn * 15);
    found[(j - top) * across + i - left] = level;
    any ||= level > 3;
  }
  if (!any) return;
  const high = slot() << 4;
  for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) {
    let level = found[(j - top) * across + i - left];
    // Carry the edge on by a spot, so that brick doesn't fade out where its piece ends
    if (level < 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (i + a >= left && i + a < right && j + b >= top && j + b < bottom) level = Math.max(level, found[(j + b - top) * across + i + a - left]);
    if (level > 0) map.data[j * map.width + i] = high | level;
  }
}
