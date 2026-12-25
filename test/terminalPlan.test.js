import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { terminalPoint as at, westDock, tables } from '../src/terminalPlan.js';
import { FENCES } from '../src/walk.js';

const W = await loadWorld(read);

test('Jackson Terminal excludes cars at the slab ends, stairs and covered porch', () => {
  for (const [x,z] of [[-4.2,-703.8],[24.2,-719.2],[28.8,-722.8],[90.8,-769.2]])
    assert.ok(W.parkingArtifact(x,z));
  for (let u=-62;u<64;u+=.25) assert.ok(W.parkingArtifact(...at(u,78)));
  assert.ok(!W.parkingArtifact(...at(-68,72)));
});

test('the west landing covers the bank and meets the walkway', () => {
  for (let u=-62;u<-52.4;u+=.25) for (let v=63;v<80;v+=.25) {
    const p = at(u,v);
    assert.ok(W.groundAt(...p)<westDock.top-.1);
    assert.equal(W.walkAt(...p),westDock.top);
  }
  for (let u=-52;u<64;u+=.25) assert.equal(W.walkAt(...at(u,77.4)),24.9);
  for (const u of tables) {
    const [x,z] = at(u-.9,79.27);
    assert.ok(FENCES.some(([a,b])=>Math.hypot(x-a,z-b)<.01));
  }
});
