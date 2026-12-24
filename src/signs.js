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
  return patch(new T.MeshStandardMaterial({ map, roughness: .54 }), {
    key: 'painted-sign-' + emission, f: { emissivemap_fragment: emission }
  });
}
