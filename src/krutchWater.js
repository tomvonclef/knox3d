// Moving water in Krutch Park: the fall into the upper pond and the
// jets of the play fountain. One set of drops, each on its own arc.
import * as T from 'three';
import { patch, rng } from './common.js';
import { grade, world } from './krutchGround.js';
import { FALL } from './krutchBanks.js';
import { jets } from './krutchFixtures.js';

const G = 9.81;
export function krutchDrops(W) {
  const rand = rng(6147), drops = [];
  // [position, velocity in the park's frame, seconds, size]
  const add = (u, y, v, a, up, b, t, size) => drops.push([world(u, y, v), a, up, b, t, size]);
  const [a, b] = FALL.from, [c, d] = FALL.to, L = Math.hypot(c - a, d - b), nu = -(d - b) / L, nv = (c - a) / L;
  const drop = FALL.y + .02 - FALL.water;
  for (let i = 0; i < 1200; i++) {
    const f = .04 + .92 * rand(), out = .72 + .5 * rand(), side = (rand() - .5) * .16, up = .1 * rand();
    add(a + (c - a) * f, FALL.y + .02, b + (d - b) * f, nu * out + side, up, nv * out + side, (up + Math.sqrt(up * up + 2 * G * drop)) / G, 1.25);
  }
  for (let i = 0; i < 260; i++) {
    const f = rand(), r = .22 + rand() * .4, angle = rand() * 6.283, s = .25 + .6 * rand(), up = .5 + rand() * 1.1;
    add(a + (c - a) * f + nu * r, FALL.water, b + (d - b) * f + nv * r, Math.cos(angle) * s, up, Math.sin(angle) * s, 2 * up / G, .8);
  }
  for (const [u, v, h] of jets) {
    const y = grade(W, u, v) + .03;
    for (let i = 0; i < 36; i++) {
      const up = Math.sqrt(2 * G * h * (.84 + .16 * rand())), angle = rand() * 6.283, s = .05 + .17 * rand() ** 2;
      add(u, y, v, Math.cos(angle) * s, up, Math.sin(angle) * s, 2 * up / G, 1.35);
    }
  }
  return drops;
}

export function krutchWater(W, turn) {
  const rand = rng(99), drops = krutchDrops(W), c = Math.cos(turn), s = Math.sin(turn);
  const g = new T.PlaneGeometry(1, 1);
  g.setAttribute('aV', new T.InstancedBufferAttribute(new Float32Array(drops.flatMap(([, a, up, b, t]) => [c * a + s * b, up, c * b - s * a, t])), 4));
  g.setAttribute('aR', new T.InstancedBufferAttribute(new Float32Array(drops.flatMap(d => [rand(), rand(), d[5]])), 3));
  const m = patch(new T.MeshStandardMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .2, envMapIntensity: 1.2 }), {
    vpars: 'attribute vec4 aV; attribute vec3 aR; varying vec3 vO;',
    v: { begin_vertex: `{ float t=fract(uTime/aV.w+aR.x)*aV.w; vec3 v=aV.xyz, p=v*t; p.y-=4.905*t*t; v.y-=9.81*t;
      vec3 c=normalize(cameraPosition-instanceMatrix[3].xyz-p), ax=normalize(v+vec3(0.,.001,0.)), sd=normalize(cross(ax,c));
      float w=(.009+.011*aR.y)*aR.z, l=w*1.3+length(v)*.02;
      transformed=p+sd*position.x*w*2.+ax*position.y*l*2.; vO=vec3(position.xy*2.,aR.y); }` },
    fpars: 'varying vec3 vO;',
    f: { color_fragment: 'float q=1.-smoothstep(.25,1.,dot(vO.xy,vO.xy)); diffuseColor.rgb=mix(vec3(.62,.7,.74),vec3(.95,.97,.98),vO.z); diffuseColor.a=q*(.34+.34*vO.z);' }
  });
  const mesh = new T.InstancedMesh(g, m, drops.length), M = new T.Matrix4();
  drops.forEach(([p], i) => mesh.setMatrixAt(i, M.makeTranslation(...p)));
  mesh.computeBoundingSphere();
  mesh.name = 'krutch_water';
  mesh.receiveShadow = true; // or it glows at night under the dark trees
  // The jets pull this mesh's center far to the east, so sorting by
  // distance would draw the drops first and the ponds over them.
  mesh.renderOrder = 1;
  // A ray would meet the unmoved squares, a meter wide, not the drops.
  mesh.raycast = () => {};
  return mesh;
}
