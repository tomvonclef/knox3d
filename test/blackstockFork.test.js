import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { Geo } from '../src/common.js';
import { forkShoulders, forkBarriers, gantryRails, gantryRibbon, oakPier } from '../src/i40.js';
import { approachGantry, forkPaint, forkRibbon, forkGantry, forkTraffic } from '../src/blackstockFork.js';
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

test('the Blackstock approach stays on its own level and meets the unchanged spans', () => {
  const d = forkShoulders(deckShapes(W.city.decks).D), g = new Geo();
  for (const i of [42,43,64,65]) {
    assert.deepEqual([d.lo[i],d.hi[i]], [-5.75,5.75]);
    assert.equal(Math.abs(d.roll[i] ?? 0),0);
  }
  assert.deepEqual([d.lo[56],d.hi[56]],[-3.35,10.6]);
  gantryRails(g,d,.044);
  assert.equal(g.p.length/9,436);
  let cells = 0;
  sampleDeck({...d,P:d.P.slice(0,65)},43,(k,h) => {
    const x=k%1024*2-1023, z=(k>>10)*2-1023;
    assert.ok(Math.abs(W.surfAt(x,z)-h)<.01);
    assert.equal(W.walkAt(x,z),W.groundAt(x,z));
    cells++;
  });
  assert.ok(cells>400);
  for (const i of [44,51,58]) {
    const [,h] = oakPier(d,i);
    const uphill = (d.lo[i]+d.hi[i])/2-.95*d.w;
    assert.ok(h-1.43 > d.P[i][1]+uphill*d.roll[i]-1.5);
  }
  for (let i=44;i<=63;i++) {
    const [x,y,z]=d.P[i], [a,b]=d.side[i];
    for (const v of [-3.3,0,3.3]) {
      const [X,H,Z]=gantryRibbon(x+a*v,y+.075,z+b*v,(83-i)*6.07,v,b,-a);
      const u=(X-x)*a+(Z-z)*b;
      assert.ok(u>d.lo[i]+.8 && u<d.hi[i]-.8);
      const gap=H-(y+u*d.roll[i]+.044);
      assert.ok(gap>.02 && gap<.08);
    }
  }
});

test('the overhead panels face approaching traffic and clear both lanes', () => {
  const g = new Geo();
  approachGantry(W,g);
  let low=Infinity, high=-Infinity;
  const feet = new Set();
  for (let i=0;i<g.p.length;i+=3) {
    const [x,h,z] = g.p.slice(i,i+3);
    const u = (x+701.02)*.743-(z+597.52)*.669;
    if (h<40) {
      assert.ok(Math.abs(u)>6.45 && Math.abs(u)<6.92);
      feet.add(Math.sign(u));
    }
    if (Math.abs(u)<6) low=Math.min(low,h);
    high=Math.max(high,h);
  }
  assert.equal(feet.size,2);
  assert.ok(low>40.5 && low<40.8);
  assert.ok(Math.abs(high-43.5)<.001);
  for (const [x,,z] of lampPlan(W,roadIndex(W))) {
    for (const [a,b] of [[-648.51,-542.63],[-680.15,-562.42],[-697.38,-595.43],[-727.36,-617.37],[-681.02,-578.73]]) {
      assert.ok(Math.hypot(x-a,z-b)>.1);
    }
  }
});
