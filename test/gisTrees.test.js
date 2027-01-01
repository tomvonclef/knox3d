import { within } from '../tools/parts.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Matrix4, Quaternion, Scene, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { courtTrees, jacksonCourt } from '../src/jacksonCourt.js';
import { ornamentals } from '../src/krutchTrees.js';
import { parkwaySign } from '../src/parkwaySign.js';
import { read } from '../src/read-node.js';
import { setSeason } from '../src/seasons.js';
import { inStadium, treeShapes } from '../src/trees.js';
import { QUALITY } from '../src/view.js';
import { loadWorld } from '../src/world.js';
import { ORIGIN, lonlat } from '../tools/coordinates.js';
import { drawnTrees, handBuilt } from '../tools/drawnTrees.js';

const W = await loadWorld(read), tiles = [], list = drawnTrees(W, new Scene(), tiles), byHand = handBuilt(W).length;
const { features } = JSON.parse(readFileSync(new URL('../gis/trees.geojson', import.meta.url), 'utf8'));

test('gis/trees.geojson lists the trees of the scene', () => {
  const row = (at, h, crown, ground) => [...at, h, crown, ground].join();
  const file = features.map(({ geometry: { coordinates }, properties: p }) => row(coordinates, p.height_m, p.crown_m, p.ground_m));
  const scene = list.map(t => row(lonlat(t.x, t.z), +t.h.toFixed(1), +t.crown.toFixed(1), +(t.y + ORIGIN.elevation).toFixed(1)));
  assert.ok(list.every(t => [t.x, t.y, t.z].every(Number.isFinite) && t.h > .5 && t.crown > .3));
  const missing = scene.filter(r => !file.includes(r)), stale = file.filter(r => !scene.includes(r));
  assert.deepEqual([missing.slice(0, 5), stale.slice(0, 5), file.length], [[], [], scene.length], 'run node tools/gis.mjs');
});

test('every tree drawn is on the list once, and nothing else is', () => {
  // Read from the instances themselves, not from what buildTrees reports
  const drawn = [];
  for (const { kind, hi } of tiles) if (kind !== 4) for (let i = 0; i < hi.count; i++) { const e = hi.instanceMatrix.array.subarray(i * 16, i * 16 + 16); drawn.push([e[12], e[14], e[13], e[5]]); }
  const planted = list.slice(0, -byHand), used = new Set(), stadium = inStadium(W);
  // One clipped crown by World's Fair Park Drive is drawn in seven pieces
  const piece = ([x, z]) => Math.hypot(x + 278.94, z - 42.98) < 1.6;
  assert.equal(drawn.filter(piece).length, 7);
  assert.equal(planted.filter(t => piece([t.x, t.z])).length, 1);
  assert.equal(drawn.length - 6, planted.length);
  for (const [x, z, y, h] of drawn) {
    const i = planted.findIndex((t, k) => !used.has(k) && Math.hypot(t.x - x, t.z - z) < .01);
    if (i < 0) { assert.ok(piece([x, z]), `the tree at ${x.toFixed(1)}, ${z.toFixed(1)} is not on the list`); continue; }
    used.add(i);
    assert.ok(!stadium(x, z), `${x}, ${z} is in the stadium`);
    // The foot is up to 15 cm above the buried end of the trunk
    assert.ok(Math.abs(planted[i].y - y) < .16, `the tree at ${x}, ${z} has its foot at ${y}, not ${planted[i].y}`);
    // Pines are drawn an eighth taller than surveyed, and saplings at 3.5 m or more
    if (planted[i].id === undefined) assert.ok(Math.abs(planted[i].h - h) < .01, `the tree at ${x}, ${z} is ${h} m tall`);
  }
  assert.equal(used.size, planted.length);
});

