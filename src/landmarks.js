// Set pieces at their real places: the Sunsphere's court, the big basketball, the theatre's blade sign, the river bridges, boats and tailgates.
import { andrewJohnson } from './andrewJohnson.js';
import { tickle, tickleLawn } from './tickle.js';
import { boathouse } from './boathouse.js';
import * as T from 'three';
import { tailgates } from './tailgates.js';
import { propMat } from './common.js';
import { court, SITE } from './park.js';
import { sunsphereGeo } from './sunsphere.js';
import { farragut } from './farragut.js';
import { holston } from './holston.js';
import { arcade } from './arcade.js';
import { burwell } from './burwell.js';
import { theatre } from './theatre.js';
import { basketballHall } from './basketball.js';
import { flotilla } from './flotilla.js';
import { gayBridge } from './bridge.js';
import { buildPlaces } from './places.js';
export function buildLandmarks(W, { sunsphere = true } = {}) {
  const g = new T.Group(), mat = propMat({ side: T.DoubleSide, fade: true, fpars: 'uniform sampler2D uLamp;', emis: 'if(vM.w>19.5&&vM.w<20.5&&uNight>.01){ vec3 wp=(vec4(vHz,0.)*viewMatrix).xyz+cameraPosition; totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(wp.xz+1024.)/2048.).rgb*uNight*uNight*1.8; }' }), out = { g, anim: [] }, add = (G, x, y, z, ry = 0) => { const m = new T.Mesh(G.done(), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  court(W, add);
  if (sunsphere) add(sunsphereGeo(), SITE[0], W.groundAt(...SITE), SITE[1]).name = 'sunsphere';
  buildPlaces(W, add);
  basketballHall(add);
  boathouse(add);
  tickle(add);
  tickleLawn(W, add);
  andrewJohnson(W, add);
  farragut(add);
  holston(add);
  burwell(add);
  arcade(add);
  out.sign = theatre(g, mat);
  gayBridge(W, add);
  flotilla(W, out, mat);
  g.add(tailgates(W, mat));
  out.update = t => { for (const a of out.anim) a(t); };
  return out;
}
