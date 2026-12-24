// A lettered sign keeps its own picture in a GLB export. Draw at native aspect,
// with the same background on the face as on the board behind it.
import * as T from 'three';
import { patch } from './common.js';

export function paintSign(w, h, background, draw, glow) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const p = c.getContext('2d');
  p.fillStyle = background; p.fillRect(0, 0, w, h);
  p.textAlign = 'center'; p.textBaseline = 'middle';
  draw(p);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const emission = typeof glow === 'string' ? glow : 'totalEmissiveRadiance += diffuseColor.rgb * uNight * ' + glow.toFixed(2) + ';';
  const material = patch(new T.MeshStandardMaterial({ map, roughness: .54 }), {
    key: 'painted-sign-' + emission, f: { emissivemap_fragment: emission }
  });
  material.userData.paintedSign = true;
  return material;
}

// Both directions share the same lettering on a blade. Skip the draw call
// for the back face of each flat sign. Curved signs, e.g. Truist, need both
// ends considered. Layers keep these camera choices out of the GLB export.
export function flatSignViews(scene) {
  const faces = [];
  scene.traverse(mesh => {
    if (!mesh.material?.userData?.paintedSign || mesh.material.side !== T.FrontSide) return;
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    if (g.boundingBox.min.z !== 0 || g.boundingBox.max.z !== 0) return;
    mesh.updateWorldMatrix(true, false);
    const normal = new T.Vector3(0, 0, 1).transformDirection(mesh.matrixWorld);
    faces.push({ mesh, normal, offset: normal.dot(new T.Vector3().setFromMatrixPosition(mesh.matrixWorld)) });
  });
  return eye => {
    for (const { mesh, normal, offset } of faces) {
      if (normal.dot(eye) >= offset) mesh.layers.enable(0);
      else mesh.layers.disable(0);
    }
  };
}
