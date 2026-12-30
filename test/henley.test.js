import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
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
