import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { within } from '../tools/parts.js';
import { hallDetail } from '../src/hallDetail.js';

const W = await loadWorld(read);
const frame = (x,z,a) => (u,v) =>
  [x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
const vol=frame(-847,377,.395), fair=frame(-231,-12,.418);
function level(p,h) {
  assert.ok(Math.abs(W.surfAt(...p)-h)<.12, p.join(','));
}
test('Volunteer Hall street bays have separate lower terraces and a clear court', () => {
  const ring=W.city.parts[240][0][0];
  for (let i=0;i<6;i++) {
    assert.ok(within(ring,...vol(-60+16.5*i,-39)));
    assert.ok(!within(ring,...vol(-52+16.5*i,-39)));
  }
  for (let i=0;i<4;i++) assert.ok(within(ring,...vol(-30+16.5*i,34)));
  level(vol(-76,-36),64.7);
  level(vol(40,-29),64.7);
  level(vol(-60,-39),67.9);
  level(vol(-4,-2),46.3);
  assert.ok(!within(ring,...vol(-4,-2)));
});
test('Exhibition Hall west skirt rises to the main roof wall', () => {
  level(fair(-40,-58),27.4);
  level(fair(-24,-16),31.7);
  level(fair(1,0),36.8);
  assert.ok(W.surfAt(...fair(-46,-58)) < W.surfAt(...fair(-44,-58)));
});
test('both street approaches remain open and outside the building collisions', () => {
  for(const p of [vol(-61,-45),vol(-17,40),fair(-49,-40)]) {
    assert.ok(W.cost0[W.cell(...p)]>0);
    assert.ok(!W.city.parts.some(part=>within(part[0][0],...p)));
    assert.ok(Math.abs(W.walkAt(...p)-W.groundAt(...p))<.3);
  }
});
test('roof and courtyard details have finite vertices and balanced transforms', () => {
  const g=new Geo();
  hallDetail(g,W.city.parts);
  assert.equal(g.st.length,1);
  assert.ok(g.p.length>0 && g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  assert.equal(g.p.length,g.n.length);
});
