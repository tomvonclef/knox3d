import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { belowForecourt, canopyPoint, forecourt, summitPoint, summitMedians, summitPaint, willowSplitter } from '../src/eastSummit.js';

const W = await loadWorld(read);
const g = new Geo();
summitMedians(g, W);
willowSplitter(g, W);
const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial());

function height(u, v) {
  const [x, z] = summitPoint(u, v);
  const ray = new T.Raycaster(new T.Vector3(x, 60, z), new T.Vector3(0, -1, 0));
  const hit = ray.intersectObject(mesh)[0];
  return hit && hit.point.y - W.groundAt(x, z);
}

test('Summit Hill median tracks the grade and changes sides at the turn pockets', () => {
  assert.ok(g.p.every(Number.isFinite));
  for (const [u, v] of [[-58, 1.6], [-16, -2], [26, -1.8], [79, 2.2], [125, 2.4]]) {
    const h = height(u, v);
    assert.ok(h > .16 && h < .25, 'station ' + u);
    assert.equal(height(u, -v), undefined);
  }
});

test('Willow and Town View turn openings stay clear', () => {
  for (const u of [0, 106]) {
    for (let b = -4; b <= 4; b += .5) assert.equal(height(u, b), undefined);
  }
  const bars = [];
  summitPaint((x, z, a, b, width) => bars.push([x, z, a, b, width]));
  assert.ok(bars.every(line => line.every(Number.isFinite)));
  assert.equal(bars.filter(line => line[4] === .39).length, 28);
  for (const [x, z] of [[626.2, -773.8], [691.2, -782.2], [705.2, -784.8]]) assert.ok(W.parkingArtifact(x, z));
});

test('the Willow splitter leaves the short right turn open', () => {
  assert.ok(height(-6, -12.3) > .11);
  assert.equal(height(-9, -15), undefined);
});

test('the forecourt has a recessed deck, two clipped corners and open drive aisles', () => {
  const roof = new Geo();
  forecourt(roof, W);
  assert.ok(roof.p.every(Number.isFinite));
  const canopy = new T.Mesh(roof.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const cast = (u, v, y = 50) => {
    const [x, z] = canopyPoint(u, v);
    return new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(0, -1, 0)).intersectObject(canopy)[0]?.point.y;
  };
  assert.equal(cast(33, 1.74), undefined);
  assert.equal(cast(.21, 9), undefined);
  assert.ok(Math.abs(cast(12, 1.32) - 41.987) < .01);
  assert.ok(Math.abs(cast(12, 5.36) - 40.661) < .01);
  for (const u of [10.5, 22.5]) {
    for (let v = 0; v <= 10; v += .25) {
      assert.equal(cast(u, v, 40), undefined);
      const p = canopyPoint(u, v);
      assert.ok(W.cost0[W.cell(...p)]);
      assert.equal(W.walkAt(...p), W.groundAt(...p));
    }
  }
  for (const u of [5.02, 16.72, 28.13]) {
    const p = canopyPoint(u, 5.36);
    assert.equal(W.cost0[W.cell(...p)], 0);
  }
});

test('the shared footprint represents the overhead roof and its clipped corners', () => {
  const part = W.city.parts.find(([[ring]]) => ring[0] === 5140 && ring[1] === -7982);
  assert.deepEqual([part[1], part[2], part[3][0]], [405, 420, 8]);
  assert.equal(belowForecourt(...canopyPoint(12, 5), 38), true);
  assert.equal(belowForecourt(...canopyPoint(12, 5), 41), false);
  assert.equal(belowForecourt(...canopyPoint(33, 1.74), 38), false);
  assert.equal(belowForecourt(...canopyPoint(.21, 9), 38), false);
});

test('the Town View brick strip widens into a grass crown and tapers at the east turn', () => {
  for (const u of [188,205,235,265,280]) {
    const rise = height(u,.85);
    assert.ok(rise>.22 && rise<.34);
    assert.ok(height(u,-1.42) && height(u,3.24));
    assert.equal(height(u,-2.42),undefined);
    assert.equal(height(u,4.1),undefined);
  }
  assert.ok(height(310,-.2)>.17);
  assert.equal(height(310,1.6),undefined);
  assert.equal(height(364,3.35),undefined);
  const bars = [];
  summitPaint((x,z,a,b,width) => {
    const station = ((x-590.2)-.1314*(z+781.55))/Math.hypot(1,.1314);
    if (station>172) bars.push([x,z,a,b,width]);
  });
  assert.equal(bars.length,38);
  for (const [x,z,a,b,w] of bars) {
    const dx = a-x, dz = b-z, l = Math.hypot(dx,dz);
    for (const s of [-w/2,w/2]) for (const t of [0,.5,1]) {
      const X = x+dx*t-dz*s/l, Z = z+dz*t+dx*s/l;
      assert.ok(W.inTraffic(X,Z));
      const ray = new T.Raycaster(new T.Vector3(X,60,Z),new T.Vector3(0,-1,0));
      assert.equal(ray.intersectObject(mesh).length,0);
    }
  }
});

test('Nelson refuge widens past the turn lane and has a low central passage', async () => {
  const { nelsonPaint, nelsonRefuge } = await import('../src/nelsonRefuge.js');
  const geo = new Geo();
  nelsonRefuge(geo,W);
  const island = new T.Mesh(geo.done(), new T.MeshBasicMaterial());
  const at = (x,z) => {
    const ray = new T.Raycaster(new T.Vector3(x,60,z),new T.Vector3(0,-1,0));
    const [hit] = ray.intersectObject(island);
    if (hit) return hit.point.y-W.groundAt(x,z);
  };
  for (const [x,z] of [[973,-825.7],[991,-824.2],[998,-823.3],[1008,-823.4]]) {
    const h = at(x,z);
    assert.ok(h>.13 && h<.24);
  }
  assert.equal(at(979,-823.8),undefined);
  assert.equal(at(1016,-823),undefined);
  for(let x=999.3;x<1002.7;x+=.25) for(let z=-826.1;z< -821.2;z+=.25) {
    const h = at(x,z);
    assert.ok(h>.025 && h<.08);
    assert.ok(Math.abs(W.walkAt(x,z)-W.groundAt(x,z))<.08);
  }
  let stripes = 0;
  nelsonPaint((a,b,c,d,width) => {
    if (width === .59) stripes++;
    const length = Math.hypot(c-a,d-b);
    for (const side of [-1,0,1]) for (let i=0;i<=20;i++) {
      const x = a+(c-a)*i/20-(d-b)*side*width/(2*length);
      const z = b+(d-b)*i/20+(c-a)*side*width/(2*length);
      assert.equal(at(x,z),undefined);
    }
  });
  assert.equal(stripes,10);
});
