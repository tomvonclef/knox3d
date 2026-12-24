// Set pieces at their real places: the Sunsphere's court, the big basketball, the theatre's blade sign, the river bridges, boats and tailgates.
import * as T from 'three';
import { Geo, propMat, rng } from './common.js';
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
const OR = '#ff6a13', WH = '#f3eee2', ST = '#b9c0bd';
export function buildLandmarks(W, { sunsphere = true } = {}) {
  const g = new T.Group(), mat = propMat({ side: T.DoubleSide, fade: true, fpars: 'uniform sampler2D uLamp;', emis: 'if(vM.w>19.5&&vM.w<20.5&&uNight>.01){ vec3 wp=(vec4(vHz,0.)*viewMatrix).xyz+cameraPosition; totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(wp.xz+1024.)/2048.).rgb*uNight*uNight*1.8; }' }), out = { g, anim: [] }, add = (G, x, y, z, ry = 0) => { const m = new T.Mesh(G.done(), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  court(W, add);
  if (sunsphere) add(sunsphereGeo(), SITE[0], W.groundAt(...SITE), SITE[1]).name = 'sunsphere';
  buildPlaces(W, add);
  basketballHall(add);
  farragut(add);
  holston(add);
  burwell(add);
  arcade(add);
  out.sign = theatre(g, mat);
  gayBridge(W, add);
  flotilla(W, out, mat);
  { // Preserve the tent locations independently of how many boats are afloat.
    const R = rng(139263311), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    let n = 0;
    const K = new Geo(); K.set(OR, .8, 0, 0, 0).cyl(0, 3.4, 0, 2.6, 1.3, 4, .06, 0, Math.PI / 4, 0).set(WH, .8, 0, 0, 1).box(0, 2.65, 1.83, 3.7, .35, .04).box(0, 2.65, -1.83, 3.7, .35, .04).box(1.83, 2.65, 0, .04, .35, 3.7).box(-1.83, 2.65, 0, .04, .35, 3.7).set(ST, .4, .8); for (const x of [-1.75, 1.75]) for (const z of [-1.75, 1.75]) K.bar([x, 0, z], [x, 2.8, z], .05, 5); K.set(WH, .7).box(0, .9, 0, 2.4, .1, .9).set('#8a1c16', .3, .4).cyl(1.6, .8, 2.6, .5, .5, 10); const I = new T.InstancedMesh(K.done(), mat, 170); for (let i = 0; i < 4000 && n < 170; i++) { const a = R() * 6.28, r = 150 + R() * 210, x = -431 + Math.cos(a) * r, z = 843 + Math.sin(a) * r * .9; if (Math.abs(z) > 1000 || Math.abs(x) > 1000) continue; const c = W.cell(x, z), k = W.cost0[c]; if (!k || k < 12 || W.surfAt(x, z) - W.groundAt(x, z) > 1 || W.groundAt(x, z) < 2) continue; I.setMatrixAt(n++, M.compose(new T.Vector3(x, W.groundAt(x, z), z), Q.setFromAxisAngle(up, R() * 6.28), new T.Vector3(1.2, 1.2, 1.2))); } for (const [x, z] of [[98, -296], [60, -344], [112, -268], [48, -372]]) if (W.surfAt(x, z) - W.groundAt(x, z) < 1.5 && n < 170) I.setMatrixAt(n++, M.compose(new T.Vector3(x, W.groundAt(x, z), z), Q.setFromAxisAngle(up, .5), new T.Vector3(1.2, 1.2, 1.2))); I.count = n; I.castShadow = I.receiveShadow = true; I.frustumCulled = false; g.add(I);
  }
  out.update = t => { for (const a of out.anim) a(t); };
  return out;
}
