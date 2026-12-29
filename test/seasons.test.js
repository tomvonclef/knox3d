import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { SEASON, SEASONS, inSeason, season, setSeason, showTrees } from '../src/seasons.js';
import { bareShapes, handGrown } from '../src/bareTrees.js';
import { buildTrees } from '../src/trees.js';
import { planted } from '../src/plants.js';
import { closeWinter, YOUNG, cornerPoint } from '../src/depotPlan.js';
import { U, look, setTime } from '../src/common.js';

globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ data: [] }), set: (o, k, v) => { o[k] = v; return true; } }) }) };
const W = await loadWorld(read), scene = new T.Scene(), out = { trees: [] };
buildTrees(planted(W), out, scene, { leaves: 46 }, () => false);
const at = (m, i) => { const M = new T.Matrix4(), p = new T.Vector3(), s = new T.Vector3(); m.getMatrixAt(i, M); M.decompose(p, new T.Quaternion(), s); return [p, s]; };

test('one switch turns every season on and rejects any other name', () => {
  assert.deepEqual(Object.keys(SEASONS), ['spring', 'summer', 'autumn', 'winter']);
  for (const [name, s] of Object.entries(SEASONS)) { setSeason(name); assert.equal(season(), name); assert.equal(SEASON.uLeaf.value, s.leaf); assert.equal(SEASON.uBare.value, name === 'winter' ? 1 : 0); }
  assert.throws(() => setSeason('monsoon'), /No season/); setSeason();
  assert.equal(season(), 'summer');
});

test('deciduous trees swap leaves for limbs in place, and evergreens never do', () => {
  let bare = 0, own = 0, green = 0;
  for (const t of out.trees) {
    if (t.kind === 3 || t.kind === 4) { assert.equal(t.bare, null); green++; continue; }
    if (!t.bare) continue; assert.equal(t.bare.hi.count, t.hi.count); assert.equal(t.bare.lo.count, t.lo.count);
    for (let i = 0; i < t.hi.count; i += 7) { const [p, s] = at(t.hi, i), [q, k] = at(t.bare.hi, i); if (q.lengthSq() === 0) { assert.ok(closeWinter(p.x, p.z), `a tree is missing at ${p.x}, ${p.z}`); own++; continue; } bare++; assert.ok(p.distanceTo(q) < 1e-3 && s.distanceTo(k) < 1e-3, `moved at ${p.x}, ${p.z}`); }
  }
  assert.ok(bare > 400 && own > 3 && green > 5, `${bare} bare, ${own} grown one by one, ${green} evergreen blocks`);
  const block = out.trees.find(t => t.bare);
  setSeason('winter'); showTrees(block, true); assert.deepEqual([block.hi, block.lo, block.bare.hi, block.bare.lo].map(m => m.visible), [false, false, true, false]);
  setSeason('autumn'); showTrees(block, false); assert.deepEqual([block.hi, block.lo, block.bare.hi, block.bare.lo].map(m => m.visible), [false, true, false, false]);
  const pines = out.trees.find(t => t.kind === 3); setSeason('winter'); showTrees(pines, true); assert.equal(pines.hi.visible, true); setSeason();
});

test('trees built for winter alone show only then', () => {
  const grown = scene.children.find(m => m.name === 'winter_trees'); assert.ok(grown && !grown.visible); setSeason('winter'); assert.ok(grown.visible); setSeason('spring'); assert.ok(!grown.visible); setSeason();
  assert.equal(inSeason(new T.Mesh(), 'summer').visible, true); assert.equal(inSeason(new T.Mesh(), 'winter').visible, false);
  // The young sweetgums keep their leaves for the other seasons.
  for (const [s, t] of YOUNG) { const [x, z] = cornerPoint(s, t); assert.ok(out.trees.some(b => b.kind === 5 && Array.from({ length: b.hi.count }, (_, i) => at(b.hi, i)[0]).some(p => Math.hypot(p.x - x, p.z - z) < .1)), `no summer crown at ${x}, ${z}`); }
});

test('bare forms stay inside the crowns they replace and cost little', () => {
  const reach = [.34, .33, .32, .24, .4, .24, .33, .33];
  for (const [k, s] of bareShapes(reach).entries()) { if (!s) { assert.ok(k === 3 || k === 4); continue; } s.hi.computeBoundingBox(); const b = s.hi.boundingBox; assert.ok(b.max.y > .8 && b.max.y < 1.3 && b.min.y < 0 && b.max.x < reach[k] * 1.9, `form ${k}`); assert.ok(s.hi.attributes.position.count / 3 < 2400 && s.lo.attributes.position.count / 3 < 500, `form ${k}: ${s.hi.attributes.position.count / 3}, ${s.lo.attributes.position.count / 3}`); }
  const one = handGrown([[0, 10, 0, 16, 7, 0]]), n = one.geometry.attributes.normal; for (let i = 0; i < n.count; i++) assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < .02);
});

test('an overcast sky dims the sun and hides the stars, and clears again', () => {
  setTime(3); const stars = U.uStars.value, moon = U.uSunCol.value.length(); look.overcast = 1; setTime(3); assert.ok(stars > .9 && U.uStars.value === 0 && U.uSunCol.value.length() < moon);
  look.overcast = 0; setTime(0); const sun = U.uSunCol.value.length(); look.overcast = 1; setTime(0); assert.ok(U.uSunCol.value.length() < sun * .1 && look.amb > 1.2); look.overcast = 0; setTime(0); assert.equal(U.uSunCol.value.length(), sun);
});
