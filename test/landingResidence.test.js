import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { landingResidence, landingWalk } from '../src/landingResidence.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const a = Math.atan2(12.7,41.9), c = Math.cos(a), s = Math.sin(a);
const at = (u,v) => [765.3+c*u+s*v,139.1-s*u+c*v];
const g = new Geo(), units = [];
const pieces = W.city.parts.filter(p => p[4] === 498);
const responses = pieces.map(p => landingResidence(p,g,units));

// Measure the actual top even where the cross-gables intersect.
function top(x,z) {
  let y = -Infinity;
  for (let k=0; k<g.p.length; k+=9) {
    const p = g.p, i=p[k], j=p[k+1], l=p[k+2], r=p[k+3], t=p[k+4], q=p[k+5],
      b=p[k+6], h=p[k+7], e=p[k+8];
    const det = (r-i)*(e-l)-(q-l)*(b-i);
    if (det>=-1e-9) continue; // Ignore the underside.
    const u = ((x-i)*(e-l)-(z-l)*(b-i))/det;
    const v = ((z-l)*(r-i)-(x-i)*(q-l))/det;
    if (u>=0 && v>=0 && u+v<=1) y = Math.max(y,j+u*(t-j)+v*(h-j));
  }
  return y;
}

test('the Volunteer Landing center gables step down to an exposed equipment shelf', () => {
  assert.deepEqual(pieces.filter((_,i) => responses[i]).map(p => p[0][0][0]),[7653,7508,8054,7636,7971,7792]);
  for (const [u,v,y] of [[12,5.8,43.8],[22.85,1,45.27],[6.91,14,42.08],
      [22.87,13,42.02],[38.77,14,42.05],[13,12,40.2],[13,16,38.88]]) {
    assert.ok(Math.abs(top(...at(u,v))-y)<.09);
  }
  assert.equal(units.length,17);
  for (const [k,[type,x,y,z,angle,width]] of units.entries()) {
    assert.equal(type,'cond');
    assert.ok(Math.abs(angle-a)<.001);
    for (const u of [-.53*width,.53*width]) for (const v of [-.53*width,.53*width]) {
      assert.ok(Math.abs(top(x+c*u+s*v,z-s*u+c*v)-y)<.001);
    }
    if (k) assert.ok(Math.hypot(x-units[k-1][1],z-units[k-1][3])>1.2);
  }
});

test('both end ridges carry a short hip and match surface queries', () => {
  for (const [u,sign] of [[-5.06,-1],[50.82,1]]) {
    for (const [r,v,h] of [[0,13,43.97],[3,6.02,42.22],[3,4.02,41.97],
        [3,8.02,41.97],[3,10.02,40.97],[2,-5.1,38.8]]) {
      assert.ok(Math.abs(top(...at(u+sign*r,v))-h)<.01, `wing ${u}, ${r}, ${v}`);
    }
  }
  for (let x=749; x<=827; x+=2) for (let z=115; z<=161; z+=2) {
    let h = top(x,z);
    if (h<37) continue;
    for (const [,i,,j] of units) {
      const u = c*(x-i)-s*(z-j), v = s*(x-i)+c*(z-j);
      if (Math.max(Math.abs(u),Math.abs(v)) < .39) h = 42.44;
    }
    assert.ok(Math.abs(W.surfAt(x,z)-h)<.01, `roof at ${x}, ${z}`);
  }
});

test('the two pool lobes stay inside the deck and on the walking surface', () => {
  for (const [u,v,y] of [[10.7,21.5,21.98],[17.3,20.3,21.98],[13,19.5,22.035],
      [6.1,21,22.035],[20.8,23,22.035],[12,25.3,22.035]]) {
    const [x,z] = at(u,v);
    assert.ok(W.groundAt(x,z)<y);
    assert.ok(Math.abs(top(x,z)-y)<.001);
    assert.ok(Math.abs(W.walkAt(x,z)-y)<.001);
  }
  assert.equal(landingWalk(...at(14,27)),undefined);
  assert.equal(landingWalk(...at(3,22)),undefined);
  for (let x=774; x<=794; x+=4) for (let z=150; z<=162; z+=4) {
    const h = landingWalk(x,z), k = W.cell(x,z);
    if (h!==undefined && W.cost0[k]) assert.ok(Math.abs(W.navH[k]-h)<.001);
  }
});
