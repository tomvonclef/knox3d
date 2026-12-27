// node tools/check.mjs scenes/market-square.glb out/prefix_ "x,y,z,tx,ty,tz[,fov][@night]" ... : pictures of an exported block in stock three.js, in map coordinates
import { mkdirSync, writeFileSync } from 'node:fs'; import { dirname, join, resolve, basename } from 'node:path'; import { open, listen } from './browser.mjs';
const [file, out, ...views] = process.argv.slice(2);
if (!file || !out || !views.length) { console.error('Usage: node tools/check.mjs scenes/market-square.glb out/prefix_ "x,y,z,tx,ty,tz[,fov][@night]" ...'); process.exit(1); }
const dir = dirname(resolve(file)); mkdirSync(dirname(resolve(out)), { recursive: true }); const { b, url, close } = await open(5398, { allow: [dir] });
try { const p = await b.newPage({ viewport: { width: 1280, height: 800 } }), log = listen(p); await p.route('**/blank', r => r.fulfill({ contentType: 'text/html', body: '<canvas id=c width=1280 height=800></canvas>' })); await p.goto(url + 'blank');
  console.log(JSON.stringify(await p.evaluate(async u => { const { open } = await import('/tools/view.js'); window.K = await open(u, document.getElementById('c'), 1280, 800); return K.info; }, '/@fs' + join(dir, basename(file)))));
  for (let i = 0; i < views.length; i++) { const [v, n] = views[i].split('@'), d = await p.evaluate(([v, n]) => K.shot(v, n), [v.split(',').map(Number), !!n]); writeFileSync(`${out}${i}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  if (log.length) { console.error(log.join('\n')); process.exitCode = 1; } else console.log('no errors or warnings'); } finally { await close(); }