test('a crown that the model resizes is as wide as the viewer draws it', () => {
  // The tree north of West Hill has its two widths set by hand
  const tree = list.find(t => t.x === 316.8 && t.z === 242.6), wide = [];
  for (const { kind, hi } of tiles) for (let i = 0; i < hi.count; i++) { const e = hi.instanceMatrix.array.subarray(i * 16, i * 16 + 16); if (kind !== 4 && Math.hypot(e[12] - tree.x, e[14] - tree.z) < .01) wide.push([kind, Math.hypot(e[0], e[2]) + Math.hypot(e[8], e[10])]); }
  assert.equal(wide.length, 1);
  for (const { leaves } of Object.values(QUALITY)) {
    // Nearly all of the leaves, without the few stray sprays
    const G = treeShapes(leaves).hi[wide[0][0]], p = G.attributes.position, leaf = G.attributes.aLeaf, d = [];
    for (let i = 0; i < p.count; i++) if (leaf.getX(i) > .05) d.push(Math.hypot(p.getX(i), p.getZ(i)));
    const crown = d.sort((a, b) => a - b)[Math.floor(d.length * .93)] * wide[0][1];
    assert.ok(Math.abs(tree.crown - crown) < .1, `${tree.crown} m on the list, ${crown} m with ${leaves} leaves`);
  }
});

test('the trees of the round court stand on their raised beds', () => {
  let court; jacksonCourt(g => { court = g; return {}; });
  for (const [k, t] of list.slice(-courtTrees.length).entries()) {
    // The ring at the foot of the trunk, in the court's own frame
    const [x, z] = courtTrees[k], foot = [];
    for (let i = 0; i < court.p.length; i += 3) { const r = Math.hypot(court.p[i] - x, court.p[i + 2] - z); if (r > .17 && r < .215 && court.p[i + 1] > 23 && court.p[i + 1] < 23.7) foot.push(court.p[i + 1]); }
    assert.ok(foot.length >= 12, 'no trunk');
    assert.ok(Math.abs(t.y - Math.min(...foot)) < .03, `foot at ${t.y}, drawn at ${Math.min(...foot)}`);
  }
});

test('the small trees in Krutch Park lose their leaves in winter, and the shrubs do not', () => {
  const tile = tiles.find(t => t.x === 146 && t.z === -182 && t.kind === 4), small = list.slice(-byHand).slice(0, ornamentals.length);
  // Foliage above head height belongs to the small trees
  const high = m => Array.from({ length: m.count }, (_, i) => m.instanceMatrix.array.subarray(i * 16 + 12, i * 16 + 15)).filter(([x, y, z]) => small.some(t => Math.hypot(t.x - x, t.z - z) < t.crown / 2 && y > t.y + 1)).length;
  const all = tile.hi.count, leaves = high(tile.hi);
  assert.equal(leaves, ornamentals.reduce((n, _, k) => n + 5 + k % 2, 0));
  setSeason('winter');
  for (const m of [tile.hi, tile.lo]) { assert.equal(high(m), 0); assert.equal(m.count, all - leaves); }
  // The mesh that casts the shadows follows
  const cast = tile.hi.children[0]; cast.onBeforeShadow(); assert.equal(cast.count, tile.hi.count); cast.onAfterShadow();
  for (const name of ['spring', 'autumn', 'summer']) { setSeason(name); for (const m of [tile.hi, tile.lo]) assert.equal(m.count, all); }
});

test('the Carmichael crowns reach the hillside without trunks on the road', () => {
  const street = W.city.roads.find(r => r[3] === 'Carmichael Street' && r[0][0] === 8373);
  const [x,z,u,v] = street[0].map(n => n / 10), length = Math.hypot(u-x,v-z);
  for (const [a,b,top] of [[898.6,916.1,60.8], [884.4,926.9,64.9],
    [895.8,931.4,59.2], [867.3,937.5,76.8]]) {
    const tree = list.filter(t => Math.hypot(t.x-a,t.z-b) < .1);
    assert.equal(tree.length, 1);
    const [{ y,h,crown }] = tree;
    assert.ok(Math.abs(y-W.groundAt(a,b)) < .01);
    assert.ok(Math.abs(y+h-top) < .01 && crown > 11);
    const distance = Math.abs((a-x)*(v-z)-(b-z)*(u-x)) / length;
    assert.ok(distance > street[1]/20 + .3048);
  }
});

