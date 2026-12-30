// Faces of different colors that are level with each other flicker as the
// camera moves. See tools/level.js.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { fresh, landmarkMeshes, level, pairOf, trimmed } from '../tools/level.js';

// Two boxes far from the middle of the map, half a meter high, on the ground.
const pair = (...boxes) => { const g = new Geo(); for (const [color, ...box] of boxes) g.set(color).box(...box); const m = new T.Mesh(g.done(), new T.MeshBasicMaterial()); m.name = 'pair'; m.position.set(700, 0, -880); m.rotation.y = .67; return level([m], { below: () => -.45 }); };
const RED = '#a03020', DARK = '#202224';

test('the check sees faces that are level, and only where they can flicker', () => {
  const sill = pair([RED, 0, 0, 0, 2, 1, 1], [DARK, 0, 0, .3, 1, 1, 1]); assert.equal(sill.length, 1); assert.ok(Math.abs(sill[0].area - .7) < .01 && sill[0].n[1] === 1);
  assert.equal(pair([RED, 0, 0, 0, 2, 1, 1], [DARK, 0, .02, .3, 1, 1, 1]).length, 0, '2 cm apart');
  assert.equal(pair([RED, 0, 0, 0, 2, 1, 1], [RED, 0, 0, .3, 1, 1, 1]).length, 0, 'the same color');
  assert.equal(pair([RED, 0, 0, 0, 2, 1, 1], [DARK, 0, 1, 0, 2, 1, 1]).length, 0, 'one stacked on the other');
  assert.equal(pair([RED, 0, 0, 0, 2, 1, 1], [DARK, 0, 0, .3, 1, 1, 1], ['#ffffff', 0, 0, 0, 9, 9, 9]).length, 0, 'inside something solid');
  // Under the head of a window, where looking straight down shows nothing.
  assert.equal(pair([RED, 0, 0, 0, 2, 1, 1], [DARK, 0, 0, .3, 1, 1, 1], ['#ffffff', 0, 2.2, 0, 3, 1, 3]).length, 1, 'below a lintel');
});

test('a color between two others hides neither', () => {
  // The three grays are too close to the first to flicker with it. The last two
  // are not too close to each other.
  const gray = v => '#' + Math.round(v * 255).toString(16).padStart(2, '0').repeat(3), apart = [gray(.46), 0, 0, 0, 2, 1, 1], over = [gray(.54), 0, 0, .3, 1, 1, 1];
  assert.equal(pair(apart, over).length, 1); assert.equal(pair([gray(.5), 5, 0, 0, 1, 1, 1], apart, over).length, 1, 'with a third gray elsewhere in the plane');
});

test('trimming the list drops fixed spots and takes in no new one', () => {
  const at = (...p) => ({ at: p, a: 'hall', b: 'hall' }), known = { hall: [10, 20, 30, 400, 20, 30], shed: [1, 2, 3] };
  // The first is still there, the second and the shed are fixed, and one is new.
  assert.deepEqual(trimmed([at(1, 2, 3), at(90, 2, 3)], known), { hall: [10, 20, 30] });
  assert.deepEqual(fresh([at(1, 2, 3), at(90, 2, 3)], known).map(s => s.at[0]), [90]);
});

test('no landmark gains faces that are level with each other', async () => {
  // test/level.json holds the spots that were there when this check began.
  // Take spots out of it as they are fixed. Don't add any.
  const known = JSON.parse(readFileSync(new URL('./level.json', import.meta.url))), { meshes, ground } = await landmarkMeshes(), spots = level(meshes, { below: ground }), made = fresh(spots, known).slice(0, 12); assert.ok(meshes.length > 500 && spots.length > 0);
  assert.deepEqual(made.map(s => `${pairOf(s)}: ${s.area} m\u00b2 at ${s.at.join(', ')}`), [], 'these flicker: move one of the two faces 2 cm, and see node tools/level.mjs --new');
  for (const name of ['sullivans_saloon', 'coca_cola_building', 'central_tracks_backdrop', 'central_mural_wall', 'jackson_and_central']) assert.ok(!known[name], `${name} is clean and stays clean`);
});
