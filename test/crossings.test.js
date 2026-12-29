import assert from 'node:assert/strict';
import test from 'node:test';
import { arrowRoads, arrows, arrowShape, parseArrows } from '../src/arrows.js';
import { crossingPath, drawCrossing, LOOK, reach } from '../src/crossings.js';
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