test('the south-bank truck yard has six distinct crowns on the lip above the water', () => {
  const tile = tiles.find(t => t.x === 719 && t.z === 501);
  assert.ok(tile);
  const row = list.filter(t => t.x > 700 && t.x < 735 && t.z > 488 && t.z < 515).sort((a,b) => a.x-b.x);
  assert.equal(row.length,6);
  for (const [i,t] of row.entries()) {
    assert.ok(t.h > 5 && t.h < 6.5 && t.crown > 4 && t.crown < 5);
    assert.ok(t.y > 2.9 && t.y < 3.4 && Math.abs(t.y-W.groundAt(t.x,t.z)) < .01);
    if (i) {
      const prev = row[i-1], distance = Math.hypot(t.x-prev.x,t.z-prev.z);
      assert.ok(distance > (prev.crown+t.crown)/2 && distance < 7);
    }
    for (const mesh of [tile.hi, tile.lo, tile.bare.hi, tile.bare.lo]) {
      assert.equal(mesh.count,6);
      const [x,y,z] = mesh.instanceMatrix.array.subarray(i*16+12,i*16+15);
      assert.ok(Math.hypot(x-t.x,z-t.z) < .01 && Math.abs(y+.15-t.y) < .01);
    }
  }
});

test('the south slope at L14 has brush and taller crowns clear of the lookout and drain', () => {
  const bank = tiles.filter(t => t.x === 400 && t.z === 734);
  assert.deepEqual(bank.map(t => [t.kind, t.hi.count]), [[1, 4], [4, 39]]);
  for (const { hi, lo, bare, kind } of bank) {
    for (const m of kind === 4 ? [lo] : [lo, bare.hi, bare.lo]) {
      assert.equal(m.count, hi.count);
      assert.deepEqual(m.instanceMatrix.array, hi.instanceMatrix.array);
    }
    for (let i = 0; i < hi.count; i++) {
      const [x, y, z] = hi.instanceMatrix.array.subarray(i * 16 + 12, i * 16 + 15);
      const h = hi.instanceMatrix.array[i * 16 + 5];
      assert.ok(y > .9 && Math.abs(y + .15 - W.groundAt(x, z)) < .01);
      assert.ok(Math.hypot(x - 379, z - 755) > 5 && Math.hypot(x - 406, z - 750) > 8);
      const trees = list.filter(t => Math.hypot(x - t.x, z - t.z) < .01);
      if (kind === 4) {
        assert.equal(trees.length, 0);
        assert.ok(h > 1.5 && h <= 4);
      } else {
        assert.equal(trees.length, 1);
        assert.ok(h > 5 && h < 7.5 && Math.abs(h - trees[0].h) < .01);
      }
    }
  }
});

test('the low groups on both sides of Henley follow dry terrain at each detail level', () => {
  const bank = tiles.filter(t => t.x === 252 && t.z === 808);
  assert.equal(bank.length, 1);
  const [{ kind, hi, lo }] = bank;
  assert.equal(kind, 4);
  assert.equal(hi.count, 50);
  assert.equal(lo.count, hi.count);
  assert.deepEqual(lo.instanceMatrix.array, hi.instanceMatrix.array);
  let east = 0, west = 0;
  for (let i = 0; i < hi.count; i++) {
    const [x, y, z] = hi.instanceMatrix.array.subarray(i * 16 + 12, i * 16 + 15);
    const h = hi.instanceMatrix.array[i * 16 + 5];
    assert.ok(y > 1 && Math.abs(y + .15 - W.groundAt(x, z)) < .01);
    assert.ok(h >= 1.7 && h < 5);
    if (x < 230) west++;
    if (x > 270) east++;
    const top = W.surfAt(x, z);
    if (top > 24) assert.ok(y + h < top - 6);
    assert.ok(!list.some(t => Math.hypot(t.x - x, t.z - z) < .01));
  }
  assert.equal(west, 20);
  assert.equal(east, 16);
});

