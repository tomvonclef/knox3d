// Keep these disposable WebGPU previews separate from the full-size exports.
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshGPUInstancing } from '@gltf-transform/extensions';
import sharp from 'sharp';
import { mkdir, rename, stat } from 'node:fs/promises';
import blocks from '../../tools/blocks.json' with { type: 'json' };

// Lite removes a scene mesh at a time. Keep each repeated tree or shrub
// prototype in one mesh so crossing a seam doesn't retire hundreds at once.
function instanceTrees(doc) {
  const root = doc.getRoot();
  for (const parent of root.listNodes().filter(n => n.getName() === 'trees')) {
    const leaves = parent.listChildren().filter(n => n.getMesh() && !n.listChildren().length);
    for (const [mesh, copies] of Map.groupBy(leaves, n => n.getMesh())) {
      if (copies.length < 2) continue;
      const instances = doc.createExtension(EXTMeshGPUInstancing).setRequired(true).createInstancedMesh();
      function attribute(name, type, read) {
        const values = new Float32Array(copies.flatMap(read));
        instances.setAttribute(name, doc.createAccessor().setType(type).setArray(values).setBuffer(root.listBuffers()[0]));
      }
      attribute('TRANSLATION', 'VEC3', n => n.getTranslation());
      attribute('ROTATION', 'VEC4', n => n.getRotation());
      attribute('SCALE', 'VEC3', n => n.getScale());
      parent.addChild(doc.createNode(mesh.getName()).setMesh(mesh).setExtension('EXT_mesh_gpu_instancing', instances));
      for (const copy of copies) copy.dispose();
    }
  }
}

const io = new NodeIO().registerExtensions([EXTMeshGPUInstancing]);
const folder = 'out/block-streaming';
await mkdir(folder, { recursive: true });
const modified = async file => (await stat(file).catch(() => null))?.mtimeMs ?? 0;
for (const { name } of blocks) {
  const source = `scenes/${name}.glb`, target = `${folder}/${name}.glb`;
  if (await modified(target) > Math.max(await modified(source), await modified(import.meta.filename))) continue;
  console.log('Preparing', name);
  const doc = await io.read(source);
  instanceTrees(doc);
  for (const texture of doc.getRoot().listTextures()) {
    const [width, height] = texture.getSize();
    if (Math.max(width, height) > 1024) {
      texture.setImage(await sharp(texture.getImage()).resize(1024, 1024, { fit: 'inside' }).toBuffer());
    }
  }
  await io.write(target + '.tmp.glb', doc);
  await rename(target + '.tmp.glb', target);
}
