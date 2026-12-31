// Lists the flat roofs of landmarks beside their colors in the October 2025
// aerial, the furthest off first. test/roofs.test.js fails when one is off
// without a reason.
//   node tools/roofs.mjs          only those that are off
//   node tools/roofs.mjs --all    every one
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { landmarkMeshes } from './level.js';
import { flatRoofs, offTone } from './roofs.js';

const rows = flatRoofs((await landmarkMeshes()).meshes, await loadWorld(read)).map(r => ({ ...r, off: offTone(r.drawn, r.sampled) }));
for (const r of rows.filter(r => r.off || process.argv[2] === '--all').sort((a, b) => Math.abs(b.off) - Math.abs(a.off)))
  console.log(`${r.off > 0 ? 'too light' : r.off < 0 ? 'too dark' : 'in range'} ${r.off}: part ${r.part}, seed ${r.seed}, at ${r.x}, ${r.z}, ${r.area} m\u00b2, ${r.mesh}, drawn ${r.drawn}, aerial ${r.sampled}`);
console.log(rows.filter(r => r.off).length, 'of', rows.length, 'off');