test('the James White Parkway green has six young trees and a roadside panel', () => {
  const green = list.filter(t => t.x > 624 && t.x < 675 && t.z > -112 && t.z < -57);
  assert.equal(green.length, 6);
  const { hi, lo, bare } = tiles.find(t => t.x === 648 && t.z === -78);
  for (const mesh of [hi, lo, bare.hi, bare.lo]) {
    assert.equal(mesh.count, 6);
    assert.deepEqual(mesh.instanceMatrix.array, hi.instanceMatrix.array);
  }
  for (const [i, t] of green.entries()) {
    const [x, y, z] = hi.instanceMatrix.array.subarray(i * 16 + 12, i * 16 + 15);
    assert.ok(Math.hypot(t.x - x, t.z - z) < .01);
    assert.ok(Math.abs(y + .15 - W.groundAt(x, z)) < .01 && !W.inTraffic(x, z));
    assert.ok(t.h > 5 && t.h < 7 && t.crown > 2.8 && t.crown < 6.4);
    assert.ok(Math.hypot(x - 671.2, z + 83.08) > 10);
  }
  assert.equal(green.filter(t => t.z > -68).length, 2);
  const g = new Geo(), along = [], levels = [], feet = new Set();
  parkwaySign(W, g);
  for (let i = 0; i < g.p.length; i += 3) {
    const [x, y, z] = g.p.slice(i, i + 3);
    assert.ok(!W.inTraffic(x, z));
    const dx = x - 671.2, dz = z + 83.08;
    along.push(.5734 * dx - .8193 * dz);
    assert.ok(Math.abs(.8193 * dx + .5734 * dz) < .25);
    if (y < W.groundAt(x, z)) feet.add(Math.sign(dx));
    if (Math.abs(dx) > 1.5) levels.push(y);
  }
  assert.deepEqual(feet, new Set([-1, 1]));
  assert.ok(Math.abs(Math.max(...along) - Math.min(...along) - 5.6) < .01);
  assert.ok(Math.abs(Math.min(...levels) - 16.55) < .01 && Math.abs(Math.max(...levels) - 18.77) < .01);
});

test('the brush west of Gay Street Bridge follows the newly exposed shelf at both distances', () => {
  const { kind, hi, lo } = tiles.find(t => t.x === 495 && t.z === 685);
  assert.equal(kind, 4);
  assert.equal(hi.count, 22);
  assert.equal(lo.count, hi.count);
  assert.deepEqual(lo.instanceMatrix.array, hi.instanceMatrix.array);
  for (let i = 0; i < hi.count; i++) {
    const [x, y, z] = hi.instanceMatrix.array.subarray(i * 16 + 12, i * 16 + 15);
    assert.ok(y > .15 && Math.abs(y + .15 - W.groundAt(x, z)) < .01);
    assert.ok(!list.some(t => Math.hypot(t.x - x, t.z - z) < .01));
  }
  for (const id of [2015, 3423]) {
    const { x, y, z } = list.find(t => t.id === id);
    assert.ok(Math.abs(y - W.groundAt(x, z)) < .01);
  }
});

test('Nelson Avenue has overlapping high crowns above the hollow and a clear eastern opening', () => {
  const tile = tiles.find(t => t.x===848 && t.z===-935);
  const brush = tiles.find(t => t.x===846 && t.z===-935);
  assert.equal(tile.hi.count,37);
  assert.equal(tile.lo.count,37);
  assert.equal(brush.hi.count,11);
  assert.equal(brush.lo.count,11);
  const positions = new Set();
  for (const t of [tile,brush]) for (let i=0;i<t.hi.count;i++) {
    const offset = i*16;
    const read = m => Array.from(m.instanceMatrix.array.slice(offset,offset+16));
    const a = read(t.hi);
    assert.deepEqual(a,read(t.lo));
    const [x,y,z] = a.slice(12,15);
    const distance = Math.hypot(x-869,z+951);
    assert.ok(distance > 6,[x,z]);
    assert.ok(Math.abs(y+.15-W.groundAt(x,z))<.01,[x,y,z]);
    assert.ok(!W.inTraffic(x,z));
    if (t===brush) continue;
    const near = list.filter(p=>Math.hypot(p.x-x,p.z-z)<.1);
    assert.equal(near.length,1);
    const [p] = near;
    assert.ok(p.h>4 && p.h<25 && p.crown>6,[x,z,p.h,p.crown]);
    positions.add(p);
  }
  assert.equal(positions.size,37);
  for (const [x,z,top] of [[841.6,-950.8,37.3],[854,-944,39.6],[849,-918.4,50.8],[867.5,-899.7,54.1]]) {
    const p=[...positions].find(t=>t.x===x && t.z===z);
    assert.ok(p && Math.abs(p.y+p.h-top)<.01);
  }
});

