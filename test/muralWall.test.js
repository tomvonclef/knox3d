// The mural of the cyclist by the tracks and the wall that carries it.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { MURAL, cyclistMural } from '../src/centralMural.js';
import { clearTrack, cornerPoint as A, TRACK } from '../src/depotPlan.js';

// A canvas that keeps count of what is drawn, and where.
let depth = 0, bad = 0; const drawn = { fill: 0, stroke: 0 }, texts = [], box = [1e9, 1e9, -1e9, -1e9];
const pen = new Set(['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'ellipse', 'arc', 'fillRect', 'translate', 'rotate', 'scale']);
const context = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k === 'fillText' ? (t, x, y) => texts.push([t, x, y]) : (...a) => {
  if (pen.has(k) && a.some(v => typeof v === 'number' && !Number.isFinite(v))) bad++;
  if (k in drawn) drawn[k]++; if (k === 'moveTo' && !depth) { box[0] = Math.min(box[0], a[0]); box[1] = Math.min(box[1], a[1]); box[2] = Math.max(box[2], a[0]); box[3] = Math.max(box[3], a[1]); }
}, set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => ({ getContext: context }) };
const { MURAL_WALL, WINDOWS, muralBarriers, muralWalk, muralWall } = await import('../src/muralWall.js');
const { Geo } = await import('../src/common.js');

const W = await loadWorld(read), made = [];
muralWall(W, (g, x, y, z, turn = 0) => { const m = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = turn; m.updateMatrixWorld(true); made.push(m); return m; });
const wall = made[0], paint = wall.children.find(m => m.name === 'central_cyclist_mural'); wall.updateMatrixWorld(true); wall.material = paint.material = new T.MeshBasicMaterial({ side: T.DoubleSide });
// Look at the wall square on, from u meters along it and height y.
const look = (u, y, from = 76.15, ...what) => { const [x, z] = A(15.5 - u, from), [p, q] = A(15.5 - u, 78.35); return new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(p - x, 0, q - z).normalize()).intersectObjects(what.length ? what : [wall, paint], false)[0]; };

test('the painting draws finite strokes, signs the artist’s name and restores the canvas', () => {
  texts.length = depth = bad = 0; cyclistMural(context());
  assert.equal(bad, 0); assert.equal(depth, 0); assert.ok(drawn.fill > 20000 && drawn.stroke > 5000, JSON.stringify(drawn));
  const sign = texts.find(t => t[0] === '@CURTISGLOVERCREATIVE'); assert.ok(sign && sign[1] > MURAL.width - 40 && sign[2] < 60, 'signature');
  assert.ok(box[0] > -60 && box[2] < MURAL.width + 60 && box[1] > -20 && box[3] < MURAL.height + 40, box.map(Math.round).join());
});

test('the painting faces the tracks, runs the right way and leaves the windows free', () => {
  // Left to right along the wall as a viewer at the tracks sees it.
  const a = look(1, 32.5), b = look(22, 32.5); for (const h of [a, b]) assert.equal(h?.object.name, paint.name);
  assert.ok(Math.abs(a.uv.x - 1 / MURAL_WALL.width) < .01 && Math.abs(b.uv.x - 22 / MURAL_WALL.width) < .01, `${a.uv.x}, ${b.uv.x}`); assert.ok(a.uv.y > .85, 'sky on top');
  for (const [x0, x1, y0, y1] of WINDOWS) for (const [i, j] of [[.13, .13], [.5, .6], [.9, .9]]) {
    const u = (x0 + (x1 - x0) * i) / 100, y = MURAL_WALL.top - (y0 + (y1 - y0) * j) / 100, h = look(u, y, 77.15); assert.equal(h?.object.name, wall.name, `paint over a window at ${u}, ${y}`); assert.ok(h.distance > .98, `window at ${u} not recessed: ${h.distance}`);
  }
});

test('freight cars and lamps keep out of the view across the tracks', () => {
  for (const s of [-14, 0, 14]) for (const t of [58.5, 62.4]) assert.ok(clearTrack(...A(s, t)), `${s}, ${t}`);
  assert.ok(!clearTrack(...A(120, 58)));
  // From the photographer’s place, sight lines all along reach the wall.
  const g = new Geo(); muralBarriers(g, W); const near = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })), [ex, ez] = A(-1.26, 46.58), eye = new T.Vector3(ex, 26.72, ez);
  for (let u = 1; u < 23; u += 2) { const [x, z] = A(15.5 - u, 78.2), to = new T.Vector3(x, 32.4, z), h = new T.Raycaster(eye, to.clone().sub(eye).normalize()).intersectObjects([wall, paint, near], false)[0]; assert.ok(h && h.distance > eye.distanceTo(to) - 3, `${u}: ${h?.distance}`); }
});

test('walkers stop at the barriers and the cabinet where those are drawn', () => {
  const g = new Geo(); muralBarriers(g, W); const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })), [, walls] = muralWalk(); assert.equal(walls.length, 6);
  for (const [a, b, c, d, foot, h] of walls) for (const t of [.15, .5, .85]) {
    const x = a + (c - a) * t, z = b + (d - b) * t, y = W.walkAt(x, z), hit = new T.Raycaster(new T.Vector3(x, 40, z), new T.Vector3(0, -1, 0)).intersectObjects([mesh, wall], false)[0];
    assert.ok(hit && hit.point.y > y + .7, `nothing drawn at ${x.toFixed(1)}, ${z.toFixed(1)}`); assert.ok(foot < y && foot + h > y + .7);
  }
});

test('the road keeps left of the barriers and widens past the tracks', () => {
  const [, walls] = muralWalk(); for (const t of [49.4, 50, 51, 53.1, 54, 55]) { const s = TRACK.east(t), b = t < 52 ? [.6 - (t - 49.09) * .4428, 0] : [-.7 - (t - 52.98) * .5763, 0]; assert.ok(s < b[0] - .3, `asphalt under a barrier at ${t}: ${s} against ${b[0]}`); }
  assert.ok(TRACK.east(60) < -5.5 && TRACK.east(60) > TRACK.west(60) + 12); assert.ok(TRACK.east(66) < -11.5); assert.ok(walls.length);
});
