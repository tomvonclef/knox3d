import { Vector3 } from 'three';
import { terrainHeight, grade, classifyContact } from '../tools/spotAudit.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { apronEnd, heslerBridge, heslerHeight, heslerPoint, heslerWalk } from '../src/heslerPlan.js';
import { hesler } from '../src/hesler.js';
import { peayDoors } from '../src/austinPeay.js';

test('Hesler approach follows the measured deck rather than the rail tops', async () => {
  const W = await loadWorld(read);
  assert.equal(W.city.decks.filter(heslerBridge).length,1);
  const [[deck],fences] = heslerWalk();
  assert.equal(fences.length,26);
  const flights = heslerWalk()[0].slice(1,4);
  for (let i=1;i<flights.length;i++) assert.deepEqual(flights[i-1].slice(3,6),flights[i].slice(0,3));
  assert.equal(flights.at(-1)[4],42.23);
  const [bottom,top]=heslerWalk()[0].slice(4,6);
  assert.deepEqual(bottom.slice(3,6),flights[0].slice(0,3));
  assert.deepEqual(top.slice(0,3),flights.at(-1).slice(3,6));
  for(let u=8.913;u<=11.39;u+=.05) {
    assert.ok(bottom[1] <= terrainHeight(W.ground,...heslerPoint(u,2)));
    assert.ok(top[4] <= terrainHeight(W.ground,...heslerPoint(u,20.6)));
  }
  for (const [v,y] of [[1,42.75],[5,42.64],[9,42.47],[15,42.26],[20,42.11]]) {
    assert.ok(Math.abs(heslerHeight(v)-y)<.055);
    if (v<16.26) assert.ok(Math.abs(deck[1]+(deck[4]-deck[1])*v/16.26-y)<.055);
  }
  assert.equal(deck[4],heslerHeight(16.26));
  for (let u=3.74;u<=8.84;u+=.097) {
    const overlap=terrainHeight(W.ground,...heslerPoint(u,apronEnd(u)))-heslerHeight(apronEnd(u),u);
    assert.ok(overlap>=0 && overlap<.16);
  }
  const [lower,upper] = W.city.parts.slice(67,69);
  assert.deepEqual(lower[0][0].slice(0,8),upper[0][0].slice(6,14));
  assert.ok(lower[2]>=upper[1]);
  const wing=W.city.parts[69];
  assert.equal(wing[1],upper[1]);
  assert.deepEqual(wing[0][0].slice(0,22),lower[0][0].slice(8,30));
  for(const u of [36.41,38.46,40.51]) {
    const h=terrainHeight(W.ground,...heslerPoint(u,17));
    assert.ok(h>=heslerWalk()[0].at(-1)[4] && h-heslerWalk()[0].at(-1)[4]<.16);
  }
});

test('Hesler and Austin Peay entrance geometry is finite and joined to the walking level', () => {
  const doors = new Geo();
  peayDoors(doors);
  assert.ok(doors.p.every(Number.isFinite));
  const ys=doors.p.filter((_,i)=>i%3===1);
  assert.ok(Math.abs(Math.min(...ys)-40.443)<.001);
  let bridge;
  hesler({},g=>{bridge=g;return {};});
  assert.ok(bridge.p.every(Number.isFinite));
  const emission=bridge.m.filter((_,i)=>i%4===2);
  assert.ok(emission.every(e=>e>=0));
  assert.ok(emission.includes(.71) && emission.some(e=>e>2));
  assert.ok(bridge.p.some((val,i)=>i%3===0&&
    Math.abs(bridge.p[i+1]-heslerHeight(21.5))<.001 && Math.abs(val+3.74)<.001 && Math.abs(bridge.p[i+2]-21.5)<.001));
});

test('both laboratory wings cover the buried lower walls and remain supported', async () => {
  const W = await loadWorld(read);
  const walls = [];
  for (const [rings,lo,hi,,seed] of W.city.parts.slice(67,70)) {
    const ring=rings[0], point=i=>new Vector3(ring[i]/10,lo/10-1.5,ring[i+1]/10);
    for(let i=0; i<ring.length; i+=2) {
      const a=point(i), b=point((i+2)%ring.length);
      if(a.distanceTo(b)<2) continue;
      const check=grade(a,b,lo/10,hi/10,(x,z)=>terrainHeight(W.ground,x,z));
      walls.push({ from:a.toArray(), to:b.toArray(), seed, ...check });
    }
  }
  assert.ok(walls.some(w=>w.review));
  classifyContact(walls,W.city);
  assert.deepEqual(walls.filter(w=>w.review),[]);
});

test('Circle Drive end flares on the stair side only, with matching walk barriers', () => {
  const [decks, fences]=heslerWalk();
  const turn=heslerPoint(7.42,16.26), end=heslerPoint(8.62,18.14);
  const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6;
  const segment=fences.find(f=>same(f,turn));
  assert.ok(segment && same(segment.slice(2),end));
  assert.ok(fences.some(f=>same(f.slice(2),turn)));
  assert.ok(fences.some(f=>same(f.slice(2),heslerPoint(3.94,19.94))));
  for (let i=0;i<4;i++) {
    const u=4.69+i*1.06;
    const tip=decks.find(d=>same([d[3],d[5]],heslerPoint(u,apronEnd(u))));
    assert.equal(tip[6],1.06);
    assert.equal(tip[4],heslerHeight(apronEnd(u),u));
  }
  const g=new Geo();
  hesler({},mesh=>{g.p=mesh.p;return {};});
  const p=g.p;
  for(let i=0;i<p.length;i+=9) {
    const a=new Vector3().fromArray(p,i), b=new Vector3().fromArray(p,i+3), c=new Vector3().fromArray(p,i+6);
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-16,'collapsed triangle '+i/9);
  }
  // The old straight abutment reached past the oblique sidewalk line.
  // No bridge vertex, including buried brick, should cross that line.
  for(let i=0;i<p.length;i+=3) {
    const u=-p[i],v=p[i+2];
    if(u>=3.74 && u<=8.84 && v>18.14) assert.ok(v<=apronEnd(u)+.001);
  }
  // The end cap must straddle the last survey point.
  const tip=[];
  for(let i=0;i<p.length;i+=3) if(Math.abs(p[i+1]-heslerHeight(p[i+2])-.922)<.0001) tip.push([-p[i],p[i+2]]);
  assert.ok(tip.some(([u,v])=>u>8.8 && v<18.14));
  assert.ok(tip.some(([u,v])=>u<8.5 && v>18.2 && v<18.5));
});
