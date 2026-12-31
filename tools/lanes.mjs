// Lists the lamps, signals, signs, meters, hydrants, benches, bins, poles
// and trees that stand in a traffic lane.
//   node tools/lanes.mjs           all of them, with the reason for the accepted ones
//   node tools/lanes.mjs --new     only those that test/lanes.json lacks
//   node tools/lanes.mjs --write   take the ones that are gone out of test/lanes.json
// Add an entry by hand, under the reason it can stay.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { inLanes, unlisted } from './lanes.js';

const file = new URL('../test/lanes.json', import.meta.url), accepted = JSON.parse(readFileSync(file));
const W = await loadWorld(read);
const kerb = await sharp(Buffer.from(await read('data/kerb.webp'))).greyscale().raw().toBuffer();
const found = inLanes(W, kerb), fresh = unlisted(found, accepted);
const show = ({ kind, x, z, on }) => console.log(`${kind} at ${x}, ${z} on ${on === 'deck' ? 'a bridge' : 'a road'}`);
if (process.argv[2] === '--write') {
  const rows = l => l.map((r, i) => (i % 4 ? ' ' : '\n  ') + JSON.stringify(r).replaceAll(',', ', ')).join(',');
  const left = Object.entries(accepted).map(([reason, list]) => [reason,
    list.filter(([kind, x, z]) => found.some(o => o.kind === kind && Math.hypot(o.x - x, o.z - z) < .06))]);
  writeFileSync(file, '{\n' + left.filter(([, l]) => l.length).map(([k, l]) => `${JSON.stringify(k)}: [${rows(l)}\n]`).join(',\n') + '\n}\n');
} else if (process.argv[2] !== '--new') for (const [reason, list] of Object.entries(accepted)) {
  console.log(`${reason} (${list.length})`);
  for (const [kind, x, z] of list) console.log(`  ${kind} at ${x}, ${z}`);
}
fresh.forEach(show);
console.log(fresh.length, 'new');
process.exitCode = fresh.length ? 1 : 0;
