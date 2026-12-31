// node tools/bake-check.mjs c0 b0 ... | all [--json out.json] [--gpu]
// Bakes blocks and compares every landmark's colors by day and its light at night with the city that the viewer draws.
// Fails if a landmark's own light has gone missing, landed in the wrong place, or taken the wrong strength or color.
import { writeFileSync } from 'node:fs'; import { parseArgs } from 'node:util';
import { BLOCKS } from './city/blocks.mjs'; import { listen, open } from './browser.mjs';

const { values: { json, gpu, port }, positionals: ids } = parseArgs({ allowPositionals: true, options: { json: { type: 'string' }, gpu: { type: 'boolean', default: false }, port: { type: 'string', default: '5398' } } });
const jobs = ids[0] === 'all' ? BLOCKS : ids.map(id => BLOCKS.find(b => b.id === id));
if (!jobs.length || jobs.includes(undefined)) { console.log('Usage: node tools/bake-check.mjs <id> ... | all [--json out.json] [--gpu]\n   ids: ' + BLOCKS.map(b => b.id).join(' ')); process.exit(1); }

const { b, url, close } = await open(+port, { gpu }), all = {}, PAGES = 8; // blocks to a page before a fresh one frees its memory
let page, used = 0, code = 0;
try {
  for (const { id, name, box, density = 16, ground = 4096 } of jobs) {
    if (!page || used++ === PAGES) {
      await page?.close(); used = 1; page = await b.newPage({ viewport: { width: 64, height: 64 } });
      page.on('pageerror', e => console.log(e.message)); await page.goto(url + '?view=78,62,-196,78,52,-250&q=high');
      await page.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
    }
    const log = listen(page), { rows, faults, seconds } = await page.evaluate(async options => {
      const { bakeTile } = await import('/tools/bake.js'), { compareBlock, faultsIn } = await import('/tools/bakeCheck.js'), start = performance.now();
      const { blob } = await bakeTile(options), seconds = (performance.now() - start) / 1000, rows = await compareBlock(blob);
      return { rows, faults: faultsIn(rows), seconds };
    }, { name, box, density, ground, sheet: 4096, marks: true });
    all[id] = rows;
    console.log(`${id}: ${rows.length} landmarks, baked in ${seconds.toFixed(1)} s, ${faults.length} at fault`);
    for (const { name, at, city, block, off } of faults) { code = 1; console.log(`  ${name} at ${at.join()}: light ${city.toFixed(3)} in the city, ${block.toFixed(3)} in the block, ${off.toFixed(3)} apart`); }
    if (log.length) console.log(log.join('\n')); page.removeAllListeners('console');
  }
} catch (e) { console.log(String(e.stack || e).slice(0, 1500)); code = 1; }
if (json) writeFileSync(json, JSON.stringify(all));
await close(); process.exit(code);
