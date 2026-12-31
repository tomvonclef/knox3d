// Exports blocks and converts them for streaming, into out/city/: npm run city -- c2 b3 ... | all
// npm run city -- shaders writes only the shaders that paint them up close, which all blocks share. all writes them too.
// Then npm run city:pack puts all of them into the archives that games download. Linux x64.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { translate } from '../surfaces.mjs';
import { BLOCKS } from './blocks.mjs';
import { convertBlock } from './convert.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ROOT = resolve(HERE, '../..');
const OUT = join(ROOT, 'out/city'), PROGRAMS = join(ROOT, 'out/programs');

// Runs a program with its output on show
function run(program, args) {
  return new Promise((done, fail) => {
    spawn(program, args, { cwd: ROOT, stdio: 'inherit' }).on('error', fail)
      .on('exit', code => (code ? fail(new Error(`${program} ${args[0]} stopped with code ${code}`)) : done()));
  });
}

// Every block records the version that it came from, and the packer refuses to mix them.
function version() {
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  return git('rev-parse', 'HEAD') + (git('status', '--porcelain') ? '+changes' : '');
}

async function installPrograms() {
  const sum = createHash('sha256'), stamp = join(PROGRAMS, 'version');
  for (const file of ['install-tools.sh', 'street-detail.patch']) sum.update(readFileSync(join(HERE, file)));
  const wanted = sum.digest('hex');
  if (!existsSync(stamp) || readFileSync(stamp, 'utf8') !== wanted) {
    await run('bash', [join(HERE, 'install-tools.sh'), PROGRAMS]);
    await writeFile(stamp, wanted);
  }
  return { mesh: join(PROGRAMS, 'convert'), ktx: join(PROGRAMS, 'ktx/bin/ktx'), naga: join(PROGRAMS, 'naga/bin/naga') };
}

// density and ground are left to the exporter where a block doesn't set them. Road paint becomes shapes, which stay sharp up close,
// and walls and patterns say how they are drawn, so that games can draw them too.
export const exportArguments = ({ name, box, density, ground, blank }) => [
  name, box.join(), ...Object.entries({ density, ground }).flatMap(([key, value]) => (value ? [`--${key}`, String(value)] : [])), '--marks', '--live',
  ...(blank ? ['--blank', blank.join()] : []),
];

async function build(block, tools, source) {
  const { id, name } = block, exports = join(OUT, 'exports'), dir = join(OUT, 'blocks');
  await run('node', ['tools/export.mjs', ...exportArguments(block), '--out', exports]);
  await mkdir(dir, { recursive: true });
  for (const old of await readdir(dir)) if (old === `${id}.json` || old.startsWith(`${id}-`)) await rm(join(dir, old));
  const tile = await convertBlock({ ...block, input: join(exports, `${name}.glb`), dir, tools });
  if (block.blank) tile.blank = block.blank; // so that a game knows that it can hang its own
  await writeFile(join(dir, `${id}.json`), JSON.stringify({ source, tile }));
  await rm(join(exports, `${name}.glb`));
  console.log(`${id}: ${tile.parts.length} parts`);
}

async function writeShaders({ naga }) {
  const dir = join(OUT, 'blocks');
  await mkdir(dir, { recursive: true });
  for (const [name, wgsl] of Object.entries(translate(naga))) await writeFile(join(dir, `${name}.wgsl`), wgsl);
}

if (import.meta.main) {
  const asked = process.argv.slice(2), known = BLOCKS.map(({ id }) => id);
  if (asked[0] === 'programs') await installPrograms();
  else if (asked[0] === 'shaders') await writeShaders(await installPrograms());
  else {
    const ids = asked[0] === 'all' ? known : asked, unknown = ids.filter(id => !known.includes(id));
    if (!ids.length || unknown.length) throw new Error(`Blocks are ${known.join(' ')}, or all. shaders and programs make only those`);
    const tools = await installPrograms(), source = version();
    if (asked[0] === 'all') await writeShaders(tools);
    for (const id of ids) await build(BLOCKS.find(block => block.id === id), tools, source);
  }
}
