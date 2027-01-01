// Landmarks draw their flat roofs in the color that the October 2025 aerial
// has for them, unless there is a reason not to. See tools/roofs.js.
import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { aerialColor, greenMetal, pitchedTone, roofColor, roofTone } from '../src/roofColor.js';
import { loadWorld } from '../src/world.js';
import { landmarkMeshes } from '../tools/level.js';
import { flatRoofs, offTone } from '../tools/roofs.js';

// Parts whose sampled color doesn't describe the roof, by number.
const EXCEPT = {
  201: 'Medical Arts: rooftop units and the shadow of the penthouse cover the roof in the aerials',
  254: 'Supreme Court: the sample is the lawn, which is drawn apart from the paving round it',
  255: 'Supreme Court: the same for the lawn on Main Street',
  281: 'Farragut Hotel: rooftop units lighten the sample. The roof between them is dark in 2023 and 2025',
  329: 'First Tennessee Plaza: the lift box behind the white sign screens',
  476: 'Church and Henley: a pool court, whose paving, planting and water are drawn apart',
  506: 'Gay Street Plaza garage: the sample is in the shadow of the tower. The 2023 aerial shows pale concrete',
  653: 'Austin Peay: a service enclosure half hidden by plants and equipment',
  1165: 'Hill flats: the sample is brighter than white. The roof matches the others in its row',
  1171: 'Hill flats: the same',
  1289: 'Convention center: a glass roof',
  1329: 'Andrew Johnson Building: the strip beside the tower. The sample is the average over the whole base, which the map has as one block',
};

test('landmarks draw flat roofs in their color in the aerial', async () => {
  const W = await loadWorld(read), { meshes } = await landmarkMeshes(), rows = flatRoofs(meshes, W);
  // A bad number hides a face from this check and from the one for flicker.
  const broken = meshes.filter(m => ['position', 'color'].some(k => m.geometry.attributes[k]?.array.some(v => !Number.isFinite(v))));
  assert.deepEqual(broken.map(m => m.name), []);
  assert.ok(rows.length > 180, `${rows.length} roofs`);
  const off = rows.filter(r => offTone(r.drawn, r.sampled));
  assert.deepEqual(off.filter(r => !EXCEPT[r.part]).map(r => `part ${r.part} at ${r.x}, ${r.z}, ${r.mesh}: drawn ${r.drawn}, aerial ${r.sampled}`), [],
    'use roofColor(W, seed) from src/roofColor.js, or give the reason in EXCEPT. See node tools/roofs.mjs');
  for (const i in EXCEPT) assert.ok(off.some(r => r.part === +i), `part ${i} is in range now: take it out of EXCEPT`);
});

test('roof tones follow the aerial', () => {
  const light = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
  // Every light roof stays light. One in six used to be drawn 28% darker.
  assert.ok(light(roofTone([233, 236, 232], .92)[0]) > .55);
  // Pitched roofs of unknown shape used to get a random shingle color.
  const [white, cover] = pitchedTone([233, 235, 232]), [dark] = pitchedTone([122, 136, 146]);
  assert.equal(cover, 1); assert.ok(light(white) > 5 * light(dark));
  // Boathouses are teal. Gray shingles, lawns and trees aren't metal.
  for (const teal of [[153, 175, 170], [152, 170, 165], [139, 170, 168], [151, 180, 164]]) { assert.ok(greenMetal(teal)); const [[r, g, b]] = [pitchedTone(teal)[0]]; assert.ok(g > 1.4 * r && b > 1.15 * r); assert.equal(pitchedTone(teal)[1], 2); }
  for (const other of [[122, 136, 146], [142, 157, 153], [116, 130, 97], [126, 133, 106], [113, 130, 127], [233, 236, 232]]) assert.ok(!greenMetal(other));
});

test('roofColor finds a part by seed and by the start of its outline', async () => {
  const W = await loadWorld(read);
  assert.notDeepEqual(roofColor(W, 483).toArray(), roofColor(W, 483, 2184).toArray());
  assert.throws(() => roofColor(W, 483, 1), /No part with seed 483 starting at 1/);
});

test('a roof read by hand replaces a mixed sample', async () => {
  const W = await loadWorld(read), { city } = W, light = q => roofTone(q)[0].reduce((a, b) => a + b);
  for (const seed of [753, 575, 895, 290, 270, 42, 982, 318]) assert.equal(city.parts.filter(p => p[4] === seed).length, 1, `${seed} belongs to one part`);
  const at = city.parts.filter(p => p[4] === 753);
  assert.ok(light(aerialColor(at[0][5], 753)) > light(at[0][5]) * 1.5);
  // A landmark gets the color that the city draws.
  assert.deepEqual(roofColor(W, 753).toArray(), roofTone(aerialColor(at[0][5], 753))[0]);
  assert.deepEqual(aerialColor([1, 2, 3], 1), [1, 2, 3]);
});
