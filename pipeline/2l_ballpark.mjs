// Puts Covenant Health Park into the baked map: `node pipeline/2l_ballpark.mjs`.
// The 2016 survey and the open map know nothing of the field, so the site was
// one flat roof over the pit of a packing plant. This works on public/data
// directly, needs no work folder, and gives the same files however often it runs.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import sharp from 'sharp';
import * as P from '../src/ballparkPlan.js';

const HALF = 1024, at = n => new URL(`../public/data/${n}`, import.meta.url);
const load = n => gunzipSync(readFileSync(at(n))), save = (n, b) => { if (!load(n).equals(b)) writeFileSync(at(n), gzipSync(b, { level: 9 })); };
const { inside, height, plan, place } = P, enc = y => Math.round((y + 20) * 100);
const undelta = (b, w, h) => { const o = new Uint16Array(w * h); for (let j = 0; j < h; j++) { let a = 0; for (let i = 0; i < w; i++) o[j * w + i] = a = (a + b.readInt16LE((j * w + i) * 2)) & 0xffff; } return o; };
const delta = (o, w, h) => { const b = Buffer.alloc(w * h * 2); for (let j = 0; j < h; j++) { let a = 0; for (let i = 0; i < w; i++) { const v = o[j * w + i]; b.writeUInt16LE((v - a) & 0xffff, (j * w + i) * 2); a = v; } } return b; };
const near = (line, u, v) => { let d = 1e9; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [a, b] = line[j], [p, q] = line[i], L = (p - a) ** 2 + (q - b) ** 2, t = L ? Math.max(0, Math.min(1, ((u - a) * (p - a) + (v - b) * (q - b)) / L)) : 0; d = Math.min(d, Math.hypot(a + (p - a) * t - u, b + (q - b) * t - v)); } return d; };

const DECK = P.deck(), TIERS = Object.values(P.BLOCKS).map(b => ({ b, ring: P.footing(b) }));
const TERRACE = [...P.terraceLine(0), ...P.terraceLine(21).reverse()];
const homes = [P.DELANEY, P.YARDLEY.base, P.YARDLEY.south, P.YARDLEY.long, P.YARDLEY.wingWest], shops = [...Object.values(P.SHOPS), P.CLUBHOUSE];

// ---- the bare ground. Grid posts stay a little under whatever the model lays over them. reach is
// how far a post's slope carries: the longest side of a triangle in its grid, in feet
const LOW = height(P.DUGOUT - .9);
function ground(u, v, y, reach, floor) {
  if (P.DUGOUTS.some(([a, b]) => near([a, b], u, v) < 34)) return LOW;
  if (near(P.WALL, u, v) < 2 && P.creekAt(u, v)[1] < -4) return LOW; // a post in the crack between two outlines
  // a post of the yard within reach of the creek wall would slope out in front of it
  const [t, s] = P.creekAt(u, v), brink = inside(P.YARD, u, v) && t > 0 && s > -5;
  if (brink) return height(P.CREEK_BED);
  if (inside(P.WALL, u, v) || inside(P.PENS, u, v) || inside(P.YARD, u, v)) return floor;
  if (t > 0 && t < P.CREEK_END && s > 0 && s < 115) {
    if (s <= P.BED) return Math.min(y, height(P.CREEK_BED));
    if (s <= P.BANK) return height(P.CREEK_BED + (P.CONCOURSE - .6 - P.CREEK_BED) * (s - P.BED) / (P.BANK - P.BED));
    if (s <= P.WALK + 6) return height(P.CONCOURSE - .3);
  }
  const deck = inside(DECK, u, v) || inside(P.POOL, u, v), seats = TIERS.some(q => inside(q.ring, u, v)) || inside(TERRACE, u, v);
  if (seats || (deck && (near(P.WALL, u, v) < reach || near(P.PENS, u, v) < reach || TIERS.some(q => near(q.ring, u, v) < reach)))) return Math.min(floor, height(-1));
  return deck ? Math.min(y, height(P.CONCOURSE - 1.6)) : y;
}
const g = undelta(load('ground.dat'), 513, 513); let posts = 0;
for (let j = 0; j < 513; j++) for (let i = 0; i < 513; i++) { const x = i * 4 - HALF, z = j * 4 - HALF; if (x < 420 || x > 800 || z > -860) continue; const [u, v] = plan(x, z), k = j * 513 + i, y = g[k] / 100 - 20, n = enc(ground(u, v, y, 19, height(-.2))); if (n !== g[k]) { g[k] = n; posts++; } }
save('ground.dat', delta(g, 513, 513));
const rim = load('rim.dat'); let rims = 0;
for (let j = 0; j < 305; j++) for (let i = 0; i < 305; i++) {
  const x = i * 8 - 1216, z = j * 8 - 1216; if (x < 420 || x > 800 || z > -1000) continue;
  const [u, v] = plan(x, z), k = (j * 305 + i) * 2, y = rim.readUInt16LE(k) / 100 - 20;
  // the ground past the edge is eased into the last row inside it, which can lift these posts by the
  // difference between the two, so on the field they all lie as low as the dugouts
  const n = enc(ground(u, v, y, 38, LOW));
  if (n !== rim.readUInt16LE(k)) { rim.writeUInt16LE(n, k); rims++; }
}
save('rim.dat', rim);
// the coarse box that stood for Yardley Flats among the buildings past the edge: six columns, x and z first, in quarter meters
{ const far = load('farb.dat'), n = far.length / 12, keep = [...Array(n).keys()].filter(i => { const [u, v] = plan(far.readInt16LE(i * 2) / 4, far.readInt16LE((n + i) * 2) / 4); return !(u > -376 && u < 366 && v > -153 && v < 560); });
  if (keep.length < n) save('farb.dat', Buffer.concat([0, 1, 2, 3, 4, 5].flatMap(c => keep.map(i => far.subarray((c * n + i) * 2, (c * n + i) * 2 + 2))))); }

