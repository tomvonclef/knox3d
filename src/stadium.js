// Neyland Stadium. Its sections come from the LiDAR: a lower bowl to 16 m, an upper deck from 24 to 39 m, a flat roof over the north half at 43 m,
// box towers and press rooms on both sidelines and a video board at each end. Local axes: x along the field, z across it, y up from the grass.
import * as T from 'three';
import { patch, propMat, Geo } from './common.js';
import { neylandBoards } from './neyland.js';
import { neylandRamp } from './neylandRamp.js';
const D = 62, BRICK = '#8a4a36', CON = '#b9b3a4', DIM = '#8f897c', GLASS = '#1b2730';
// the plan at distance d behind the front row: a rounded rectangle that gets rounder as it grows
const plan = d => { const t = d / D; return [60 + 63 * t, 41 + 68 * t, 22 + 78 * t]; };
const lower = d => 2.2 + .36 * d + .0017 * d * d, upper = d => 23.6 + (d - 37) * .69;
const NC = 12, NL = 10, NS = 5, K = 4 * NC + 2 * NL + 2 * NS;
function at(k, d) { // k-th of K points around, d behind the front row
  k = ((k % K) + K) % K; const [hx, hz, r] = plan(d), cx = hx - r, cz = hz - r; const seg = [[NS, 0], [NC, 1], [NL, 2], [NC, 3], [NS, 4], [NC, 5], [NL, 6], [NC, 7]]; let i = 0; while (k >= seg[i][0]) k -= seg[i++][0]; const f = k / seg[i][0], q = i >> 1, arc = a => [Math.cos(a) * r, Math.sin(a) * r], C = [[cx, cz], [-cx, cz], [-cx, -cz], [cx, -cz]];
  if (i & 1) { const a = (q + f) * Math.PI / 2, [x, z] = arc(a); return [C[q][0] + x, C[q][1] + z]; }
  return i === 0 ? [hx, -cz + 2 * cz * f] : i === 2 ? [cx - 2 * cx * f, hz] : i === 4 ? [-hx, cz - 2 * cz * f] : [-cx + 2 * cx * f, -hz];
}
// The crowd and the field. seats: aS of the seating. field: meters from the middle, along the field and across it.
// tools/surfaces.mjs translates both for games, which draw them up close: groundPlugin.js
export const STANDS = `vec3 seats(vec4 vS){ float rw=vS.y/.8, row=floor(rw), fr=rw-row, fw=fwidth(rw), sec=floor(vS.x), f=fract(vS.x), wd=8.2+vS.y*.06; // The crowd switches colours at the lower aisle and again on the upper deck.
 float middle=(1.-vS.w)*step(17.,vS.y), ck=mod(sec+middle,2.);
 vec3 team=mix(vec3(.86,.84,.79),vec3(1.,.2,.01),ck); float sx=vS.z/.5+h21(vec2(row,vS.w))*9., sc=floor(sx), h=h21(vec2(sc,row+vS.w*77.)), h2=h21(vec2(sc+31.,row)); vec3 shirt=team*(.62+.5*h); shirt=mix(shirt,mix(vec3(.16,.17,.2),vec3(.5,.42,.32),h2),step(.88,h));
 vec2 q=vec2(fract(sx)-.5,fr); float head=smoothstep(.27,.2,length((q-vec2(0.,.62))*vec2(1.,1.25))); vec3 skin=mix(vec3(.2,.1,.055),vec3(.72,.45,.3),h2); vec3 near=mix(shirt*(.45+.75*smoothstep(.08,.45,fr))*(1.-.45*smoothstep(.3,.5,abs(q.x))),mix(skin,shirt,step(.6,h21(vec2(sc,row+5.)))),head); near=mix(near,vec3(.42,.41,.39)*(.55+.6*smoothstep(.05,.25,fr)),step(.95,h21(vec2(sc+7.,row+3.))));
 vec3 far=mix(team*.72,vec3(.3,.25,.2),.22)*(.82+.36*vn(vec2(vS.z*.5,row*.5))); vec3 c=mix(near,far,smoothstep(.35,1.1,fw)); float ed=min(f,1.-f)*wd, ew=fwidth(vS.x)*wd; float ais=1.-smoothstep(.55,.62+ew,ed); vec3 step_=vec3(.5,.48,.44)*(.55+.55*smoothstep(.1,.3,fr)); step_=mix(step_,vec3(.7,.5,.08),(1.-smoothstep(.12,.2,fr))*.5); c=mix(c,mix(step_,vec3(.4,.38,.35),smoothstep(.4,1.,fw)),ais);
 float px=abs(f-.5)*wd, pr=abs(vS.y-(vS.w<.5?17.:7.)); float por=(1.-smoothstep(1.5,1.6+ew,px))*(1.-smoothstep(1.9,2.+fw,pr))*step(.5,mod(sec,2.)); float por2=(1.-smoothstep(1.1,1.2+ew,px))*(1.-smoothstep(1.5,1.6+fw,pr))*step(.5,mod(sec,2.)); c=mix(c,vec3(.48,.46,.42),por); c=mix(c,vec3(.03),por2); return c; }
vec3 field(vec2 q){ vec2 f=abs(q); float e=max(fwidth(q.x),fwidth(q.y))+.02; vec3 c=vec3(.075,.16,.035)*(.92+.2*step(4.572,mod(q.x+2.286,9.144)))*(.78+.4*vn(q*.35))*(.85+.3*vn(q*6.));
 float in_=step(f.y,24.4)*step(f.x,54.9); if(f.x>45.72&&in_>.5) c=mix(c,mix(vec3(.74,.73,.68),vec3(.85,.2,.01),mod(floor(q.x/1.83)+floor(q.y/1.83),2.)),.86)*(.88+.24*vn(q*3.));
 float yl=abs(mod(q.x+2.286,4.572)-2.286), ln=(1.-smoothstep(.06,.06+e,yl))*step(f.x,45.9)*step(f.y,24.4); ln=max(ln,(1.-smoothstep(.06,.06+e,abs(mod(q.x+.4572,.9144)-.4572)))*max(step(abs(f.y-6.1),.35),step(abs(f.y-23.9),.35))*step(f.x,45.)); ln=max(ln,(1.-smoothstep(.85,.85+e,abs(f.y-25.3)))*step(f.x,56.7)); ln=max(ln,(1.-smoothstep(.85,.85+e,abs(f.x-55.8)))*step(f.y,26.2)); c=mix(c,vec3(.75,.75,.71),ln*.92);
 // Orange T at midfield, facing the west sideline.
 float crossbar=max(f.x-3.55,abs(q.y+2.73)-.72);
 float stem=max(f.x-.92,abs(q.y-.19)-2.54);
 float foot=max(f.x-1.83,abs(q.y-2.96)-.49);
 float tips=max(abs(f.x-3.12)-.43,abs(q.y+2.)-.78);
 float mark=min(min(crossbar,stem),min(foot,tips));
 c=mix(c,vec3(.88,.19,.012)*(.85+.28*vn(q*3.)),1.-smoothstep(-e*.5,e*.5,mark));
 float side=step(27.6,f.y)*step(f.y,32.)*step(f.x,30.); c=mix(c,vec3(.8,.19,.015)*(.85+.2*vn(q*2.)),side); float ap=smoothstep(33.4,33.5+e,f.y)+smoothstep(58.2,58.3+e,f.x); c=mix(c,vec3(.2,.2,.2)*(.8+.35*vn(q*1.3)),min(ap,1.)); return c; }
`;
export function buildStadium(W, scene) {
  const st = W.city.stadium, g = new T.Group(); g.name = 'neyland_stadium'; g.position.set(st.cx, st.y, st.cz); g.rotation.y = -st.a; scene.add(g);
  const ca = Math.cos(st.a), sa = Math.sin(st.a), gnd = (x, z) => W.groundAt(st.cx + ca * x - sa * z, st.cz + sa * x + ca * z) - st.y;
  const put = (G, m = propMat(), cast = true) => { const o = new T.Mesh(G.done ? G.done() : G, m); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
  const boxed = (x, z) => Math.abs(z) > 70 && x > -46 && x < 50, roofed = x => x < -46;

  // Neither tier overhangs the other. Their rows and the field markings
  // can be baked from above without breaking up the pattern at every bay.
  const surface = (name, G, mat, cast) => {
    mat.userData.bakeTop = true;
    put(G, mat, cast).name = name;
  };

  // ---- seats: a smooth rake carrying rows, aisles, portals and people in its shader
  { const p = [], a = [], id = [], SEC = 44; const L = [0]; for (let k = 0; k < K; k++) { const A = at(k, 20), B = at(k + 1, 20); L.push(L[k] + Math.hypot(B[0] - A[0], B[1] - A[1])); }
    const tier = (d0, d1, h, n, id0, cut) => { const b = p.length / 3; for (let k = 0; k <= K; k++) for (let j = 0; j <= n; j++) { let e = d1; if (cut) { const [x, z] = at(k, 45); if (boxed(x, z)) e = 41; else if (x < -90 && Math.abs(z) < 24) e = 39.55; } const d = d0 + (e - d0) * j / n, [x, z] = at(k, d); p.push(x, h(d), z); a.push(L[k] / L[K] * SEC, d - d0, L[k] / L[K] * L[K] * (1 + (d - 20) / 105), id0); } for (let k = 0; k < K; k++) for (let j = 0; j < n; j++) { const q = b + k * (n + 1) + j; id.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } };
    tier(0, 34, lower, 6, 0); tier(37, 60, upper, 4, 1, true);
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('aS', new T.Float32BufferAttribute(a, 4)); G.setIndex(id); G.computeVertexNormals();
    surface('neyland_seating', G, patch(new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide, envMapIntensity: .5 }), { vpars: 'attribute vec4 aS; varying vec4 vS;', v: { begin_vertex: 'vS=aS;' }, fpars: STANDS + 'varying vec4 vS;', f: { normal_fragment_begin: 'normal=normalize(vNormal);', color_fragment: 'diffuseColor.rgb=seats(vS);', emissivemap_fragment: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.95,.85)*uNight*.7;' } })); }

  // ---- the field and its apron
  { const s = new T.Shape(); for (let k = 0; k <= K; k++) { const [x, z] = at(k, .3); k ? s.lineTo(x, -z) : s.moveTo(x, -z); } const G = new T.ShapeGeometry(s); G.rotateX(-Math.PI / 2); G.translate(0, .02, 0);
    // ShapeGeometry's UVs preserve the local (x, -z) in meters even
    // after the exporter moves the vertices to their map coordinates.
    surface('neyland_field', G, patch(new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .4 }), { vpars: 'varying vec2 vQ;', v: { begin_vertex: 'vQ=vec2(uv.x,-uv.y);' }, fpars: STANDS + 'varying vec2 vQ;', f: { color_fragment: 'diffuseColor.rgb=field(vQ);', emissivemap_fragment: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.96,.88)*uNight*1.6;' } }), false); }

  // ---- concrete, brick and steel around the ring
  const G = new Geo(), S = new Geo(), q4 = (M, a, b, c, d) => M.quad(a, b, c, d), P = (k, d, h) => { const [x, z] = at(k, d); return [x, h, z]; };
  for (let k = 0; k < K; k++) {
    const m = at(k + .5, 45), box = boxed(...m), roof = roofed(m[0]);
    G.set('#d9641c', .7, 0, 0, 5); q4(G, P(k, 0, 0), P(k, 0, 1.3), P(k + 1, 0, 1.3), P(k + 1, 0, 0)); G.set(CON, .9, 0, 0, 15); q4(G, P(k, 0, 1.3), P(k, 0, 3), P(k + 1, 0, 3), P(k + 1, 0, 1.3));
    // cross-aisle, suite glass and the lip of the upper deck
    q4(G, P(k, 34, 16.1), P(k, 36.6, 16.1), P(k + 1, 36.6, 16.1), P(k + 1, 34, 16.1)); G.set(GLASS, .14, .5, .55); q4(G, P(k, 36.6, 16.1), P(k, 36.6, 20.8), P(k + 1, 36.6, 20.8), P(k + 1, 36.6, 16.1)); G.set(CON, .9, 0, 0, 15); q4(G, P(k, 36.4, 20.8), P(k, 36.4, 24.6), P(k + 1, 36.4, 24.6), P(k + 1, 36.4, 20.8)); q4(G, P(k, 36.4, 24.6), P(k, 36.9, 24.6), P(k + 1, 36.9, 24.6), P(k + 1, 36.4, 24.6)); G.set('#f46d17', .64, .14, .92); q4(G, P(k, 36.36, 22.2), P(k, 36.36, 23.6), P(k + 1, 36.36, 23.6), P(k + 1, 36.36, 22.2));
    const a = P(k, 34, 16.2), b = P(k, 36.6, 20.8); G.set(CON, .9, 0, 0, 15).bar([b[0], 16.1, b[2]], b, .16); G.set('#c9ccd0', .35, .8).bar([a[0], 16.2, a[2]], [a[0], 17.2, a[2]], .03).bar([a[0], 17.2, a[2]], P(k + 1, 34, 17.2), .03, 4, 1, true);
    if (box) continue;
    // under the deck: raked soffit, beams and columns, two open concourses, bracing
    const low = Math.min(gnd(...at(k, 59)), gnd(...at(k + 1, 59))) - 1, top = 39.5;
    const terrace = m[0] < -90 && Math.abs(m[1]) < 21;
    if (!terrace) S.set(DIM, .95, 0, 0, 15).quad(P(k, 38, 22.4), P(k, 60, 38), P(k + 1, 60, 38), P(k + 1, 38, 22.4));
    S.set(CON, .9, 0, 0, 15); q4(S, P(k, 60.2, m[0] > 46 ? 38.48 : 37.2), P(k, 60.2, top + 1.2), P(k + 1, 60.2, top + 1.2), P(k + 1, 60.2, m[0] > 46 ? 38.48 : 37.2)); q4(S, P(k, 59.7, top + 1.2), P(k, 60.2, top + 1.2), P(k + 1, 60.2, top + 1.2), P(k + 1, 59.7, top + 1.2)); q4(S, P(k, 59.7, top - 1), P(k, 59.7, top + 1.2), P(k + 1, 59.7, top + 1.2), P(k + 1, 59.7, top - 1));
    S.set('#4b4743', .95); q4(S, P(k, 52, low), P(k, 52, 32), P(k + 1, 52, 32), P(k + 1, 52, low));   // the dark behind the openings
    if (m[0] > 46) {
      riverEnd(S, P, k, low);
      continue;
    }
    for (const y of [24.2, 31]) { S.set(CON, .9, 0, 0, 15); q4(S, P(k, 51, y), P(k, 60, y), P(k + 1, 60, y), P(k + 1, 51, y)); q4(S, P(k, 60, y - .7), P(k, 60, y), P(k + 1, 60, y), P(k + 1, 60, y - .7)); q4(S, P(k, 51, y - .7), P(k, 60, y - .7), P(k + 1, 60, y - .7), P(k + 1, 51, y - .7)); S.set('#c9ccd0', .4, .7); for (const e of [.55, 1.1]) S.bar(P(k, 59.8, y + e), P(k + 1, 59.8, y + e), .035, 4, 1, true); }
    const n = 2; for (let j = 0; j < n; j++) { const f = k + j / n, [x, z] = at(f, 59.6), [ix, iz] = at(f, 39), an = Math.atan2(z - iz, x - ix); S.set(CON, .9, 0, 0, 15).push(x, 0, z, 0, -an, 0).box(-.3, (22.5 + 38) / 2, 0, .9, 15.5, .7).pop(); if (!terrace) S.set(CON, .9, 0, 0, 15).bar([ix, 22.2, iz], [x, 37.4, z], .55); }
    if (k % 6 === 1) { S.set('#7b7f80', .5, .6).bar(P(k, 59.4, 24.6), P(k + 1, 59.4, 30.4), .13).bar(P(k + 1, 59.4, 24.6), P(k, 59.4, 30.4), .13).bar(P(k, 59.4, 31.4), P(k + 1, 59.4, 37), .13).bar(P(k + 1, 59.4, 31.4), P(k, 59.4, 37), .13); }
    // brick arcade
    const A = at(k, 60.6), B = at(k + 1, 60.6), len = Math.hypot(B[0] - A[0], B[1] - A[1]), nb = Math.max(1, Math.round(len / 6.4)), an = -Math.atan2(B[1] - A[1], B[0] - A[0]), w = len / nb, H = 23.6; for (let j = 0; j < nb; j++) { const t = (j + .5) / nb, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, y0 = Math.min(low, gnd(x, z) - .6), gy = Math.max(gnd(x, z), low), pw = 1.5, ow = w - pw, s = -1; S.push(x, 0, z, 0, an, 0);
      S.set(BRICK, .93, 0, 0, 16).box(-w / 2, (y0 + H) / 2, 0, pw, H - y0, 1.3); const ar = Math.min(gy + 7.5, H - 6.5), r = ow / 2; // tall arch, a window pair above, then a stone cornice
      S.box(0, (ar + r + H) / 2 + .2, .15, ow, H - ar - r - .4 + .8, .7); for (const e of [-1, 1]) for (let c = 0; c < 4; c++) { const u0 = c / 4, u1 = (c + 1) / 4, X = e * r * (1 - (u0 + u1) / 2 * .5), hh = r - Math.sqrt(Math.max(0, r * r - X * X)); S.box(e * (r - r * (u0 + u1) / 4), ar + r - hh / 2 + .2, .15, r / 8 + .06, hh + .4, .7); }
      S.set('#cfc7b5', .9, 0, 0, 15).box(0, ar + r + .35, -.42, .8, 1.3, .5).box(0, gy + .3, -.2, ow, .9, .8).box(0, ar + r + 1.5, -.25, w, .35, .8).box(-w / 2, gy + .7, -.15, pw + .3, 1.4, 1.5);
      for (let wy = ar + r + 3.4; wy < H - 1.6; wy += 4.3) for (const e of [-1, 1]) { S.set('#1c2226', .22, .3, .35).box(e * ow * .23, wy, -.22, ow * .3, 2.5, .1); S.set('#cfc7b5', .9, 0, 0, 15).box(e * ow * .23, wy - 1.4, -.3, ow * .36, .28, .35).box(e * ow * .23, wy + 1.4, -.28, ow * .36, .34, .3).box(e * ow * .23, wy, -.27, .09, 2.5, .08).box(e * ow * .23, wy + .3, -.27, ow * .3, .08, .08); } S.pop(); }
    { S.set('#cfc7b5', .9, 0, 0, 15); q4(S, P(k, 61.4, H), P(k, 61.4, H + 1), P(k + 1, 61.4, H + 1), P(k + 1, 61.4, H)); q4(S, P(k, 58.5, H + 1), P(k, 61.4, H + 1), P(k + 1, 61.4, H + 1), P(k + 1, 58.5, H + 1)); q4(S, P(k, 60.4, H), P(k, 61.4, H), P(k + 1, 61.4, H), P(k + 1, 60.4, H)); }
    if (roof) { // the covered north half
      G.set('#9fa3a3', .55, .35, 0, 5); q4(G, P(k, 43, 43.6), P(k, 62, 42.4), P(k + 1, 62, 42.4), P(k + 1, 43, 43.6)); G.set('#85898a', .7, .3); q4(G, P(k, 43, 42.6), P(k, 62, 41.6), P(k + 1, 62, 41.6), P(k + 1, 43, 42.6)); G.set('#e9e5da', .7, .1, 0, 5); q4(G, P(k, 43, 42.4), P(k, 43, 44), P(k + 1, 43, 44), P(k + 1, 43, 42.4)); q4(G, P(k, 62.1, 41.2), P(k, 62.1, 43), P(k + 1, 62.1, 43), P(k + 1, 62.1, 41.2));
      G.set('#8b9092', .5, .6).bar(P(k, 60, 39), P(k, 60, 42), .22).bar(P(k, 52, 33.5), P(k, terrace ? 49 : 44, 42.8), .18).bar(P(k, 52, 33.5), P(k, 58, 42), .16); G.set('#8f9495', .5, .5).bar(P(k, 43, 43.75), P(k, 62, 42.55), .09); }
  }
  // Only the solid cores of the two sideline towers block views. Keep
  // the arches and the steelwork under the rest of the bowl open.
  const walls = [];
  for (const [s, x0, x1] of [[1, -45.3, 47.1], [-1, -45.7, 46.5]]) { const z0 = 85.7, z1 = s > 0 ? 107 : 105.2, len = x1 - x0, cx = (x0 + x1) / 2, top = s > 0 ? 53.3 : 53.6; let base = 99; for (let x = x0; x <= x1; x += 8) base = Math.min(base, gnd(x, s * z1)); base -= 1; const zc = (z0 + z1) / 2, dp = z1 - z0;
    S.set('#39322d', .95).solidBox(walls, x0 + .5, x1 - .5, base, top,
      Math.min(s * z0, s * z1) + .5, Math.max(s * z0, s * z1) - .5);
    S.set('#6c6a64', .95, 0, 0, 5).box(cx, top + .1, s * zc, len, .5, dp).set(CON, .9, 0, 0, 15); for (const [a, b, c, d] of [[cx, z0, len, .5], [cx, z1, len, .5], [x0, zc, .5, dp], [x1, zc, .5, dp]]) S.box(a, top + .8, s * b, c, 1.6, d);
    const n = Math.round(len / 6), w = len / n; for (let y = Math.ceil(base / 4.4) * 4.4; y < top - 3; y += 4.4) { S.set(y > 14 ? '#c4b9a3' : BRICK, .9, 0, 0, y > 14 ? 15 : 16).box(cx, y + .6, s * (z1 - .3), len, 1.5, 1).box(x0 + .3, y + .6, s * zc, 1, 1.5, dp).box(x1 - .3, y + .6, s * zc, 1, 1.5, dp); S.set(GLASS, .12, .55, .5).box(cx, y + 2.8, s * (z1 - .42), len - 1, 3, .3).box(x0 + .5, y + 2.8, s * zc, .3, 3, dp - 2).box(x1 - .5, y + 2.8, s * zc, .3, 3, dp - 2);
      if (y > 27) { S.set('#d8d2c4', .85, 0, 0, 15).box(cx, y + .4, s * (z0 + .1), len, 1.1, 1.4); S.set(GLASS, .12, .5, .8).box(cx, y + 2.6, s * (z0 + .36), len - 1, 3.3, .2); S.set('#c9ccd0', .4, .7).bar([x0, y + 1.9, s * (z0 - .5)], [x1, y + 1.9, s * (z0 - .5)], .04); for (let i = 0; i <= n * 2; i++) S.set('#e6e1d4', .8).box(x0 + i * w / 2, y + 2.6, s * (z0 + .22), .16, 3.4, .3); } }
    for (let i = 0; i <= n; i++) { S.set(BRICK, .93, 0, 0, 16).box(x0 + i * w, (base + top) / 2, s * (z1 - .1), 1.2, top - base, 1.3); for (let j = 1; j < 3 && i < n; j++) S.set('#5c6468', .4, .7).box(x0 + (i + j / 3) * w, (base + top) / 2 + 3, s * (z1 - .22), .12, top - base - 8, .2); } for (const z of [z0 + 3, zc, z1 - 1]) for (const x of [x0, x1]) S.set(BRICK, .93, 0, 0, 16).box(x, (base + top) / 2, s * z, 1.3, top - base, 1.6);
    pressBox(S, s);
  }

  neylandBoards(put, gnd);
  neylandRamp(S, gnd);
  // Goal posts stand at the back of the checkerboards. The crossbar
  // is ten feet high and the uprights are eighteen feet six inches apart.
  for (const s of [-1, 1]) {
    G.set('#f2c534', .4, .25).cyl(s * 56.27, 1.435, 0, .135, 2.87, 8)
      .bar([s * 56.27, 2.76, 0], [s * 54.864, 3.048, 0], .126, 8)
      .cyl(s * 54.864, 3.048, 0, .083, 5.79, 8, 1, Math.PI / 2);
    for (const z of [-2.82, 2.82]) {
      G.cyl(s * 54.864, 7.62, z, .079, 9.144, 7);
      G.set('#f6751a').tri([s * 54.864, 12.19, z], [s * 54.864 + .56, 12.08, z], [s * 54.864, 12.02, z]);
      G.set('#f2c534', .4, .25);
    }
    G.set('#d85714').cyl(s * 56.27, .935, 0, .243, 1.87);
  }
  // The south end has bare flagpoles between the board and the suites.
  for (let k = 0; k < K; k++) {
    const [x, z] = at(k, 60);
    if (x < 48 || Math.abs(z) < 24) continue;
    G.set('#bbbdbd', .38, .53).cyl(x, 44.52, z, .061, 8.7, 5);
  }
  const two = propMat({ side: T.DoubleSide });
  put(G, two).name = 'neyland_bowl';
  const stands = put(S, two);
  stands.name = 'neyland_stands';
  stands.userData.solidWalls = walls;
  return g;
}

// The southern arc below the seats is open steel, with a broad concourse
// at 20.7 m, thinner catwalks above it and diagonal bracing between bays.
function riverEnd(S, P, k, low) {
  const pier = '#a5a59c', landing = k < NS, aisle = landing ? 60 : 63;
  for (const [depth, y, thick] of [[aisle, 20.71, .81], [60.1, 25.04, .31], [59.8, 30.82, .29]]) {
    const point = (x, d, h = y) => P(k + x, d, h);
    S.set('#89877e', .86, 0, 0, 15)
      .quad(point(0, 51), point(0, depth), point(1, depth), point(1, 51))
      .quad(point(0, depth), point(0, depth, y - thick), point(1, depth, y - thick), point(1, depth));
    if (landing && y === 20.71) continue;
    S.set('#a89d8e', .41, .43);
    for (const h of [.58, 1.15]) S.bar(point(0, depth, y + h), point(1, depth, y + h), .051, 4, 1, true);
    for (let j = 0; j < 4; j++) S.bar(point(j / 4, depth), point(j / 4, depth, y + 1.16), .041, 4, 1, true);
  }
  S.set(pier, .56, .44, 0, 5);
  for (const f of [k, k + .5]) {
    S.bar(P(f, 59.3, low), P(f, 59.3, 38.36), .295)
      .bar(P(f, 52.6, low), P(f, 52.6, 33.32), .29)
      .bar(P(f, 38.74, 22.32), P(f, 60, 37.75), .29)
      .bar(P(f, 59.4, 14.44), P(f, aisle - .16, 20.24), .2);
  }
  for (const [a, b] of [[20.82, 25.04], [25.11, 30.78], [30.98, 37.33]]) {
    S.bar(P(k, 59.35, a), P(k + 1, 59.35, b), .091)
      .bar(P(k + 1, 59.35, a), P(k, 59.35, b), .091);
  }
}

// The two suite blocks have different roof plans and lighting gantries.
// Longitudinal positions follow the clusters of returns above 58 meters.
function pressBox(S, side) {
  const west = side > 0, roof = 58.53;
  const x = west ? 1 : .45, length = west ? 73.4 : 80.4, depth = west ? 10.04 : 13.32;
  const z = side * (102.14 - depth / 2);
  S.set('#c5baa6', .85, 0, 0, 15).box(x, 55.85, z, length, 5.23, depth);
  S.set('#3f494d', .16, .47).box(x, 56.25, z - side * depth / 2, length - .88, 2.09, .25);
  S.set('#6d7071', .68, .27, 0, 5).box(x, roof - .088, z, length + .28, .22, depth + .19);
  for (let i = 0; i < 12; i++) {
    const u = x + (i - 5.5) * 4.86;
    S.set('#8a8d8f', .59, .31, 0, 5).box(u, 59.05, side * 99.74, 2.12, 1.05, 2.19);
  }
  const groups = west ? [[-37.5, 18], [1, 44], [39.4, 16]] : [[-28, 13], [1, 22], [29, 13]];
  for (const [u, width] of groups) {
    const h = west ? 61.6 : 64.4, v = side * 91.96;
    S.set('#858b8b', .49, .47);
    for (let i = -1; i <= 1; i++) {
      const a = u + i * width * .45;
      S.bar([a, 53.64, v], [a, h, v], .15)
        .bar([a, 53.67, v - 3.73 * side], [a, h - .84, v], .108);
    }
    for (const dy of [-1.54, -.19]) {
      S.set('#7c8586', .48, .49).box(u, h + dy, v, width, .18, .42);
      const n = Math.floor(width);
      for (let i = 0; i < n; i++) {
        const a = u - width / 2 + (i + .5) * width / n;
        S.set('#666868', .44, .48).box(a, h + dy, v - .37 * side, .77, .72, .68, .44 * side);
        S.set('#f1e7d5', .36, .26, .47).box(a, h + dy - .174, v - .749 * side, .64, .62, .09, .44 * side);
      }
    }
  }
}
