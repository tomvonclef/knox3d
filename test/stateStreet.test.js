import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';
import { stagePart, underStage } from '../src/stateStreet.js';

const W = await loadWorld(read);
test('Cooper pavement has no building or residual roof and is walkable', () => {
  for (let x=-372;x<=-339;x++) for (let z=-746;z<=-739;z++) {
    assert.ok(!W.city.parts.some(p=>within(p[0][0],x,z)));
    assert.ok(W.cost0[W.cell(x,z)]>0);
    assert.ok(Math.abs(W.surfAt(x,z)-W.groundAt(x,z))<.6);
  }
});
test('Riverview base stops before State Street and leaves tower intact', () => {
  assert.ok(W.surfAt(444,115)>110);
  assert.ok(Math.abs(W.surfAt(475,103)-31.7)<.02);
  assert.equal(W.cost0[W.cell(475,103)],0);
  assert.ok(W.cost0[W.cell(486,96)]>0);
});
test('State Street passes underneath the stage house', () => {
  const parts=W.city.parts.filter(stagePart);
  assert.equal(parts.length,1);
  for (let v=-13;v<=13;v++) {
    const x=356+.913*4+.408*v,z=-182-.408*4+.913*v;
    assert.ok(within(parts[0][0][0],x,z));
    assert.ok(W.cost0[W.cell(x,z)]>0);
    assert.ok(underStage(x,z,W.walkAt(x,z)+2));
    assert.ok(!underStage(x,z,37));
    assert.ok(W.walkAt(x,z)+5<parts[0][1]/10);
    assert.ok(Math.abs(W.surfAt(x,z)-61.3)<.02);
  }
});
