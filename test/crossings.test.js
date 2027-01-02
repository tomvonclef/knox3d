import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { arrowRoads, arrows, arrowShape, parseArrows } from '../src/arrows.js';
import { crossingPath, drawCrossing, LOOK, reach, unsignalizedWalk } from '../src/crossings.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { laneMiddle, readRoad, sideLanes, streetMarks } from '../src/stripes.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), { cross, roads, bays, lines } = W.city;
const paint = roadPaint(W, {}, [], () => false).geometry.attributes;
// triangles of one kind of paint near a place, by their middles
const near = (x, z, d, kind) => {
  const list = [];
  for (let i = 0; i < paint.aA.count; i += 3) {
    const w = paint.aA.getW(i);
    if (w >= 0 || Math.ceil(-w) !== kind) continue;
    const at = [0, 1, 2].map(k => [paint.position.getX(i + k), paint.position.getZ(i + k)]);
    if (Math.hypot(at.reduce((s, p) => s + p[0], 0) / 3 - x, at.reduce((s, p) => s + p[1], 0) / 3 - z) < d) list.push(at);
  }
  return list;
};

test('every crossing in the map says how it is marked', () => {
  const looks = new Set(Object.values(LOOK));
  for (const c of cross) {
    assert.equal(c.length, 6);
    assert.ok(looks.has(c[3]), `${c}`);
    assert.ok((c[4] === 0 && c[5] === 0) || Math.abs(Math.hypot(c[4], c[5]) - 100) < 2, `${c}`);
  }
  for (const look of Object.values(LOOK)) assert.ok(cross.some(c => c[3] === look), `${look}`);
});

test('Gay Street crosses on rose pavers and the stadium on a checkerboard', () => {
  assert.ok(near(333.4, 10, 6, 6).length);         // Cumberland
  assert.ok(near(296.2, -76.2, 8, 6).length);      // Church
  assert.ok(near(-603.7, 974.5, 4, 8).length);     // Peyton Manning Pass
  assert.equal(near(-603.7, 974.5, 2, 1).length, 0);
});

test('13th is bare at Hedge and has three unsignalized zebra crossings at Forest', () => {
  assert.equal(near(-774.4, -105.9, 5, 1).length, 0);
  assert.equal(cross.find(([x, z]) => x === -7744 && z === -1059)[3], LOOK.none);
  const walks = cross.filter(([x, z, , look]) => Math.hypot(x + 7622, z + 565) < 150 && unsignalizedWalk(x, z) && look === LOOK.zebra);
  assert.equal(walks.length, 3);
  for (const [x, z] of walks) assert.ok(W.inTraffic(x / 10, z / 10));
  const bars = near(-762.2, -56.5, 15, 1);
  // Two triangles per stripe and four for the split stop line.
  assert.equal(bars.length, 2 * (17 + 17 + 12) + 4);
  assert.equal(near(-768.2, -66.6, 2, 1).length, 4);
  for (const [[x, z], [u, v], [a, b]] of bars)
    assert.ok(Math.abs((u - x) * (b - z) - (v - z) * (a - x)) > .8);
});

test('all four walks at James Agee and Forest have bars with two stop lines on the approaches', () => {
  const walks = cross.filter(([x, z]) => Math.hypot(x + 9205, z - 75) < 110);
  assert.equal(walks.length, 4);
  for (const [x, z, , look] of walks) {
    assert.equal(look, LOOK.zebra);
    assert.ok(unsignalizedWalk(x, z));
    assert.ok(W.inTraffic(x / 10, z / 10));
  }
  const bars = near(-920.5, 7.5, 14, 1);
  assert.equal(bars.length, 2 * (16 + 17 + 12 + 12) + 10);
  const onLine = (x, z, dx, dz) => bars.filter(t => t.every(([u, v]) =>
    Math.abs((u - x) * dz - (v - z) * dx) < .26 * Math.hypot(dx, dz)));
  assert.equal(onLine(-925.2, .44, 5.8, -2.07).length, 6);
  assert.equal(onLine(-910.38, 2.94, 1.07, 2.87).length, 4);
});

test('Estabrook has a short zebra and a separate yellow band clear of the bank', () => {
  assert.equal(cross.filter(([x, z]) => x === -2704 && z === 6014).length, 1);
  assert.ok(unsignalizedWalk(-2704, 6014));
  assert.ok(W.inTraffic(-270.4, 601.4));
  const white = near(-270.4, 601.4, 5, 1), yellow = near(-264.3, 613.1, 4, 5);
  assert.equal(white.length, 2 * (12 + 2 * 3));
  assert.equal(yellow.length, 6);
  for (const [x, z] of white.flat()) {
    assert.ok(Math.abs(.468 * (x + 270.4) + .884 * (z - 601.4)) < .93);
  }
  for (const [x, z] of yellow.flat()) {
    const y = W.groundAt(x, z);
    assert.ok(y > 17 && y < 17.4);
    assert.ok(Math.abs(W.walkAt(x, z) - y) < .01);
  }
  for (const [[x,z],[u,v],[a,b]] of [...white, ...yellow]) {
    const h = W.groundAt(x,z), dh = W.groundAt(u,v) - h, db = W.groundAt(a,b) - h;
    for (let i = 0; i <= 10; i++) for (let j = 0; i + j <= 10; j++) {
      const terrain = W.groundAt(x + (u-x)*i/10 + (a-x)*j/10, z + (v-z)*i/10 + (b-z)*j/10);
      const clearance = h + dh*i/10 + db*j/10 + .055 - terrain;
      assert.ok(clearance > 0 && clearance < .09);
    }
  }
});

test('a slanted crossing follows the path and its bars follow the traffic', () => {
  const r = { w: 12 }, bars = [];
  const c = crossingPath({ r, x: 0, z: 0, dx: 1, dz: 0, s: 50, v: 0 }, LOOK.zebra, 50, 87);
  drawCrossing(c, (...b) => bars.push(b));
  assert.ok(bars.length > 8);
  for (const [ax, az, bx, bz] of bars) {
    assert.ok(Math.abs(az - bz) < 1e-9);
    assert.ok(Math.abs((ax + bx) / 2 - az * 50 / 87) < .02);
    assert.ok(Math.abs(az) < 6);
  }
  assert.ok(reach(c) > 3 && reach(c) < 4);
  // a path along the street doesn't turn the crossing with it
  assert.equal(crossingPath({ r, x: 0, z: 0, dx: 1, dz: 0 }, LOOK.zebra, 100, 5).slant, 0);
  assert.equal(reach(crossingPath({ r, x: 0, z: 0, dx: 1, dz: 0 }, LOOK.none, 50, 87)), 0);
});

test('every arrow points along a lane that its street has', () => {
  const found = arrowRoads(roads), sides = sideLanes(W.city);
  let count = 0;
  arrows.forEach(([name, , list], k) => {
    assert.ok(found[k] >= 0, name);
    const road = readRoad(roads[found[k]], found[k]);
    const L = road.p.slice(1).reduce((d, q, i) => d + Math.hypot(q[0] - road.p[i][0], q[1] - road.p[i][1]), 0);
    for (const { s, lane, way } of parseArrows(list)) {
      count++;
      assert.ok(s < L, `${name} ${s}`);
      const m = streetMarks(road).find(q => s < q.until), bay = sides.bays.get(found[k]);
      if (lane === 'bay') { assert.ok(bay.width(s) > 3, name); continue; }
      assert.ok(lane < m.lanes, `${name} ${s}`);
      if (m.center === 0) assert.equal(way, 1, `${name} ${s}`);
      else if (m.center !== 3) assert.equal(way, lane < m.split ? -1 : 1, `${name} ${s}`);
      assert.ok(Math.abs(laneMiddle(m, lane, -road.w / 2, road.w / 2, bay, s)) < road.w / 2 - 1);
    }
  });
  assert.ok(count > 90);
});

test('arrows are the size of real ones, and a left mirrors a right', () => {
  for (const [shape, long] of [['T', 2.9], ['L', 2.4], ['R', 2.4], ['TL', 3.9], ['TR', 3.9]]) {
    const p = arrowShape(shape).flat(), u = p.map(q => q[0]);
    assert.ok(Math.abs(Math.max(...u) - Math.min(...u) - long) < .3, shape);
  }
  for (const shape of ['T', 'L', 'R', 'TL', 'TR']) for (const slight of [false, true]) {
    for (const [a, b, c] of arrowShape(shape, slight)) {
      assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0, `${shape} faces down`);
    }
  }
  const wide = shape => arrowShape(shape).flat().map(q => q[1]);
  assert.ok(Math.abs(Math.min(...wide('L')) + Math.max(...wide('R'))) < 1e-9);
});

