// Usage: node tools/photo.mjs [--depth] out/prefix_ 1200x800 "x,y,z,tx,ty,tz[@tod[@fov[@roll[@overcast[@exposure[@season]]]]]]" ...
// Renders browser views of the city from map coordinates.
// Optional parameters: tod (0 midday to 4 sunrise), fov (vertical degrees, default 55),
// and roll (degrees about the local Z axis). overcast runs from 0 to 1,
// exposure multiplies the brightness, and season is spring, summer, autumn
// or winter.
import { mkdirSync, writeFileSync } from 'node:fs'; import { dirname, resolve } from 'node:path'; import { open, listen } from './browser.mjs';
const args = process.argv.slice(2), depth = args[0] === '--depth';
if (depth) args.shift();
const [out, size, ...views] = args, [width, height] = (size || '').split('x').map(Number);
if (!out || !(width > 0) || !(height > 0) || !views.length) { console.error('Usage: node tools/photo.mjs [--depth] out/prefix_ 1200x800 "x,y,z,tx,ty,tz[@tod[@fov[@roll[@overcast[@exposure[@season]]]]]]" ...'); process.exit(1); }
mkdirSync(dirname(resolve(out)), { recursive: true }); const { b, url, close } = await open(+(process.env.PORT || 5397));
try { const p = await b.newPage({ viewport: { width, height } }), log = listen(p); await p.goto(`${url}?cars&q=${process.env.Q || 'high'}&view=${views[0].split('@')[0]}`); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
  for (const [i, camera] of views.entries()) {
    const [v,t,f,roll,overcast,exposure,season] = camera.split('@'), file = out + i;
    console.log(i, ...await p.evaluate(([v,t,f,roll,...light]) => {
      V.cam.fov = f;
      V.cam.updateProjectionMatrix();
      return go(v,t,roll,...light);
    }, [v, +(t || 0), +(f || 55), +(roll || 0), +(overcast || 0), +(exposure || 1), season || 'summer']));
    await p.screenshot({timeout: 150000, path: file + '.png'});
    if (depth) {
      const capture = await p.evaluate(async () => (await import('/tools/cameraDepth.js')).cameraDepth(V));
      if (width !== capture.width || height !== capture.height) throw Error('Use native resolution for depth capture');
      writeFileSync(file + '.depth', Buffer.from(capture.base64, 'base64'));
      writeFileSync(file + '.camera.json', JSON.stringify({camera, size: [width,height]}) + '\n');
    }
  }
  if (log.length) { console.error(log.join('\n')); process.exitCode = 1; } else console.log('no errors or warnings'); } finally { await close(); }
