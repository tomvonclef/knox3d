// A lettered sign keeps its own picture in a GLB export. Draw at native aspect,
// with the same background on the face as on the board behind it.
import * as T from 'three';
import { patch } from './common.js';

// Directional signs are also rendered by the GLB baker, where the
// available fonts can differ. Keep the arrow in the current fill color.
export function signArrow(p, x, y, length, direction) {
  p.save();
  p.translate(x, y);
  p.scale(length, length);
  if (direction === 'left') p.rotate(Math.PI);
  if (direction === 'up') p.rotate(-Math.PI / 2);
  p.beginPath();
  if (direction === 'turn-left') {
    p.moveTo(.41, .5); p.lineTo(.41, -.085);
    p.quadraticCurveTo(.41, -.325, .17, -.325);
    p.lineTo(-.116, -.325); p.lineTo(-.116, -.5);
    p.lineTo(-.467, -.235); p.lineTo(-.116, .03);
    p.lineTo(-.116, -.145); p.lineTo(.117, -.145);
    p.quadraticCurveTo(.23, -.145, .23, -.025);
    p.lineTo(.23, .5);
  } else {
    const both = direction === 'both', neck = both ? .294 : .151;
    const h = both ? .064 : .099, head = both ? .171 : .27;
    p.moveTo(.5, 0); p.lineTo(neck, -head); p.lineTo(neck, -h);
    if (both) {
      p.lineTo(-neck, -h); p.lineTo(-neck, -head); p.lineTo(-.5, 0);
      p.lineTo(-neck, head); p.lineTo(-neck, h);
    } else {
      p.lineTo(-.5, -h); p.lineTo(-.5, h);
    }
    p.lineTo(neck, h); p.lineTo(neck, head);
  }
  p.closePath();
  p.fill();
  p.restore();
}

// glow: how brightly it shines at night, or shader code of its own, with night to tell an export about how brightly that is.
// If parts of the picture differ too much for one number, set userData.bakeNight, and the export runs the code over the picture.
export function paintSign(w, h, background, draw, glow, night = typeof glow === 'number' ? glow : 0) {
  return painted(w, h, background, draw, glow, night);
}

// Artwork painted on a wall. Paint doesn't shine, so it never gets a night strength: an export would light all of it like a sign.
// light: the lamplight that falls on the wall after dark, as a number if it is faint and even. Exports leave that out, as they leave
// out the street lamps. Near a lamp of the wall's own give shader code, the same as the wall's. Exports run it, so the picture
// carries the light where it falls. pars declares what the code needs, and vpars and begin do so in the vertex shader.
export function wallArt(w, h, background, draw, light, { pars = '', vpars = '', begin = '' } = {}) {
  const material = painted(w, h, background, draw, light, 0, { fpars: pars, vpars, v: { begin_vertex: begin } });
  Object.assign(material.userData, { wallArt: true, bakeNight: typeof light === 'string' });
  return material;
}

function painted(w, h, background, draw, glow, night, extra = {}) {
  const emission = typeof glow === 'string' ? glow : 'totalEmissiveRadiance += diffuseColor.rgb * uNight * ' + glow.toFixed(2) + ';';
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const p = c.getContext('2d');
  p.fillStyle = background; p.fillRect(0, 0, w, h);
  p.textAlign = 'center'; p.textBaseline = 'middle';
  draw(p);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const material = patch(new T.MeshStandardMaterial({ map, roughness: .54 }), {
    ...extra, key: 'painted-sign-' + emission + (extra.fpars || ''), f: { emissivemap_fragment: emission }
  });
  Object.assign(material.userData, { paintedSign: true, night });
  return material;
}

// White vinyl on clear glass: only the letters show.
export function vinylSign(w, h, draw, glow = .35) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const p = c.getContext('2d'); p.textAlign = 'center'; p.textBaseline = 'middle'; draw(p);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const m = patch(new T.MeshStandardMaterial({ map, transparent: true, roughness: .8 }), { f: { emissivemap_fragment: `totalEmissiveRadiance+=diffuseColor.rgb*uNight*${glow.toFixed(2)};` } }); m.depthWrite = false; m.userData.night = glow; return m;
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