test('merge lanes end at their taper and paint their outer line on the pavement', () => {
  const sides = sideLanes(W.city);
  assert.ok(bays.length >= 10 && lines.length >= 5);
  for (const [i, side] of bays) {
    const b = sides.bays.get(i), road = readRoad(roads[i], i), mid = (b.from + b.to) / 2;
    assert.ok(b.width(mid) > .5 && b.width(b.from - 1) === 0 && b.width(b.to + 1) === 0);
    assert.equal(sides.beside(road, mid, -side), 0);
  }
  const [i] = lines[0];
  assert.deepEqual([sides0(i, 10), sides0(i, 350)], [1, 2]);
  function sides0(k, s) { return sides.line({ i: k }, s).style; }
});

test('Jackson pavers meet along both mitres and stop at all four sidewalks', async () => {
  const { jacksonStrip } = await import('../src/jacksonPaving.js');
  const arms = ['west','north','east','south'].map(arm => {
    const points = [], edges = new Set();
    jacksonStrip(arm,(x,y,z,a) => {
      assert.equal(a[3], -6);
      assert.ok(y < W.groundAt(x,z) + .03);
      points.push([x,z,y]);
    },W.groundAt);
    for (let i=0;i<points.length;i+=3) {
      const [[x,z],[a,b],[u,v]]=points.slice(i,i+3);
      assert.ok((a-x)*(v-z)-(b-z)*(u-x)<0);
      const tri=points.slice(i,i+3);
      const key=p=>p.map(Math.fround).join();
      for (let j=0;j<3;j++) {
        const p=tri[j], q=tri[(j+1)%3];
        edges.add([key(p),key(q)].sort().join('|'));
        // Sample just inside each edge so a shared curb vertex does
        // not count as paint intruding onto the sidewalk.
        const X=.45*(p[0]+q[0])+.1*tri[(j+2)%3][0];
        const Z=.45*(p[1]+q[1])+.1*tri[(j+2)%3][1];
        assert.ok(W.walkAt(X,Z) < W.groundAt(X,Z) + .02, arm);
      }
    }
    return edges;
  });
  // The north strip must share whole edges (including depth) from
  // its white border to each ramp. A single common point leaves a gap.
  for (const side of [arms[0],arms[2]]) {
    let length=0;
    for (const edge of side) if (arms[1].has(edge)) {
      const [[x,z],[u,v]]=edge.split('|').map(p=>p.split(',').map(Number));
      length+=Math.hypot(x-u,z-v);
    }
    assert.ok(length>1.5 && length<2.1, 'shared mitre length '+length);
  }
});

test('the Jackson curb falls at all six yellow ramps and rises beside the hydrant', async () => {
  const { jacksonPaving } = await import('../src/jacksonPaving.js');
  const { Geo } = await import('../src/common.js');
  const T = await import('three');
  const g = new Geo();
  jacksonPaving(g,W);
  const mesh = new T.Mesh(g.done(),new T.MeshBasicMaterial({side:T.DoubleSide}));
  const c=Math.cos(.67), s=Math.sin(.67);
  for(const [u,v,ramp] of [[-8.46,4.12,true],[-6.87,10.02,true],[-6.2,10.08,true],[-3.57,-6.03,true],
    [8.52,-5.8,true],[10.715,4.99,true],[.81,12.43,true],[-10.8,23.4,false],
    [-6.55,-5.61,false],[-1.08,-8.38,false],[-6.59,6.8,false]]) {
    const x=207.4+c*u+s*v,z=-855.6-s*u+c*v;
    const walk=W.walkAt(x,z), rise=walk-W.groundAt(x,z);
    assert.ok(ramp ? rise>.025 && rise<.085 : rise>.11, [u,v,rise].join());
    const ray = new T.Raycaster(new T.Vector3(u,24,v),new T.Vector3(0,-1,0));
    assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-walk)<.035);
  }
  // The new curb carries the whole planter footprint, then drops to asphalt.
  for (let i=0;i<=12;i++) {
    const t=i*Math.PI/6, r=i===12?0:.49;
    const u=-7.82+r*Math.cos(t), v=12.98+r*Math.sin(t);
    const x=207.4+c*u+s*v, z=-855.6-s*u+c*v, walk=W.walkAt(x,z);
    assert.ok(walk-W.groundAt(x,z)>.04);
    const ray=new T.Raycaster(new T.Vector3(u,24,v),new T.Vector3(0,-1,0));
    assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-walk)<.035);
  }
  const x=207.4-5.28*c+10.08*s, z=-855.6+5.28*s+10.08*c;
  assert.ok(W.walkAt(x,z)-W.groundAt(x,z)<.025);
});

test('Neyland Drive has stop bars on the approaching lanes and flush rails between them', async () => {
  for (const [x, z] of [[-262.78, 949.93], [-264.51, 979.3]]) {
    const bars = near(x, z, 4, 1).flat();
    assert.ok(bars.length);
    const xs = bars.map(p => p[0]);
    assert.ok(Math.min(...xs) < x - 3.1 && Math.max(...xs) > x + 3.1);
    if (z > 970) {
      for (const [u, v] of bars) {
        const offset = ((u + 265.9) * 82.8 + (v - 971.2) * 23.9) / Math.hypot(82.8, 23.9);
        assert.ok(offset > .2 && offset < 7.2, 'paint outside the northbound lanes');
      }
    }
  }
  const { buildScenery } = await import('../src/scenery.js');
  const { Raycaster, Vector3 } = await import('three');
  // Include only the track from the map boundary to Second Creek.
  const extra = Object.fromEntries(Object.keys(W.extra).map(k => [k, []]));
  extra.railbridges = W.extra.railbridges;
  extra.rails = W.extra.rails.filter(([p]) => p.at(-2) === -1564 && p.at(-1) === 7898);
  const crossing = buildScenery({ ...W, extra, city: { ponds: [], roads: W.city.roads }, cars: { tents: [] } }, []);
  const hit = (x, z) => new Raycaster(new Vector3(x, 20, z), new Vector3(0, -1, 0)).intersectObject(crossing);
  for (const side of [-1, 1]) {
    const x = -262.74 + side * .75 * .84, z = 962.69 + side * .75 * .54;
    const rise = hit(x, z)[0].point.y - W.groundAt(x, z);
    assert.ok(rise > 0 && rise < .03, 'rail height ' + rise);
  }
  for (const [x, z, y] of [[-265.9, 948.56, 11.24], [-258.45, 979.59, 10.97]]) {
    const arm = hit(x, z);
    assert.ok(arm.some(h => Math.abs(h.point.y - y) < .05), 'missing signal platform');
    assert.ok(arm.every(h => h.point.y > W.groundAt(x, z) + 5), 'low obstruction');
  }
});

test('four stop lines surround the Sherrod island and stay on their approaches', () => {
  for (const [x, z, road, sign] of [
    [704.6, 874.96, [631.9, 901.4, 710.8, 870.2], 1],
    [723.08, 868.54, [710.8, 870.2, 738.7, 871.3], -1],
    [719.51, 880.74, [710.8, 870.2, 722, 889.5], -1],
    [742.51, 879.35, [722.8, 891.2, 751.8, 873.2], 0]
  ]) {
    const [a, b, u, v] = road, dx = u - a, dz = v - b;
    const faces = near(x, z, 4, 1);
    assert.ok(faces.length, 'missing stop line at ' + [x, z]);
    for (const [X, Z] of faces.flat()) {
      const offset = ((Z - b) * dx - (X - a) * dz) / Math.hypot(dx, dz);
      assert.ok(Math.abs(offset) < 4.25 && (!sign || sign * offset > .2), 'outside approach at ' + [X, Z]);
    }
  }
});

