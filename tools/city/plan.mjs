// Plans a city build in two steps, for .github/workflows/city.yml:
// node tools/city/plan.mjs start  lists every block at once if something that they share has changed since the latest release
// node tools/city/plan.mjs        scans the blocks, and unless they are all being built, copies the unchanged ones from that release
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFile, copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { filesOf } from '../../src/blockTextures.js';
import { downloadCity, latestCity } from '../../src/downloadCity.js';
import { BLOCKS } from './blocks.mjs';

// Only geometry and sign builders whose output the scan sees belong here.
// It sees their shader code, but not what its uniforms hold.
// Unknown files, shader code, map data, tools and dependencies invalidate every block.
export const scanned = new Set(`
  alumni andrewJohnson arcade artMuseum atchley austinPeay ayresHall baker bankOfAmerica
  basketball bijou bliss blount boathouse burwell busstation calhouns candy centralCorner
  centralRow centralWest church claxton claytons clinch convention conventionRoofs
  courtblock courtyard crossover daylight depot duncan eastSummit embassy farragut farragutRoof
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

// The few slowest (c2 takes twice as long as most), then the large ones, so that the last jobs to start are short
const slowest = ['c2', 'b0', 'a6'];
export function slowestFirst(ids) {
  const size = Object.fromEntries(BLOCKS.map(({ id, box }) => [id, box[2] - box[0]]));
  const rank = id => (slowest.includes(id) ? slowest.indexOf(id) : slowest.length);
  return ids.toSorted((a, b) => rank(a) - rank(b) || size[b] - size[a]);
}

// Without a matching key, no block can be reused. Releases from before the key was kept have none.
export const mustRebuild = (city, shared) => !shared || city?.shared !== shared;

async function latestRelease() {
  const url = 'https://github.com/tomvonclef/knox3d/releases/latest/download/city.json';
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

const all = BLOCKS.map(b => b.id), output = text => appendFile(process.env.GITHUB_OUTPUT, text);

// Needs no npm packages
async function start(shared) {
  const city = process.env.FULL_BUILD === 'true' ? null : await latestRelease().catch(error => console.warn('No latest release to compare with:', error));
  const rebuild = mustRebuild(city, shared);
  console.log(rebuild ? 'Building every block' : 'The scan will say which blocks changed');
  await output(`shared=${shared}\nrebuild=${rebuild}\nids=${JSON.stringify(rebuild ? slowestFirst(all) : [])}\n`);
}

async function plan(shared) {
  const { scan } = await import('./scan.mjs');
  const inputs = keys(shared, await scan());
  let ids = all;
  if (process.env.REBUILD !== 'true') {
    try {
      const city = await downloadCity(await latestCity(), 'out/previous', { full: true, surface: true, live: true });
      ids = await reuse(city, inputs, process.env.GITHUB_SHA, 'out/previous', 'out/reused');
    } catch (error) {
      console.warn('Building all blocks because reuse was unavailable:', error);
    }
  }
  console.log('Reusing', all.length - ids.length, 'building', ids);
  await output(`ids=${JSON.stringify(slowestFirst(ids))}\ninputs=${JSON.stringify(inputs)}\nreuse=${ids.length < all.length}\n`);
}

if (import.meta.main) {
  const entries = execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD', '--', 'src', 'public', 'tools',
    'index.html', 'vite.config.js', 'package.json', 'package-lock.json', '.github/workflows/city.yml'],
    { encoding: 'utf8' }).split('\0');
  await (process.argv[2] === 'start' ? start : plan)(sharedKey(entries));
}
