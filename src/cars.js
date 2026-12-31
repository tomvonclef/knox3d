// Parked cars, where the aerial photo shows them. Full bodies by the hero's feet, lighter ones further off, bare shells for shadows and the distance. They do not survive being stepped on.
import { settleTyres } from './tyreContact.js';
import * as T from 'three';
import { propMat, patch, U, rng, clamp } from './common.js'; import { carGeo, KINDS } from './carbody.js';
// What the aerial photo saw, turned into a paint cars come in. It tells light from dark, and red or blue from gray, but shade and haze leave most cars a muddy brown,
// so a dull color only decides how light the car is, and the rest is drawn from what is common on American roads. [color, share]
const PAINTS = [[185, [['#e8e9e7', 78], ['#dcd9d0', 9], ['#b4b8bb', 13]]], [140, [['#b0b4b7', 46], ['#dcd9d0', 12], ['#8b9094', 24], ['#9c917f', 6], ['#7f94a6', 12]]], [100, [['#6d7276', 34], ['#a6abaf', 20], ['#3f4347', 12], ['#3f5f80', 13], ['#7d1218', 9], ['#5e6a60', 6], ['#8a7d6a', 6]]], [66, [['#33373b', 32], ['#5d6266', 20], ['#101214', 16], ['#1a2a47', 14], ['#5c1016', 10], ['#24382e', 5], ['#4a3a2c', 3]]], [0, [['#0c0d0f', 56], ['#26292d', 20], ['#141f36', 14], ['#3d0b10', 7], ['#18261f', 3]]]];
const HUES = [[8, '#a01219'], [24, '#b2431a'], [48, '#c99a1e'], [150, '#1f5236'], [200, '#2b6f86'], [250, '#1f4f8f'], [300, '#3a2a5c'], [345, '#7a1330'], [361, '#a01219']];
function paintOf(rgb, r) {
  const hi = Math.max(...rgb), lo = Math.min(...rgb), l = (rgb[0] + rgb[1] + rgb[2]) / 3, s = (hi - lo) / (hi || 1), [R, G, B] = rgb, d = hi - lo || 1, h = ((hi === R ? (G - B) / d + 6 : hi === G ? (B - R) / d + 2 : (R - G) / d + 4) % 6) * 60, u = r(), v = .8 + .4 * r();
  if (s > .34 && hi > 70 && !(h > 14 && h < 62 && s < .62)) { const c = new T.Color(HUES.find(q => h < q[0])[1]); return c.multiplyScalar(clamp(hi / 150, .45, 1.1)); }
  const L = PAINTS.find(q => l >= q[0])[1]; let k = u * L.reduce((a, q) => a + q[1], 0); const c = new T.Color(L.find(q => (k -= q[1]) <= 0)?.[0] ?? L[0][0]); return c.r > .55 ? c.multiplyScalar(.9 + .1 * r()) : c.multiplyScalar(v);
}
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), Z = new T.Matrix4().makeScale(0, 0, 0), FL = new T.Matrix4();
const SR = 520; // how far off a parked car still throws a shadow: the shadow map reaches about 380 m, centred up to 115 m ahead
export class Cars {
  constructor(W, spots, max) {
    this.walkAt = W.walkAt;
    this.max = [.2, 1].map(f => KINDS.map(k => Math.ceil(max * f * k.part * 1.25))); this.at = new T.Vector2(1e6, 0); this.grid = new Map(); const r = rng(4), r2 = rng(11), ends = []; let e = 0; for (const k of KINDS) ends.push(e += k.part);
    this.all = spots.map(([x, z, a, y, rgb, placement]) => {
      const u = r() * e, k = placement?.kind ?? ends.findIndex(v => u < v), sx = Math.sin(a), cz = Math.cos(a), g = (f, s) => W.walkAt(x + sx * f + cz * s, z + cz * f - sx * s);   // stand on the slope of the street
      const c = { x, z, a, onGround: y === undefined, y: y ?? (g(1.4, 0) + g(-1.4, 0) + g(0, .8) + g(0, -.8)) / 4, px: y === undefined ? clamp((g(-1.4, 0) - g(1.4, 0)) / 2.8, -.16, .16) : 0, rz: y === undefined ? clamp((g(0, .8) - g(0, -.8)) / 1.6, -.1, .1) : 0, k, col: paintOf(rgb ?? [1, 1, 1].fill(40 + 200 * r2()), r2), dead: false, slot: -1, hm: null, s: .97 + r() * .06 };
      // A car seen in a photograph keeps its own color.
      if (placement?.exact) c.col.setRGB(...rgb.map(v => v / 255), T.SRGBColorSpace);
      if (placement?.slope) {
        c.px = placement.slope.px;
        c.rz = placement.slope.rz;
      }
      if (placement?.viaduct) {
        c.viaduct = true;
        c.px = placement.px;
        c.rz = placement.rz;
        c.s = Math.min(c.s, 4.8 / KINDS[k].L);
      }
      c.parked = !!placement?.parked; return c;
    }).filter(c => c.y > -50 && !W.parkingArtifact(c.x, c.z) && !(c.onGround && !c.parked && W.inTraffic?.(c.x, c.z)));
    this.part(); for (const c of this.all) { const q = (c.x >> 4) + ',' + (c.z >> 4); if (!this.grid.has(q)) this.grid.set(q, []); this.grid.get(q).push(c); }
  }
  // The photo gives a car's middle to half a meter and not its length, so a pickup can come out with its nose in the car ahead. Shorten one of the two, then slide them apart.
  part() {
    const near = new Map(), key = (i, j) => i * 4096 + j; for (const c of this.all) { const k = key(c.x >> 3, c.z >> 3); if (!near.has(k)) near.set(k, []); near.get(k).push(c); }
    const over = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z; if (Math.abs(b.y - a.y) > 1.4 || dx * dx + dz * dz > 36) return null; let m = 1e9, ax = null; for (const c of [a, b]) for (const t of [c.a, c.a + Math.PI / 2]) { const nx = Math.sin(t), nz = Math.cos(t), r = o => { const K = KINDS[o.k]; return Math.abs(Math.sin(o.a) * nx + Math.cos(o.a) * nz) * K.L * .5 * o.s + Math.abs(Math.cos(o.a) * nx - Math.sin(o.a) * nz) * K.W * o.s; }, d = dx * nx + dz * nz, g = r(a) + r(b) + .12 - Math.abs(d); if (g <= 0) return null; if (g < m) { m = g; ax = d < 0 ? [-nx, -nz] : [nx, nz]; } } return [m, ...ax]; };
    for (let pass = 0; pass < 4; pass++) for (const a of this.all) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const b of near.get(key((a.x >> 3) + i, (a.z >> 3) + j)) || []) {
      if (a === b || pass && a.x > b.x) continue; const o = over(a, b); if (!o) continue; if (!pass) { const c = KINDS[a.k].L > KINDS[b.k].L ? a : b; if (KINDS[c.k].L > 4.9) c.k = c.k === 3 && o[0] < .6 ? 2 : 1; continue; }
      const h = Math.min(o[0], .8) / 2; a.x -= o[1] * h; a.z -= o[2] * h; b.x += o[1] * h; b.z += o[2] * h;
    }
    for (const c of this.all) if (c.onGround) settleTyres(c, KINDS[c.k], this.walkAt);
  }
  load(scene) {
    const night = '{ vec3 wp=(vec4(vHz,0.)*viewMatrix).xyz+cameraPosition; totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(wp.xz+1024.)/2048.).rgb*uNight*uNight*1.8; }';
    // trim keeps its own color; paint takes the car's, with a little road dust low on the doors
    const dust = 'float d=fbm(vOb.zy*vec2(1.7,3.)+vOb.x), k=smoothstep(.62,.2,vOb.y)*(.06+.22*d)*step(.1,vOb.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.155,.13),k);', mat = propMat({ v: { color_vertex: 'if(aM.w<-.5) vColor.rgb=color;' }, fpars: 'uniform sampler2D uLamp;', emis: night, color: `{ ${dust} gRo=mix(gRo,.8,k); }` });
    // Close by, paint is a color under clear lacquer, and glass shows what is behind it: the far windows, the seats and their headrests
    const fine = patch(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: .06 }), {
      uniforms: { uLamp: U.uLamp }, vpars: 'attribute vec4 aM; varying vec4 vM; varying vec3 vOb,vOn,vEy;',
      v: { begin_vertex: 'vM=aM; vOb=position; vOn=normal; { vec3 q=cameraPosition-instanceMatrix[3].xyz; mat3 I=mat3(instanceMatrix); vEy=vec3(dot(q,I[0])/dot(I[0],I[0]),dot(q,I[1])/dot(I[1],I[1]),dot(q,I[2])/dot(I[2],I[2])); }', color_vertex: 'if(aM.w<-.5) vColor.rgb=color;' },
      fpars: `uniform sampler2D uLamp; varying vec4 vM; varying vec3 vOb,vOn,vEy; float gRo,gMe,gCc;
float seat(vec3 o,vec3 i,vec3 c,vec3 h){ vec3 a=(c-h-o)*i, b=(c+h-o)*i, n=min(a,b), f=max(a,b); float t=max(n.x,max(n.y,n.z)); return t<min(f.x,min(f.y,f.z))&&t>0.?t:9.; }
vec3 cabin(){ vec3 d=normalize(vOb-vEy), i=1./(d+vec3(1e-4)), o=vOb; float b=vM.z, t=9.; for(float s=-1.;s<2.;s+=2.){ t=min(t,seat(o,i,vec3(s*.37,b-.1,-.2),vec3(.24,.36,.07))); t=min(t,seat(o,i,vec3(s*.37,b+.33,-.27),vec3(.13,.09,.05))); t=min(t,seat(o,i,vec3(s*.36,b+.24,-1.18),vec3(.12,.08,.05))); } t=min(t,seat(o,i,vec3(0.,b-.1,-1.1),vec3(.62,.27,.08))); t=min(t,seat(o,i,vec3(.37,b-.03,.42),vec3(.18,.13,.03)));
 vec3 L=uHor*.3+uZen*.12+uSunCol*max(uSunDir.y,0.)*.05; if(t<8.5){ vec3 p=o+d*t; return L*(.028+.03*smoothstep(b-.2,b+.4,p.y)); }
 float x=((d.x>0.?.8:-.8)-o.x)*i.x, z=((d.z>0.?.85:-1.7)-o.z)*i.z; bool side=x<z; t=min(x,z); vec3 e=o+d*t; float w=smoothstep(b+.01,b+.05,e.y)*(1.-smoothstep(b+.36,b+.42,e.y)); if(side) w*=smoothstep(.04,.06,abs(e.z+.13))*smoothstep(-1.7,-1.5,e.z);
 return L*mix(.012,.3*mix(.45,1.,smoothstep(b,b+.34,e.y))*mix(1.,.55,step(e.z,-.13)),w); }`,
      f: {
        color_fragment: `diffuseColor.rgb*=vColor.rgb; gRo=vM.x; gMe=vM.y; gCc=0.; if(vM.w>-.5){ float l=max(vColor.r,max(vColor.g,vColor.b)); gCc=1.; gRo=.42; gMe=.5*(1.-smoothstep(.45,.7,l)); diffuseColor.rgb*=1.+.5*gMe; ${dust} gRo=mix(gRo,.85,k); gCc=1.-k*2.; }`,
        roughnessmap_fragment: 'float roughnessFactor=gRo;', metalnessmap_fragment: 'float metalnessFactor=gMe;', lights_physical_fragment: 'material.clearcoat*=clamp(gCc,0.,1.);',
        // The sky that lights a gray day is brighter than the one a camera sees in the paint.
        aomap_fragment: '{ float k=mix(1.,.38,uGray*(1.-uNight)); reflectedLight.indirectSpecular*=k; clearcoatSpecularIndirect*=k; }',
        emissivemap_fragment: `if(vM.w<-1.5) totalEmissiveRadiance+=cabin()*mix(.3,1.,step(-.13,vOb.z));\n` + night } });
    this.hi = [3, 2].map((lod, l) => KINDS.map((k, i) => { const m = new T.InstancedMesh(carGeo(k, lod), fine, this.max[l][i]); m.setColorAt(0, new T.Color()); m.count = 0; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }));
    // the dark under each of them, soft at the edges
    const pl = new T.PlaneGeometry(1, 1); pl.rotateX(-Math.PI / 2); const sh = this.sh = new T.InstancedMesh(pl, patch(new T.MeshBasicMaterial({ color: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }), { vpars: 'varying vec4 vQ;', v: { begin_vertex: 'vec2 z=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)); vQ=vec4(position.xz*z,z*.5);' }, fpars: 'varying vec4 vQ;', f: { color_fragment: 'vec2 q=max(abs(vQ.xy)-vQ.zw+.62,0.); diffuseColor.a=.86*(1.-smoothstep(.0,.62,length(q)));' } }), this.max.flat().reduce((a, b) => a + b)); sh.count = 0; sh.frustumCulled = false; sh.renderOrder = 2; scene.add(sh);
    this.G = KINDS.map(k => [carGeo(k, 0), carGeo(k, 1)]); const by = new Map(); for (const c of this.all) { const k = c.k + ',' + (c.x >> 9) + ',' + (c.z >> 9); if (!by.has(k)) by.set(k, []); by.get(k).push(c); }
    this.lo = [...by.values()].map(L => {
      const g = this.G[L[0].k], n = L.length, m = new T.InstancedMesh(g[1], mat, n); L.forEach((c, i) => { c.lm = m; c.li = i; m.setMatrixAt(i, this.mat(c)); m.setColorAt(i, c.col); });
      m.receiveShadow = true; m.computeBoundingSphere(); m.userData.k = L[0].k; scene.add(m); return m;
    });
    // The shell throws the shadow whatever is drawn: one mesh for each kind, holding only the cars the shadow map can reach, and empty except while that map is drawn
    this.cast = KINDS.map((q, k) => { const n = Math.max(1, this.all.filter(c => c.k === k).length), s = new T.InstancedMesh(this.G[k][0], mat, n), u = s.userData; s.instanceColor = new T.InstancedBufferAttribute(new Float32Array(3 * n), 3); u.n = 0; s.frustumCulled = false; s.castShadow = true; s.count = 0; s.onBeforeShadow = () => { s.count = u.n; }; s.onAfterShadow = () => { s.count = 0; }; scene.add(s); return s; }); this.cat = new T.Vector2(1e6, 0);
  }
  far(c, m) { c.lm.setMatrixAt(c.li, m); c.lm.instanceMatrix.needsUpdate = true; }
  mat(c) { return c.dead ? M.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(.05, c.a + .2, .07, 'YXZ')), S.set(1.18, .3, 1.1)) : M.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(c.px, c.a, c.rz, 'YXZ')), S.set(c.s, c.s, c.s)); }
  casters(x, z) {
    this.cat.set(x, z); for (const s of this.cast) s.userData.n = 0; for (const c of this.all) { if (Math.abs(c.x - x) > SR || Math.abs(c.z - z) > SR || Math.hypot(c.x - x, c.z - z) > SR) { c.si = -1; continue; } const s = this.cast[c.k]; s.setMatrixAt(c.si = s.userData.n++, this.mat(c)); }
    for (const s of this.cast) { const b = s.instanceMatrix; b.clearUpdateRanges(); b.addUpdateRange(0, s.userData.n * 16); b.needsUpdate = true; }
  }
  // swap detail in around the hero whenever they have moved a little. sx, sz: where the shadow map is centered, if that is far from them
  update(x, z, sx = x, sz = z) {
    if (!this.lo) return; if (Math.hypot(sx - this.cat.x, sz - this.cat.y) > 60) this.casters(sx, sz);
    if (Math.hypot(x - this.at.x, z - this.at.y) < 18) return; this.at.set(x, z); const n = KINDS.map(() => 0), near = []; let ns = 0;
    const back = c => { if (c.slot >= 0) { c.slot = -1; c.hm = null; this.far(c, this.mat(c)); } }; n.push(...n);
    for (const c of this.all) { const d = Math.hypot(c.x - x, c.z - z); if (d < 130) near.push([d, c]); else back(c); } near.sort((a, b) => a[0] - b[0]);
    for (const [d, c] of near) { const K = KINDS.length, l = d < 48 && n[c.k] < this.max[0][c.k] ? 0 : 1, i = l * K + c.k; if (n[i] >= this.max[l][c.k]) { back(c); continue; } const m = c.hm = this.hi[l][c.k]; c.slot = n[i]++; m.setMatrixAt(c.slot, this.mat(c)); m.setColorAt(c.slot, c.col); this.sh.setMatrixAt(ns++, this.mat(c).multiply(FL.makeScale(KINDS[c.k].W * 2 + .5, 1, KINDS[c.k].L + .4).setPosition(0, .03, 0))); this.far(c, Z); }
    this.sh.count = ns; this.sh.instanceMatrix.needsUpdate = true;
    this.hi.flat().forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
    for (const m of this.lo) { const b = m.boundingSphere; m.geometry = this.G[m.userData.k][Math.hypot(b.center.x - x, b.center.z - z) - b.radius > 170 ? 0 : 1]; }
  }
  // A height-aware caller can avoid damaging other levels of a parking
  // garage or cars in the street below a rooftop impact.
  crush(x, z, R, hit, y) { for (let j = (z - R) >> 4; j <= (z + R) >> 4; j++) for (let i = (x - R) >> 4; i <= (x + R) >> 4; i++) for (const c of this.grid.get(i + ',' + j) || []) if (!c.dead && (y === undefined || Math.abs(c.y - y) <= 2) && Math.hypot(c.x - x, c.z - z) < R) { c.dead = true; this.mat(c); if (c.si >= 0) { const s = this.cast[c.k]; s.setMatrixAt(c.si, M); s.instanceMatrix.needsUpdate = true; } if (c.slot >= 0) { c.hm.setMatrixAt(c.slot, M); c.hm.instanceMatrix.needsUpdate = true; } else this.far(c, M); hit(c); } }
}