test('Hall of Fame has one bending zebra across both branches of the slip lane', async () => {
  for (const [x, z] of [[5095, -6165], [5164, -6070]]) {
    assert.ok(unsignalizedWalk(x, z));
    assert.ok(W.inTraffic(x / 10, z / 10));
  }
  const faces = near(514, -614, 11, 1), seen = new Set();
  // Seven of the twelve bars are long enough to be split in two.
  // The other 26 faces cover the stop line, divider and entry marks.
  assert.equal(faces.length, 2 * (12 + 7) + 26);
  for (const t of faces) {
    const [[x, z], [u, v], [a, b]] = t;
    assert.ok(Math.abs((u - x) * (b - z) - (v - z) * (a - x)) > .1);
    const key = t.map(p => p.join()).sort().join('/');
    assert.ok(!seen.has(key));
    seen.add(key);
    for (const [x, z] of t) {
      assert.equal(W.walkAt(x, z), W.groundAt(x, z));
      assert.ok(W.cost0[W.cell(x, z)]);
    }
  }
  // The crossing reaches both curb ramps. The old chevron is gone.
  assert.equal(near(509.46, -615.66, .5, 1).length, 2);
  assert.equal(near(518.42, -605.94, .5, 1).length, 2);
  assert.equal(near(512, -607.8, 1.2, 1).length, 0);
  // Sample the signed curb distance at the same half-metre texel
  // centres used by the road shader, including the narrow south tip.
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 3056, top: 792, width: 64, height: 64 }).greyscale().raw().toBuffer();
  for (const [x, z] of faces.flat()) {
    const u = 2 * (x - 504) - .5, v = 2 * (z + 628) - .5;
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * 64 + i;
    const d = (1 - b) * ((1 - a) * curb[k] + a * curb[k + 1]) + b * ((1 - a) * curb[k + 64] + a * curb[k + 65]);
    assert.ok(d >= 128, `paint crosses the curb at ${x},${z}`);
  }
});

test('Western has continuous zebras and the southern crossing stays above the lower lot', () => {
  const faces = near(-321, -253, 56, 1).filter(t => t.every(([x,z]) =>
    x > -365 && x < -274 && z > -290 && z < -218));
  // Use independent points on the four marked walks and the slip lane.
  // Several fall in the gaps between the original carriageway markings.
  const hits = (x, z) => faces.some(t => {
    const sign = t.map(([u, v], i) => {
      const [a, b] = t[(i + 1) % 3];
      return (x - u) * (b - v) - (z - v) * (a - u);
    });
    return sign.every(d => d >= 0) || sign.every(d => d <= 0);
  });
  for (const [x, z] of [[-330.98, -248.88], [-325.55, -264.66], [-291.3, -242.2],
    [-302.42, -229.77], [-357.54, -281.46]]) assert.ok(hits(x, z), [x, z].join());
  assert.ok(!hits(-303.0, -230.5), 'no extra chevron across the bars');
  for (const [x, y] of [[-320, 27.57], [-316, 27.4], [-312, 27.16]]) {
    assert.ok(Math.abs(W.groundAt(x, -228) - y) < .02);
    assert.ok(Math.abs(W.walkAt(x, -229) - W.groundAt(x, -229)) < .02);
    assert.ok(W.surfAt(x, -229) > 27);
  }
  assert.ok(W.groundAt(-316, -224) < 21);
});

test('Howard Baker Jr. Avenue crossings use the two gaps in the raised median', () => {
  for (const [x, z, n] of [[853.4, -383.1, 24], [920.7, -423.2, 30]]) {
    const walks = cross.filter(([u, v]) => Math.hypot(u / 10 - x, v / 10 - z) < 12);
    assert.equal(walks.length, 2);
    for (const [u, v, , look] of walks) {
      assert.equal(look, LOOK.zebra);
      assert.ok(unsignalizedWalk(u, v));
      assert.ok(W.inTraffic(u / 10, v / 10));
    }
    const faces = near(x, z, 12, 1);
    assert.equal(faces.length, 2 * n);
    for (const [[x, z], [u, v], [a, b]] of faces) {
      assert.ok(Math.abs((u - x) * (b - z) - (v - z) * (a - x)) > .8);
    }
  }
  // The former diagonal walks began farther east at the garage drives.
  assert.equal(near(874.8, -402.7, 6, 1).length, 0);
  assert.equal(near(932.9, -435.9, 6, 1).length, 0);
});

test('16th and Laurel has four unsignalized zebras and one stop on the west approach', () => {
  const walks = cross.filter(([x,z]) => Math.hypot(x + 10111,z - 3102) < 110);
  assert.equal(walks.length,4);
  for (const [x,z,,look] of walks) {
    assert.equal(look,LOOK.zebra);
    assert.ok(unsignalizedWalk(x,z));
  }
  const faces = near(-1011.1,310.2,13,1);
  assert.equal(faces.length,2*(11+11+8+8)+6);
  const arms = [0,0,0,0,0];
  for (const tri of faces) {
    const x = tri.reduce((t,[a]) => t+a,0)/3 + 1011.1;
    const z = tri.reduce((t,[,b]) => t+b,0)/3 - 310.2;
    const u = .928*x - .374*z, v = .374*x + .928*z;
    if (u < -9.8) arms[4]++;
    else if (u < -5.6) arms[2]++;
    else if (u > 6.6) arms[3]++;
    else if (v < -2.8 && v > -6.2) arms[0]++;
    else if (v > 5 && v < 8.3) arms[1]++;
  }
  assert.deepEqual(arms,[22,22,16,16,6]);
});

test('Town View has a narrow ladder on the curve with clear gaps on both sides', () => {
  const rows = cross.filter(([x,z]) => Math.hypot(x-7988,z+5748)<100);
  assert.equal(rows.length,1);
  assert.equal(rows[0][3],LOOK.ladder);
  assert.ok(unsignalizedWalk(rows[0][0],rows[0][1]));
  const faces = near(798.8,-574.8,7,1);
  const segments = [0,0,0];
  for (const tri of faces) {
    const offsets = tri.map(([x,z]) => x-798.8-.1*(z+574.8));
    const side = Math.min(...offsets)>1.18 ? 2 : Math.max(...offsets)<-1.18 ? 0 : 1;
    if (side===1) assert.ok(offsets.every(t => Math.abs(t)<1.18));
    segments[side]++;
  }
  assert.deepEqual(segments,[14,42,14]);
});

test('Sevier at Jones has green and white dashes on opposite approaches', () => {
  const green = near(994,616,16,9), white = near(994,616,16,1);
  assert.equal(green.length, 6 + 5*2);  // tapered field and five dashes
  assert.equal(white.length, 9*2 + 4 + 4);  // dashes, edge and stop bar
  const across = ([x,z]) => (x-999.7)*Math.sin(.425) + (z-614)*Math.cos(.425);
  for (const p of green.flat()) assert.ok(across(p) > 3.5 && across(p) < 5.1);
  const stop = white.filter(t => across(t[0]) > 0);
  assert.equal(stop.length,4);
  for (const p of stop.flat()) assert.ok(Math.abs(across(p)-9.36) < .32);
  for (const [[x,z],[u,v],[a,b]] of [...green,...white])
    assert.ok((u-x)*(b-z) - (v-z)*(a-x) < -.15);
});

test('Henley at Cumberland keeps both median gaps, three stop lines and the dotted guides', () => {
  const faces = near(-59,198,28,1);
  assert.equal(faces.length,2*(8+7+8+11+12+8 + 4+4+2 + 40));
  const hits = (x,z) => faces.some(t => {
    const signs = t.map(([a,b],i) => {
      const [u,v] = t[(i+1)%3];
      return (u-a)*(z-b) - (v-b)*(x-a);
    });
    return signs.every(s => s>=0) || signs.every(s => s<=0);
  });
  assert.ok(!hits(-61.5,190) && !hits(-54.6,211.6));
  for (const [x,z] of [[-74.4,191.7],[-43.3,209.7],[-38.95,190.48],
    [-75.26,206.22],[-61.58,210.9],[-52.58,204.06],[-43.34,192.3]]) {
    assert.ok(hits(x,z),[x,z].join());
  }
});

// Sample the curb texture between texel centers, as the shader does.
function checkPaint(kerb, width, x0, z0, triangle) {
  const [[x,z],[u,v],[a,b]] = triangle;
  for (let i = 0; i <= 12; i++) for (let j = 0; i+j <= 12; j++) {
    const X = x+(u-x)*i/12+(a-x)*j/12, Z = z+(v-z)*i/12+(b-z)*j/12;
    const p = (X-x0)*2-.5, q = (Z-z0)*2-.5;
    const k = Math.floor(p), r = Math.floor(q);
    const at = t => (1-p+k)*kerb[t*width+k] + (p-k)*kerb[t*width+k+1];
    assert.ok((1-q+r)*at(r)+(q-r)*at(r+1) > 128, 'paint over curb at '+[X,Z]);
  }
}

