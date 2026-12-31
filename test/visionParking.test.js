import assert from 'node:assert/strict';
import test from 'node:test';
import { Cars } from '../src/cars.js';
import { Geo } from '../src/common.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { visionBed, visionCars, visionIslands, visionParking } from '../src/visionParking.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);

test('Vision medians and end beds follow grade and carry their tree roots', () => {
  const g = new Geo();
  visionIslands(W, g);
  let tops = 0;
  for (let j=0; j<g.p.length; j+=9) {
    const [x,y,z,a,b,c,p,q,r] = g.p.slice(j,j+9);
    const up = (c-z)*(p-x)-(a-x)*(r-z);
    if (Math.abs(up)<1e-8) continue; // vertical curb face
    assert.ok(up>0);
    const u=(x+a+p)/3, v=(z+c+r)/3;
    assert.ok(visionBed(u,v));
    assert.equal(W.surfAt(u,v), W.walkAt(u,v));
    assert.ok(Math.abs((y+b+q)/3-W.walkAt(u,v)) < .025);
    tops++;
  }
  assert.ok(tops>1000);
  for (const [x,z] of [[887.49,-102.44],[892.53,-105.18],[905.24,-82.34],
    [901.52,-75.91],[913.49,-91.45],[921.7,-93.3]]) {
    assert.equal(W.walkAt(x,z), W.groundAt(x,z)+.17);
    assert.ok(!W.inTraffic(x,z));
  }
});

test('the narrow planted strip clears both western driveway lanes', () => {
  const lanes = W.city.roads.filter(([p]) => p[0] === 9308 && p[1] === 58 || p[0] === 9459 && p[1] === -246);
  assert.equal(lanes.length,2);
  for (let v=-3.4; v<=36.4; v+=.25) for (const side of [-.619,.619]) {
    const u = -24.72+.032*v+side, c=.8696, s=Math.sqrt(1-c*c);
    const x = 929+c*u+s*v, z = -60-s*u+c*v;
    assert.ok(visionBed(x,z));
    assert.ok(!W.inTraffic(x,z));
    for (const [p,width] of lanes) for (let j=2; j<p.length; j+=2) {
      const a=p[j-2]/10, b=p[j-1]/10, dx=p[j]/10-a, dz=p[j+1]/10-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      assert.ok(Math.hypot(x-a-t*dx,z-b-t*dz)>width/20);
    }
  }
});

test('all dividers and hatch strokes clear the planting beds and drive aisles', () => {
  const lines = visionParking();
  const city = { roads: [], cross: [], decks: [], covers: [], lines: [], bays: [], drives: [] };
  const { position: p, aA } = roadPaint({ ...W, city }, {}, [lines], () => false).geometry.attributes;
  const triangles = lines.reduce((n,[x,z,a,b]) => n + 2*Math.ceil(Math.hypot(x-a,z-b)/3), 0);
  let count = 0;
  for (let j=0; j<p.count; j+=3) {
    if (aA.getW(j)!==-2) continue;
    count++;
    for (let i=0; i<=8; i++) for (let k=0; k<=8-i; k++) {
      const at = f => (f(j)*i+f(j+1)*k+f(j+2)*(8-i-k))/8;
      const x=at(n=>p.getX(n)), z=at(n=>p.getZ(n)), y=at(n=>p.getY(n));
      assert.ok(!W.inTraffic(x,z));
      assert.equal(W.walkAt(x,z),W.groundAt(x,z));
      assert.ok(y-W.walkAt(x,z)>.012 && y-W.walkAt(x,z)<.1);
    }
  }
  assert.equal(count,triangles);
  assert.equal(lines.length,103);
});

test('Vision parking keeps five cars off the curbs and removes two shadows after the draw', () => {
  const coords = [[891.8,-97.8],[892.8,-92.8],[894.8,-90.2],[935.2,-32.2],
    [911.2,-109.8],[900.2,-78.2],[934.8,-35.2],[499.2,990.8]];
  const slots = coords.map(([x,z]) => [x,z,0]);
  const before = new Cars({...W, parkingArtifact: () => false},slots,0);
  visionCars(slots);
  const after = new Cars(W,slots,0);
  assert.equal(after.all.length,6);
  assert.deepEqual(before.all.at(-1),after.all.at(-1));
  for (const {x,z,a} of after.all.slice(0,5)) {
    // Include the longest pickup in either direction.
    for (const d of [-1.04,0,1.04]) for (let i=-30; i<=30; i++) {
      const u=x+d*Math.cos(a)+i*.1*Math.sin(a), v=z-d*Math.sin(a)+i*.1*Math.cos(a);
      assert.ok(!visionBed(u,v));
    }
  }
});
