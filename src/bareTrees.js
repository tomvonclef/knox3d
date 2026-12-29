// Deciduous trees without their leaves: limbs in several orders with twigs at
// their ends. bareShapes() gives one unit tree for each growth form in
// trees.js. handGrown() builds trees one by one, at their own height and crown
// width, for places seen up close.
import * as T from 'three';
import { U, patch, rng } from './common.js';
import { CAPTURE } from './reflections.js';

// A spray of bare twigs that grows up from the middle of the lower edge, for
// trees too far away to tell one twig from the next.
function twigSheet() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rng(412);
  x.lineCap = 'round';
  const grow = (px, py, a, L, w) => {
    const n = Math.max(2, Math.round(L / 34)); let bend = (r() - .5) * .07;
    for (let i = 0; i < n; i++) {
      const qx = px + Math.cos(a) * L / n, qy = py + Math.sin(a) * L / n, v = 24 + r() * 18 | 0; x.strokeStyle = `rgb(${v},${v * .9 | 0},${v * .8 | 0})`; x.lineWidth = w * (1 - .55 * i / n); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke();
      if (w > 1.5) for (const s of r() < .8 ? [i % 2 ? 1 : -1] : [-1, 1]) grow(qx, qy, a + s * (.4 + r() * .45), L * (.34 + r() * .3) * (1 - .45 * i / n), w * .6);
      px = qx; py = qy; bend += (r() - .5) * .05; a += bend;
    }
  };
  for (let i = 0; i < 3; i++) grow(256 + (i - 1) * 6, 508, -Math.PI / 2 + (i - 1) * .36 + (r() - .5) * .1, 410 + r() * 60 - Math.abs(i - 1) * 70, 5.6);
  // Empty texels keep the twig color, so that small mips don't bleach.
  const im = x.getImageData(0, 0, 512, 512); for (let i = 0; i < im.data.length; i += 4) if (im.data[i + 3] < 8) { im.data[i] = 33; im.data[i + 1] = 30; im.data[i + 2] = 27; } x.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
let shared;
// aLeaf.x is 0 on bark, 1 on a card and 2 on a twig. aLeaf.y is the tone of the
// bark, or half the width of a twig with the sign of its edge. A twig is one
// long triangle whose normal holds its direction. It turns to face the camera
// and never gets thinner than about a pixel within 40 m, as a sharp photograph
// shows it. Farther away it thins out into the haze that twigs make there.
const TWIG = `if(aLeaf.x>1.5){ vec4 tw=vec4(normal,0.);
#ifdef USE_INSTANCING
 tw=instanceMatrix*tw;
#endif
 vec3 ax=(modelViewMatrix*tw).xyz, sd=cross(ax,projectionMatrix[3][3]>.5?vec3(0.,0.,1.):mvPosition.xyz); float hw=aLeaf.y==0.?0.:max(abs(aLeaf.y)*length(ax),projectionMatrix[3][3]>.5?0.:min(-mvPosition.z,40.)*mix(1.,.3,smoothstep(35.,120.,-mvPosition.z))*(uCapture>.5?.0011:.00038));
 mvPosition.xyz+=normalize(sd+vec3(1e-6))*hw*sign(aLeaf.y); gl_Position=projectionMatrix*mvPosition; }`;
