// Finds holes in the ground.
//   node tools/holes.mjs                        gaps between the ground's triangles. test/holes.test.js runs this too.
//   node tools/holes.mjs --look                 looks at the finished city from eye height, all over the map, and
//                                               lists the holes that test/holes.json lacks
//   node tools/holes.mjs --look 0,-700,96,-600  the same between those west, north, east and south edges
//   node tools/holes.mjs --look --all           lists the known ones too
//   node tools/holes.mjs --look --write         takes the fixed ones out of test/holes.json. New ones stay out of it.
// --look needs Playwright's Chromium. On a Mac it draws on the graphics card, and the whole map takes about half an hour.
// After a change to the check itself, delete test/holes.json first: --write then starts it over.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { clusters, drawnCity, gaps, isKnown, onMap } from './holes.js';

const args = process.argv.slice(2), has = name => args.includes(name), box = args.find(a => /^-?\d+(,-?\d+){3}$/.test(a))?.split(',').map(Number);
const file = new URL('../test/holes.json', import.meta.url), STEP = 8, WHOLE = [-1024, -1024, 1024, 1024];
if (has('--write') && box) { console.error('--write needs the whole map'); process.exit(1); }

if (!has('--look')) {
  const { ground, solid } = await drawnCity(), l = gaps(ground, solid, { inside: onMap });
  for (const { at, high } of l) console.log(`at ${at.join(', ')}, up to ${high} m high`);
  console.log(l.length, l.length === 1 ? 'gap' : 'gaps'); process.exitCode = l.length ? 1 : 0;
} else {
  const { open, listen } = await import('./browser.mjs'), { b, url, close } = await open(+(process.env.PORT || 5398), { gpu: true }), found = []; let eyes = 0;
  const [x0, z0, x1, z1] = box ?? WHOLE;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 200 } }), log = listen(p);
    await p.goto(`${url}?q=low&view=0,60,0,10,50,10`); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 600000 });
    for (let z = z0; z < z1; z += STEP) {
      const row = await p.evaluate(async ([box, step]) => (await import('/tools/holesView.js')).look(window, box, step), [[x0, z, x1, Math.min(z + STEP, z1)], STEP]);
      eyes += row.eyes; found.push(...row.found); if (process.stderr.isTTY) process.stderr.write(`\r${Math.round((z + STEP - z0) / (z1 - z0) * 100)}% `);
    }
    if (log.length) { console.error(log.join('\n')); process.exitCode = 1; }
  } finally { await close(); }
  const known = existsSync(file) ? JSON.parse(readFileSync(file)) : null, made = known ? found.filter(f => !isKnown(f.at, known)) : found;
  const show = l => { for (const c of clusters(l)) console.log(`at ${c.at.join(', ')}  seen from ${c.views} ${c.views === 1 ? 'view' : 'views'}, best ${c.from.join(', ')}, ${c.deep} m deep`); };
  if (has('--write')) {
    const l = known ? known.filter(k => found.some(f => isKnown(f.at, [k]))) : clusters(found, 8).map(c => c.at.map(Math.round));
    writeFileSync(file, '[\n' + l.map(k => JSON.stringify(k)).join(',\n') + '\n]\n'); console.log(known ? `${known.length} known before,` : 'started over,', l.length, 'now');
  }
  show(has('--all') ? found : known || !has('--write') ? made : []);
  const n = clusters(made).length; console.log(`looked from ${eyes} places,`, n, known ? 'new' : 'in all'); if (n && (known || !has('--write'))) process.exitCode = 1;
}
