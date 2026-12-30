// Every tree in the scene, for gis/trees.geojson: { x, z, y, h, crown } in
// meters, with y the foot, h the height and crown the width.
import * as T from 'three';
import { Geo } from '../src/common.js';
import { courtCrown, courtPoint, courtTrees, courtYard } from '../src/jacksonCourt.js';
import { jacksonTree, jacksonTrunk } from '../src/jacksonTree.js';
import { footing } from '../src/krutchBanks.js';
import { world } from '../src/krutchGround.js';
import { ornamentals } from '../src/krutchTrees.js';
import { planted } from '../src/plants.js';
import { buildTrees, inStadium } from '../src/trees.js';
import { QUALITY } from '../src/view.js';

// Node has no canvas, and the picture of the leaves does not matter here.
const blank = { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ data: [] }), set: (o, k, v) => { o[k] = v; return true; } }) }) };

// buildTrees reports each tree as it places it, so this cannot fall behind
// when one is moved, removed or added there. A crown's width is measured from
// its leaves, so give it as many as the viewer does. scene and tiles are for tests.
export function drawnTrees(W, scene = new T.Scene(), tiles = []) {
  const list = [], before = globalThis.document;
  globalThis.document = blank;
  try { buildTrees(planted(W), { trees: tiles, list }, scene, QUALITY.high, inStadium(W)); }
  finally { if (before === undefined) delete globalThis.document; else globalThis.document = before; }
  // The mapped trees come first, in the map's order.
  list.sort((a, b) => (a.id ?? Infinity) - (b.id ?? Infinity) || 0);
  return list.concat(handBuilt(W));
}

// Trees modeled one by one outside src/trees.js: the small ones in Krutch
// Park, one beside the Jackson lot and two in the round court.
export function handBuilt(W) {
  const small = ornamentals.map(([u, v, top, r]) => { const [x, , z] = world(u, 0, v), y = footing(W, u, v); return { x, z, y, h: top - y, crown: 2 * r }; });
  const measure = ([x, z], y, build) => {
    const g = new Geo(), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    build(g);
    for (let i = 0; i < g.p.length; i++) { low[i % 3] = Math.min(low[i % 3], g.p[i]); high[i % 3] = Math.max(high[i % 3], g.p[i]); }
    return { x, z, y, h: high[1] - y, crown: (high[0] - low[0] + high[2] - low[2]) / 2 };
  };
  return [...small, measure(jacksonTrunk, W.walkAt(...jacksonTrunk), g => jacksonTree(g, W)), ...courtTrees.map(p => measure(courtPoint(...p), courtYard, g => courtCrown(g, ...p)))];
}