test('Five Broadway approaches keep four zebras and the green cycle dashes on pavement', async () => {
  const { position, aA, aB, aC } = paint;
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1304, top: 1094, width: 120, height: 120 }).greyscale().raw().toBuffer();
  const counts = { zebra: 0, deckGreen: 0, groundGreen: 0 };
  let oak = false, broadway = false;
  for (let i = 0; i < position.count; i += 3) {
    const x = position.getX(i), z = position.getZ(i), flag = aA.getW(i);
    if (Math.hypot(x + 342, z + 447) > 29) continue;
    if (flag > 0) {
      if ((flag & 256) && aA.getY(i) < 1) {
        if (x < -345 && z > -455) {
          assert.ok(aB.getX(i) >= 7.6);
          oak = true;
        } else if (x > -345 && z < -451) {
          assert.ok(aB.getX(i) >= 16.3);
          broadway = true;
        }
      }
      continue;
    }
    if (flag === -9 || flag === -8.75) {
      assert.ok(aC.getY(i) > 2 * aC.getX(i));
      counts[flag === -9 ? 'groundGreen' : 'deckGreen']++;
    } else if (Math.abs(aA.getZ(i) - .295) < .001) counts.zebra++;
    if (flag === -1 || flag === -9) {
      checkPaint(kerb,120,-372,-477,[i,i+1,i+2].map(j => [position.getX(j),position.getZ(j)]));
    }
  }
  assert.ok(oak && broadway);
  assert.deepEqual(counts, { zebra: 70, deckGreen: 6, groundGreen: 18 });
});

test('James Agee at Clinch has four narrow-bar crossings and four stop lines', () => {
  const walks = cross.filter(([x,z]) => Math.hypot(x+8020,z-3040) < 100);
  assert.equal(walks.length,4);
  for (const [x,z,,look] of walks) {
    assert.equal(look,LOOK.zebra);
    assert.ok(unsignalizedWalk(x,z));
  }
  const bars = [0,0,0,0], stops = [0,0,0,0];
  for (const tri of near(-802,304,13,1)) {
    const x = tri.reduce((t,[a]) => t+a,0)/3+802;
    const z = tri.reduce((t,[,b]) => t+b,0)/3-304;
    const u = .917*x-.399*z, v = .399*x+.917*z;
    if (v < -7.8) stops[0]++;
    else if (v > 10) stops[1]++;
    else if (u < -8.5) stops[2]++;
    else if (u > 9) stops[3]++;
    else if (v < -3.5) bars[0]++;
    else if (v > 5.9) bars[1]++;
    else if (u < -4.2) bars[2]++;
    else if (u > 4.4) bars[3]++;
    else assert.fail('Unexpected paint in the junction');
  }
  assert.deepEqual(bars,[24,24,22,28]);
  assert.deepEqual(stops,[6,2,4,4]);
});

test('Broadway at Cooper keeps four crossings and all four stops inside the flared curbs', async () => {
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1388, top: 498, width: 88, height: 80 }).greyscale().raw().toBuffer();
  const paint = near(-308,-755,16,1);
  // The three white lane boundaries now extend to this approach.
  const lines = paint.filter(t => t.every(([,z]) => z > -742.5));
  assert.equal(lines.length, 6);
  assert.equal(paint.length-lines.length, 2*(13+12+9+10+3+3+2+3));
  for (const [x,z] of paint.flat()) {
    const u = (x+330)*2-.5, v = (z+775)*2-.5;
    const i = Math.floor(u), j = Math.floor(v), a = u-i, b = v-j;
    const value = k => (1-a)*kerb[k*88+i] + a*kerb[k*88+i+1];
    assert.ok((1-b)*value(j)+b*value(j+1)>128, [x,z].join());
  }
  for (const [x,z] of [[-313.4,-763],[-298,-758],[-315,-747],[-317,-751]])
    assert.ok(W.inTraffic(x,z));
});

test('Walnut at Main keeps the three photographed crossings clear of the curb', async () => {
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 2392, top: 2424, width: 56, height: 56 }).greyscale().raw().toBuffer();
  const counts = [0,0,0];
  for (const t of near(184.9,202,14,1)) {
    const [[x,z],[u,v],[a,b]] = t;
    const width = Math.min(Math.hypot(u-x,v-z), Math.hypot(a-u,b-v), Math.hypot(a-x,b-z));
    if (width > .4) continue; // wider south walk and stop lines
    const X = (x+u+a)/3, Z = (z+v+b)/3;
    counts[X > 188 ? 1 : Z < 197 ? 0 : 2]++;
    for (const [px,pz] of t) {
      const i = Math.floor((px-172)*2), j = Math.floor((pz-188)*2);
      assert.ok(curb[j*56+i] >= 128);
    }
  }
  assert.deepEqual(counts,[26,22,26]);
  assert.ok(cross.some(([x,z,sig]) => x === 1849 && z === 2020 && sig === 2));
});

test('Locust at Clinch has three closely striped walks clear of the modeled curbs', async () => {
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1944, top: 1944, width: 64, height: 64 }).greyscale().raw().toBuffer();
  const counts = [0,0,0];
  for (const triangle of near(-37, -36, 13, 1)) {
    const [[x,z],[u,v],[a,b]] = triangle;
    const area = Math.abs((u-x)*(b-z) - (v-z)*(a-x))/2;
    // Each triangle spans a whole bar width. The side stops have
    // similar triangle areas because they are split lengthwise.
    const width = Math.min(Math.hypot(u-x,v-z), Math.hypot(a-u,b-v), Math.hypot(a-x,b-z));
    if (width > .4) continue;
    assert.ok(Math.abs(width - .31) < .001);
    assert.ok(area > .42 && area < .5);
    const X = (x+u+a)/3, Z = (z+v+b)/3;
    counts[X > -32.5 ? 1 : Z > -39 ? 2 : 0]++;
    for (const [px,pz] of triangle) {
      const i = Math.floor((px+52)*2), j = Math.floor((pz+52)*2);
      assert.ok(curb[j*64+i] >= 128);
    }
  }
  assert.deepEqual(counts, [40,28,30]);
  assert.ok(cross.some(([x,z,sig]) => x === -370 && z === -361 && sig === 2));
});

test('the park crossing at Gay and Summit Hill follows the narrow bars up to the median', async () => {
  const triangles = near(109.5, -520.8, 6, 1);
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 2256, top: 992, width: 24, height: 24 }).greyscale().raw().toBuffer();
  const bars = [], stop = [];
  for (const t of triangles) {
    for (const [x,z] of t) {
      const i = Math.floor((x-104)*2), j = Math.floor((z+528)*2);
      assert.ok(curb[j*24+i] >= 128);
    }
    const [[x,z],[u,v],[a,b]] = t;
    const area = Math.abs((u-x)*(b-z) - (v-z)*(a-x)) / 2;
    (area < .3 ? bars : stop).push(t);
  }
  assert.equal(bars.length, 9*4);
  assert.equal(stop.length, 6);
  const row = [];
  for (let i = 0; i < bars.length; i += 4) {
    const points = bars.slice(i,i+4).flat();
    const center = [0,1].map(j => points.reduce((n,p) => n+p[j],0)/points.length);
    row.push(center);
  }
  assert.ok(Math.hypot(row[0][0]-107.05,row[0][1]+522.36)<.2);
  assert.ok(Math.hypot(row[7][0]-111.31,row[7][1]+517.82)<.3);
  for (let i = 1; i < row.length; i++) {
    const pitch = Math.hypot(row[i][0]-row[i-1][0],row[i][1]-row[i-1][1]);
    assert.ok(pitch > (i === 8 ? .65 : .86) && pitch < .94);
  }
});

test('the West Summit Hill turn lane has ten narrow bars and no stop line', async () => {
  const bars = near(-249.2, -221.8, 8, 1);
  assert.equal(bars.length, 20);
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1536, top: 1584, width: 32, height: 32 }).greyscale().raw().toBuffer();
  for (const [[x,z],[u,v],[a,b]] of bars) {
    const area = Math.abs((u-x)*(b-z) - (v-z)*(a-x));
    assert.ok(area > .62 && area < .9);
    for (const [X,Z] of [[x,z],[u,v],[a,b]]) {
      const i = Math.floor((X+256)*2), j = Math.floor((Z+232)*2);
      assert.ok(curb[j*32+i] >= 128);
    }
  }
});

// Station zero is the start of the measured yellow south of the abutment.
const gayStation = ([x,z]) => .35036*(x-597.96)+.93662*(z-694.10);

test('Riverwalk zebra clears the Gay bridge slab and the terrain at the west curb', () => {
  assert.equal(cross.find(([x,z]) => x===5941 && z===6927)[3], LOOK.zebra);
  const { position, aA } = paint;
  let count = 0;
  for (let i=0; i<position.count; i++) {
    if (aA.getW(i) !== -1) continue;
    const x = position.getX(i), z = position.getZ(i);
    const s = ((x-592.4)*2.2+(z-688.4)*5.7)/Math.hypot(2.2,5.7);
    if (s<0 || s>7 || Math.abs(x-594.1)>7) continue;
    const h = position.getY(i) - Math.max(25.625, W.groundAt(x,z));
    assert.ok(h>.054 && h<.056);
    count++;
  }
  assert.equal(count, 11*6);
});

