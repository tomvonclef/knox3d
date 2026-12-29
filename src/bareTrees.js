// Deciduous trees without their leaves: limbs in several orders, and sprays
// of bare twigs at their ends. bareShapes() gives one unit tree for each
// growth form in trees.js. handGrown() builds trees one by one, at their own
// height and crown width, for places seen up close.
import * as T from 'three';
import { U, patch, rng } from './common.js';
import { CAPTURE } from './reflections.js';

// A spray of bare twigs that grows up from the middle of the lower edge.
function twigSheet() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rng(412);
  x.lineCap = 'round';
  const grow = (px, py, a, L, w) => {
    const n = Math.max(2, Math.round(L / 34)); let bend = (r() - .5) * .07;
    for (let i = 0; i < n; i++) {
      const qx = px + Math.cos(a) * L / n, qy = py + Math.sin(a) * L / n, v = 48 + r() * 34 | 0; x.strokeStyle = `rgb(${v},${v * .9 | 0},${v * .8 | 0})`; x.lineWidth = w * (1 - .55 * i / n); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke();
      if (w > 1.5) for (const s of r() < .8 ? [i % 2 ? 1 : -1] : [-1, 1]) grow(qx, qy, a + s * (.4 + r() * .45), L * (.34 + r() * .3) * (1 - .45 * i / n), w * .6);
      px = qx; py = qy; bend += (r() - .5) * .05; a += bend;
    }
  };
  for (let i = 0; i < 3; i++) grow(256 + (i - 1) * 6, 508, -Math.PI / 2 + (i - 1) * .36 + (r() - .5) * .1, 410 + r() * 60 - Math.abs(i - 1) * 70, 4.4);
  // Empty texels keep the twig color, so that small mips don't bleach.
  const im = x.getImageData(0, 0, 512, 512); for (let i = 0; i < im.data.length; i += 4) if (im.data[i + 3] < 8) { im.data[i] = 62; im.data[i + 1] = 56; im.data[i + 2] = 50; } x.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
let shared;
// aLeaf.x is 0 on bark and 1 on a twig card, aLeaf.y the tone of the bark.
export function bareMaterial() {
  if (shared) return shared; const map = twigSheet(), vary = { vpars: 'attribute vec2 aLeaf; varying vec2 vL; varying vec3 vO;', v: { begin_vertex: 'vL=aLeaf; vO=position;' } };
  // Alpha is the true share of a pixel that twigs cover. A little dither
  // carries it over the coverage steps of the multisampled target.
  const surface = `if(vL.x<.5){ diffuseColor.rgb=mix(vec3(.034,.028,.023),vec3(.078,.067,.056),vL.y)*(.72+.56*vn(vO.xz*23.+vO.y*vec2(3.1,2.3))); }
   else { diffuseColor*=texture2D(map,vMapUv); if(diffuseColor.a<.012) discard; vec2 q=gl_FragCoord.xy; diffuseColor.a=clamp(diffuseColor.a*1.12+(fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))-.5)*.25,0.,1.); if(uCapture>.5&&diffuseColor.a<fract(52.9829189*fract(dot(q,vec2(.0671,.0058))))) discard; }\n`;
  const m = patch(new T.MeshStandardMaterial({ map, alphaToCoverage: true, side: T.DoubleSide, roughness: .97, envMapIntensity: .8 }), { ...vary, uniforms: { uLamp: U.uLamp, uCapture: CAPTURE }, fpars: 'varying vec2 vL; varying vec3 vO; uniform sampler2D uLamp; uniform float uCapture;', f: { map_fragment: surface, emissivemap_fragment: 'if(uNight>.01){ vec3 wp=(vec4(vHz,0.)*viewMatrix).xyz+cameraPosition; totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(wp.xz+1024.)/2048.).rgb*uNight*uNight*2.6*exp(-max(wp.y-30.,0.)*.06); }' } });
  const depth = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .3, side: T.DoubleSide }), { ...vary, fog: false, fpars: 'varying vec2 vL; varying vec3 vO;', f: { map_fragment: 'if(vL.x>.5) diffuseColor*=texture2D(map,vMapUv);\n' } });
  return shared = [m, depth];
}

