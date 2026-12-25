import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { depotLotPaint } from '../src/depotLot.js';
import { within, groupParts } from '../tools/parts.js';

test('preconstruction Depot parking is open at ground level on both sides of the site', async () => {
  const W = await loadWorld(read);
  assert.ok(!W.city.named.some(([name])=>name==='Platform at Central and Depot'));
  const parts=groupParts(W.city).groups.flatMap(g=>g.parts);
  for (let u=-64;u<=64;u+=4) for(let v=-18;v<=20;v+=2) {
    const x=95+.79016*u+.61291*v, z=-925-.61291*u+.79016*v;
    assert.ok(W.cost0[W.cell(x,z)]>0);
    assert.ok(Math.abs(W.surfAt(x,z)-W.groundAt(x,z))<1.6);
    assert.ok(!parts.some(p=>within(p.ring,x,z)));
  }
  const stripes=[];
  depotLotPaint((x,z,a,b)=>stripes.push(Math.hypot(a-x,b-z)));
  assert.ok(stripes.length>100 && stripes.every(l=>l>4 && l<51));
});
