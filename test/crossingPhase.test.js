import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { buildStreet, lampPlan, roadIndex, Tiles } from '../src/street.js';

test('signal pairs share one phase across all lenses and export swatches', async t => {
  const W = await loadWorld(read), index = roadIndex(W);
  const crossings = new Map(), phases = new Set();
  const put = Tiles.prototype.put;
  t.mock.method(Tiles.prototype, 'put', function (kind, ...args) {
    if (kind !== 'signal') return;
    const stamp = new Tiles(), scene = new Group();
    put.call(stamp, kind, ...args);
    stamp.build(undefined, scene);
    const { aM } = scene.children[0].geometry.attributes;
    const bytes = new Set();
    for (let i = 0; i < aM.count; i++) {
      const id = Math.round(aM.getW(i) * 20);
      if (id >= 10 && id <= 12) bytes.add(aM.array[4*i+1]);
    }
    assert.equal(bytes.size, 1);
    const [phase] = bytes, key = args.at(-1).join();
    phases.add(phase);
    if (!crossings.has(key)) crossings.set(key, []);
    crossings.get(key).push(phase);
  });
  buildStreet(W, { lamps: lampPlan(W, index), fronts: [], market: { signs: [] },
    roofs: { build: () => new Tiles() }, trees: [] }, new Group(), { shadow: 4096 }, index, null);
  const pairs = [...crossings.values()].filter(a => a.length === 2);
  assert.equal(pairs.length, 151);
  for (const [a,b] of pairs) assert.equal(a,b);
  for (const key of ['2988,-703','3334,100']) assert.equal(crossings.get(key).length, 2);
  assert.equal(phases.size, 32);
  assert.equal(new Set([...phases].map(b => Math.round(b / 255 * 40))).size, phases.size);
  const cooper = crossings.get('-3172,-7560');
  assert.equal(Math.abs(cooper[0] - cooper[1]), 128);
});