const V = (...a) => new T.Vector3(...a), UP = V(0, 1, 0);
// How far each tier goes: sides and pieces of a limb by order, side shoots by
// order, and the last order that is wood. 0 is for close views, 3 for far.
const TIERS = [
  { sides: [9, 6, 4, 3], parts: [4, 3, 2, 1], kids: [6, 4, 3], last: 3, lead: 6 },
  { sides: [7, 5, 3], parts: [4, 3, 1], kids: [5, 4], last: 2, lead: 6 },
  { sides: [4, 3, 3], parts: [3, 2, 1], kids: [4, 2], last: 2, lead: 5 },
  { sides: [4, 3], parts: [2, 1], kids: [4], last: 1, lead: 4 }
];
const start = () => ({ p: [], n: [], u: [], l: [] });
function finish(o) { const G = new T.BufferGeometry(); for (const [k, a, n] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['aLeaf', o.l, 2]]) G.setAttribute(k, new T.Float32BufferAttribute(a, n)); return G; }
function tube(o, a, b, r0, r1, sides, tone) {
  const d = b.clone().sub(a).normalize(), s = d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : UP).normalize(), t = s.clone().cross(d), ring = Array.from({ length: sides + 1 }, (_, i) => { const q = i / sides * 6.2832; return s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q)); });
  for (let i = 0; i < sides; i++) { const m = ring[i], n = ring[i + 1], P = [[a, m, r0], [b, m, r1], [b, n, r1], [a, m, r0], [b, n, r1], [a, n, r0]]; for (const [c, k, r] of P) { o.p.push(c.x + k.x * r, c.y + k.y * r, c.z + k.z * r); o.n.push(k.x, k.y, k.z); o.u.push(0, 0); o.l.push(0, tone); } }
}
// One tree into the arrays: its foot, height, crown radius and tier. squat is
// for low forms, whose first fork sits closer to the ground.
function growBare(o, x, y, z, h, R, seed, tier, squat = 0) {
  const { sides, parts: pieces, kids: shoots, last, lead } = TIERS[tier], r = rng(seed), big = h > 9, fork = h * ((big ? .2 : .27) - squat), mid = V(x, y + h * .57, z), rise = h * .4, girth = Math.max(h * .009, h * (big ? .0225 : .017));
  // How much of a step stays inside the crown, an egg wider below.
  const room = (p, d, L) => { let k = 1; for (let i = 0; i < 7; i++) { const q = p.clone().addScaledVector(d, L * k).sub(mid), v = q.y / rise, e = Math.hypot(q.x, q.z) / (R * (v < 0 ? 1.04 : 1 - .22 * v)); if (e * e + v * v < 1) break; k *= .8; } return L * k; };
  const spray = (p, d, S) => {
    const a = d.clone().cross(V(r() - .5, r() - .5, r() - .5)).normalize(), n = p.clone().sub(mid).normalize().addScaledVector(UP, .35).normalize(), q = [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]].map(([i, j]) => p.clone().addScaledVector(a, i * S).addScaledVector(d, (j - .03) * S));
    for (const k of [0, 1, 2, 0, 2, 3]) { o.p.push(q[k].x, q[k].y, q[k].z); o.n.push(n.x, n.y, n.z); o.u.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); o.l.push(1, 0); }
  };
  const tone = .25 + r() * .6, limb = (p, d, L, w, n) => {
    L = room(p, d, L); if (L < h * .013) { spray(p, d, h * (.05 + r() * .02)); return; }
    const parts = pieces[n], joints = [[p, d]]; let a = p, w0 = w;
    for (let i = 0; i < parts; i++) {
      const b = a.clone().addScaledVector(d, L / parts), w1 = w * (1 - .68 * (i + 1) / parts); tube(o, a, b.clone().addScaledVector(d, w0 * .4), w0, w1, sides[n], n > 1 ? tone * .7 : tone);
      a = b; w0 = w1; d = d.clone().add(V((r() - .5) * .34, .1 + (r() - .5) * .2, (r() - .5) * .34)).normalize(); joints.push([a, d]);
    }
    const S = Math.min(R * (tier > 2 ? .85 : .55), h * (tier > 2 ? .26 : big ? .135 : .16)) * (.8 + r() * .4);
    if (n >= last) { spray(a.clone().addScaledVector(d, -S * .18), d, S); if (tier === 1 || tier > 2) spray(p, d.clone().add(V((r() - .5) * 1.3, (r() - .3) * .8, (r() - .5) * 1.3)).normalize(), S * .85); return; }
    for (let i = 0, kids = shoots[n]; i < kids; i++) {
      const t = .22 + .78 * (i + r() * .7) / kids, k = Math.min(parts - 1, Math.floor(t * parts)), [q, e] = joints[k], at = q.clone().addScaledVector(e, L / parts * (t * parts - k)), turn = i * 2.4 + r() * .9, side = e.clone().cross(Math.abs(e.y) > .92 ? V(1, 0, 0) : UP).normalize().applyAxisAngle(e, turn);
      limb(at, e.clone().addScaledVector(side, .62 + r() * .42).addScaledVector(UP, .1).normalize(), L * (.5 + r() * .24) * (1.12 - .35 * t), w * (1 - .6 * t) * (.52 + r() * .14), n + 1);
    }
    limb(a, d, L * .5, w0 * .95, n + 1);
  };
  // Root flare, a short trunk, then ascending leaders.
  const top = V(x + (r() - .5) * h * .012, y + fork, z + (r() - .5) * h * .012), n0 = tier ? sides[0] + 2 : 11; if (tier < 2) tube(o, V(x, y - h * .02, z), V(x, y + h * .035, z), girth * 1.6, girth * 1.1, n0, tone * .7); tube(o, V(x, y - h * .02, z), top, girth * 1.12, girth * .9, n0, tone);
  const n = big ? lead : Math.min(5, lead); for (let i = 0; i < n; i++) { const a = (i + r() * .5) / n * 6.283, q = .42 + r() * .5; limb(top.clone().addScaledVector(UP, -fork * .16 * r()), V(Math.cos(a) * q, 1, Math.sin(a) * q).normalize(), h * (.5 + r() * .12), girth * (.5 + r() * .13), 0); }
  limb(top, V((r() - .5) * .2, 1, (r() - .5) * .2).normalize(), h * .62, girth * .72, 0);
}

// Unit trees, a meter tall, near and far, for crowns that reach `reach`.
export function bareShapes(reach) {
  const unit = (kind, tier) => { const o = start(); growBare(o, 0, 0, 0, 10, reach[kind] * 10, 900 + kind * 7, tier, kind === 7 ? -.12 : kind === 5 ? .1 : 0); const G = finish(o); G.scale(.1, .1, .1); return G; };
  return [0, 1, 2, null, null, 5, 6, 7].map(k => k === null ? null : { hi: unit(k, 2), lo: unit(k, 3) });
}
// trees: [x, foot, z, height, crown radius, tier].
export function handGrown(trees) {
  const o = start(); for (const [x, y, z, h, R, tier] of trees) growBare(o, x, y, z, h, R, Math.round(Math.abs(x * 71 + z * 37)) + 5, tier);
  const [mat, depth] = bareMaterial(), m = new T.Mesh(finish(o), mat); m.name = 'winter_trees'; m.customDepthMaterial = depth; m.castShadow = m.receiveShadow = true; return m;
}