export function bareMaterial() {
  if (shared) return shared; const map = twigSheet(), vary = { uniforms: { uLamp: U.uLamp, uCapture: CAPTURE }, vpars: 'attribute vec2 aLeaf; varying vec2 vL; varying vec3 vO; uniform float uCapture;', v: { begin_vertex: 'vL=aLeaf; vO=position;', project_vertex: TWIG } };
  // On cards, alpha is the true share of a pixel that twigs cover. A little
  // dither carries it over the coverage steps of the multisampled target.
  const surface = `if(vL.x<.5) diffuseColor.rgb=mix(vec3(.0065,.0061,.0058),vec3(.018,.0168,.0158),vL.y)*(.7+.6*vn(vO.xz*23.+vO.y*vec2(3.1,2.3)));
   else if(vL.x>1.5) diffuseColor.rgb=vec3(.0125,.0112,.0102);
   else { diffuseColor*=texture2D(map,vMapUv); if(diffuseColor.a<.012) discard; vec2 q=gl_FragCoord.xy; diffuseColor.a=clamp(diffuseColor.a*1.02+(fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))-.5)*.25,0.,1.); if(uCapture>.5&&diffuseColor.a<fract(52.9829189*fract(dot(q,vec2(.0671,.0058))))) discard; }\n`;
  const m = patch(new T.MeshStandardMaterial({ map, alphaToCoverage: true, side: T.DoubleSide, roughness: .97, envMapIntensity: .8 }), { ...vary, fpars: 'varying vec2 vL; varying vec3 vO; uniform sampler2D uLamp; uniform float uCapture;', f: { map_fragment: surface, normal_fragment_maps: 'if(vL.x>1.5) normal=normalize(mat3(viewMatrix)*vec3(0.,.7,0.)+vec3(0.,0.,.6));', emissivemap_fragment: 'if(uNight>.01){ vec3 wp=(vec4(vHz,0.)*viewMatrix).xyz+cameraPosition; totalEmissiveRadiance+=(diffuseColor.rgb+.03)*texture2D(uLamp,(wp.xz+1024.)/2048.).rgb*uNight*uNight*7.*exp(-max(wp.y-30.,0.)*.06); }' } });
  const depth = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .3, side: T.DoubleSide }), { ...vary, fog: false, fpars: 'varying vec2 vL; varying vec3 vO;', f: { map_fragment: 'if(vL.x>.5&&vL.x<1.5) diffuseColor*=texture2D(map,vMapUv);\n' } });
  return shared = [m, depth];
}

