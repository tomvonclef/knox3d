import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { civicRoof } from '../src/civicRoof.js';
import { Geo } from '../src/common.js';
import { within } from '../tools/parts.js';

const W = await loadWorld(read);
const level = (x,z,h) => assert.ok(Math.abs(W.surfAt(x,z)-h)<.15, [x,z,h].join(','));
test('Civic roof follows the narrow waist and leaves both plazas uncovered', () => {
  assert.equal(W.city.parts[198][6],0);
  for (const [x,z] of [[784,-252],[838,-284]])
    level(x,z,W.groundAt(x,z));
  level(788,-308,33.1);
  level(806,-269,39.87);
  const G = new Geo();
  civicRoof(G);
  const p = G.done().getAttribute('position');
  let high = 0;
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i)-806,z=p.getZ(i)+269;
    const u=Math.cos(.522)*x-Math.sin(.522)*z;
    assert.ok(u>=-19.41 && u<=26.61);
    if (p.getY(i)<41) high=Math.max(high,p.getY(i));
  }
  assert.ok(Math.abs(high-40.35)<.01);
});
test('Volunteer courtyard is level below the two low roofs', () => {
  assert.equal(W.city.parts[841][6],0);
  level(-847,377,46.3);
  level(-834,385,49.4);
  level(-824,368,49.7);
  assert.ok(!within(W.city.parts[240][0][0],-834,385));
});
test('Exhibition Hall raised bay is confined to the east roof', () => {
  level(-231,-12,36.8);
  level(-246,-6,31.7);
  assert.ok(W.city.parts.some(p=>p[4]===619 && p[2]===368 && within(p[0][0],-231,-12)));
});