// ---- the buildings: the site keeps its 36 numbers, now with what stands there
const city = JSON.parse(load('city.dat')), old = [];
for (const [n, [name, seed, style, wall, roof, lo, hi, ring]] of P.PARTS) {
  old.push(city.parts[n][0][0]);
  city.parts[n] = [[ring.flatMap(([u, v]) => place(u, v).map(c => Math.round(c * 10)))], Math.round(height(lo) * 10), Math.round(height(hi) * 10), [style, wall], seed, roof, 0];
  if (name) { const [x, z] = place(ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length), area = Math.abs(ring.reduce((s, [a, b], i) => { const [p, q] = ring[(i + 1) % ring.length]; return s + a * q - p * b; }, 0)) / 2 * P.FT ** 2, row = [name, Math.round(x), Math.round(z), Math.round((hi - lo) * P.FT), Math.round(area)], i = city.named.findIndex(q => q[0] === name); if (i < 0) city.named.push(row); else city.named[i] = row; }
}
// the footbridge to the greenway is level, a story above the creek
for (const [d] of city.decks) if (Math.abs(d[0] - 6733) < 2 && Math.abs(d[1] + 9979) < 2) for (let i = 2; i < d.length; i += 3) d[i] = Math.round(height(P.CONCOURSE) * 10);
save('city.dat', Buffer.from(JSON.stringify(city)));