test('South Gay has three lanes between the bridge runout and the Sevier stop', () => {
  const approach = roads.find(r => r[3] === 'South Gay Street' && r[0][0] === 5924);
  const [marks] = streetMarks(readRoad(approach));
  assert.deepEqual([marks.center, marks.lanes, marks.split], [1,3,1]);
  const white = near(604,712,19,1).filter(t => t.every(p => gayStation(p) >= -.01 && gayStation(p)<37.1));
  const yellow = near(604,712,19,5);
  assert.equal(yellow.length, 52);
  assert.equal(white.length, 26 + arrowShape('R').length + 2*arrowShape('T').length);
  const across = ([x,z]) => .35036*(z-694.10)-.93662*(x-597.96);
  for (const p of yellow.flat()) assert.ok(Math.abs(Math.abs(across(p))-.14)<.061);
  for (const [x,z] of [...white,...yellow].flat()) {
    assert.ok((x-592.4)*2.2+(z-688.4)*5.7 > 7*Math.hypot(2.2,5.7));
    assert.ok(gayStation([x,z]) < 37.1);
  }
  assert.equal(white.filter(t => t.every(p => Math.abs(across(p)-2.84)<.07)).length, 26);
});

test('South Gay at Sevier has four crossings, two stops and a green bike lane', async () => {
  // Exclude the lane divider that ends just behind the stop bar.
  const white = near(617,743,21,1).filter(t => t.some(p => gayStation(p)>37.1));
  const cycle = near(637,728,13,9);
  assert.equal(white.length, 2*(23+23+19+14+2+4));
  assert.equal(cycle.length, 50);
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 3248, top: 3480, width: 96, height: 96 }).greyscale().raw().toBuffer();
  for (const [[x,z],[u,v],[a,b]] of [...white,...cycle]) {
    assert.ok((v-z)*(a-x)-(u-x)*(b-z) > 1);
    for (const [X,Z] of [[x,z],[u,v],[a,b]]) {
      const p = (X-600)*2-.5, q = (Z-716)*2-.5;
      const i = Math.floor(p), j = Math.floor(q);
      const sample = k => (1-p+i)*curb[k*96+i] + (p-i)*curb[k*96+i+1];
      assert.ok((1-q+j)*sample(j)+(q-j)*sample(j+1)>128, [X,Z].join());
    }
  }
});

test('Commerce and South Central have two narrow crossings and a single stop line', () => {
  assert.equal(cross.find(([x,z]) => x===3029 && z===-5715)[3], LOOK.ladder);
  assert.equal(cross.find(([x,z]) => x===2952 && z===-5768)[3], LOOK.zebra);
  const bars = near(299,-574,10,1);
  // 26 narrow stripes, two long borders in three parts and one stop.
  assert.equal(bars.length, 2*(26+6+1));
  const sizes = bars.map(([[x,z],[u,v],[a,b]]) => (v-z)*(a-x)-(u-x)*(b-z));
  assert.equal(sizes.filter(s => s>.64 && s<.65).length, 26);
  assert.equal(sizes.filter(s => s>.81 && s<.83).length, 26);
  assert.equal(sizes.filter(s => s>.78 && s<.80).length, 12);
  assert.equal(sizes.filter(s => s>1.4 && s<1.5).length, 2);
});

test('Clinch crosses World’s Fair Park Drive with four zebras and two stop bars', async () => {
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1152, top: 2276, width: 100, height: 100 }).greyscale().raw().toBuffer();
  const approaches = cross.filter(([x,z]) => Math.hypot(x+4230,z-1390) < 150);
  assert.equal(approaches.length,4);
  for (const [x,z] of approaches) assert.ok(unsignalizedWalk(x,z));
  const bars = near(-423,139,23,1);
  assert.equal(bars.length,2*(13+9+13+8)+6);
  for (const triangle of bars) checkPaint(kerb,100,-448,114,triangle);
});

test('the Hall of Fame bridge carries the north crossing above the ramp', () => {
  const { position: p, aA } = paint;
  let deck = 0, ramp = 0, stop = 0;
  for (let i = 0; i < p.count; i += 3) {
    const flag = aA.getW(i), x = p.getX(i), z = p.getZ(i);
    if (x < 796 || x > 832 || z < -90 || z > -58 || flag !== -.75 && flag !== -1) continue;
    if (flag === -.75) deck++;
    else if (x < 810) ramp++;
    else stop++;
    for (let j = i; j < i + 3; j++) {
      const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j);
      const u = -(2.5*(X-813.3)+5.5*(Z+78))/Math.hypot(2.5,5.5);
      if (flag === -.75) {
        assert.ok(u > 3.3 && u < 6.3);
        assert.ok(Math.abs(Y - (23.98 - .1*u/Math.hypot(2.5,5.5))) < .004);
      } else {
        assert.ok(u < 0, 'ramp paint under the bridge');
        assert.ok(Math.abs(Y - W.groundAt(X,Z) - .055) < .001);
      }
    }
  }
  assert.deepEqual([deck,ramp,stop], [52,18,6]);
});

test('Muroran has a centerline, three crossings and a stop on the two-way pavement', async () => {
  // The former driveway now sits inside the measured approach.
  assert.ok(W.inTraffic(-342.2, -95.8));
  assert.equal(W.driveway(-342.2, -95.8), null);
  const west = near(-359.8, -156.6, 4, 1);
  const south = near(-340, -100, 6, 1);
  const park = near(-332.5, -86, 5, 1);
  // Two pieces in the stop line on the southbound side.
  assert.deepEqual([west.length, south.length, park.length], [10, 24, 16]);
  const yellow = near(-345, -130, 34, 5);
  assert.equal(yellow.length, 136);
  for (const x of [-343.5, -340, -335]) assert.ok(W.inTraffic(x, -106.5));
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 1312, top: 1720, width: 88, height: 168 }).greyscale().raw().toBuffer();
  for (const [x,z] of [...west,...south,...park,...yellow].flat()) {
    const p = (x+368)*2-.5, q = (z+164)*2-.5;
    const i = Math.floor(p), j = Math.floor(q);
    const sample = k => (1-p+i)*curb[k*88+i] + (p-i)*curb[k*88+i+1];
    assert.ok((1-q+j)*sample(j)+(q-j)*sample(j+1)>128, [x,z].join());
  }
});

test('13th and Highland keep three skew crossings and stop lines inside the pavement', async () => {
  const walks = cross.filter(([x,z]) => Math.hypot(x+7230,z-460) < 120);
  assert.equal(walks.length, 3);
  for (const [x,z,,look] of walks) {
    assert.equal(look,LOOK.zebra);
    assert.ok(unsignalizedWalk(x,z));
  }
  const bars = near(-723,46,14,1);
  // 43 narrow stripes, plus three stop lines in five segments.
  assert.equal(bars.length, 96);
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 560, top: 2096, width: 88, height: 88 }).greyscale().raw().toBuffer();
  for (const triangle of bars) checkPaint(kerb,88,-744,24,triangle);
});

test('Neyland at Second Creek has a continuous zebra and a stop on the deck', async () => {
  const stripes = near(-147.6,749.15,9,1).filter(t => t.every(([x,z]) => x-z > -902));
  const stop = near(-131.15,722.33,4,1);
  assert.equal(stripes.length,50);
  assert.equal(stop.length,6);
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:1728,top:3480,width:80,height:96}).greyscale().raw().toBuffer();
  for (const t of [...stripes,...stop]) checkPaint(kerb,80,-160,716,t);
  const { position, aA } = paint;
  let n = 0;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    if (aA.getW(i)!==-.75 || Math.hypot(x+148.8,z-756.7)>4) continue;
    assert.ok(Math.abs(position.getY(i)-3.88)<.001);
    const depth = -.576*(x+147.2)+.817*(z-754.1);
    assert.ok(depth>2.5 && depth<3.6);
    assert.ok(Math.abs(.817*(x+147.2)+.576*(z-754.1))<4);
    n++;
  }
  assert.equal(n,18);
});

test('Cumberland at Poplar clears the skew walks and westbound stop', () => {
  const white = near(-214, 338, 18.5, 1);
  // Ten split bars on Poplar, 22 on Cumberland, three stops.
  assert.equal(white.length, 2*(2*10+22+3+4+2));
  const turn = white.filter(t => t.every(([x,z]) => x > -207 && z < 335));
  assert.equal(turn.length, 8);
  const west = white.filter(t => t.every(([x]) => x < -212));
  assert.equal(west.length, 2*(22+3));
  for (const t of white) {
    const z = t.map(([,z]) => z);
    // The cut runs through the bar center at 348. Across the stripe,
    // each end of the skew cut lies 6.4 cm away from that grid line.
    if (t.every(([x]) => x > -211)) assert.ok(Math.min(...z) >= 347.935 || Math.max(...z) <= 348.065);
  }
});

