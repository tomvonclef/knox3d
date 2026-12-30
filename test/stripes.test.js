import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { onDeck } from '../tools/deckPaint.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { summitSpan } from '../src/summitBridge.js';
import { streetMarks } from '../src/stripes.js';
import { dividers, medians, raisedMedians } from '../src/medians.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const paint = roadPaint(W, {}, [], () => false).geometry.attributes;
const points = r => Array.from({ length: r[0].length / 2 }, (_, i) => [r[0][2 * i] / 10, r[0][2 * i + 1] / 10]);
const road = r => ({ name: r[3], p: points(r), w: r[1] / 10, cl: r[2], one: !!r[5],
  nl: Math.max(r[5] ? 1 : 2, r[6] || Math.round(r[1] / 34)) });
const unpack = code => ({ center: code & 3, left: code >> 2 & 1, right: code >> 3 & 1,
  edges: [code >> 4 & 3, code >> 6 & 3], lanes: code >> 8 & 15, split: code >> 12 & 7, bare: code >> 19 & 1 });
const drives = W.city.roads.filter(r => r[2] <= 4);
// every ribbon vertex, not the crossing bars
const ribbon = [];
for (let i = 0; i < paint.aA.count; i++) if (paint.aA.getW(i) > 0) {
  ribbon.push({ x: paint.position.getX(i), y: paint.position.getY(i), z: paint.position.getZ(i), v: paint.aA.getX(i),
    bridge: (paint.aA.getW(i) & 256) > 0, px: paint.aC.getX(i), half: paint.aC.getY(i), clear: paint.aC.getW(i), ...unpack(paint.aC.getZ(i)) });
}
const near = (x, z, d) => ribbon.filter(q => Math.hypot(q.x - x, q.z - z) < d);

test('every key in the marking table names a street, and every point key exactly one', () => {
  const src = readFileSync(new URL('../src/stripes.js', import.meta.url), 'utf8');
  let count = 0;
  for (const [, name, part] of src.matchAll(/'([^'@\n]+)(?:@([^'\n]+))?': '/g)) {
    count++;
    const found = drives.filter(r => r[3] === name);
    assert.ok(found.length, name);
    const point = /^(to )?(-?\d+),(-?\d+)$/.exec(part ?? '');
    if (!point) continue;
    const key = point.slice(2).map(Number);
    const hits = found.filter(r => r[1] >= 70 && (point[1] ? r[0].slice(-2) : r[0].slice(0, 2)).every((v, i) => v === key[i]));
    assert.equal(hits.length, 1, `${name}@${part}`);
  }
  assert.ok(count > 90);
  for (const r of drives) for (const m of streetMarks(road(r))) {
    assert.ok(m.lanes > 0 && m.lanes < 16 && m.split < 8 && (m.center === 0 || m.split < m.lanes), r[3]);
  }
});

test('Gay Street has two lanes between curb parking and Town View four without any', () => {
  for (const [name, count, lanes, bays] of [['South Gay Street', 5, 2, true], ['Town View Drive', 3, 4, false]]) {
    const marks = drives.filter(r => r[3] === name).map(r => streetMarks(road(r))[0]).filter(m => m.lanes === lanes);
    assert.ok(marks.length >= count);
    for (const m of marks) assert.deepEqual([m.center, m.left, m.right], [1, bays, bays]);
  }
  assert.ok(drives.filter(r => r[3] === 'Town View Drive').every(r => r[1] === 140));
});

test('a street with an odd number of lanes keeps its yellow lines off the middle of a lane', () => {
  for (const r of drives.filter(r => !r[5] && r[2] < 3)) {
    const q = road(r), [m] = streetMarks(q);
    if (m.lanes % 2) assert.ok(m.center === 3 || m.split !== m.lanes / 2, r[3]);
  }
  const broadway = drives.find(r => r[3] === 'North Broadway' && r[6] === 3 && !r[5]);
  assert.equal(streetMarks(road(broadway))[0].center, 3);
});

test('paint on every elevated highway lies on its deck', () => {
  let checked = 0;
  for (const r of drives.filter(r => r[4] && r[3] !== 'West 5th Avenue')) {
    const p = points(r), L = p.slice(1).reduce((d, q, i) => d + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
    if (L < 40) continue;
    let s = L / 2, i = 1;
    for (; i < p.length - 1; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= d) break; s -= d; }
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), [x, z] = [0, 1].map(k => p[i - 1][k] + (p[i][k] - p[i - 1][k]) * s / d);
    // the deck that runs under the middle of this road
    let deck = null, best = 1;
    for (const [q] of W.city.decks) for (let k = 0; k + 5 < q.length; k += 3) {
      const a = [q[k] / 10, q[k + 1] / 10], e = [q[k + 3] / 10 - a[0], q[k + 4] / 10 - a[1]];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * e[0] + (z - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1)));
      const off = Math.hypot(a[0] + e[0] * t - x, a[1] + e[1] * t - z);
      if (off < best) { best = off; deck = (q[k + 2] + (q[k + 5] - q[k + 2]) * t) / 10; }
    }
    if (deck === null) continue;
    const here = near(x, z, 4).filter(q => q.bridge && Math.abs(q.v) < 2);
    // Summit Hill has individual markings on a shared deck. Check the
    // same radius and height against those vertices in the full city.
    if (summitSpan(r)) {
      const { position, aA } = paint;
      for (let j = 0; j < position.count; j++) {
        const flag = aA.getW(j);
        if (flag < 0 && onDeck(flag) && Math.hypot(position.getX(j) - x, position.getZ(j) - z) < 4)
          here.push({ y: position.getY(j) });
      }
    }
    assert.ok(here.some(q => Math.abs(q.y - deck) < .5), `${r[3] || 'ramp'} at ${x.toFixed()}, ${z.toFixed()}`);
    checked++;
  }
  assert.ok(checked > 15);
});

