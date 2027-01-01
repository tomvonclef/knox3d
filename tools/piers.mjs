// Lists the bridge piers and other supports that stand in a street, on a
// railroad track or on a service road. --new lists only those that test/piers.json
// lacks.
//   node tools/piers.mjs [--new]
import { readFileSync } from 'node:fs';
import { drawnCity } from './holes.js';
import { inTheWay, isKnown } from './piers.js';

const known = Object.values(JSON.parse(readFileSync(new URL('../test/piers.json', import.meta.url)))).flat();
const found = inTheWay(await drawnCity()).filter(p => !process.argv.includes('--new') || !isKnown(p, known));
for (const { on, x, z, inside } of found) console.log(`${on}  ${x.toFixed(1)}, ${z.toFixed(1)}  ${inside.toFixed(1)} m inside`);
console.log(found.length, found.length === 1 ? 'support' : 'supports');