test('Sevier at Atchley has five white diagonals and a clear tapered edge', async () => {
  const stripes = near(891.5,660.4,13,1);
  assert.equal(stripes.length,38);
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:3800,top:3348,width:64,height:48}).greyscale().raw().toBuffer();
  for (const tri of stripes) {
    checkPaint(kerb,64,876,650,tri);
    const offset = tri.map(([x,z]) => (665.9-(x-882.25)*7.91/19.17-z)/Math.hypot(1,7.91/19.17));
    if (Math.max(...offset)>.08) assert.ok(Math.min(...offset)>.075);
  }
  const { position, aA, aC } = paint;
  let n = 0;
  for (let i = 0; i < position.count; i += 3) {
    const x = position.getX(i), z = position.getZ(i);
    if (aA.getW(i)!==84 || x<880 || x>905 || z<650 || z>672) continue;
    const station = (aA.getY(i)+aA.getY(i+1)+aA.getY(i+2))/3;
    if (station<=283 || station>=310) continue;
    assert.equal((aC.getZ(i)>>4)&3,0);
    assert.equal((aC.getZ(i)>>6)&3,1);
    n++;
  }
  assert.ok(n>40);
});

test('West Hill at Gay keeps the five walks, stops and divider on the approach', async () => {
  const white = near(424, 218, 29, 1);
  // 86 single stripes, nine stop bar pieces and five divider pieces.
  assert.equal(white.length, 200);
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 2828, top: 2416, width: 136, height: 136 }).greyscale().raw().toBuffer();
  for (const tri of white) checkPaint(curb, 136, 390, 184, tri);
  assert.ok(curb[66*136+88] < 128, 'refuge between the east walk and slip lane');
  assert.ok(!W.inTraffic(434,217));
  for (const [x,z] of [[432,226],[430,234],[428,236],[432,237]]) {
    assert.ok(W.inTraffic(x,z));
    assert.equal(W.walkAt(x,z), W.groundAt(x,z));
    assert.ok(Math.abs(W.groundAt(x,z) - 27.8) < .3);
  }
});

test('Hall of Fame slip road has twelve bars and a separate traffic island', async () => {
  const walks = cross.filter(([x,z]) => Math.hypot(x-6311, z+3702) < 90);
  assert.deepEqual(walks.map(([x,z,,look]) => [x,z,look]), [[6311,-3702,LOOK.zebra]]);
  assert.ok(unsignalizedWalk(6311,-3702));
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:3272,top:1262,width:72,height:80}).greyscale().raw().toBuffer();
  const bars = near(631.1,-370.2,9,1);
  assert.equal(bars.length, 24);
  for (const t of bars) {
    checkPaint(kerb,72,612,-393,t);
    for (const [x,z] of t) {
      assert.ok(Math.abs(.916*(x-631.1)-.401*(z+370.2)) < 1.52);
      assert.ok(W.inTraffic(x,z));
    }
  }
  for (const [x,z,road] of [[639,-376,false],[635,-376,true],[644,-376,true]]) {
    assert.equal(W.inTraffic(x,z),road);
    assert.equal(kerb[(z+393)*2*72+(x-612)*2] > 128,road);
  }
});

test('Dale at Western has five striped walks around a paved pedestrian island', async () => {
  const marks = near(-996, -304, 30, 1);
  // Five continuous runs and a stop line in five pieces following the grade.
  assert.equal(marks.length, 2 * (25 + 32 + 35 + 20 + 9 + 5));
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:0, top:1360, width:112, height:160}).greyscale().raw().toBuffer();
  for (const triangle of marks) checkPaint(kerb, 112, -1024, -344, triangle);
  // Ramp flare, south approach and two points in the refuge.
  for (const [x, z, road] of [[-999,-323,true], [-1009,-294,true], [-1006,-291,false], [-998,-287,false]]) {
    assert.equal(W.inTraffic(x, z), road);
    assert.equal(kerb[(z + 344) * 2 * 112 + (x + 1024) * 2] > 128, road);
  }
  // Check for missing or doubled stripes where the two carriageways meet.
  const east = marks.filter(t => t.every(([x,z]) =>
    Math.abs(.892*(x+1000.535) + .452*(z+305.32)) < 1.5 && z > -316 && z < -295));
  assert.equal(east.length, 70);
  const centers = east.map(t => t.reduce((s, [x,z]) => s + (.452*x - .892*z)/3, 0)).sort((a,b) => a-b);
  for (let i = 2; i < centers.length; i += 2) assert.ok(Math.abs(centers[i] - centers[i-2] - .613) < .01);
});

test('Estabrook exits through a striped mouth with two stops and separate turn lanes', () => {
  const access = near(-229,826,20,1);
  const divider = near(-229,826,20,5);
  const west = near(-252,828,3.5,1);
  assert.deepEqual([access.length,divider.length,west.length], [76,18,4]);
  const length = Math.hypot(41.8,68.9), c = 41.8/length, s = 68.9/length;
  const bars = access.filter(t => t.every(([x,z]) => Math.abs(s*(x+214)+c*(z-827.1)-.58)<.9));
  assert.equal(bars.length,32);
  for (let i=0; i<16; i++) {
    const points = bars.slice(2*i,2*i+2).flat();
    const mid = points.reduce((sum,[x,z]) => sum+c*(x+214)-s*(z-827.1),0)/6;
    assert.ok(Math.abs(mid+7.59-i*.92)<.01);
    for (const p of points) assert.ok(W.inTraffic(...p));
  }
  for (const p of [[-231.2,822.8],[-244.2,836.2]]) assert.ok(W.inTraffic(...p));
  const seen = new Set();
  for (const t of [...access,...divider,...west]) {
    const [[x,z],[u,v],[a,b]] = t;
    assert.ok((u-x)*(b-z)-(v-z)*(a-x)<-.01);
    const key = t.map(p => p.join()).sort().join('/');
    assert.ok(!seen.has(key));
    seen.add(key);
  }
});

test('one-way Melrose Avenue has eleven short dashes across the parking cut and apron', async () => {
  assert.ok(unsignalizedWalk(-9480, 8384) && W.inTraffic(-948, 838.4));
  assert.equal(cross.filter(([x, z]) => Math.hypot(x + 9485, z - 8380) < 40).length, 1);
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 128, top: 3704, width: 40, height: 40 }).greyscale().raw().toBuffer();
  const dashes = near(-948, 838.4, 6, 1);
  assert.equal(dashes.length, 22);
  const centers = new Set();
  for (const t of dashes) {
    checkPaint(kerb, 40, -960, 828, t);
    for (const [x, z] of t) assert.ok(W.inTraffic(x, z));
    const across = t.map(([x, z]) => .674*(x+948) + .739*(z-838.4));
    const along = t.map(([x, z]) => .739*(x+948) - .674*(z-838.4));
    assert.ok(Math.abs(Math.max(...across) - Math.min(...across) - .44) < .01);
    assert.ok(Math.abs(Math.max(...along) - Math.min(...along) - 1.10) < .01);
    centers.add(Math.round(50*(Math.max(...across) + Math.min(...across))));
  }
  assert.deepEqual([...centers].sort((a,b) => a-b), [-460, -368, -276, -184, -92, 0, 92, 184, 276, 368, 460]);
});

test('Middle Drive below Ayres Hall has one skew zebra clear of the crown', async () => {
  const walks = cross.filter(([x, z]) => Math.hypot(x + 5330, z - 4579) < 90);
  assert.equal(walks.filter(c => c[3] === LOOK.none).length, 2);
  assert.equal(walks.filter(c => c[3] === LOOK.zebra).length, 1);
  assert.ok(unsignalizedWalk(-5330, 4579) && W.inTraffic(-533, 457.9));
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 952, top: 2944, width: 56, height: 48 }).greyscale().raw().toBuffer();
  const at = (x, z) => kerb[Math.floor((z - 448)*2)*56 + Math.floor((x + 548)*2)];
  // The diagonal joins the north walk to the nose of the divider.
  // Both one-way streets must continue past that landing.
  for (const [x, z] of [[-537.5,453.7], [-529,459.7], [-526,458.5], [-522,459.3]]) {
    assert.ok(at(x, z) < 128);
    assert.ok(!W.inTraffic(x, z));
  }
  for (const [x, z] of [[-528.5,454.9], [-529.7,461.9], [-522,453.9], [-522,465]]) {
    assert.ok(at(x, z) > 170, 'less than a metre of roadway at ' + [x, z]);
  }
  const { position: p, aA } = paint;
  const stripes = new Set();
  let count = 0;
  for (let i = 0; i < p.count; i += 3) {
    if (aA.getW(i) !== -1 || Math.hypot(p.getX(i)+533, p.getZ(i)-457.9) > 9) continue;
    const t = [i, i+1, i+2].map(j => [p.getX(j), p.getZ(j)]);
    checkPaint(kerb, 56, -548, 448, t);
    assert.ok(Math.abs(aA.getZ(i) - .15) < .001);
    const [[x,z], [u,v], [a,b]] = t;
    stripes.add(Math.round((.8*(x+533) + .6*(z-457.9))/.612));
    for (let j = 0; j <= 8; j++) for (let k = 0; k+j <= 8; k++) {
      const y = ((8-j-k)*p.getY(i) + j*p.getY(i+1) + k*p.getY(i+2))/8;
      const h = y - W.groundAt(x+(u-x)*j/8+(a-x)*k/8, z+(v-z)*j/8+(b-z)*k/8);
      assert.ok(h > .01 && h < .08);
    }
    count++;
  }
  assert.equal(count, 22);
  assert.equal(stripes.size, 11);
});

