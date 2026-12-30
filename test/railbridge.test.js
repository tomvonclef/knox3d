import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { railBridges } from '../src/railbridge.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const spans = W.extra.railbridges.filter(b => b[0][0] === 1487 && b[0][1] === 9368);
assert.equal(spans.length, 1);
let geo;
railBridges({ ...W, extra: { railbridges: spans } }, g => { geo = g; return {}; });
const mesh = new Mesh(geo.done(), new MeshBasicMaterial({ side: DoubleSide }));

test('three channel boards face the downstream camera between the two stone piers', () => {
  // Antony-22, NS K&A Line Bridge 2025c. Pixel centers in the original
  // 6240 × 4160 image. Fit the camera to the steel joints, then check signs.
  const eye = new Vector3(-119.30135, 2.1901, 783.51692);
  const ray = new Raycaster();
  for (const [u,v,green] of [[1572,1699,false], [2459,1783,true], [3191,1854,false]]) {
    const x = (u-3120)/4198.66, y = (v-2080)/4198.66;
    const direction = new Vector3(
      0.99733095 + x*(0.03994844) + y*(0.06111541),
      0.06139584 + x*(-0.00583004) + y*(-0.99809647),
      -0.03951609 + x*(0.99918473) + y*(-0.00826714)
    );
    ray.set(eye,direction.normalize());
    const [hit] = ray.intersectObject(mesh);
    assert.ok(hit, 'board at '+u);
    const [r,g,b] = geo.c.slice(hit.face.a*3, hit.face.a*3+3);
    assert.ok(green ? g>r && g>b : r>g && r>b && r>.6, [u,r,g,b].join());
  }
});

test('the upper bracing clears the track throughout the through truss', () => {
  const ray = new Raycaster(new Vector3(), new Vector3(0,1,0), 0, 5.4);
  const dx = -33.3245 / 47.9, dz = -34.4066 / 47.9;
  for (let s=1; s<47; s+=.5) for (const offset of [-1.55,0,1.55]) {
    ray.ray.origin.set(-2.355+dx*s-dz*offset,16.65,780.457+dz*s+dx*offset);
    assert.equal(ray.intersectObject(mesh).length,0, [s,offset].join());
  }
});

test('the south masonry shaft tapers slightly above a much wider collar', () => {
  const center = new Vector3(-2.355,0,780.457);
  const axis = new Vector3(-33.3245,0,-34.4066).normalize();
  const width = y => {
    const from = center.clone().setY(y).addScaledVector(axis,-7);
    const to = center.clone().setY(y).addScaledVector(axis,7);
    const [a] = new Raycaster(from,axis).intersectObject(mesh);
    const [b] = new Raycaster(to,axis.clone().negate()).intersectObject(mesh);
    return a.point.distanceTo(b.point);
  };
  const foot = width(2.55), head = width(8.2), collar = width(2.35);
  assert.ok(head > 3.7 && head < 4);
  assert.ok(foot/head > 1.06 && foot/head < 1.10);
  assert.ok(collar/foot > 1.5 && collar/foot < 1.7);
});
