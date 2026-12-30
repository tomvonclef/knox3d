// Bucket by the smallest released block. Only the manifest boxes decide
// membership, so larger blocks and gaps need no special addressing rules.
const CELL = 128;
const cell = x => Math.floor(x / CELL);
const key = (i, j) => i + ',' + j;

export function cityIndex(tiles) {
  if (!tiles.length) throw new Error('Empty city manifest');
  const cells = new Map(), ids = new Set();
  let west = Infinity, north = Infinity, east = -Infinity, south = -Infinity;
  for (const source of tiles) {
    const { id, box } = source;
    const [x, z, x1, z1] = box;
    if (!id || ids.has(id) || box.length !== 4 || !box.every(Number.isFinite) || x >= x1 || z >= z1) {
      throw new Error('Invalid city block ' + id);
    }
    ids.add(id);
    const tile = { ...source, key: id, x, z, dx: 0, dz: 0 };
    west = Math.min(west, x);
    north = Math.min(north, z);
    east = Math.max(east, x1);
    south = Math.max(south, z1);
    for (let j = cell(z); j < z1 / CELL; j++) {
      for (let i = cell(x); i < x1 / CELL; i++) {
        const address = key(i, j);
        if (!cells.has(address)) cells.set(address, []);
        cells.get(address).push(tile);
      }
    }
  }
  function at(x, z) {
    return cells.get(key(cell(x), cell(z)))?.find(({ box: [l, t, r, b] }) => x >= l && x < r && z >= t && z < b);
  }
  function query(x, z, across, ahead) {
    const left = Math.max(west, x - across), right = Math.min(east, x + across);
    const top = Math.max(north, z - ahead), bottom = Math.min(south, z + ahead);
    const found = new Set();
    // Include both sides of a seam even when the view just touches it.
    for (let j = Math.ceil(top / CELL) - 1; j <= cell(bottom); j++) {
      for (let i = Math.ceil(left / CELL) - 1; i <= cell(right); i++) {
        const bucket = cells.get(key(i, j));
        if (!bucket) continue;
        for (const tile of bucket) {
          const [l, t, r, b] = tile.box;
          if (l <= right && r >= left && t <= bottom && b >= top) found.add(tile);
        }
      }
    }
    return [...found];
  }
  return { bounds: [west, north, east, south], at, query };
}
