// Keep these disposable WebGPU previews separate from the full-size exports.
import { NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
import { mkdir, rename, stat } from 'node:fs/promises';
import blocks from '../../tools/blocks.json' with { type: 'json' };

const io = new NodeIO();
const folder = 'out/block-streaming';
await mkdir(folder, { recursive: true });
const modified = async file => (await stat(file).catch(() => null))?.mtimeMs ?? 0;
for (const { name } of blocks) {
  const source = `scenes/${name}.glb`, target = `${folder}/${name}.glb`;
  if (await modified(target) > Math.max(await modified(source), await modified(import.meta.filename))) continue;
  console.log('Preparing', name);
  const doc = await io.read(source);
  for (const texture of doc.getRoot().listTextures()) {
    const [width, height] = texture.getSize();
    if (Math.max(width, height) > 1024) {
      texture.setImage(await sharp(texture.getImage()).resize(1024, 1024, { fit: 'inside' }).toBuffer());
    }
  }
  await io.write(target + '.tmp.glb', doc);
  await rename(target + '.tmp.glb', target);
}