test('the east Vision median carries one low crown separate from the five new trees', () => {
  const [bed] = tiles.filter(tile => tile.kind === 4 && tile.x === 906 && tile.z === -113);
  assert.equal(bed.hi.count,1);
  const m = bed.hi.instanceMatrix.array;
  assert.ok(Math.abs(m[5]-1.22) < .01);
  assert.ok(Math.hypot(m[12]-906.37,m[14]+113.04) < .01);
  assert.ok(Math.abs(m[13]+.15-W.walkAt(m[12],m[14])) < .01);
  assert.ok(!W.inTraffic(m[12],m[14]));
  for (const [x,z] of [[887.49,-102.44],[892.53,-105.18],[905.24,-82.34],[901.52,-75.91],[913.49,-91.45]]) {
    const trees = list.filter(t => Math.hypot(t.x-x,t.z-z)<.1);
    assert.equal(trees.length,1);
    assert.equal(trees[0].y,W.walkAt(x,z));
  }
});

test('Garage C has two rows of trees and the field stays open', () => {
  const row = tiles.find(t => t.x === 970 && t.z === -320 && t.kind === 1);
  assert.equal(row.hi.count, 19);
  assert.equal(row.lo.count, row.hi.count);
  for (let i = 0; i < row.hi.count; i++) {
    const matrix = m => m.instanceMatrix.array.slice(i * 16, i * 16 + 16);
    assert.deepEqual(matrix(row.hi), matrix(row.lo));
    const [x, y, z] = matrix(row.hi).slice(12,15);
    assert.ok(Math.abs(y + .15 - W.groundAt(x,z)) < .01, [x,y,z]);
    assert.ok(!W.inTraffic(x,z), [x,z]);
    const near = list.filter(p => Math.hypot(x-p.x, z-p.z) < 1);
    assert.equal(near.length, 1, [x,z]);
    assert.ok(near[0].h > 5 && near[0].h < 19, [x,z,near[0].h]);
    // The back of the garage runs between these two mapped corners.
    assert.ok(z < -275.4 - (x - 915.8) * 56.7/99.3 - 1, [x,z]);
  }
  for (const [x,z] of [[954.1,-338.8],[985.8,-357.3],[969.4,-352.8],
    [960.8,-346.3],[933.7,-318.8],[930.8,-329.7],[924.2,-313.2]]) {
    assert.ok(!list.some(p => Math.hypot(p.x-x,p.z-z) < p.crown/2), [x,z]);
  }
  for (const [x,z,top] of [[949,-302.4,40.1],[1006.7,-350.4,48.1],[1000,-327,41.9]]) {
    const p = list.find(t => t.x === x && t.z === z);
    assert.ok(p && Math.abs(p.y+p.h-top) < .01);
  }
});

test('trees over the Henley cove lean out from dry ground at both distances', () => {
  const group = tiles.filter(t=>t.x===174 && t.z===870);
  assert.deepEqual(group.map(t=>[t.kind,t.hi.count]),[[1,7],[4,17]]);
  for (const {hi,lo,kind,bare} of group) {
    for (const mesh of kind===4 ? [lo] : [lo,bare.hi,bare.lo]) {
      assert.deepEqual(hi.instanceMatrix.array,mesh.instanceMatrix.array);
    }
    for (let i=0; i<hi.count; i++) {
      const e = hi.instanceMatrix.array.subarray(i*16,i*16+16);
      const pos=new Vector3(), rot=new Quaternion(), size=new Vector3();
      new Matrix4().fromArray(e).decompose(pos,rot,size);
      const back=new Matrix4().compose(pos,rot,size);
      assert.ok(back.elements.every((v,j)=>Math.abs(v-e[j])<.00001));
      const x=e[12], z=e[14], y=W.groundAt(x,z);
      assert.ok(y>.15 && Math.abs(y-e[13]-.15)<.001,[x,z].join());
      if (kind===4) continue;
      const tree = list.find(t=>Math.hypot(t.x-x,t.z-z)<.01);
      assert.ok(tree && Math.abs(tree.h-e[5])<.01);
      // The western lobe in the 2016 cloud rises above the water to 16.5 m.
      if (Math.abs(x-187.9)<.01) {
        assert.ok(Math.hypot(x+e[4]-178,z+e[6]-845)<1.5);
        assert.ok(Math.abs(y+tree.h-16.5)<.3);
      }
    }
  }
  for (const id of [196,264,331,653]) {
    const t = list.find(p=>p.id===id);
    assert.ok(t.y>.15 && Math.abs(t.y-W.groundAt(t.x,t.z))<.001);
  }
});

