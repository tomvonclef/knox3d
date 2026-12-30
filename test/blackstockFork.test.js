import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { Geo } from '../src/common.js';
import { forkShoulders, forkBarriers } from '../src/i40.js';
import { forkPaint, forkRibbon, forkGantry, forkTraffic } from '../src/blackstockFork.js';
import { lampPlan, roadIndex } from '../src/street.js';

const W = await loadWorld(read);
const kerb = await sharp('public/data/kerb.webp').greyscale().raw().toBuffer();
const edge = (x,z) => (kerb[Math.floor((z+1024)*2)*4096 + Math.floor((x+1024)*2)] - 128)*3/127;

test('both Blackstock branches stay paved through the split and clear of masts', () => {
  let n = 0;
  const tips = [[-790.75,-771.17],[-790.17,-765.75],[-789.33,-760.17]];
  const found = new Set();
  forkPaint((x,y,z,[,,width,kind]) => {
    assert.ok(edge(x,z) > .25 && W.inTraffic(x,z));
    assert.ok(Math.abs(y-W.groundAt(x,z)-.055)<.001);
    if (width === .24 && kind === -1)
      tips.forEach(([u,v],i) => { if (Math.hypot(x-u,z-v) < .25) found.add(i); });
    n++;
  },W.groundAt);
  assert.ok(n > 900);
  assert.equal(found.size,3);
  for (const [x,z] of [[-809,-807],[-806,-795],[-790,-791]]) {
    assert.ok(edge(x,z)<0 && !W.inTraffic(x,z));
  }
  for (const [x,,z] of lampPlan(W,roadIndex(W))) {
    assert.ok(!forkTraffic(x,z));
    if (z > -729 && z < -677) {
      const offset = (x+785.7)*.91787 - (z+733)*.39687;
      assert.ok(offset < -5.8 || offset > 10.3);
    }
  }
});

test('the fork deck carries the crossfall to the abutment over the lower road', () => {
  const {D,on}=deckShapes(W.city.decks), d=forkShoulders(D), g=new Geo();
  assert.deepEqual([d.lo.at(-12),d.hi.at(-12)],[-5.75,5.75]);
  assert.deepEqual([d.lo.at(-1),d.hi.at(-1)],[-4.05,10.3]);
  forkBarriers(g,d,.044);
  assert.equal(g.p.length/9,196);
  for(let i=d.P.length-10; i<d.P.length; i++) {
    const [x,y,z]=d.P[i], [sx,sz]=d.side[i];
    for(const v of [d.lo[i],d.hi[i]]) assert.ok(!on(x+sx*v,y,z+sz*v,d));
    for(const v of [-.65,2.65,5.95]) {
      const X=x+sx*v, Z=z+sz*v, h=y+d.roll[i]*v;
      assert.ok(Math.abs(W.surfAt(X,Z)-h)<.16);
      assert.equal(W.walkAt(X,Z),W.groundAt(X,Z));
      if (i===d.P.length-1) assert.ok(Math.abs(W.groundAt(X,Z)-h)<.08);
    }
  }
  let cells=0;
  sampleDeck(d,d.P.length-12,(k,y)=>{
    const x=k%1024*2-1023,z=(k>>10)*2-1023;
    assert.ok(Math.abs(W.surf[k]-Math.max(y,W.groundAt(x,z)))<.02);
    cells++;
  });
  assert.ok(cells>210);
  for(const v of [-3.3,0,3.3]) {
    const [x,y,z]=forkRibbon(-785.7+.91787*v,34,-733-.39687*v,0,v);
    assert.ok(Math.abs(y-W.groundAt(x,z))<.1 && edge(x,z)>.15);
  }
});

test('the two sign panels clear the fork and both feet stand off the road', () => {
  const g=new Geo();
  forkGantry(W,g);
  let low=100, high=0;
  for(let i=0; i<g.p.length; i+=3) {
    const [x,y,z]=g.p.slice(i,i+3);
    if (y<40) assert.ok(edge(x,z)<-1 && !W.inTraffic(x,z));
    if (edge(x,z)>0) low=Math.min(low,y-W.groundAt(x,z));
    high=Math.max(high,y);
  }
  assert.ok(low>6 && low<6.7);
  assert.ok(Math.abs(high-43.32)<.001);
});