test('two opposite roadways divide the pavement between them', () => {
  // East Blount Avenue, Hall of Fame Drive and Western Avenue
  for (const [x, z] of [[451.3, 839.1], [444.2, -911.9]]) {
    const here = near(x, z, 9);
    assert.ok(here.length);
    for (const q of here) assert.ok(q.half < 7.01);
    assert.ok(here.some(q => Math.abs(q.px - q.v) > .5), 'the painted lanes move off the middle');
  }
  const strips = dividers(W.city);
  assert.equal(strips.length, medians.length);
  // no lane paint on the raised part
  for (const rows of strips) for (const [ax, az, bx, bz] of rows.filter((_, i) => i % 8 === 4)) {
    const x = (ax + bx) / 2, z = (az + bz) / 2;
    for (const q of near(x, z, 1)) if (Math.abs(q.half) > 1) assert.ok(Math.abs(q.px) > q.half - .9, `${x}, ${z}`);
  }
});

test('lane lines stop at a crosswalk in the middle of a block', () => {
  const here = near(738.9, -324.3, 1.5);       // Howard Baker Jr. Avenue
  assert.ok(here.some(q => q.bare));
  assert.ok(ribbon.some(q => !q.bare && Math.hypot(q.x - 738.9, q.z + 324.3) < 6));
});

test('a ramp gives way to the road it joins', () => {
  assert.ok(ribbon.some(q => q.clear < 0));
  assert.ok(ribbon.some(q => q.edges.includes(3)));      // dotted where it crosses the edge line
  for (const q of ribbon) assert.ok(Number.isFinite(q.px) && q.half > 0 && q.clear >= -3 && q.clear <= 3);
});

test('the raised medians stand a curb above the street', () => {
  const islands = raisedMedians(W);
  assert.equal(islands.length, medians.flatMap(m => m.islands).filter(i => !i.painted).length);
  for (const [g] of islands) {
    assert.ok(g.p.length && g.p.every(Number.isFinite));
    let top = -1;
    for (let i = 0; i < g.p.length; i += 3) top = Math.max(top, g.p[i + 1] - W.groundAt(g.p[i], g.p[i + 2]));
    assert.ok(top > .14 && top < .25);
  }
});

test('the traffic filter distinguishes travel lanes from marked parking bays', () => {
  const { cars } = W.cars;
  let dropped = 0;
  for (let i = 0; i < cars.length; i += 6) dropped += W.inTraffic(cars[i] / 10, cars[i + 1] / 10);
  assert.ok(dropped > 1600 && dropped < 1800, dropped);
  assert.ok(W.inTraffic(-603.7, 974.5), 'white paint on the stadium crossing is not a car');
  const point = (r, off) => {
    const [a, b] = points(r), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    return [(a[0] + b[0]) / 2 - dz * off, (a[1] + b[1]) / 2 + dx * off];
  };
  const town = drives.find(r => r[3] === 'Town View Drive' && r[0][0] === 8036);
  for (const v of [-6, 0, 6]) assert.ok(W.inTraffic(...point(town, v)));
  const gay = drives.find(r => r[3] === 'South Gay Street' && streetMarks(road(r))[0].left && r[0].length > 4);
  for (const side of [-1, 1]) {
    const half = gay[1] / 20;
    assert.ok(W.inTraffic(...point(gay, side * (half - 2.5))), 'inside the travel lane');
    assert.ok(!W.inTraffic(...point(gay, side * (half - 1))), 'inside the parking bay');
  }
});