test('South Bell retains the wooded slope beside the bare parking verge', () => {
  assert.equal(W.trees.x[3793], 9656);
  assert.equal(W.trees.z[3793], -10032);
  assert.ok(!list.some(t => Math.hypot(t.x - 965.6, t.z + 1003.2) < 2));
  for (const id of [1016, 1028, 1352]) assert.ok(list.some(t => t.id === id));
});

test('the theatre entrance paths separate four trees and two evergreen rows', () => {
  const near = list.filter(t=>Math.hypot(t.x+904.22,t.z-987.1)<14);
  assert.equal(near.length,4);
  assert.ok(near.every(t=>t.h>6 && t.h<8 && t.crown<5 && t.x < -904));
  const counts=[];
  for (const {hi} of tiles.filter(t=>t.x===-910&&t.z===993 || t.x===-899&&t.z===982)) {
    counts.push(hi.count);
    for (let j=0;j<hi.count;j++) {
      const e=hi.instanceMatrix.array, k=j*16, x=e[k+12], z=e[k+14];
      const r=Math.hypot(x+904.22,z-987.1);
      assert.ok(r>10.4 && r<13);
      assert.ok(Math.abs(e[k+13]+.15-W.groundAt(x,z))<.001);
    }
  }
  assert.deepEqual(counts,[4,12]);
});

test('the I-40 high mast and flanking road shoulders at Tulip have no tree crowns', () => {
  const near=(x,z)=>x> -919 && x< -863 && z> -551 && z< -495;
  assert.equal(list.filter(t=>near(t.x,t.z)).length,0);
  assert.equal([...W.trees.x].filter((n,i)=>near(n/10,W.trees.z[i]/10)).length,9);
});

test('the four young trees by the Performance Lawn stand clear of the paved apron', () => {
  for (const [x, z] of [[-377.2, 310.8], [-369.1, 311.8], [-389.75, 284], [-321.45, 274.45]]) {
    const near = list.filter(t => Math.hypot(x - t.x, z - t.z) < 3);
    assert.equal(near.length, 1);
    const [tree] = near;
    assert.ok(Math.hypot(x - tree.x, z - tree.z) < .3);
    assert.ok(Math.abs(tree.y - W.groundAt(tree.x, tree.z)) < .05);
    assert.ok(tree.h > 6 && tree.h < 9.5 && tree.crown > 4.6 && tree.crown < 7.6);
    if (z > 300) assert.ok(Math.hypot(tree.x + 346.75, tree.z - 297.98) > 23.5 + 2.5);
  }
});

test('trees west of the riverboat stand on the dry bank and in the two parking rows', () => {
  const group = tiles.filter(t=>t.x===575 && t.z===337 || t.x===562 && t.z===326);
  assert.deepEqual(group.map(t=>[t.kind,t.hi.count]), [[1,6],[4,9],[1,9]]);
  for (const {hi,lo,kind,bare} of group) {
    for (const mesh of kind===4 ? [lo] : [lo,bare.hi,bare.lo]) {
      assert.deepEqual(hi.instanceMatrix.array,mesh.instanceMatrix.array);
    }
    for (let i=0; i<hi.count; i++) {
      const e = hi.instanceMatrix.array.subarray(i*16,i*16+16);
      const x=e[12], z=e[14], y=W.groundAt(x,z);
      assert.ok(y>.15 && Math.abs(y-e[13]-.15)<.01, [x,z,y,e[13]].join());
      assert.ok(!W.inTraffic(x,z));
      if (kind===4) continue;
      const trees = list.filter(t=>Math.hypot(t.x-x,t.z-z)<2.2);
      assert.equal(trees.length,1,[x,z].join());
      if (Math.abs(x-589.8)<.01) {
        assert.ok(Math.abs(y+trees[0].h-15.9)<.1);
        assert.ok(Math.hypot(x+e[4]-594,z+e[6]-338.6)<.2);
        assert.ok(W.groundAt(x+e[4],z+e[6])<.15);
      }
    }
  }
});

