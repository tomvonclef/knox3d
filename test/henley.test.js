import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { henleyWalk } from '../src/henleyAlignment.js';
import { roadPaint } from '../src/land.js';
import { DECKS, FENCES } from '../src/walk.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { Geo } from '../src/common.js';
import { deckProfile, henley, henleyPanels, henleyParapet, HENLEY_LAMPS, isHenley } from '../src/bridge.js';
import { landingFence, landingLamps } from '../src/civic.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const profile = deckProfile(W, W.city.decks.find(isHenley));
const { L, hw, V, at } = profile;
const posts = henleyPanels(L);

test('Henley parapet covers the deck and supports each measured mast', () => {
  assert.equal(posts[0].s, 0);
  assert.equal(posts.at(-1).s, L);
  for (const s of HENLEY_LAMPS) assert.ok(posts.some(p => p.s === s));
  for (let i = 1; i < posts.length; i++) {
    const a = posts[i - 1], b = posts[i];
    assert.ok(a.s + a.width / 2 < b.s - b.width / 2);
  }
  assert.equal(posts.filter(p => p.width > 3).length, 7);
});

test('the first full panel south of the main north pier has ten clear openings on each side', () => {
  const g = new Geo();
  henleyParapet(g, profile);
  const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const i = posts.findIndex(p => p.s === 199.6);
  const a = posts[i].s + posts[i].width / 2, b = posts[i + 1].s - posts[i + 1].width / 2;
  const step = (b - a) / 10;
  for (const d of [-1, 1]) {
    function solid(s, h) {
      const vec = u => new T.Vector3(...V(s, d * u, at(s)[1] + h));
      const start = vec(hw + .6), dir = vec(hw).sub(start).normalize();
      return new T.Raycaster(start, dir, 0, 1.2).intersectObject(mesh).length > 0;
    }
    for (let j = 0; j < 10; j++) {
      const s = a + (j + .5) * step;
      assert.equal(solid(s, .66), false);
      assert.equal(solid(s + .4 * step, .66), true);
    }
    assert.ok(solid(199.6, .66));
    assert.ok(solid(a + step / 2, 1.07));
    assert.ok(solid(a + step / 2, .24));
  }
});

test('the two ties immediately north of the south river pier clear the bottom of the arch', () => {
  let mesh;
  henley(W, g => mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })));
  const beam = (s, y) => {
    const start = new T.Vector3(...V(s, 0, y + 1));
    return new T.Raycaster(start, new T.Vector3(0, -1, 0), 0, 2).intersectObject(mesh).length > 0;
  };
  assert.ok(beam(415.675, 21.38));
  assert.ok(beam(420.9, 17.36));
  assert.ok(!beam(426.125, 11.44));
  // Both southern sills carry paired fixtures, clear in between.
  for (const s of [366.55,433.45]) {
    const top = d => {
      const eye = new T.Vector3(...V(s-1.16,d,9));
      const hit = new T.Raycaster(eye, new T.Vector3(0,-1,0), 0,2).intersectObject(mesh)[0];
      return hit.point.y;
    };
    for (const d of [-1.74,1.74]) assert.ok(Math.abs(top(d)-8.27)<.03);
    assert.ok(Math.abs(top(0)-7.9)<.01);
  }
});

test('surveyed west walkway lamps stand inside the regenerated railing', () => {
  const [x, z, u, v] = landingFence().find(([x, z, u, v]) => Math.hypot(x - u, z - v) > 88 && z > 450);
  const len = Math.hypot(u - x, v - z);
  for (const [a, , b] of landingLamps.slice(0, 7)) {
    const inset = ((a - x) * (v - z) - (b - z) * (u - x)) / len;
    assert.ok(inset > .28 && inset < .5, inset);
  }
  assert.ok(Math.hypot(landingLamps[8][0] - 295.29, landingLamps[8][2] - 460.25) < .05);
});

test('Henley follows the surveyed parapet rows and carries its six-lane paint', () => {
  const deck=W.city.decks.find(isHenley);
  const road=W.city.roads.find(([p,,,name,br])=>name==='Henley Street' && br && p[0]===360);
  assert.deepEqual(road[0],deck[0].filter((_,i)=>i%3!==2));
  assert.equal(road[6],6);
  assert.deepEqual(road[0].slice(0,2),[360,3914]);
  assert.deepEqual(road[0].slice(-2),[3054,8760]);

  // The solid outer lines sit .75 m inside each paint ribbon edge
  // before the ribbon is mapped to the deck. Check the final spacing.
  const city={...W.city,roads:[road],decks:[deck],cross:[],drives:[]};
  const {position,aA}=roadPaint({...W,city},{},[],()=>false).geometry.attributes;
  const checks=new Set();
  for (let i=0;i<aA.count;i++) {
    if (aA.getW(i)<256 || Math.abs(aA.getX(i))<10.9) continue;
    const s=aA.getY(i);
    if (s>140 && s<185 || s>455 && s<500) continue;
    const [x,h,z]=at(s);
    const half=Math.hypot(x-position.getX(i),z-position.getZ(i));
    const mid=s>140 && s<500;
    assert.ok(Math.abs(half*10.2/10.95-(mid ? 9.4 : 10.2))<.02,s);
    assert.ok(Math.abs(position.getY(i)-h-.075)<.02,s);
    checks.add(Math.sign(aA.getX(i))*(mid ? 2 : 1));
  }
  assert.equal(checks.size,4);

  // Medians from 10 m windows on the two rails, relative to the
  // straight chord from the north bridge joint to the south one.
  for (const [s,east,west] of [[90,-12.66,13.27],[170,-12.54,13.31],
    [220,-12.41,13.53],[320,-12.36,13.56],[430,-12.24,13.72],[510,-12.24,13.85]]) {
    for (const side of [-1,1]) {
      const [x,,z]=V(s,side*hw,0);
      const offset=((z-391.4)*269.4-(x-36)*484.6)/Math.hypot(269.4,484.6);
      assert.ok(Math.abs(offset-(side<0 ? east : west))<.15,[s,offset]);
    }
  }
  sampleDeck(deckShapes([deck]).D[0],0,(i,y)=>assert.ok(Math.abs(W.surf[i]-y)<.01));
  for (const [x,z] of [[111,567],[117,575],[121,581],[195,721]]) {
    assert.ok(W.surfAt(x,z)<.15,[x,z]);
  }
});

test('Henley footways follow the deck grade and keep both parapets on the outside', () => {
  const [paths,rails]=henleyWalk(W);
  const deck=W.city.decks.find(isHenley);
  const n=deck[0].length/3-1;
  assert.equal(paths.length,2*n);
  assert.equal(rails.length,2*n);
  for (const [rows,baked] of [[paths,DECKS],[rails,FENCES]]) {
    const matches=new Set(baked.map(row=>row.join()));
    for (const row of rows) assert.ok(matches.has(row.map(v=>+v.toFixed(2)).join()),row.join());
  }
  for (let i=0;i<paths.length;i++) {
    const [x,y,z,a,h,b,w]=paths[i], [r,t]=rails[i];
    if (i%n) assert.deepEqual(paths[i-1].slice(3,6),[x,y,z]);
    assert.ok(Math.hypot(x-r,z-t)>w/2);
    assert.ok(Math.abs(y-h)<.35 && Math.min(y,h)>25);
    if (i%n===0) assert.ok(Math.abs(y-W.groundAt(x,z))<.3);
    if (i%n===n-1) assert.ok(Math.abs(h-W.groundAt(a,b))<.3);
  }
});
