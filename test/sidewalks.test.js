import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { sidewalk, sidewalkShader } from '../src/curbs.js';
import { paintSidewalks, pavingAt, pavingId, pavings, pavingShader } from '../src/sidewalks.js';

const W = await loadWorld(read), SIZE = 2048;
const blank = () => { const px = new Uint8ClampedArray(SIZE * SIZE * 4); for (let i = 3; i < px.length; i += 4) px[i] = 255; return px; };
const px = blank();
paintSidewalks(px, W.city.roads);
const cell = (x, z) => ((Math.floor(z) + SIZE / 2) * SIZE + Math.floor(x) + SIZE / 2) * 4;

// A point 1.5 m behind the curb of the named street nearest to x, z.
// side is 1 to the right of the way the street is drawn and -1 to the left.
function walk(name, x, z, side) {
  let best = { d: 1e9 };
  for (const [p, width, kind, street] of W.city.roads) {
    if (street !== name || kind > 4) continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4).map(v => v / 10), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      const t = Math.max(0, Math.min(l, (x - ax) * ux + (z - az) * uz)), cx = ax + ux * t, cz = az + uz * t, d = Math.hypot(cx - x, cz - z);
      if (d < best.d) best = { d, cx, cz, nx: -uz * side, nz: ux * side, o: width / 20 + 1.5, angle: Math.atan2(uz, ux) };
    }
  }
  return { ...best, at: cell(best.cx + best.nx * best.o, best.cz + best.nz * best.o) };
}
const facing = (name, x, z, ok) => [1, -1].map(side => walk(name, x, z, side)).find(ok);

test('streets with photographs behind them get the paving in the photographs', () => {
  for (const [street, x, z, paving, side] of [
    ['South Gay Street', 160, -385, 'clay'],
    ['South Gay Street', 40, -620, 'salmon'],
    ['South Gay Street', 400, 160, 'stoneCurb', w => w.nx < 0],
    ['South Gay Street', 400, 160, 'redBrick', w => w.nx > 0],
    ['Union Avenue', 175, -243, 'orange', w => w.nz > 0],
    ['Market Street Southwest', 205, -20, 'market'],
    ['South Central Street', 237, -760, 'patched'],
    ['West Jackson Avenue', 130, -795, 'jackson'],
    ['West Hill Avenue', 480, 178, 'slate'],
    ['Highland Avenue', -600, 130, 'fort']
  ]) for (const w of side ? [facing(street, x, z, side)] : [1, -1].map(s => walk(street, x, z, s)))
    assert.equal(px[w.at + 3], pavingId(paving), street + ' at ' + x + ', ' + z);
});

test('joints follow the street to within half a degree', () => {
  for (const [street, x, z] of [['South Gay Street', 160, -385], ['Union Avenue', 60, -195], ['Highland Avenue', -600, 130]]) {
    const w = walk(street, x, z, 1), off = px[w.at + 2] / 255 * 3.2044 - w.angle;
    assert.ok(Math.abs(Math.sin(off)) < .0088, street + ': ' + off);
  }
});

test('downtown streets do not share one sidewalk', () => {
  const used = new Set();
  for (const [p, , kind, name] of W.city.roads) {
    const x = p[0] / 10, z = p[1] / 10;
    if (x > -150 && x < 560 && z > -860 && z < 300) { const found = pavingAt(name, kind, x, z, 0, 1); if (found) used.add(found[0]); }
  }
  assert.ok(used.size >= 15, [...used].join(' '));
  assert.ok(Object.keys(pavings).length < 256);
});

test('mapped squares keep their own paving, and red and green are untouched', () => {
  const w = walk('Main Street West', 250, 170, 1), copy = blank();
  copy[w.at] = 255; copy[w.at + 1] = 1 + 16 * 3; copy[w.at + 2] = 40;
  const gay = walk('South Gay Street', 160, -385, 1);
  copy[gay.at] = 255; copy[gay.at + 1] = 2; copy[gay.at + 2] = 40;
  paintSidewalks(copy, W.city.roads);
  assert.deepEqual([...copy.slice(w.at, w.at + 4)], [255, 49, 40, 0]);
  // Gay Street's bricks run over the pavers on the map
  assert.deepEqual([copy[gay.at], copy[gay.at + 1], copy[gay.at + 3]], [255, 2, pavingId('clay')]);
});

test('the shader tables have a row for every paving, with finite numbers', () => {
  const rows = Object.keys(pavings).length + 1;
  for (const name of ['PV_A', 'PV_B', 'PV_C', 'PV_D']) {
    const line = pavingShader.split('\n').find(l => l.startsWith('const vec4 ' + name));
    assert.ok(line.includes(name + '[' + rows + ']='));
    assert.equal((line.match(/vec4\([^)]*\)/g) || []).length, rows);
    assert.doesNotMatch(line, /NaN|undefined|Infinity/);
  }
});

test('measured curbs run on past the sides that meet other paving', () => {
  assert.match(sidewalkShader, /float sidewalk\(vec2 w\)/);
  assert.match(sidewalkShader, /float walkDepth\(vec2 w\)/);
  // Market Street north of Church: on the walk, and in the lane beside it
  const at = (u, v) => sidewalk(191.111 + Math.cos(1.98955) * u + Math.sin(1.98955) * v, -35.514 - Math.sin(1.98955) * u + Math.cos(1.98955) * v);
  assert.ok(at(20, 3) > 1.5); assert.ok(at(20, 7) < 0); assert.ok(at(20, 12) > 1);
});