// ---- the top of everything (2 m), and where feet go (4 m)
const gy = (x, z) => { const a = Math.min(Math.max((x + HALF) / 4, 0), 511.999), b = Math.min(Math.max((z + HALF) / 4, 0), 511.999), i = a | 0, j = b | 0, p = a - i, q = b - j, k = j * 513 + i, h = n => g[n] / 100 - 20; return p + q < 1 ? h(k) + (h(k + 1) - h(k)) * p + (h(k + 513) - h(k)) * q : h(k + 514) + (h(k + 513) - h(k + 514)) * (1 - p) + (h(k + 1) - h(k + 514)) * (1 - q); };
const bridge = city.decks.find(([d]) => Math.abs(d[0] - 6733) < 2 && Math.abs(d[1] + 9979) < 2)[0], span = [[bridge[0] / 10, bridge[1] / 10], [bridge.at(-3) / 10, bridge.at(-2) / 10]];
// Height, and what it is: 'field', 'deck', 'seats', 'roof', 'creek' or undefined for bare ground.
// People walk under what starts a story above the concourse, so feet leaves those roofs out.
function surface(x, z, feet = false) {
  const [u, v] = plan(x, z);
  let best; for (const [, [, , , , , lo, hi, ring]] of P.PARTS) if (hi > (best ?? -99) && !(feet && lo > P.CONCOURSE + 8 && lo < 48) && inside(ring, u, v)) best = hi;
  if (best !== undefined) return [height(best), 'roof'];
  if (near(span, x, z) < 2.6) return [height(P.CONCOURSE), 'deck'];
  if (inside(P.WALL, u, v)) return [P.FIELD, 'field'];
  for (const { b, ring } of TIERS) if (inside(ring, u, v)) { const d = near(P.tierLine(b, 0), u, v); return [height((b.tiers.find(q => d < q[1]) ?? b.tiers.at(-1))[2]), 'seats']; }
  if (inside(TERRACE, u, v)) { const d = near(P.RIGHT.slice(), u, v); return [height((P.TERRACES.find(q => d < q[1]) ?? P.TERRACES[2])[2]), 'seats']; }
  for (const [a, b, c, d, low] of P.STAIRS) if (u < a && u > b && v > c && v < d) return [height(low + (P.CONCOURSE - low) * (u - b) / (a - b)), 'stairs'];
  if (inside(DECK, u, v) || inside(P.POOL, u, v)) return [height(P.CONCOURSE), 'deck'];
  if (inside(P.PENS, u, v) || inside(P.YARD, u, v)) return [P.FIELD, 'yard'];
  const [t, s] = P.creekAt(u, v);
  if (t > 0 && t < P.CREEK_END && s > 0 && s < P.BANK) return [gy(x, z), 'creek'];
  if (t > 0 && t < P.CREEK_END - 20 && s >= P.BANK && s < P.WALK) return [height(P.CONCOURSE), 'deck'];
  return [gy(x, z)];
}
const poly = old.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push([r[i] / 10, r[i + 1] / 10]); return o; }), was = (x, z) => poly.some(r => inside(r, x, z));
const surf = undelta(load('surf.dat'), 1024, 1024), nav = load('nav.dat'), N = 512 * 512; let tops = 0, cells = [];
// a second run finds the new outlines in the map, so take the whole site as the area to redo
const SITE = [[445.3, -1036], [620.1, -1170.3], [773.3, -976.9], [673.1, -961.1], [674.6, -924.8], [600, -912], [540.8, -904.3], [503.1, -908.5], [472.9, -895.4], [464.5, -906.4], [462.6, -917.2], [460.1, -961.3], [460.3, -985.3], [457.5, -1020.2]];
const redo = (x, z) => inside(SITE, x, z) || was(x, z) || surface(x, z)[1];
for (let j = 0; j < 80; j++) for (let i = 720; i < 912; i++) { const x = i * 2 + 1 - HALF, z = j * 2 + 1 - HALF; if (!redo(x, z)) continue; const k = j * 1024 + i, n = enc(surface(x, z)[0]); if (n !== surf[k]) { surf[k] = n; tops++; } }
save('surf.dat', delta(surf, 1024, 1024));
const COST = { field: 17, deck: 13, yard: 13, seats: 0, roof: 0, creek: 0, stairs: 13 };
for (let j = 0; j < 40; j++) for (let i = 360; i < 456; i++) {
  const x = i * 4 + 2 - HALF, z = j * 4 + 2 - HALF; if (!redo(x, z)) continue;
  const all = [-1.3, 0, 1.3].flatMap(a => [-1.3, 0, 1.3].map(b => surface(x + a, z + b, true))), share = k => all.filter(q => k.includes(q[1])).length / 9, [y, what] = all[4], k = j * 512 + i;
  const cost = share(['roof', 'seats', 'creek']) > .4 ? 0 : COST[what] ?? 13, yy = cost && what !== 'stairs' ? all.filter(q => q[1] === what).reduce((s, q, _, a) => s + q[0] / a.length, 0) : gy(x, z);
  if (nav[k] !== cost || nav.readUInt16LE(N + k * 2) !== enc(yy)) cells.push([x, z, nav[k], cost, +yy.toFixed(2)]);
  nav[k] = cost; nav.writeUInt16LE(enc(yy), N + k * 2);
}
save('nav.dat', nav);

// ---- the printed map, which had one brown block here
const { data: px, info } = await sharp(readFileSync(at('mini.webp'))).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let dots = 0;
const INK = { field: [141, 176, 108], yard: [226, 216, 196], deck: [226, 216, 196], stairs: [214, 204, 186], seats: [186, 178, 166], roof: [150, 136, 120], creek: [130, 170, 172] };
for (let j = 0; j < 80; j++) for (let i = 720; i < 912; i++) { const x = i * 2 + 1 - HALF, z = j * 2 + 1 - HALF; if (!redo(x, z)) continue; const what = surface(x, z)[1], [u, v] = plan(x, z), k = (j * info.width + i) * 3; let c = what === 'creek' && P.creekAt(u, v)[1] > P.BED ? [156, 171, 120] : INK[what] ?? INK.deck; if (what === 'field' && !inside(P.GRASS, u, v)) c = [196, 160, 128]; if (c.some((n, q) => px[k + q] !== n)) { c.forEach((n, q) => { px[k + q] = n; }); dots++; } }
if (dots) await sharp(px, { raw: info }).webp({ lossless: true, effort: 6 }).toFile(at('mini.webp').pathname);

console.log(`${posts} ground posts, ${rims} rim posts, ${tops} top cells, ${cells.length} walk cells and ${dots} map dots changed`);
if (process.argv.includes('--cells')) for (const c of cells) console.log(c.join(' '));
