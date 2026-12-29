// Every sign draws on a bare canvas, without fonts, and leaves the context
// the way it found it.
import assert from 'node:assert/strict';
import test from 'node:test';

let depth = 0, paths = 0;
const context = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? t => ({ width: 40 * t.length }) : k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k === 'fill' || k === 'stroke' || k === 'fillText' ? () => { paths++; } : (...a) => { assert.ok(a.flat(3).every(v => typeof v !== 'number' || Number.isFinite(v)), `${String(k)}(${a})`); }, set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => ({ getContext: context }) };
const L = await import('../src/depotLogos.js');
const more = { ahLogo: ['#fff', '#00f'], ahBanner: ['#fff', '#00f'], pen: [[[0, 0, 1], [5, 5, 2], [9, 0, 1]]], millBlade: [162, 978, 1068], handCaps: ["MONKEY'S BAR", 0, 0, 262, 47, 5, '#fff'], decoCaps: ['THE JAGUAR ROOM', 700, 56, 52, '#fff', 640], streetBlade: ['Ogden', 'ST NW', '300'] };

test('all the art draws finite shapes and restores the context', () => {
  const art = Object.entries(L).filter(([, f]) => typeof f === 'function'); assert.ok(art.length > 20);
  for (const [name, f] of art) { const before = paths; depth = 0; f(context(), ...(more[name] || [])); assert.equal(depth, 0, name + ' leaves a saved state behind'); assert.ok(paths > before, name + ' draws nothing'); }
});
test('letters fill the width they are given', () => {
  const w = L.decoCaps(context(), 'CÓCTELES', 260, 63, 52, '#fff', 378); assert.ok(Math.abs(w - 378) < 1, `${w}`);
});