test('stripes on an elevated ramp are marked for the deck, and those on the ground are not', () => {
  const bars = (x, z) => {
    const list = [];
    for (let i = 0; i < paint.aA.count; i += 3) {
      if (paint.aA.getW(i) >= 0 || Math.abs(paint.aA.getZ(i) - .225) > .001) continue;
      if (Math.hypot(paint.position.getX(i) - x, paint.position.getZ(i) - z) < 25) list.push(i);
    }
    return list;
  };
  const above = i => paint.position.getY(i) - W.groundAt(paint.position.getX(i), paint.position.getZ(i));
  const deck = bars(-548, -705), ground = bars(-730, -712);
  assert.ok(deck.length && ground.length);
  assert.ok(deck.some(i => above(i) > 2));
  for (const i of deck) assert.ok(onDeck(paint.aA.getW(i)));
  for (const i of ground) assert.ok(!onDeck(paint.aA.getW(i)) && above(i) < .1);
});

test('Henley chevrons follow the two ramp noses and clear the through lanes', () => {
  const { position: p, aA } = paint;
  const triangles = new Set();
  let west = 0, east = 0;
  for (let i = 0; i < p.count; i += 3) {
    if (aA.getW(i) !== -1 || aA.getZ(i) < .18 || aA.getZ(i) > .23) continue;
    const x = p.getX(i), z = p.getZ(i);
    if (x < -240 || x > -174 || z < -150 || z > -85) continue;
    assert.ok(z < -115, 'no chevrons south of the merge');
    if (x < -210) west++;
    else east++;
    const [a,b,c] = [0,1,2].map(k => [p.getX(i+k), p.getZ(i+k)]);
    const key = [a,b,c].sort().join();
    assert.ok(!triangles.has(key));
    triangles.add(key);
    assert.ok((b[1]-z)*(c[0]-x) - (b[0]-x)*(c[1]-z) > .01);
    const height = (p.getY(i) + p.getY(i+1) + p.getY(i+2)) / 3;
    const surface = W.groundAt((x+b[0]+c[0])/3, (z+b[1]+c[1])/3);
    assert.ok(height > surface && height < surface + .08);
  }
  assert.equal(west, 9 * 4);
  assert.equal(east, 46); // six longer chevrons and one diagonal
});

test('adjacent parking stalls share one painted divider in either direction', () => {
  const line = [101.68, -462.96, 106.68, -462.96];
  const reverse = [line[2], line[3], line[0], line[1]];
  const stripes = lots => {
    const a = roadPaint(W, {}, lots, () => false).geometry.attributes.aA;
    let n = 0;
    for (let i = 0; i < a.count; i++) if (a.getW(i) === -2) n++;
    return n;
  };
  const once = stripes([[line]]);
  assert.ok(once > 0);
  assert.equal(stripes([[line, line], [reverse]]), once);
  assert.ok(stripes([[line, line.map((x, i) => i % 2 ? x + 2.75 : x)]]) > once);
});

test('Historic Preservation has one measured divider between two moving lanes', () => {
  const src = drives.find(r => r[3] === 'Historic Preservation Drive');
  assert.equal(streetMarks(road(src))[0].lanes, 2);
  const city = { roads: [src], covers: [], cross: [], lines: [], bays: [], drives: [] };
  const { position: p, aA, aB, aC } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const triangles = new Set();
  let approaches = 0;
  for (let i = 0; i < p.count; i += 3) {
    if (p.getX(i) < 786 || p.getZ(i) > -104 || p.getZ(i) < -281) continue;
    if (aA.getW(i) >= 0) {
      assert.equal(unpack(aC.getZ(i)).lanes, 2);
      assert.equal(aB.getY(i), -1, 'the measured divider replaces the automatic lane lines');
      continue;
    }
    assert.equal(aA.getW(i), -1);
    const v = [i, i + 1, i + 2].map(j => [p.getX(j), p.getZ(j)]);
    const [[x, z], [u, w], [a, b]] = v;
    assert.ok(Math.abs((u - x) * (b - z) - (a - x) * (w - z)) > .01);
    const key = v.map(q => q.join()).sort().join('/');
    assert.ok(!triangles.has(key));
    triangles.add(key);
    if (Math.hypot(x - 868.55, z + 158.25) < 15) {
      const offset = .496 * (x - 868.55) + .868 * (z + 158.25);
      assert.ok(offset > .78 && offset < 1.2);
      assert.equal(W.walkAt(x, z), W.groundAt(x, z));
      assert.ok(W.cost0[W.cell(x, z)]);
      approaches++;
    }
  }
  assert.ok(approaches > 4);
  assert.ok(triangles.size > 70);
});

