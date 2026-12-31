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

function trackPoint(s,y,v=0) {
  const path = spans[0];
  for (let i=1; i<path.length; i++) {
    const [a,b] = path[i-1], [x,z] = path[i];
    const len = Math.hypot(x-a,z-b);
    if (s<=len/10) return new Vector3(
      a/10+((x-a)*s-(z-b)*v)/len, y, b/10+((z-b)*s+(x-a)*v)/len);
    s -= len/10;
  }
  throw new Error('station outside span');
}

test('the southern trusses clear the track and match all four lower chord elevations', () => {
  const up = new Vector3(0,1,0);
  for (const [s,v,h] of [[20,2.26,11.72],[56,2.5,8.91],[93,2.5,8.65],[151,2.5,8.85]]) {
    for (const side of [-v,v]) {
      const [low] = new Raycaster(trackPoint(s,1,side),up).intersectObject(mesh);
      assert.ok(Math.abs(low.point.y-h)<.24,[s,low.point.y].join());
    }
  }
  const ray = new Raycaster(new Vector3(), up, 0, 5.4);
  for (let s=1; s<170; s+=2) for (const v of [-1.55,0,1.55]) {
    ray.ray.origin.copy(trackPoint(s,16.75,v));
    assert.equal(ray.intersectObject(mesh).length,0,[s,v].join());
  }
});

test('the two south ledges stand proud, and the masonry tapers below the coping', () => {
  const width = (s,y) => {
    const a = trackPoint(s-4,y), b = trackPoint(s+4,y);
    const axis = b.clone().sub(a).normalize();
    const [left] = new Raycaster(a,axis).intersectObject(mesh);
    const [right] = new Raycaster(b,axis.negate()).intersectObject(mesh);
    return left.point.distanceTo(right.point);
  };
  for (const s of [28,75,122,169.5]) {
    const low = width(s,1.7), high = width(s,7.3);
    assert.ok(low>high && high>2.3 && high<2.9, [s,low,high].join());
    assert.ok(width(s,8.48)>high);
    if (s<100) assert.ok(width(s,1.2)>low+.25);
  }
});

test('the short open span bears directly on the raised seat', () => {
  for (const side of [-2.26,2.26]) {
    const ray = new Raycaster(trackPoint(27.5,11,side),new Vector3(0,1,0),0,.9);
    const heights = ray.intersectObject(mesh).map(h => h.point.y);
    assert.ok(heights.some(y => Math.abs(y-11.56)<.01), 'underside of gusset');
    assert.ok(heights.some(y => y>=11.56 && y<11.66), 'top of bearing');
  }
});
