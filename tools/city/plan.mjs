// Prepare a complete release from verified previous files and a matrix of changed blocks.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFile, copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { filesOf } from '../../src/blockTextures.js';
import { downloadCity, latestCity } from '../../src/downloadCity.js';
import { BLOCKS } from './blocks.mjs';
import { scan } from './scan.mjs';

// Only geometry and sign builders whose output the scan sees belong here.
// market.js and stadium.js close over shader patches that the scan cannot see.
// Unknown files, shader code, map data, tools and dependencies invalidate every block.
const scanned = new Set(`
  alumni andrewJohnson arcade artMuseum atchley austinPeay ayresHall baker bankOfAmerica
  basketball bijou bliss blount boathouse burwell busstation calhouns candy centralCorner
  centralRow centralWest church claxton claytons clinch convention conventionRoofs
  courtblock courtyard crossover daylight depot duncan eastSummit embassy farragut
  fidelity firstBaptist fort g10 gaySouth gayStair gayUnion gaystreet generalBuilding
  hallDetail heins hesler hillflats historyCenter holston immaculate jacksonRamps
  jacksonSouth jfg kaoDrum kaoWalls kress krutch marketSquare mechanics methodist
  millers neyland northBay northGay plaza portico postOffice radius railwarehouses
  southCentral southCollege stJohns stairSign stateStreet sterchi sterchiCourt
  sullivan sunsphere sunsphereBase sunsphereEntry terminalSigns theatre tickle walnut ywca
`.trim().split(/\s+/).map(name => 'src/' + name + '.js'));

export function sharedKey(entries) {
  const hash = createHash('sha256');
  for (const entry of entries) {
    const path = entry.split('\t')[1];
    if (!scanned.has(path) && path !== 'tools/blocks.json' && path !== 'tools/city/blocks.mjs')
      hash.update(entry + '\0');
  }
  return hash.digest('hex');
}

export function keys(shared, hashes) {
  return Object.fromEntries(BLOCKS.map(block => {
    const hash = hashes[block.id];
    if (!hash) throw new Error('Missing fingerprint for ' + block.id);
    return [block.id, createHash('sha256').update(JSON.stringify([shared, block, hash])).digest('hex')];
  }));
}

export async function reuse(city, inputs, source, from, to) {
  const changed = [];
  await mkdir(to, { recursive: true });
  for (const { id } of BLOCKS) {
    const tile = city.tiles.find(t => t.id === id);
    if (!tile?.parts?.length || !inputs[id] || city.inputs?.[id] !== inputs[id]) {
      changed.push(id);
      continue;
    }
    for (const name of Object.values(filesOf(tile)).flat()) {
      if (!name.startsWith(id + '-') || name.includes('/')) throw new Error('Unexpected asset ' + name);
      await copyFile(join(from, name), join(to, name));
    }
    await writeFile(join(to, id + '.json'), JSON.stringify({ source, tile, input: inputs[id], reusedFrom: city.source }));
  }
  return changed;
}

if (import.meta.main) {
  const entries = execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD', '--', 'src', 'public', 'tools',
    'index.html', 'vite.config.js', 'package.json', 'package-lock.json', '.github/workflows/city.yml'],
    { encoding: 'utf8' }).split('\0');
  const all = BLOCKS.map(b => b.id);
  let ids = all, inputs = {};
  try {
    inputs = keys(sharedKey(entries), await scan());
    if (process.env.FULL_BUILD !== 'true') {
      const previous = await latestCity();
      const city = await downloadCity(previous, 'out/previous', { full: true, surface: true, live: true });
      ids = await reuse(city, inputs, process.env.GITHUB_SHA, 'out/previous', 'out/reused');
    }
  } catch (error) {
    console.warn('Building all blocks because reuse was unavailable:', error);
  }
  console.log('Reusing', all.length - ids.length, 'building', ids);
  await appendFile(process.env.GITHUB_OUTPUT,
    `ids=${JSON.stringify(ids)}\ninputs=${JSON.stringify(inputs)}\nreuse=${ids.length < all.length}\n`);
}
