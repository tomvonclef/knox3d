// node tools/fit-camera.mjs matches.json > /tmp/fit.json
import { readFileSync } from 'node:fs';
import { parseInput, fitCamera } from './cameraFit.js';

async function resolvePoints(input) {
  const { open, listen } = await import('./browser.mjs');
  const { b, url, close } = await open(+(process.env.PORT || 5396));
  const [width, height] = input.size;
  try {
    const page = await b.newPage({ viewport: { width, height } }), log = listen(page);
    await page.goto(url + '?cars&q=' + (process.env.Q || 'high') + '&view=' + input.view);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
    const points = await page.evaluate(async args => {
      const { pickPoints } = await import('/tools/cameraFit.js');
      V.cam.fov = args.fov;
      V.cam.updateProjectionMatrix();
      go(args.view, args.time, args.roll);
      return pickPoints(V.scene, V.cam, args);
    }, input);
    if (log.length) console.error(log.join('\n'));
    return points;
  } finally { await close(); }
}

try {
  if (process.argv.length !== 3) throw Error('Usage: node tools/fit-camera.mjs matches.json');
  const input = parseInput(JSON.parse(readFileSync(process.argv[2], 'utf8')));
  if (input.points.some(p => !p.world)) input.points = await resolvePoints(input);
  console.log(JSON.stringify(fitCamera(input), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
