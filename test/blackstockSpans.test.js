import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { forkShoulders } from '../src/i40.js';
import { callawaySpans } from '../src/callawayRamp.js';
import { middleSpan, blackstockPier } from '../src/blackstockSpans.js';

const W=await loadWorld(read);
const { D }=deckShapes(W.city.decks);
const east=forkShoulders(D);
const west=D.find(d=>middleSpan(d) && d!==east);
const upper=callawaySpans(D);

test('both Blackstock ramps stay at the middle level under the flyovers', () => {
  assert.equal(D.filter(middleSpan).length,2);
  assert.equal(east.P[70][1],33.7);
  assert.equal(west.P[20][1],33.7);
  const heights=new Map();
  for (const [d,start,end] of [[east,63,75],[west,11,26]]) {
    for (let i=start; i<end; i++) assert.ok(Math.abs(d.P[i+1][1]-d.P[i][1])<.15);
    sampleDeck({...d,P:d.P.slice(0,end+1)},start,(k,y)=>heights.set(k,y));
  }
  const crossings=[];
  for (const d of upper) sampleDeck(d,0,(k,y)=>{
    if (!heights.has(k)) return;
    assert.ok(y-1.5-heights.get(k)>5);
    crossings.push(k);
    heights.set(k,y);
  });
  assert.ok(heights.size>430 && crossings.length>70);
  for (const [k,y] of heights) {
    const x=(k%1024)*2-1023, z=(k>>10)*2-1023, g=W.groundAt(x,z);
    assert.ok(Math.abs(W.surf[k]-Math.max(g,y))<.01);
    assert.equal(W.walkAt(x,z),g);
  }
});

test('the two legs on the western crossing stand clear of the middle lanes', () => {
  const [left,right]=upper;
  assert.equal(blackstockPier(left,26),26);
  assert.equal(blackstockPier(right,26),26);
  assert.equal(blackstockPier(right,34),34);
  assert.equal(blackstockPier(right,18),undefined);
  const i=blackstockPier(right,19);
  const [x,,z]=right.P[i], [u,v]=right.side[19];
  for (const f of [-.6,.6]) {
    const X=x+u*f*right.w, Z=z+v*f*right.w;
    for (let j=0; j+1<west.P.length; j++) {
      const [a,,b]=west.P[j], [c,,d]=west.P[j+1], s=c-a, t=d-b;
      const along=Math.max(0,Math.min(1,((X-a)*s+(Z-b)*t)/(s*s+t*t)));
      // Include the diagonal radius of each 1.4 m square column.
      assert.ok(Math.hypot(X-a-s*along,Z-b-t*along)>west.w+1);
    }
  }
});

test('the west abutment meets the ground without burying the shoulder', () => {
  for (const z of [-716,-718,-720]) {
    const h=W.groundAt(-818,z);
    assert.ok(Math.abs(h-33.6)<.1);
    assert.equal(W.walkAt(-818,z),h);
  }
  const [x,y,z]=west.P.at(-1);
  assert.ok(Math.abs(y-W.groundAt(x,z))<.15);
  for (const d of upper) sampleDeck(d,0,(k,h)=>{
    const x=(k%1024)*2-1023, z=(k>>10)*2-1023;
    if (x>=-823 && x<=-817 && z>=-723 && z<=-709) assert.ok(Math.abs(W.surf[k]-h)<.01);
  });
});