test('Cooper north of the interstate follows both surveyed curbs past the lot driveways', async () => {
  const { default: sharp } = await import('sharp');
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1198, top: 228, width: 100, height: 122 }).greyscale().raw().toBuffer();
  const distance = (x, z) => {
    const u = (x + 425) * 2 - .5, v = (z + 910) * 2 - .5;
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const value = k => (1 - a) * curb[k * 100 + i] + a * curb[k * 100 + i + 1];
    return ((1 - b) * value(j) + b * value(j + 1) - 128) * 3 / 127;
  };
  // Offsets measured across the street at the survey strip between the drives.
  const h = Math.hypot(19.6, 33.2), c = 19.6 / h, s = 33.2 / h;
  const point = (u, v) => [-397.4 + c*v + s*u, -876.2 + s*v - c*u];
  for (const v of [-32, -22, -12, -2, 4]) {
    assert.ok(Math.abs(distance(...point(-6.4,v))) < .2);
    assert.ok(Math.abs(distance(...point(.9,v))) < .2);
    assert.ok(W.inTraffic(...point(-6,v)));
    assert.ok(distance(...point(2.5,v)) < -1);
  }
  const opening = W.city.drives.filter(d => W.city.roads[d[6]][3] === 'Cooper Street' && d[1] < -8400);
  assert.equal(opening.length, 2);
  for (const [x,z,nx,nz] of opening) {
    assert.ok(Math.abs(distance(x/10,z/10)) < .1);
    assert.ok(distance(x/10 + nx/100,z/10 + nz/100) < -.85);
  }
  const lane = near(-397.4,-876.2,15).filter(p => !p.bridge && p.center === 1);
  assert.ok(lane.length > 40);
  for (const p of lane) {
    const u = (p.x + 397.4)*s - (p.z + 876.2)*c;
    assert.ok(Math.abs(u - p.px + 2.8) < .4);
    assert.equal(p.lanes, 2);
  }
});

test('Neyland at Walnut has two raised islands and three stop bars clear of grade', () => {
  const islands = raisedMedians(W).filter(([,x,z]) => x>192 && x<311 && z>360 && z<460);
  assert.equal(islands.length, 2);
  for (const [{ p }] of islands) for (let i = 0; i < p.length; i += 9) {
    const [x,y,z,u,v,w,a,b,c] = p.slice(i, i+9);
    const twiceArea = Math.hypot((v-y)*(c-z)-(w-z)*(b-y), (w-z)*(a-x)-(u-x)*(c-z), (u-x)*(b-y)-(v-y)*(a-x));
    assert.ok(twiceArea > .0001, 'no repeated section at the last station');
  }
  const { position, aA } = paint, bars = [];
  for (let i = 0; i < position.count; i++) {
    if (aA.getW(i) !== -1 || aA.getZ(i) < .26 || aA.getZ(i) > .3) continue;
    const x = position.getX(i), z = position.getZ(i);
    if (x < 262 || x > 290 || z < 374 || z > 412) continue;
    assert.ok(Math.abs(position.getY(i) - W.groundAt(x,z) - .055) < .001);
    bars.push([x,z]);
  }
  assert.equal(bars.length, 6 * (5 + 4 + 2));
  for (const [u,v] of [[263.4,399.62],[269.04,411.02],[277.79,375.13],[282.91,385.48],[284.58,406.23],[288.98,403.87]]) {
    assert.ok(bars.some(([x,z]) => Math.hypot(x-u,z-v)<.3));
  }
});

test('Neyland by Gay has seven merge chevrons, six exit chevrons, then ten diagonals', () => {
  const { position: p, aA } = paint;
  const groups = [];
  for (let i = 0; i < p.count; i += 3) {
    if (aA.getW(i) !== -1 || aA.getZ(i) < .18) continue;
    const x = p.getX(i), z = p.getZ(i);
    if (x < 404 || x > 547 || z < 248 || z > 345) continue;
    const points = [i,i+1,i+2].map(j => [p.getX(j), p.getY(j), p.getZ(j)]);
    const [a,b,c] = points;
    assert.ok((b[2]-z)*(c[0]-x) - (b[0]-x)*(c[2]-z) > .01);
    const y = (a[1]+b[1]+c[1])/3;
    const h = W.groundAt((x+b[0]+c[0])/3, (z+b[2]+c[2])/3);
    assert.ok(y > h+.02 && y < h+.09);
    // Count connected runs of wide paint, regardless of how the drape
    // subdivides the arms. Each chevron shares its two miter vertices.
    const group = new Set(points.map(q => q.join()));
    for (let j = groups.length - 1; j >= 0; j--) {
      if (![...groups[j]].some(key => group.has(key))) continue;
      for (const key of groups.splice(j, 1)[0]) group.add(key);
    }
    groups.push(group);
  }
  const runs = groups.map(group => {
    const points = [...group].map(key => key.split(',').map(Number));
    return Math.min(...points.map(p => p[0]));
  }).sort((a,b) => a-b);
  assert.equal(runs.length, 23);
  assert.ok(runs[0] > 414 && runs[5] < 445);
  assert.ok(runs[6] > 449 && runs[15] < 502);
  assert.ok(runs[16] > 512 && runs[22] > 540);
});