test('the stadium walk on Fulmer interrupts both halves of the double yellow', async () => {
  assert.ok(unsignalizedWalk(-5883, 8161) && W.inTraffic(-588.3, 816.1));
  assert.equal(cross.filter(([x, z]) => Math.hypot(x + 5890, z - 8152) < 40).length, 1);
  const { position: p, aA, aB } = paint;
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 848, top: 3656, width: 48, height: 48 }).greyscale().raw().toBuffer();
  const stripes = new Set();
  let before = false, after = false, count = 0;
  for (let i = 0; i < p.count; i += 3) {
    const x = p.getX(i), z = p.getZ(i), kind = aA.getW(i);
    if (Math.hypot(x + 589, z - 815.2) > 6) continue;
    if (kind > 0) {
      // Distance along Fulmer resets at this crossing, 118.53 m from its north end.
      if (aA.getY(i) > 100) {
        assert.ok(Math.abs(aB.getY(i) - 117.21) < .02);
        before = true;
      } else {
        assert.ok(Math.abs(aB.getX(i) - 2.92) < .02);
        after = true;
      }
    }
    if (kind !== -1) continue;
    const t = [i, i+1, i+2].map(j => [p.getX(j), p.getZ(j)]);
    checkPaint(kerb, 48, -600, 804, t);
    const X = (x+t[1][0]+t[2][0])/3, Z = (z+t[1][1]+t[2][1])/3;
    const lift = (p.getY(i)+p.getY(i+1)+p.getY(i+2))/3 - W.groundAt(X, Z);
    assert.ok(lift > .01 && lift < .09);
    stripes.add(Math.round((.832*(X+589) - .555*(Z-815.2) + 3.93)/.609));
    count++;
  }
  assert.ok(before && after);
  assert.equal(stripes.size, 14);
  assert.equal(count, 56);
});

test('Fulmer and Peyton Manning Pass fit the narrow stripes and eight by four checkerboard', async () => {
  const { position: p, aA, aC } = paint;
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 924, top: 3824, width: 104, height: 112 }).greyscale().raw().toBuffer();
  const cells = new Map(), stripes = new Set(), gap = [], seen = new Set();
  for (let i = 0; i < p.count; i += 3) {
    const x = p.getX(i), z = p.getZ(i), kind = aA.getW(i);
    if (x < -560 || x > -512 || z < 890 || z > 943) continue;
    if (kind > 0 && (aC.getZ(i) & 524288) && Math.hypot(x + 549, z - 929.1) < 6) {
      for (let j = i; j < i + 3; j++) gap.push(aA.getY(j));
    }
    if (kind !== -1 && kind !== -9) continue;
    const t = [i,i+1,i+2].map(j => [p.getX(j),p.getZ(j)]);
    const key = t.map(a => a.join()).sort().join('/');
    assert.ok(!seen.has(key));
    seen.add(key);
    checkPaint(kerb, 104, -562, 888, t);
    const [, [u,v], [a,b]] = t;
    for (let m = 0; m <= 12; m++) for (let n = 0; n+m <= 12; n++) {
      const y = p.getY(i) + (p.getY(i+1)-p.getY(i))*m/12 + (p.getY(i+2)-p.getY(i))*n/12;
      const h = y - W.groundAt(x+(u-x)*m/12+(a-x)*n/12, z+(v-z)*m/12+(b-z)*n/12);
      assert.ok(h > .005 && h < .095);
    }
    if (kind === -9) {
      const X = (x+u+a)/3 + 549, Z = (z+v+b)/3 - 929.1;
      const col = Math.floor(4 + (.629*X+.777*Z)/.88);
      const row = Math.floor(2 + (.629*Z-.777*X)/.91);
      assert.ok(col >= 0 && col < 8 && row >= 0 && row < 4);
      assert.equal(aC.getY(i) < .5, (col + row) % 2 === 1);
      const k = row * 8 + col;
      cells.set(k, (cells.get(k) || 0) + 1);
    } else if (z < 908 && Math.abs(aA.getZ(i) - .15) < .001) {
      // Each Fulmer bar has two halves to follow the changing grade.
      stripes.add(Math.round(.8*(x+526.8)/.61 - .6*(z-902.9)/.61));
    }
  }
  assert.equal(cells.size,32);
  for (const n of cells.values()) assert.equal(n,2);
  assert.equal(stripes.size,14);
  assert.ok(Math.max(...gap) - Math.min(...gap) > 3.85);
  assert.equal(seen.size,164);
});

test('12th and White have four close-spaced walks and a clear approach from Clinch', async () => {
  const walks = cross.filter(([x,z]) => Math.hypot(x + 5077, z - 2771) < 110);
  assert.equal(walks.length,4);
  for (const [x,z,,look] of walks) {
    assert.ok(unsignalizedWalk(x,z) && W.inTraffic(x/10,z/10));
    assert.equal(look,x === -5101 ? LOOK.ladder : LOOK.zebra);
  }
  const north = roads.find(([p,,,name]) => name === '12th Street' && p.at(-2) === -5077);
  const [upper,lower] = streetMarks(readRoad(north));
  assert.ok(upper.right && upper.until === 66 && !lower.right);
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 992, top: 2566, width: 80, height: 72 }).greyscale().raw().toBuffer();
  const bars = near(-507.7,277.1,12,1);
  // Four walks, two long edges in three sections, four stops in six.
  assert.equal(bars.length,2*(13+12+13+14+6+6));
  const stops = [[-512.9,269.94],[-503,284.88],[-501.08,272.04],[-516.23,280.34]];
  const hits = [0,0,0,0];
  for (const t of bars) {
    checkPaint(kerb,80,-528,259,t);
    const [[x,z],[u,v],[a,b]] = t, h = W.groundAt(x,z);
    const du = W.groundAt(u,v)-h, da = W.groundAt(a,b)-h;
    for (let m=0; m<=12; m++) for (let n=0; m+n<=12; n++) {
      const y = W.groundAt(x+(u-x)*m/12+(a-x)*n/12,z+(v-z)*m/12+(b-z)*n/12);
      const gap = h + du*m/12 + da*n/12 + .055 - y;
      assert.ok(gap > .005 && gap < .095);
    }
    const width = Math.min(Math.hypot(u-x,v-z),Math.hypot(a-x,b-z),Math.hypot(a-u,b-v));
    if (width > .4) {
      const i = stops.findIndex(([X,Z]) => Math.hypot(X-(x+u+a)/3,Z-(z+v+b)/3)<1.5);
      assert.ok(i>=0 && Math.abs(width-.5)<.001);
      hits[i]++;
    } else assert.ok(Math.abs(width-.3)<.001);
  }
  assert.deepEqual(hits,[2,4,2,4]);
});

test('Broadway Viaduct has three lanes and a hatched transition before Cooper', () => {
  const span = roads.find(r => r[3] === 'Broadway Viaduct' && r[4]);
  const m = streetMarks(readRoad(span));
  assert.deepEqual(m.map(q => [q.lanes,q.split]), [[3,2],[3,1]]);
  const {position,aA,aB} = paint;
  let hatch = 0, sections = 0;
  const mid = [];
  for (let i=0; i<position.count; i+=3) {
    const x = position.getX(i), z = position.getZ(i);
    if (x < -342 || x > -298 || z < -728 || z > -483) continue;
    if (aA.getW(i) > 0 && (aA.getW(i) & 256)) {
      assert.equal(aB.getY(i),-1);
      sections++;
    }
    if (aA.getW(i) !== -4.75) continue;
    if (Math.abs(aA.getZ(i)-.14)<.001) hatch++;
    // At midspan the yellow pair lies east of center.
    if (Math.abs(z+587)<4) mid.push(x-(-327.8-(z+558.2)*17.2/170.8));
  }
  assert.ok(sections > 500 && mid.length > 0);
  assert.ok(mid.every(v => v > 1.4 && v < 2));
  assert.equal(hatch,36); // 14 diagonals, four split into two quads
});