test('young trees along the promenade east of Henley Street Bridge follow the grade and clear the lawn', () => {
  const planted = tiles.filter(t=>t.x===312 && t.z===808 || t.x===323 && t.z===810);
  assert.deepEqual(planted.map(t=>[t.kind,t.hi.count]), [[1,3],[4,4]]);
  for (const {hi,lo,kind,bare} of planted) {
    for (const mesh of kind===4 ? [lo] : [lo,bare.hi,bare.lo]) {
      assert.deepEqual(hi.instanceMatrix.array,mesh.instanceMatrix.array);
    }
    for (let i=0; i<hi.count; i++) {
      const e=hi.instanceMatrix.array.subarray(i*16,i*16+16);
      const x=e[12], z=e[14], y=W.groundAt(x,z);
      assert.ok(Math.abs(y-e[13]-.15)<.01, [x,z,y,e[13]].join());
      assert.ok(!W.inTraffic(x,z));
      if (kind===4) continue;
      const [a,b]=[[301.3,806.3],[311.8,800.7],[321.5,799.2]][i];
      assert.ok(Math.hypot(x-a,z-b)<.15);
      const crowns=list.filter(t=>Math.hypot(t.x-x,t.z-z)<3);
      assert.equal(crowns.length,1);
      assert.ok(crowns[0].crown>2.8 && crowns[0].crown<3.6 && crowns[0].h>4 && crowns[0].h<5.5);
      // The tree nearest the bend clears the northeast corner too.
      const u=.89*(x-304.3)-.456*(z-809.3), v=.456*(x-304.3)+.89*(z-809.3);
      assert.ok(Math.hypot(Math.max(0,u-10),Math.min(0,v))>crowns[0].crown/2);
    }
  }
});

test('small crowns along the James White Parkway curve stay clear of traffic', () => {
  const group = tiles.filter(t=>t.x===459 && t.z===-552);
  assert.equal(group.length,1);
  const [{hi,lo,bare}]=group;
  assert.equal(hi.count,13);
  for (const m of [lo,bare.hi,bare.lo]) assert.deepEqual(m.instanceMatrix.array,hi.instanceMatrix.array);
  for (let i=0; i<hi.count; i++) {
    const e=hi.instanceMatrix.array.subarray(i*16,i*16+16);
    const x=e[12],z=e[14],y=W.groundAt(x,z);
    assert.ok(Math.abs(y-e[13]-.15)<.01,[x,z,y,e[13]].join());
    assert.ok(!W.inTraffic(x,z),[x,z].join());
    const near=list.filter(t=>Math.hypot(t.x-x,t.z-z)<2.5);
    assert.equal(near.length,1,[x,z].join());
    assert.ok(near[0].crown<=(Math.abs(x-457.8)<.01?8:6.3) && near[0].h>5 && near[0].h<9,[x,z,near[0].h].join());
  }
  for (const [x,z] of [[485.5,-582.1],[472.7,-590.3]]) {
    assert.ok(!list.some(t=>Math.hypot(x-t.x,z-t.z)<4));
  }
  assert.equal(list.filter(t=>Math.hypot(t.x-465.9,t.z+568.7)<6).length,3);
});

test('the south hill flats lawn has six young trees clear of the parking walk', () => {
  const lawn = list.filter(t => t.x > 685 && t.x < 721 && t.z > -495 && t.z < -461);
  assert.equal(lawn.length,6);
  for (const [x,z] of [[690.1,-489.3],[696.3,-479],[703,-473.1],[707.2,-481.1],[718,-482.4],[694.8,-463.2]]) {
    const tree = lawn.find(t => Math.hypot(t.x-x,t.z-z) < .1);
    assert.ok(tree && tree.h >= 3 && tree.h < 5 && tree.crown >= 2 && tree.crown < 4);
    assert.ok(Math.abs(tree.y-W.groundAt(x,z)) < .01);
    // The walk turns northeast at (702, -467).
    const distance = x < 702 ? Math.abs(z+467) : Math.abs((x-702)*.50+(z+467)*.866);
    assert.ok(distance > tree.crown/2 + .8);
  }
  assert.ok(!list.some(t => Math.hypot(t.x-678.3,t.z+480.6) < 2 || Math.hypot(t.x-679.3,t.z+493.2) < 2));
  const row = tiles.find(t => t.x === 679 && t.z === -494 && t.kind === 4);
  assert.equal(row.hi.count,4);
  for (let i = 0; i < 4; i++) {
    const a = new Matrix4(), b = new Matrix4();
    row.hi.getMatrixAt(i,a);
    row.lo.getMatrixAt(i,b);
    assert.ok(a.equals(b));
    const { x, y, z } = new Vector3().setFromMatrixPosition(a);
    assert.ok(Math.abs(y+.15-W.groundAt(x,z)) < .001);
    assert.ok(a.elements[5] > .8 && a.elements[5] < 1.5);
  }
});

