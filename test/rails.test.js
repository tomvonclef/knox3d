// Railroad ties under the tracks, as they are exported. See tools/rails.js.
import assert from 'node:assert/strict';
import test from 'node:test';
import { DRIVES } from '../src/railDrives.js';
import { drawnCity } from '../tools/holes.js';
import { asphalt, measure } from '../tools/rails.js';

const city = await drawnCity(), paved = await asphalt(), { tracks, onPavement } = measure(city, paved);
const at = ([x, z]) => `${x.toFixed(1)}, ${z.toFixed(1)}`, runs = tracks.flatMap(t => t.runs);

test('every track lies on ties except in pavement', () => {
  // A few ties at the joints of tracks and at cut ends are missing.
  const bare = runs.filter(r => r.what === 'bare'), long = bare.filter(r => r.length > 4.5);
  assert.deepEqual(long.map(r => `${r.length.toFixed(1)} m from ${at(r.from)} to ${at(r.to)}`), []);
  const sum = what => runs.filter(r => r.what === what).reduce((a, r) => a + r.length, 0);
  assert.ok(sum('bare') < 60, `${sum('bare')} m of bare rails`); assert.ok(sum('ties') > 17000, `${sum('ties')} m on ties`);
});

test('no tie lies on a street or a paved drive', () => {
  assert.deepEqual(onPavement.slice(0, 20).map(at), []);
  // both tracks at Central, Neyland, World's Fair Park Drive, Grand and Jones
  for (const [x, z] of [[187, -930], [186, -934], [-262, 961], [-352, 144], [-481, -214], [958, 571]]) {
    const near = runs.filter(r => r.what === 'street').some(r => Math.min(...[r.from, r.to, [0, 1].map(k => (r.from[k] + r.to[k]) / 2)].map(p => Math.hypot(p[0] - x, p[1] - z))) < 15);
    assert.ok(near, `rails in the street at ${x}, ${z}`);
  }
  for (const [name, line] of Object.entries(DRIVES)) for (const [x, z] of line.slice(1, -1)) assert.ok(paved(x, z), `${name}: no pavement at ${x}, ${z}`);
});
