// node 2m_tree_places.mjs : where 2m_tree_fill.py may not plant, as JSON. It reads the drawn city, so a tree that someone moves, adds or
// removes by hand in src/ is left alone the next time the woods are filled. Give it the name of a trees.dat to read in place of the shipped one.
import { loadWorld } from '../src/world.js'; import { read } from '../src/read-node.js'; import { drawnTrees } from '../tools/drawnTrees.js';
import { lampPlan, roadIndex } from '../src/street.js'; import { siteCleared } from '../src/depotSite.js'; import { kaoTree } from '../src/kaoGrounds.js'; import { inStadium } from '../src/trees.js';
import { readFileSync } from 'node:fs';
const own = process.argv[2], trees = own && (async f => f === 'data/trees.dat' ? Uint8Array.from(readFileSync(own)).buffer : read(f));
const W = await loadWorld(trees || read), tiles = [], all = drawnTrees(W, undefined, tiles), list = all.filter(t => !t.fill), t = W.trees, at = new Map(list.filter(q => q.id !== undefined).map(q => [[q.x.toFixed(1), q.z.toFixed(1)].join(), q]));
const hand = [], shrubs = [];
// Mapped trees that aren't drawn as the survey has them: someone looked at that spot. Then the trees placed by hand, with their crowns.
for (let i = 0; i < W.nMapped; i++) { const x = t.x[i] / 10, z = t.z[i] / 10, h = t.h[i] / 7, r = t.r[i] / 20, q = at.get([x.toFixed(1), z.toFixed(1)].join()); if (h && q?.found === undefined) hand.push([x, z, r]); }
const mapped = new Set(); for (let i = 0; i < W.nMapped; i++) mapped.add([t.x[i] / 10, t.z[i] / 10].map(v => v.toFixed(1)).join());
for (const q of list) if (q.id === undefined || !mapped.has([q.x.toFixed(1), q.z.toFixed(1)].join())) hand.push([q.x, q.z, q.crown / 2]);
// Shrubs and hedges set out one by one
const low = tiles.filter(q => q.kind === 4 && q.lo.isMesh);
for (const { hi } of low) for (let j = 0; j < hi.count; j++) { const e = hi.instanceMatrix.array; shrubs.push([e[j * 16 + 12], e[j * 16 + 14]]); }
// Whole sites laid out from photographs, on 2 m cells
const market = (x, z) => Math.abs((x - 78) * .41 + (z + 326) * .912) < 112 && Math.abs((x - 78) * .912 - (z + 326) * .41) < 32;
const graves = (x, z) => { const u = (x - 382) * .9092 - (z + 168.2) * .4163, v = (x - 382) * .4163 + (z + 168.2) * .9092; return u > -6 && u < 42 && v > -52 && v < 2; };
const krutch = (x, z) => x > 88 && x < 232 && z > -262 && z < -118;
const box = (a, b, c, d) => (x, z) => x > a && x < b && z > c && z < d;
// Open ground confirmed in both recent flights: the I-40 shoulders at Tulip and the south lawn of the hill flats
const roads = roadIndex(W), busy = (x, z) => roads.edge(x, z) < 1.5 || W.inTraffic(x, z) || W.driveway(x, z, 1) || Math.abs(W.walkAt(x, z) - W.groundAt(x, z)) > .05;
const sites = [siteCleared, kaoTree, inStadium(W), market, graves, krutch, box(-925, -857, -557, -489), box(679, 727, -501, -455)], cells = [], paths = [];
for (let z = -1023; z < 1024; z += 2) for (let x = -1023; x < 1024; x += 2) if (sites.some(f => f(x, z))) cells.push([x, z]); else if ([[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]].some(([a, b]) => busy(x + a, z + b))) paths.push([x, z]);
// lamps: their posts, and the heads that roadway masts hold out over the street
console.log(JSON.stringify({ hand, shrubs, cells, paths, lamps: lampPlan(W, roads).flatMap(([x, , z, a, k]) => k === 2 ? [[x, z], [x + 2.8 * Math.sin(a), z + 2.8 * Math.cos(a)]] : [[x, z]]), drawn: list.map(q => [q.x, q.z, q.crown / 2]), fill: all.filter(q => q.fill).map(q => [q.x, q.z, q.crown / 2]) }));