const V = (...a) => new T.Vector3(...a), UP = V(0, 1, 0);
// limbs: how many leave the trunk. sides and parts: of a limb, by order. kids:
// side shoots, by order. twigs: how many a limb of the last order carries, and
// how many shoots each has. 0 is for close views, 3 for far.
const TIERS = [
  { limbs: 25, sides: [6, 4, 3], parts: [6, 4, 2], kids: [6, 4], twigs: [4, 3] },
  { limbs: 20, sides: [5, 3], parts: [5, 3], kids: [5], twigs: [7, 3] },
  { limbs: 8, sides: [3, 3], parts: [3, 2], kids: [3], twigs: [5, 2] },
  { limbs: 7, sides: [3], parts: [2], kids: [], twigs: [0, 0] }
];
const start = () => ({ p: [], n: [], u: [], l: [] });
function finish(o) { const G = new T.BufferGeometry(); for (const [k, a, n] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['aLeaf', o.l, 2]]) G.setAttribute(k, new T.Float32BufferAttribute(a, n)); return G; }
function tube(o, a, b, r0, r1, sides, tone) {
  const d = b.clone().sub(a).normalize(), s = d.clone().cross(Math.abs(d.y) > .9 ? V(1, 0, 0) : UP).normalize(), t = s.clone().cross(d), ring = Array.from({ length: sides + 1 }, (_, i) => { const q = i / sides * 6.2832; return s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q)); });
  for (let i = 0; i < sides; i++) { const m = ring[i], n = ring[i + 1], P = [[a, m, r0], [b, m, r1], [b, n, r1], [a, m, r0], [b, n, r1], [a, n, r0]]; for (const [c, k, r] of P) { o.p.push(c.x + k.x * r, c.y + k.y * r, c.z + k.z * r); o.n.push(k.x, k.y, k.z); o.u.push(0, 0); o.l.push(0, tone); } }
}
// One tree into the arrays: its foot, height, crown radius and tier. squat
// raises or lowers the first limbs.
function growBare(o, x, y, z, h, R, seed, tier, squat = 0) {
  const { limbs, sides, parts: pieces, kids: shoots, twigs } = TIERS[tier], r = rng(seed), last = sides.length - 1, big = h > 9;
  const fork = h * ((big ? .19 : .24) - squat), girth = Math.max(h * .009, h * (big ? .0235 : .015)), mid = V(x, y + h * .53, z), ph = r() * 6.28;
  // How much of a step stays inside the crown: an egg wider below, with lobes.
  const room = (p, d, L) => { let k = 1; for (let i = 0; i < 9; i++) { const q = p.clone().addScaledVector(d, L * k).sub(mid), v = q.y / (h * (q.y < 0 ? .36 : .45)), a = Math.atan2(q.z, q.x), lobe = 1 + .09 * Math.sin(3 * a + ph + v * 2) + .07 * Math.sin(5 * a - ph * 2 + v * 5), e = Math.hypot(q.x, q.z) / (R * (1 - .12 * v)); if (e * e + v * v < lobe * lobe) break; k *= .86; } return L * k; };
  const line = (p, d, S, w) => { for (const [e, k] of [[0, -w], [0, w], [S, 0]]) { o.p.push(p.x + d.x * e, p.y + d.y * e, p.z + d.z * e); o.n.push(d.x, d.y, d.z); o.u.push(0, 0); o.l.push(2, k); } };
  const jit = (d, k, up = 0) => d.clone().add(V((r() - .5) * k, (r() - .5) * k + up, (r() - .5) * k)).normalize();
  const side = (d, turn, q) => d.clone().addScaledVector(d.clone().cross(Math.abs(d.y) > .92 ? V(1, 0, 0) : UP).normalize().applyAxisAngle(d, turn), q).normalize();
  const twig = (p, d, S) => { S = Math.max(room(p, d, S), S * .4); line(p, d, S, .008); for (let i = 0; i < twigs[1]; i++) { const t = .15 + .7 * (i + r()) / twigs[1]; line(p.clone().addScaledVector(d, S * t), side(d, i * 3.14 + r(), .5 + r() * .5), S * (1 - t) * (.6 + r() * .5) + S * .1, .005); } };
  const card = (p, d, S) => { const a = d.clone().cross(V(r() - .5, r() - .5, r() - .5)).normalize(), n = p.clone().sub(mid).normalize().addScaledVector(UP, .35).normalize(), q = [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]].map(([i, j]) => p.clone().addScaledVector(a, i * S).addScaledVector(d, (j - .03) * S)); for (const k of [0, 1, 2, 0, 2, 3]) { o.p.push(q[k].x, q[k].y, q[k].z); o.n.push(n.x, n.y, n.z); o.u.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); o.l.push(1, 0); } };
  const tone = .2 + r() * .5, limb = (p, d, L, w, n, bend) => {
    const want = L; L = room(p, d, L); if (L < h * .012 || n && L < want * .34) { if (n && tier < 3) twig(p, d, h * .06); return; }
    const parts = pieces[n], joints = [[p, d]]; let a = p, w0 = w;
    for (let i = 0; i < parts; i++) {
      const b = a.clone().addScaledVector(d, L / parts), w1 = w * (1 - .8 * (i + 1) / parts); tube(o, a, b.clone().addScaledVector(d, w0 * .4), w0, w1, sides[n], n ? tone * .6 : tone);
      a = b; w0 = w1; d = jit(d, n ? .34 : .24, bend); joints.push([a, d]);
    }
    const along = t => { const k = Math.min(parts - 1, Math.floor(t * parts)), [q, e] = joints[k]; return [q.clone().addScaledVector(e, L / parts * (t * parts - k)), e]; };
    if (tier === 3) { const S = Math.min(R * .8, h * .3); card(a.clone().addScaledVector(d, -S * .3), d, S); for (const t of [.3, .62]) { const [q, e] = along(t); card(q, side(e, r() * 6.28, .7 + r() * .6), S * .9); } return; }
    if (n === last) { const m = twigs[0], S = Math.min(R * .3, h * [.075, .095, .15][tier]); for (let i = 0; i < m; i++) { const [q, e] = along(.12 + .84 * (i + r() * .7) / m); twig(q, jit(side(e, i * 2.4 + r(), .55 + r() * .6), .2, .04), S * (.7 + r() * .6)); } twig(a.clone().addScaledVector(d, -w0), d, S * 1.2); return; }
    for (let i = 0, kids = shoots[n]; i < kids; i++) { const t = .2 + .76 * (i + r() * .7) / kids, [q, e] = along(t); limb(q, jit(side(e, i * 2.4 + r() * .9, .5 + r() * .45), .1, .05), L * (.42 + r() * .2) * (1.4 - .8 * t), w * (1 - .75 * t) * (.42 + r() * .16), n + 1, bend * .7); }
    limb(a.clone().addScaledVector(d, -w0 * .5), d, L * .3, w0 * .95, n + 1, bend);
  };
  // Root flare, then a trunk that goes on through the crown and bends a little
  // where each group of limbs leaves it.
  // The old oaks have no leader: the trunk is lost among the limbs less than
  // halfway up, and they sweep out and up from one low, crowded stretch.
  const oak = big && tier < 2, n0 = tier ? sides[0] + 1 : 11, crown = h * (oak ? .47 : big ? .74 : .82), steps = [7, 5, 3, 2][tier], thick = t => girth * (1.08 - .2 * Math.min(1, t / .24) - 1.12 * Math.max(0, t - .24) ** .8), at = [V(x, y - h * .02, z)]; if (tier < 2) tube(o, at[0], V(x, y + h * .035, z), girth * 1.65, girth * 1.08, n0, tone * .7);
  at.push(V(x + (r() - .5) * h * .01, y + fork, z + (r() - .5) * h * .01)); for (let i = 1; i <= steps; i++) at.push(V(at[1].x + (r() - .5) * h * .022 * i / steps, y + fork + (crown - fork) * i / steps, at[1].z + (r() - .5) * h * .022 * i / steps));
  const share = i => i ? (at[i].y - y) / h : 0; for (let i = 1; i < at.length; i++) tube(o, at[i - 1], at[i].clone().addScaledVector(UP, h * .004), thick(share(i - 1)), thick(share(i)), n0, tone);
  const stem = t => { const f = Math.min(steps - 1e-6, Math.max(0, (t * h - fork) / (crown - fork) * steps)), k = Math.floor(f); return at[k + 1].clone().lerp(at[k + 2], f - k); };
  for (let i = 0; i < limbs; i++) {
    const t = (i + r() * .6) / limbs, f = fork / h + (crown / h * (oak ? .95 : .86) - fork / h) * t ** (oak ? 1.25 : 1.6), a = i * 2.4 + r() * .7, el = oak ? .04 + 1.24 * t ** .8 + (r() - .5) * .2 : .02 + 1.12 * t ** .9 + (r() - .5) * .22, c = Math.cos(el);
    limb(stem(f), V(Math.cos(a) * c, Math.sin(el), Math.sin(a) * c), oak ? Math.max(R * 1.15, h * (.36 + .34 * t)) : Math.max(R * 1.12, h * .5 * t), thick(f) * (oak ? .27 + r() * .15 : .36 + r() * .16), 0, oak ? .035 + .05 * t : (.09 * t - .012) * (tier > 1 ? 1.5 : 1));
  }
  limb(at.at(-1).clone().addScaledVector(UP, -h * .01), jit(UP, .2), h * (oak ? .5 : .26), thick(crown / h) * (oak ? .7 : .95), 0, .03);
}

// Unit trees, a meter tall, near and far, for crowns that reach `reach`.
export function bareShapes(reach) {
  const unit = (kind, tier) => { const o = start(); growBare(o, 0, 0, 0, 10, reach[kind] * 10, 900 + kind * 7, tier, kind === 7 ? -.12 : kind === 5 ? .1 : 0); const G = finish(o), l = G.attributes.aLeaf; for (let i = 0; i < l.count; i++) if (l.getX(i) > 1.5) l.setY(i, l.getY(i) * .1); G.scale(.1, .1, .1); return G; };
  return [0, 1, 2, null, null, 5, 6, 7].map(k => k === null ? null : { hi: unit(k, 2), lo: unit(k, 3) });
}
// trees: [x, foot, z, height, crown radius, tier].
export function handGrown(trees) {
  const o = start(); for (const [x, y, z, h, R, tier] of trees) growBare(o, x, y, z, h, R, Math.round(Math.abs(x * 71 + z * 37)) + 5, tier);
  const [mat, depth] = bareMaterial(), m = new T.Mesh(finish(o), mat); m.name = 'winter_trees'; m.customDepthMaterial = depth; m.castShadow = m.receiveShadow = true; return m;
}
