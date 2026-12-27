import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { kaoEquipment, surveyedRoofs } from '../src/roofProfiles.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';

const world = await loadWorld(read);
const frame = (x,z,b) => (u,v) =>
  [x+Math.cos(b)*u+Math.sin(b)*v,z-Math.sin(b)*u+Math.cos(b)*v];
const kao=frame(-374,443,.425), union=frame(-702,700,.396), works=frame(727,576,.421);
const top = point => world.surfAt(...point);

test('Min Kao has three raised east ends above recessed terraces', () => {
  const ring=world.city.parts[124][0][0];
  for (const z of [-16,3,23]) {
    assert.ok(within(ring,...kao(12,z)));
    assert.ok(top(kao(12,z))>43);
  }
  for (const z of [-6,12,31]) {
    assert.ok(!within(ring,...kao(12,z)));
    assert.ok(Math.abs(top(kao(12,z))-19.7)<.1);
  }
  assert.ok(!within(ring,...kao(-15,-37)));
  assert.ok(Math.abs(top(kao(-15,-37))-19.7)<.1);
  for(const u of [-25,-3]) assert.ok(top(kao(u,-37))>42);
  assert.ok(top(kao(0,14))>47);
});

test('the Union ridge ends before both lower flat roofs', () => {
  for(const z of [-24,0,24]) {
    assert.ok(top(union(-1,z))>48);
    assert.ok(top(union(-10,z))<41);
  }
  for(const z of [-36,31]) assert.ok(top(union(-1,z))<41);
});

test('the monitor stands above its shoulders and the cross roof', () => {
  assert.ok(top(works(-10,-15))>16);
  assert.ok(Math.abs(top(works(-18,-15))-13)<.5);
  assert.ok(Math.abs(top(works(21,-2))-13)<.5);
  assert.ok(top(works(24,8))>11);
  assert.ok(top(works(-32,-4))<9.5);
  for(const [x,ridge,edge] of [[55,5,-8],[-47,-4,4],[7,-23,-33]])
    assert.ok(top(works(x,ridge))>top(works(x,edge))+.4);
});

test('profile geometry has finite vertices, balanced frames', () => {
  const g=new Geo();
  surveyedRoofs(g);
  assert.equal(g.st.length,1);
  assert.equal(g.roofUnits,undefined);
  assert.ok(g.p.length>0 && g.p.every(Number.isFinite));
  assert.ok(g.n.every(Number.isFinite));
  assert.equal(g.p.length,g.n.length);
});

test('the final equipment mesh exposes all three ranges to Explorer', () => {
  const {geometry}=kaoEquipment();
  const units=geometry.userData.roofUnits;
  assert.equal(units.length,3);
  let end=0;
  for(const {start,count} of units) {
    assert.equal(start,end);
    assert.ok(count>0 && count%3===0);
    end+=count;
  }
  assert.equal(end,geometry.attributes.position.count);
  geometry.computeBoundingBox();
  assert.ok(geometry.boundingBox.min.y>41 && geometry.boundingBox.max.y<44);
});

test('both Union crest ends follow the fitted survey line', () => {
  const g=new Geo();
  surveyedRoofs(g);
  for(const v of [-30.3,27.9]) {
    const [x,z]=union(-.45,v);
    assert.ok(g.p.some((px,i)=>i%3===0 && Math.abs(px-x)<.02 &&
      Math.abs(g.p[i+1]-50.2)<.02 && Math.abs(g.p[i+2]-z)<.02));
  }
});
