// Usage: node tools/photo.mjs out/prefix_ 1200x800 "x,y,z,tx,ty,tz[@tod[@fov[@roll]]]" ...
// Renders browser views of the city from map coordinates.
// Optional parameters: tod (0 midday to 4 sunrise), fov (vertical degrees, default 55),
// and roll (degrees about the local Z axis).
import { mkdirSync } from 'node:fs'; import { dirname, resolve } from 'node:path'; import { open, listen } from './browser.mjs';
const [out, size, ...views] = process.argv.slice(2), [width, height] = (size || '').split('x').map(Number);
if (!out || !(width > 0) || !(height > 0) || !views.length) { console.error('Usage: node tools/photo.mjs out/prefix_ 1200x800 "x,y,z,tx,ty,tz[@tod[@fov[@roll]]]" ...'); process.exit(1); }
mkdirSync(dirname(resolve(out)), { recursive: true }); const { b, url, close } = await open(+(process.env.PORT || 5397));
try { const p = await b.newPage({ viewport: { width, height } }), log = listen(p); await p.goto(`${url}?cars&q=${process.env.Q || 'high'}&view=${views[0].split('@')[0]}`); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
  for (let i = 0; i < views.length; i++) { const [v, t, f, roll] = views[i].split('@'); console.log(i, ...await p.evaluate(([v, t, f, roll]) => { V.cam.fov = f; V.cam.updateProjectionMatrix(); return go(v, t, roll); }, [v, +(t || 0), +(f || 55), +(roll || 0)])); await p.screenshot({ timeout: 150000, path: `${out}${i}.png` }); }
  if (log.length) { console.error(log.join('\n')); process.exitCode = 1; } else console.log('no errors or warnings'); } finally { await close(); }