test('State at Union keeps the south zebra on grade and the parking lines behind the stop', async () => {
  const { position, aA, aB } = paint;
  assert.ok(cross.some(([x,z]) => x===3029 && z===-3185));
  assert.ok(!unsignalizedWalk(3029,-3185));
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left:2608, top:1360, width:80, height:72 }).greyscale().raw().toBuffer();
  const counts = Array(16).fill(0);
  let stop = 0, approach = 0;
  for (let i=0; i<position.count; i+=3) {
    if (Math.hypot(position.getX(i)-303,position.getZ(i)+317)>12) continue;
    const xyz = [i,i+1,i+2].map(j => [position.getX(j),position.getZ(j),position.getY(j)]);
    const mid = k => xyz.reduce((a,p) => a+p[k]/3,0);
    const dx = mid(0)-299.7, dz = mid(1)+325.7;
    const e = .9125*dx-.409*dz, s = .409*dx+.9125*dz;
    if (Math.abs(e)>5.1 || s<7 || s>13) continue;
    if (aA.getW(i)>0 && aA.getY(i)>208 && aA.getY(i)<224) {
      assert.equal(aB.getY(i),215);
      approach++;
    }
    if (aA.getW(i)!==-1) continue;
    checkPaint(kerb,80,280,-344,xyz);
    const [[x,z,y],[u,v,h],[a,b,c]]=xyz;
    for (let m=0; m<=12; m++) for (let n=0; m+n<=12; n++) {
      const ground=W.groundAt(x+(u-x)*m/12+(a-x)*n/12,z+(v-z)*m/12+(b-z)*n/12);
      const gap=y+(h-y)*m/12+(c-y)*n/12-ground;
      assert.ok(gap>.02 && gap<.08);
    }
    if (s>11) {
      assert.ok(Math.abs(s-12.2)<.15);
      stop++;
    } else {
      const index = Math.round((e+.028)/.612+7.5);
      assert.ok(index>=0 && index<16);
      counts[index]++;
    }
  }
  assert.ok(approach>0);
  assert.equal(stop,6);
  assert.deepEqual(counts,Array.from({length:16},(_,i) => i<3 ? 4 : 2));
});

test('Locust north of Church carries the skew zebra, stop line and striped shoulder', async () => {
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:1948,top:1948,width:140,height:240}).greyscale().raw().toBuffer();
  const {position,aA} = paint;
  let bars=0, stop=0, shoulder=0;
  for (let i=0; i<position.count; i+=3) {
    if (aA.getW(i)!==-1) continue;
    const t=[i,i+1,i+2].map(j=>[position.getX(j),position.getZ(j)]);
    const x=t.reduce((s,p)=>s+p[0],0)/3-1.6, z=t.reduce((s,p)=>s+p[1],0)/3-52.6;
    const u=.917*x-.399*z, north=-.399*x-.917*z;
    if (north<2.5 || north>86 || u< -5.25 || u>6.6) continue;
    checkPaint(kerb,140,-50,-50,t);
    const half=aA.getZ(i);
    if (Math.abs(half-.15)<.001) bars++;
    if (Math.abs(half-.295)<.001) stop++;
    if (Math.abs(half-.11)<.001) shoulder++;
  }
  assert.equal(bars,38);
  assert.equal(stop,6);
  assert.ok(shoulder>=50);
  assert.ok(W.inTraffic(.917*5-.399*15+1.6,52.6-.399*5-.917*15));
});

test('14th at Highland has a narrow zebra and only the northbound lane stops', async () => {
  const { position, aA, aB } = paint;
  assert.ok(cross.some(([x,z]) => x===-7993 && z===901));
  assert.ok(!cross.some(([x,z]) => x===-8003 && z===896));
  assert.ok(unsignalizedWalk(-7993,901));
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left:402, top:2198, width:80, height:80 }).greyscale().raw().toBuffer();
  // Signed kerb distances at the outer stripe centers. The mapped
  // width alone left 2.5 m of asphalt beyond the western stripe.
  for (const [x,z] of [[-802.47,92.04],[-796.13,88.16]]) {
    const p = (x+823)*2-.5, q = (z-75)*2-.5, u = Math.floor(p), v = Math.floor(q);
    const row = j => kerb[j*80+u]*(1-p+u) + kerb[j*80+u+1]*(p-u);
    const margin = ((1-q+v)*row(v)+(q-v)*row(v+1)-128)*3/127;
    assert.ok(margin>.3 && margin<.7);
    assert.ok(W.inTraffic(x,z));
  }
  const counts = Array(13).fill(0);
  let stop = 0, approach = 0;
  for (let i=0; i<position.count; i+=3) {
    if (Math.hypot(position.getX(i)+799.3,position.getZ(i)-90.1)>7) continue;
    if (aA.getW(i)>0 && aA.getY(i)>280 && aA.getY(i)<297) {
      assert.ok(Math.abs(aB.getY(i)-285.29)<.01);
      approach++;
    }
    if (aA.getW(i)!==-1) continue;
    const xyz = [i,i+1,i+2].map(j => [position.getX(j),position.getZ(j),position.getY(j)]);
    checkPaint(kerb,80,-823,75,xyz);
    const [[x,z,y],[u,v,h],[a,b,c]]=xyz;
    for (let m=0; m<=12; m++) for (let n=0; m+n<=12; n++) {
      const ground=W.groundAt(x+(u-x)*m/12+(a-x)*n/12,z+(v-z)*m/12+(b-z)*n/12);
      const gap=y+(h-y)*m/12+(c-y)*n/12-ground;
      assert.ok(gap>.03 && gap<.08);
    }
    const dx = (x+u+a)/3+799.3, dz = (z+v+b)/3-90.1;
    const e = .895*dx-.446*dz, s = .446*dx+.895*dz;
    if (s>2) {
      assert.ok(e> -1.3 && e<2.5 && Math.abs(s-2.78)<.15);
      stop++;
    } else {
      assert.ok(Math.abs(aA.getZ(i)-.15)<.001);
      const index = Math.round(e/.617+6);
      assert.ok(index>=0 && index<13);
      counts[index]++;
    }
  }
  assert.ok(approach>0);
  assert.equal(stop,4);
  assert.deepEqual(counts,Array(13).fill(4));
});

test('Highland centerline ends at the two photographed breaks and parking clears all three drives', () => {
  const { position, aA, aB, aC } = paint;
  assert.ok(W.inTraffic(-794.8,91.8), 'the vehicle nose would cover the crossing');
  assert.ok(!W.inTraffic(-790.2,101.2), 'the next complete bay remains usable');
  const gaps = [0,0,0], ends = [0,0];
  for (let i=0; i<position.count; i+=3) {
    if (Math.hypot(position.getX(i)+803.5,position.getZ(i)-82.7)>25 || aA.getW(i)<=0 || !(aC.getZ(i)&1)) continue;
    const s = [i,i+1,i+2].map(j=>aA.getY(j)), a = Math.min(...s), b = Math.max(...s);
    for (const [k,t,flag] of [[0,203.9,1024],[1,179.1,2048],[2,179.3,1024]]) if (a<=t && t<b) {
      assert.ok(aA.getW(i)&flag);
      gaps[k]++;
    }
    for (const [k,t,x,z] of [[0,199.79,-808.17,85.33],[1,186.35,-795.5,80.83]]) {
      if (!(a<=t && t<b)) continue;
      assert.ok(Math.abs((k ? aB.getY(i) : aB.getX(i))-t)<.01);
      // Reconstruct the center of the paint strip at the break.
      for (let j=i; j<i+3; j++) {
        const h = j===i+2 ? i : j+1;
        if (Math.abs(aC.getX(j))>.001 || Math.abs(aC.getX(h))>.001 || aA.getY(j)===aA.getY(h)) continue;
        const u = (t-aA.getY(j))/(aA.getY(h)-aA.getY(j));
        const X = position.getX(j)*(1-u)+position.getX(h)*u;
        const Z = position.getZ(j)*(1-u)+position.getZ(h)*u;
        assert.ok(Math.hypot(X-x,Z-z)<.2);
        ends[k]++;
      }
    }
  }
  assert.ok(gaps.every(Boolean) && ends.every(Boolean));
});