test('low brush east of Gay Street Bridge leaves the open apron clear', () => {
  const {kind,hi,lo}=tiles.find(t=>t.x===622 && t.z===576);
  assert.equal(kind,4);
  assert.equal(hi.count,36);
  assert.equal(lo.count,hi.count);
  assert.deepEqual(lo.instanceMatrix.array,hi.instanceMatrix.array);
  for (let i=0;i<hi.count;i++) {
    const [x,y,z]=hi.instanceMatrix.array.subarray(i*16+12,i*16+15);
    assert.ok(y>.15 && Math.abs(y+.15-W.groundAt(x,z))<.01);
    assert.ok(x<638 || x>644);
    assert.ok(hi.instanceMatrix.array[i*16+5]<5);
  }
  for (const id of [2801,2863,2975,3347,3601]) assert.ok(!list.some(t=>t.id===id));
});

test('Neyland has five median crowns by Rock Street and low brush on the slope', () => {
  for (const id of [2565,2658,3996]) assert.ok(!list.some(t=>t.id===id));
  for (const id of [2375,1917,1934,2073,1665]) assert.ok(list.some(t=>t.id===id));
  assert.ok(list.some(t=>t.id===3489));
  for (const [x,z,top] of [[8.1,538.8,28.1],[13.25,543.7,32.25]]) {
    const crown = list.find(t=>t.x===x && t.z===z);
    assert.ok(Math.abs(crown.y-W.groundAt(x,z))<.001);
    assert.ok(Math.abs(crown.h+crown.y-top)<.001);
    assert.ok(!W.inTraffic(x,z));
  }
  const {kind,hi,lo}=tiles.find(t=>t.x===22 && t.z===530);
  assert.equal(kind,4);
  assert.equal(hi.count,5);
  assert.deepEqual(lo.instanceMatrix.array,hi.instanceMatrix.array);
  for (let i=0; i<hi.count; i++) {
    const [x,y,z] = hi.instanceMatrix.array.subarray(i*16+12,i*16+15);
    assert.ok(Math.abs(y+.15-W.groundAt(x,z))<.001);
    assert.ok(hi.instanceMatrix.array[i*16+5]<1.5);
    assert.ok(!W.inTraffic(x,z));
  }
});

test('Cinderella ramp has two open verges and retains the western tree line', () => {
  for (const [x,z] of [[-823.5,-699.1],[-841.1,-612.6]])
    assert.ok(!list.some(t=>Math.hypot(t.x-x,t.z-z)<3.5));
  for (const [x,z] of [[-882.4,-694.6],[-876.2,-706.4]])
    assert.ok(list.some(t=>Math.hypot(t.x-x,t.z-z)<.1));
});

test('drawn trunks clear the hill flats, covered stairs and active surface tracks', () => {
  const flats = W.city.parts.filter(p => p[3][0] === 10);
  const tracks = W.extra.rails.filter(([, disused]) => !disused);
  const conflicts = [];
  for (const {x,z} of list) {
    if (flats.some(p => within(p[0][0], x, z))) conflicts.push([x,z]);
    for (const [p] of tracks) for (let i=0; i+3<p.length; i+=2) {
      const dx = x-p[i]/10, dz = z-p[i+1]/10;
      const u = (p[i+2]-p[i])/10, v = (p[i+3]-p[i+1])/10;
      const t = Math.max(0, Math.min(1, (dx*u+dz*v)/(u*u+v*v || 1)));
      if (Math.hypot(dx-t*u,dz-t*v) < 1.8) conflicts.push([x,z]);
    }
  }
  assert.deepEqual(conflicts, []);
});
