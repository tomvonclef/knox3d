// node tools/export.mjs market-square 0,-384,256,-128 [--density 16] [--sheet 4096] [--ground 4096] [--out scenes] [--cars] [--marks] [--live] [--blank neyland_pilot]
// node tools/export.mjs c2 b3 ... | all : blocks listed in tools/blocks.json, with the settings given there
// Builds the city in a headless browser, bakes one block at a time, and writes <name>.glb.
import { mkdirSync, readFileSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { parseArgs } from 'node:util'; import { saveGlb } from './save-glb.mjs'; import { open, listen, ROOT } from './browser.mjs'; import { BLANKABLE } from '../src/neylandField.js';
const BOX = /^-?\d+(,-?\d+){3}$/, argv = process.argv.slice(2);
const { values: opt, positionals: names } = parseArgs({
  // A box whose west edge is negative would read as an option, so boxes go after the --
  args: [...argv.filter(a => !BOX.test(a)), '--', ...argv.filter(a => BOX.test(a))],
  allowPositionals: true,
  options: {
    density: { type: 'string' }, sheet: { type: 'string' }, ground: { type: 'string' },
    out: { type: 'string' }, port: { type: 'string' }, cars: { type: 'boolean', default: false }, marks: { type: 'boolean', default: false }, live: { type: 'boolean', default: false }, blank: { type: 'string' },
  },
});
const out = resolve(opt.out || join(ROOT, 'scenes')), port = +(opt.port || 5399);
const LIST = JSON.parse(readFileSync(join(ROOT, 'tools/blocks.json'))), jobs = BOX.test(names[1] || '') ? [{ name: names[0], box: names[1].split(',').map(Number) }] : names[0] === 'all' ? LIST : names.map(n => LIST.find(b => b.id === n));
if (!jobs.length || jobs.some(j => !j || !/^[\w-]+$/.test(j.name))) { console.log('Usage: node tools/export.mjs <name> <west>,<north>,<east>,<south> [--density 16] [--sheet 4096] [--ground 4096] [--out scenes] [--cars] [--marks] [--live] [--blank neyland_pilot]\n   or: node tools/export.mjs all | <id> ...   ids: ' + LIST.map(b => b.id).join(' ')); process.exit(1); } mkdirSync(out, { recursive: true });
const unknown = opt.blank?.split(',').filter(mark => !BLANKABLE.includes(mark)); if (unknown?.length) { console.log(`Can't leave ${unknown.join()} blank. Known: ${BLANKABLE.join()}`); process.exit(1); }
const save = { name: 'save', configureServer(s) { s.middlewares.use('/__save', saveGlb(out, jobs)); } };
const { b, url, close } = await open(port, { plugins: [save] }); let code = 0;
for (const job of jobs) {
 let p;
 try {
  p = await b.newPage({ viewport: { width: 64, height: 64 } }); const log = listen(p), t0 = Date.now(); await p.goto(url + '?view=78,62,-196,78,52,-250&q=high' + (opt.blank ? '&blank=' + opt.blank : '')); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 }); console.log('city built', ((Date.now() - t0) / 1000).toFixed(1), 's');
  const rep = await p.evaluate(async o => { const { bakeTile } = await import('/tools/bake.js'); const t = performance.now(), { blob, rep } = await bakeTile(o); const response = await fetch('/__save?f=' + o.name + '.glb', { method: 'POST', body: blob }); if (!response.ok) throw new Error('Save failed with HTTP ' + response.status + ' ' + await response.text()); rep.seconds = Math.round((performance.now() - t) / 1000); return rep; }, { name: job.name, box: job.box, cars: opt.cars, marks: opt.marks, live: opt.live, density: +(opt.density || job.density || 16), sheet: +(opt.sheet || 4096), ground: +(opt.ground || job.ground || 4096), origin: { crs: 'EPSG:26917', easting: 236623, northing: 3983755, elevation: 247.72 } });
  if (jobs.length < 2) console.log(JSON.stringify(rep, null, 1)); else console.log(job.name, (rep.bytes / 1e6).toFixed(1), 'MB,', rep.triangles, 'triangles,', rep.trees || 0, 'trees,', rep.cars || 0, 'cars,', rep.deckPaintTriangles, 'deck paint triangles,', rep.sheets, 'sheets,', rep.seconds, 's'); if (log.length) console.log(log.join('\n'));
 } catch (e) { console.log(job.name, String(e.stack || e).slice(0, 1500)); code = 1; }
 finally { await p?.close(); }
}
await close(); process.exit(code);
