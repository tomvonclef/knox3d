import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { available, choose, photoSpots, streetSpots, square } from '../tools/spot.mjs';

const spot = (at, eye = at) => ({ at, eye, camera: eye.join() });
test('coverage has a north-west origin and includes the last metre', () => {
  assert.equal(square([-1024, -1024]), 'A1');
  assert.equal(square([1023, 1023]), 'P16');
  assert.equal(square([0, 0]), 'I9');
  assert.equal(square([582.83, -504.7]), 'M5');
});

test('a previous inspection excludes its cell and adjacent near misses, including reverse views', () => {
  const history = [{ ...spot([1, 2], [300, 100]), detail: [100, -100] }];
  const next = spot([600, 100]);
  const groups = available([
    spot([121, 126]), spot([-3, 0]), spot([138, -124]), spot([500, 100], [285, 98]),
    spot([313, 105], [433, 201]), spot([710, 111], [0, -12]), next
  ], history);
  assert.deepEqual([...groups.values()], [[next]]);
  assert.equal(choose(new Map(), history), null);
});

test('choose less visited districts first, then sample by square before camera', () => {
  const history = [spot([1, 2])];
  const a = spot([600, 100]), b = spot([610, 105]), c = spot([-790, 230]);
  const cells = available([spot([400, 100]), a, b, c], history);
  const sizes = [];
  assert.equal(choose(cells, history, n => { sizes.push(n); return sizes.length - 1; }), b);
  assert.deepEqual(sizes, [2, 2]);
  assert.equal(choose(cells, history, n => n - 1), c);
});

test('street cameras use a passable point and have the same eye in both directions', () => {
  const road = (a, b) => [[a, 0, b, 0], 0, 3, 'Road'];
  const W = { city: { roads: [road(0, 400), road(400, 800), road(9900, 10240)] },
    cost0: [1, 0], cell: x => +(x > 30 && x < 100), walkAt: () => 30 };
  const shots = streetSpots(W);
  assert.equal(shots.length, 1);
  assert.equal(shots[0].camera, '20,31.7,0,44,32.3,0@0@58');
  assert.equal(shots[0].reverse, '20,31.7,0,-4,32.3,0@0@58');
});

test('the log keeps replayable cameras, sources and findings', async () => {
  const load = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
  const history = JSON.parse(await load('checks/locations.json'));
  const photos = photoSpots(await load('checks/references.md'));
  assert.ok(photos.length > 100);
  for (const h of history) {
    assert.match(square(h.at), /^[A-P]([1-9]|1[0-6])$/);
    const camera = h.camera.split('@')[0].split(',').map(Number);
    assert.ok(camera.length === 6 && camera.every(Number.isFinite));
    assert.deepEqual([camera[0], camera[2]], h.eye);
    for (const key of ['source', 'place', 'finding']) assert.ok(h[key].trim());
  }
  assert.ok([...available(photos, history).values()].flat().every(s => !history.some(h => h.camera === s.camera)));
});

test('map links to the latest check in each square and escapes the notes', async () => {
  const { inspectionMap } = await import('../tools/inspectionMap.js');
  const row = { cell: 'P16', at: [1000, 1000], source: 'A & B', place: 'South', camera: 'camera' };
  const html = inspectionMap([{ ...row, finding: '2 < 3' }, { ...row, finding: 'Old' }], 'AA==');
  assert.equal(html.match(/href="#check-/g).length, 1);
  assert.ok(html.includes('href="#check-0"'));
  assert.ok(html.includes('id="check-1"'));
  assert.ok(html.includes('2 &lt; 3'));
  assert.ok(html.includes('A &amp; B'));
  assert.ok(html.includes('left:93.75%;top:93.75%'));
});

test('viewer links are opt-in and prefer the surveyed feature over the roadside camera', async () => {
  const { inspectionMap } = await import('../tools/inspectionMap.js');
  const row = { cell: 'M5', at: [582.83, -504.7], detail: [534.03, -487.4], place: 'Courts' };
  assert.doesNotMatch(inspectionMap([row], ''), /index\.html/);
  assert.match(inspectionMap([row], '', true), /index\.html\?focus=534\.03,-487\.4"/);
});
