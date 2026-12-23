// The baked city as plain arrays: heights, nav grid, buildings. No rendering here, so it also runs in node.
export const HALF = 1024, SIZE = 2048;

async function gunzip(buf) {
  const s = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')));
  return s.arrayBuffer();
}
function undelta(b, off, w, h) {
  const d = new Int16Array(b, off, w * h), out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) { let a = 0; for (let i = 0; i < w; i++) { a = (a + d[j * w + i]) & 0xffff; out[j * w + i] = a / 100 - 20; } }
  return out;
}
export async function loadWorld(read) {
  const [city, ground, surf, nav, trees, stad, far, farb, farbr, extra, cars] = await Promise.all(['city', 'ground', 'surf', 'nav', 'trees', 'stadium', 'far', 'farb', 'farbr', 'extra', 'cars'].map(async n => gunzip(await read(`data/${n}.dat`))));
  const W = { city: JSON.parse(new TextDecoder().decode(city)) };
  const text = b => JSON.parse(new TextDecoder().decode(b)); W.extra = text(extra); W.cars = text(cars); W.farBridges = text(farbr); { const a = new Int16Array(farb), n = a.length / 6; W.farB = Array.from({ length: n }, (_, i) => [a[i] / 4, a[n + i] / 4, a[2 * n + i] / 5000, a[3 * n + i] / 10, a[4 * n + i] / 10, a[5 * n + i] / 10]); }
  W.ground = undelta(ground, 0, 513, 513);
  W.surf = undelta(surf, 0, 1024, 1024);
  W.cost0 = new Uint8Array(nav, 0, 512 * 512);
  const nh = new Uint16Array(nav.slice(512 * 512)); W.navH = Float32Array.from(nh, v => v / 100 - 20);
  const n = trees.byteLength / 11; W.nTrees = n;
  W.trees = { x: new Int16Array(trees.slice(0, 2 * n)), z: new Int16Array(trees.slice(2 * n, 4 * n)), y: new Uint16Array(trees.slice(4 * n, 6 * n)), h: new Uint8Array(trees.slice(6 * n, 7 * n)), r: new Uint8Array(trees.slice(7 * n, 8 * n)), c: new Uint8Array(trees.slice(8 * n)) };   // r: crown radius x 20
  const st = W.city.stadium, sn = st.w * st.h; W.stadH = Float32Array.from(new Uint16Array(stad.slice(0, sn * 2)), v => v / 100 - 20); W.stadM = new Uint8Array(stad.slice(sn * 2));
  const q = v => v / 20 - 400; W.farNear = Float32Array.from(new Uint16Array(far.slice(0, 129 * 129 * 2)), q); W.farR = new Float32Array(far.slice(129 * 129 * 2, 129 * 129 * 2 + 34 * 4)); W.farH = Float32Array.from(new Uint16Array(far.slice(129 * 129 * 2 + 34 * 4)), q);
  // bare ground, bilinear over the same 4 m grid the terrain mesh draws
  W.groundAt = (x, z) => {
    const u = Math.min(Math.max((x + HALF) / 4, 0), 511.999), v = Math.min(Math.max((z + HALF) / 4, 0), 511.999), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * 513 + i, g = W.ground;
    return a + b < 1 ? g[k] + (g[k + 1] - g[k]) * a + (g[k + 513] - g[k]) * b : g[k + 514] + (g[k + 513] - g[k + 514]) * (1 - a) + (g[k + 1] - g[k + 514]) * (1 - b);
  };
  // top surface (roofs, decks, ground), 2 m cells
  W.surfAt = (x, z) => { const i = (x + HALF) >> 1, j = (z + HALF) >> 1; return i < 0 || j < 0 || i > 1023 || j > 1023 ? 400 : W.surf[j * 1024 + i]; };
  W.cell = (x, z) => { const i = (x + HALF) >> 2, j = (z + HALF) >> 2; return i < 0 || j < 0 || i > 511 || j > 511 ? -1 : j * 512 + i; };
  // where feet go for people: nav height on decks, terrain elsewhere
  W.walkAt = (x, z) => { const c = W.cell(x, z), g = W.groundAt(x, z); if (c < 0) return g; const h = W.navH[c]; if (h < g + 1.4 || !W.cost0[c]) return g; 
    const u = (x + HALF) / 4 - .5, v = (z + HALF) / 4 - .5, i = Math.floor(u), j = Math.floor(v); let s = 0, w = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii > 511 || jj > 511) continue; const hh = W.navH[jj * 512 + ii]; if (Math.abs(hh - h) > 2.2) continue; const k = (a ? u - i : 1 - u + i) * (b ? v - j : 1 - v + j); s += hh * k; w += k; }
    return w > .01 ? s / w : h; };
  return W;
}
