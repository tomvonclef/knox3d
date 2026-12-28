import test from 'node:test';
import assert from 'node:assert/strict';
import { drawSurvey } from '../src/surveyMap.js';
import { canopyPoint, summitPoint } from '../src/eastSummit.js';
import { lotPoint } from '../src/jacksonLot.js';
import { site } from '../src/atchleyPlan.js';
import { local, inside, mappedLine } from '../src/eleventhPlan.js';

test('navigation features use the model coordinates and preserve open lanes', () => {
  const strokes = [], fills = [];
  let path, depth = 0;
  drawSurvey({
    save() { depth++; },
    restore() { depth--; },
    beginPath() { path = []; },
    moveTo(x, z) { path.push([x, z]); },
    lineTo(x, z) { path.push([x, z]); },
    closePath() {},
    fill() { fills.push(path); },
    stroke() { strokes.push({ path, width: this.lineWidth }); }
  });
  assert.equal(depth, 0);
  for (const p of [...fills, ...strokes.map(s => s.path)]) {
    assert.ok(p.length >= 2 && p.flat().every(v => Math.abs(v) < 1024));
  }
  const startsAt = ([x, z]) => ([a, b]) => Math.hypot(x - a, z - b) < .001;
  assert.ok(fills.some(p => startsAt(site(-11.91, -5.29))(p[0])));
  assert.ok(fills.some(p => startsAt(canopyPoint(-.49, 1.32))(p[0])));
  const span = fills.map(ring => ring.map(p => local(...p))).find(ring => inside(ring, 0, 0));
  assert.ok(span && [-26, 0, 25].every(u => inside(span, u, 0)));
  assert.ok(!inside(span, ...local(...mappedLine[2])));
  for (const u of [5.02, 16.72, 28.13]) {
    const post = strokes.find(s => startsAt(canopyPoint(u, 3.4))(s.path[0]));
    assert.ok(post && post.width < 2 && startsAt(canopyPoint(u, 7.32))(post.path[1]));
  }
  for (const point of [lotPoint(87.53, -71.62), lotPoint(104.93, -73.18), summitPoint(13.76, -1.72)]) {
    assert.ok(strokes.some(s => startsAt(point)(s.path[0])));
  }
  assert.equal(strokes.filter(s => s.width >= 3).length, 4);
});
