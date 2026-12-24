// Run the exact random sample printed by spot.mjs. No history is written.
import { mkdir, writeFile } from 'node:fs/promises';
import { open, listen } from './browser.mjs';

import { pathToFileURL } from 'node:url';
import { sourceLinks, photoLeads } from './spotSources.js';

export async function inspect(out, centre, camera, reverse, place = 'Knoxville', aspect = '3:2') {
  const at = centre?.split(',').map(Number);
  if (!out || !camera || at?.length !== 2 || !at.every(Number.isFinite)) {
    throw Error('Usage: node tools/inspect.mjs directory x,z camera [reverse]');
  }
  const [x,z] = at;
  const [pose, ...settings] = camera.split('@');
  const eye = pose.split(',').map(Number);
  const dx = eye[3]-eye[0], dz = eye[5]-eye[2], len = Math.hypot(dx,dz) || 1;
  const views = { forward: camera };
  for (const side of [-1,1]) {
    const shifted = eye.map((v,i) => v + side * .6 * [-dz,0,dx][i%3] / len);
    views[side < 0 ? 'left' : 'right'] = [shifted.join(','),...settings].join('@');
  }
  if (reverse) views.reverse = reverse;
  await mkdir(out, { recursive: true });
  const links = sourceLinks(at,place);
  const candidates = await photoLeads(links);
  await writeFile(out+'/references.json', JSON.stringify({place,at,links,candidates},null,2));
  const [w,h] = aspect.split(':').map(Number);
  if (![w,h].every(n=>Number.isFinite(n) && n > 0)) throw Error('Invalid aspect ratio');
  const scale = 480 / Math.max(w,h);
  const quality = process.env.Q || 'low';
  const { b, url, close } = await open(Number(process.env.PORT || 5396));
  try {
    const page = await b.newPage({ viewport: { width: Math.round(w*scale), height: Math.round(h*scale) } });
    const log = listen(page);
    await page.goto(url + '?cars&q=' + quality + '&view=' + encodeURIComponent(pose));
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
    const geometry = await page.evaluate(async at => {
      const { auditMeshes, classifyContact } = await import('/tools/spotAudit.js');
      const result = auditMeshes([city.scene,land.g],W.ground,at);
      classifyContact(result.walls,W.city);
      return result;
    }, at);
    await writeFile(out+'/geometry.json', JSON.stringify(geometry,null,2));
    console.log('Triangles',geometry.triangles,'nonfinite',geometry.nonfinite,'collapsed',geometry.collapsed,
      'wall checks',geometry.walls.length,'grade flags',geometry.walls.filter(w=>w.review).length);
    const y = await page.evaluate(([x,z]) => W.groundAt(x,z), at);
    views.overhead = [x,y+150,z,x,y,z-1].join(',')+'@.25@55';
    const results = {};
    for (const [name, spec] of Object.entries(views)) {
      const { images, ...data } = await page.evaluate(async spec => {
        const { changes } = await import('/tools/spotAudit.js');
        const [pose,time,fov,roll] = spec.split('@');
        V.cam.fov = +(fov || 55);
        V.cam.updateProjectionMatrix();
        const s = V.scene, before = s.onBeforeRender, after = s.onAfterRender;
        const canvas = V.r.domElement, {width,height} = canvas;
        const copy = new OffscreenCanvas(width,height).getContext('2d', { willReadFrequently: true });
        function shoot() {
          const counts = go(pose,+(time || 0),+(roll || 0));
          copy.drawImage(canvas,0,0);
          return { counts, pixels: copy.getImageData(0,0,width,height).data, png: canvas.toDataURL() };
        }
        try {
          const normal = shoot();
          s.onBeforeRender = s.onAfterRender = () => {};
          const reference = shoot();
          return { camera:spec, width,height, normal:normal.counts, reference:reference.counts,
            ...changes(normal.pixels,reference.pixels,width,height), images:[normal.png,reference.png] };
        } finally { s.onBeforeRender = before; s.onAfterRender = after; }
      }, spec);
      for (const [i,png] of images.entries()) await writeFile(out+'/'+name+(i?'-reference':'')+'.png',Buffer.from(png.split(',')[1],'base64'));
      results[name] = data;
      console.log(name, data.changed, 'changed pixels, largest cluster', data.largest, data.review ? 'REVIEW' : '');
    }
    await writeFile(out+'/visibility.json', JSON.stringify({ at, quality, results, log },null,2));
    if (log.length || geometry.nonfinite) { console.error(log); process.exitCode = 1; }
  } finally { await close(); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await inspect(...process.argv.slice(2));
