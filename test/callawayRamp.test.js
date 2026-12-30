import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { Geo } from '../src/common.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { callawaySpans, callawayRails, callawayPaint, callawayGantry, onCallaway } from '../src/callawayRamp.js';

const W = await loadWorld(read);
const kerb = await sharp('public/data/kerb.webp').greyscale().raw().toBuffer();
const edge = (x,z) => (kerb[Math.floor((z+1024)*2)*4096 + Math.floor((x+1024)*2)] - 128)*3/127;
const ramps = callawaySpans(deckShapes(W.city.decks).D);

function point(d,i,v) {
  const [x,y,z]=d.P[i], [u,w]=d.side[i];
  return [x+v*u,y+v*(d.roll[i]??0),z+v*w];
}

test('Callaway gantry clears both lanes and has both supports on the verge', () => {
  const g = new Geo();
  callawayGantry(W,g);
  let low=100, top=0;
  for (let i=0; i<g.p.length; i+=3) {
    const [x,y,z]=g.p.slice(i,i+3);
    if (y<45) assert.ok(edge(x,z)<0 && !onCallaway(x,z));
    if (edge(x,z)>0) low=Math.min(low,y-W.groundAt(x,z));
    top=Math.max(top,y);
  }
  assert.ok(low>5.8 && low<7);
  assert.ok(Math.abs(top-49.2)<.001);
  for (const [x,,z] of lampPlan(W,roadIndex(W))) {
    assert.ok(!onCallaway(x,z));
    assert.ok(Math.hypot(x+868.58,z+808.21)>1);
  }
});

test('Callaway spans share a sloped surface and clear the lower road through the transition', () => {
  const [west,east]=ramps;
  const barriers=new Geo();
  let covered=0, cells=0;
  for (let i=0; i<=11; i++) {
    const a=point(west,i,west.lo[i]), b=point(east,i,east.hi[i]);
    assert.ok(a.every((x,k)=>Math.abs(x-b[k])<1e-6));
  }
  for (const d of ramps) {
    callawayRails(barriers,d,.028);
    for (let i=15; i<d.P.length; i++) {
      assert.deepEqual(d.P[i], d.axis[i]);
      assert.equal(d.roll[i],undefined);
    }
    for (let i=0; i<16; i++) {
      for (const w of ['lo','hi']) {
        const [x,y,z]=point(d,i,d[w][i]), [u,h,v]=point(d,i+1,d[w][i+1]);
        assert.ok(Math.abs(y-h)<.08*Math.hypot(x-u,z-v));
      }
    }
    sampleDeck({...d,P:d.P.slice(0,16)},0,(k,h)=>{
      const x=k%1024*2-1023, z=(k>>10)*2-1023, g=W.groundAt(x,z);
      assert.ok(Math.abs(W.surf[k]-Math.max(h,g))<.01);
      if (x> -854 && z> -800 && z< -720 && edge(x,z)>0) {
        assert.ok(h-1.5-g>8);
        assert.equal(W.walkAt(x,z),g);
        covered++;
      }
      cells++;
    });
  }
  assert.ok(cells>480 && covered>45);
  // The divider continues under the cushion to the expansion joint.
  for (const [x,z] of [[-847,-737],[-845,-733],[-843,-729]]) {
    assert.ok(W.surfAt(x,z)>42 && W.walkAt(x,z)<33);
  }
  assert.ok(barriers.p.every(Number.isFinite));
  assert.ok(barriers.p.some((x,i)=>i%3===1 && x>46));
});

test('both edge lines reach the abutment and all six chevrons sit on the upper slab', () => {
  const tips=[[-862.9,-778.2],[-860.9,-772.9],[-858.6,-767.2],[-856.3,-761.7],[-854.1,-755.8],[-851.7,-750.3]];
  const found=new Set();
  let upper=0, lower=0;
  callawayPaint((x,y,z,[,,w,kind])=>{
    if (kind===-1 || kind===-5) {
      assert.ok(edge(x,z)>.3 && W.inTraffic(x,z));
      assert.ok(Math.abs(y-W.groundAt(x,z)-.055)<.001);
      lower++;
    } else {
      assert.ok(y>39.8 && y<44);
      if (w===.2 && kind===-.75) {
        assert.ok(Math.abs(W.surfAt(x,z)-y)<.18);
        tips.forEach(([a,b],i)=>{if (Math.hypot(x-a,z-b)<.4) found.add(i);});
      }
      upper++;
    }
  },W);
  assert.ok(lower>250 && upper>1800);
  assert.equal(found.size,6);
});
