// Lists places where two faces of different colors are level with each other,
// so that they flicker. Fix one by moving a face 2 cm.
//   node tools/level.mjs             how many there are on each landmark
//   node tools/level.mjs NAME        where they are on one, largest first
//   node tools/level.mjs --new       only those that test/level.json lacks
//   node tools/level.mjs --write     rewrite test/level.json after fixing some
import { readFileSync, writeFileSync } from 'node:fs';
import { fresh, landmarkMeshes, level, pairOf } from './level.js';

const arg = process.argv[2], file = new URL('../test/level.json', import.meta.url), { meshes, ground } = await landmarkMeshes(), spots = level(meshes, { below: ground });
const show = l => { for (const s of l) console.log(`${s.area.toFixed(2)} m\u00b2 at ${s.at.join(', ')}, facing ${s.n.join(', ')}  ${pairOf(s)}`); };
if (arg === '--write') {
  const all = {}; for (const s of spots) (all[pairOf(s)] ??= []).push(...s.at.map(v => Math.round(v * 10)));
  writeFileSync(file, '{\n' + Object.keys(all).sort().map(k => `${JSON.stringify(k)}: ${JSON.stringify(all[k])}`).join(',\n') + '\n}\n'); console.log(spots.length, 'spots written');
} else if (arg === '--new') { const l = fresh(spots, JSON.parse(readFileSync(file))); show(l); console.log(l.length, 'new'); }
else if (arg) { const l = spots.filter(s => pairOf(s).split(' and ').includes(arg)); show(l); console.log(l.length, 'on', arg); }
else { const n = {}; for (const s of spots) { const q = n[pairOf(s)] ??= [0, 0]; q[0]++; q[1] += s.area; } for (const [k, [c, a]] of Object.entries(n).sort((p, q) => q[1][1] - p[1][1])) console.log(`${String(c).padStart(5)} ${a.toFixed(2).padStart(8)} m\u00b2  ${k}`); console.log(spots.length, 'in all'); }
