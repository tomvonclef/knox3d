// The Henley Street Bridge: six open-spandrel concrete arches on broad piers. The piers stand where the aerial shows their footings.
import { Geo } from './common.js';
export const isHenley = d => /Henley/.test(d[3] || '') && d[0].length > 200;
const PIERS = [58, 110, 194.8, 292, 362.4, 429.6, 484], CON = '#c6c1b4', DIM = '#b3aea1';
// The river shows both road bridges upside down: the mirrored ray meets each bridge's upright plane, and what stands there replaces the sky
export const MIRROR = `
vec3 spans(vec3 p, vec3 r, vec3 c){ vec3 lit=uSunCol*.1+uZen*.5+uHor*.35;
 for(int b=0;b<2;b++){ vec2 a=b<1?vec2(37.9,395.):vec2(435.2,247.4), e=b<1?vec2(303.5,872.5):vec2(591.,684.7); vec2 d=normalize(e-a), n=vec2(-d.y,d.x); float dn=dot(r.xz,n); if(abs(dn)<.03) continue; float t=dot(a-p.xz,n)/dn; if(t<1.||t>1400.) continue;
  float u=dot(p.xz+r.xz*t-a,d), y=p.y+r.y*t, w=1.+t*.012, top=b<1?33.6-u*.0125:28.5; if(u<0.||u>length(e-a)||y>top+w) continue; float k=0.;
  if(b<1){ vec2 q=u<110.?vec2(58.,110.):u<194.8?vec2(110.,194.8):u<292.?vec2(194.8,292.):u<362.4?vec2(292.,362.4):u<429.6?vec2(362.4,429.6):vec2(429.6,484.); float m=abs(2.*(u-q.x)/(q.y-q.x)-1.), hl=(q.y-q.x)*.5, cr=top-3.4, ar=cr-(cr-1.)*pow(m,2.12); k=max(smoothstep(4.+w,3.5-w*.4,(1.-m)*hl),smoothstep(ar-w,ar,y)*mix(1.,.5,smoothstep(ar+2.,ar+4.,y))); k=max(k,smoothstep(top-3.-w,top-2.5,y)); }
  else { float bay=length(e-a)/6., m=abs(fract(u/bay)*2.-1.); k=max(smoothstep(.93-w*.02,.96,m)*step(y,9.)*.9,smoothstep(top-3.-w,top-2.5,y)); float ar=top-3.-13.*pow(m,2.3); k=max(k,.45*smoothstep(ar-w,ar,y)); }
  k*=1.-smoothstep(top-w,top+w,y); c=mix(c,(b<1?vec3(.5,.48,.43):vec3(.1,.2,.16))*lit,k*.9*(1.-smoothstep(500.,1400.,t))); }
 { // the stone piers of the Gay Street Bridge are long across the river, so the nearest one is met as a box; and the water is dark where it touches them
  vec2 a=vec2(435.2,247.4), d=normalize(vec2(591.,684.7)-a), n=vec2(-d.y,d.x), q=vec2(dot(p.xz-a,d),dot(p.xz-a,n)); float bay=77.36; if(q.x>30.&&q.x<435.&&abs(q.y)<260.){ q.x-=clamp(floor(q.x/bay+.5),1.,5.)*bay; vec2 h=vec2(2.5,9.2), rr=vec2(dot(r.xz,d),dot(r.xz,n)); rr+=vec2(lessThan(abs(rr),vec2(1e-4)))*1e-4; vec2 t1=(-h-q)/rr, t2=(h-q)/rr, lo=min(t1,t2), hi=max(t1,t2); float t=max(lo.x,lo.y), y=p.y+r.y*t, w=.4+t*.03;
   float k=step(t,min(hi.x,hi.y))*step(0.,t)*(1.-smoothstep(8.6-w,8.6+w,y)); c=mix(c,vec3(.27,.2,.15)*lit*(lo.x>lo.y?.8:1.1),k*.85); vec2 o=max(abs(q)-h,0.); c*=1.-.6*exp(-length(o)*.75); } }
 if(uNight>.05){ // after dark: the lamps along both decks, and the lit windows of the north bank, drawn out by the waves
  vec3 g=vec3(0.); for(int b=0;b<2;b++){ vec2 a=b<1?vec2(37.9,395.):vec2(435.2,247.4), e=b<1?vec2(303.5,872.5):vec2(591.,684.7); vec2 d=normalize(e-a), n=vec2(-d.y,d.x); float dn=dot(r.xz,n); if(abs(dn)<.03) continue; float t=dot(a-p.xz,n)/dn; if(t<1.||t>1200.) continue; float u=dot(p.xz+r.xz*t-a,d), y=p.y+r.y*t, w=1.2+t*.011, hy=(b<1?33.6-u*.0125:28.5)+4.4; if(u<0.||u>length(e-a)) continue; float fu=(fract(u/21.)-.5)*21.; g+=vec3(1.,.62,.3)*2.6*exp(-fu*fu/(w*w))*exp(-(y-hy)*(y-hy)/(w*w*5.)); }
  if(r.z<-.05){ float t=(330.-p.z)/r.z; if(t>1.){ float x=p.x+r.x*t, y=p.y+r.y*t-12.; float b=h21(vec2(floor(x/34.),3.)), H=8.+60.*b*b; vec2 k=vec2(x/6.5,y/4.2); float on=step(.7,h21(floor(k)))*step(0.,y)*step(y,H)*step(-420.,x)*step(x,900.); vec2 f=abs(fract(k)-.5); g+=mix(vec3(1.,.7,.4),vec3(.8,.88,1.),step(.8,h21(floor(k)+9.)))*on*smoothstep(.5,.2,f.x)*.9*exp(-t*.0012); } }
  c+=g*uNight*uNight; }
 return c; }`;
export function henley(W, add) {
  const d = W.city.decks.find(isHenley); if (!d) return; const G = new Geo(), P = []; let L = 0;
  for (let i = 0; i < d[0].length; i += 3) { const q = [d[0][i] / 10, d[0][i + 2] / 10, d[0][i + 1] / 10]; if (i) { const p = P.at(-1); L += Math.hypot(q[0] - p[0], q[2] - p[2]); } P.push([...q, L]); }
  const at = s => { let i = 0; while (i < P.length - 2 && P[i + 1][3] < s) i++; const a = P[i], b = P[i + 1], l = b[3] - a[3], t = (s - a[3]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
  const hw = d[1] / 20 + 1.2, V = (s, o, y) => { const p = at(s); return [p[0] - p[4] * o, y, p[2] + p[3] * o]; }, gnd = s => { const p = at(s); return Math.max(W.groundAt(p[0], p[2]), -4.5); }, turn = s => { const p = at(s); return Math.atan2(-p[4], p[3]); };
  const con = (c = CON) => G.set(c, .92, 0, 0, 15), rib = hw - 3.1, foot = s => s > 180 && s < 440 ? 1.2 : gnd(s) + 1.4;
  PIERS.forEach((s, k) => { const p = at(s), g = Math.min(gnd(s), foot(s)) - 1.5, top = p[1] - 1.5, h = top - g; if (h < 3) return; const big = k && k < PIERS.length - 1, w = big ? 5 : 3; G.push(p[0], 0, p[2], 0, turn(s));
    for (const z of [-1, 1]) { con().box(0, g + h / 2, z * (hw - 1.7), w, h, 3).box(0, g + h / 2, z * (hw - 1.45), w * .62, h, 3.1); con(DIM).box(0, g + h / 2, z * (hw - 5.2), w * .72, h, 4.2); con().box(0, top - .55, z * (hw - 1.4), w + .5, .5, 3.5); if (big && s > 180) con('#8f8878').box(0, .3, z * (hw - 1.9), w + 2.2, 2.2, 4.6); }
    con(DIM).box(0, top - .6, 0, 1.1, 1.2, hw * 1.96); if (big) con(DIM).box(0, g + h * .55, 0, .9, 1.4, hw * 1.7); G.pop(); });
  for (let k = 0; k + 1 < PIERS.length; k++) {
    const a = PIERS[k] + 1.9, b = PIERS[k + 1] - 1.9, S = b - a, ya = foot(PIERS[k]), yb = foot(PIERS[k + 1]), n = Math.max(14, Math.round(S / 4.4)), crown = Math.min(at(a)[1], at(b)[1]) - 2.3;
    const mid = t => { const q = Math.pow(Math.abs(2 * t - 1), 2.12), y0 = Math.min(t < .5 ? ya : yb, crown - S * .16); return crown + (at(a + S * t)[1] - 2.3 - crown) * (1 - q) - (crown - y0) * q; }, th = t => 1.25 + 1.35 * Math.pow(Math.abs(2 * t - 1), 2);
    for (const z of [-1, 1]) { let pv = null; for (let i = 0; i <= n; i++) { const t = i / n, s = a + S * t, m = mid(t), sl = (mid(Math.min(1, t + .01)) - mid(Math.max(0, t - .01))) / (S * (t > .01 && t < .99 ? .02 : .01)), l = Math.hypot(1, sl), e = th(t) / 2, nx = -sl / l * e, ny = e / l, q = (o, u) => V(s + nx * u, z * rib + o, m + ny * u), c = [q(-1.5, 1), q(1.5, 1), q(1.5, -1), q(-1.5, -1)]; if (pv) for (let j = 0; j < 4; j++) { con(j === 2 ? DIM : CON); const f = (j + 1) % 4; G.quad(pv[j], c[j], c[f], pv[f]); } pv = c; } }
    // twin columns off each rib, under cap beams that carry the footways out over the edge
    for (let i = 1; i < n; i++) { const t = i / n, s = a + S * t, dy = at(s)[1] - 1.5, y = mid(t) + th(t) * .42, ry = turn(s), H = dy - .85 - y; con(DIM); const c = V(s, 0, dy - .45); G.box(c[0], c[1], c[2], .62, .9, hw * 1.72, 0, ry); con(); for (const z of [-1, 1]) { const e = V(s, z * (hw - .95), dy - .3); G.box(e[0], e[1], e[2], .5, .55, 1.7, 0, ry); if (H > .3) for (const o of [-1.05, 1.05]) { const f = V(s, z * rib + o, y + H / 2); G.box(f[0], f[1], f[2], .72, H, .62, 0, ry); } } }
    // struts tie the two ribs together
    for (let i = 2; i < n - 1; i += 3) { const t = i / n, s = a + S * t, c = V(s, 0, mid(t)); con(DIM).box(c[0], c[1], c[2], .7, .8, rib * 2 - 2.6, 0, turn(s)); }
  }
  // fascia, slotted parapet and posts
  const st = 5.4, N = Math.floor((L - 1) / st); for (let i = 0; i < N; i++) for (const z of [-1, 1]) { const s = .5 + i * st, s1 = s + st, y = at(s)[1], y1 = at(s1)[1], F = (o0, h0, o1, h1) => { const A = V(s, z * o0, y + h0), B = V(s1, z * o0, y1 + h0), C = V(s1, z * o1, y1 + h1), D = V(s, z * o1, y + h1); if (z > 0) G.quad(A, B, C, D); else G.quad(D, C, B, A); };
    con(); F(hw + .35, -.75, hw + .35, .1); F(hw - .3, -1.5, hw + .35, -.75); F(hw + .35, .1, hw + .12, .1); G.set('#cbc4b5', .9, 0, 0, 18); F(hw + .12, .1, hw + .12, 1.02); F(hw - .16, 1.02, hw - .16, .05); con('#cdc6b7'); F(hw + .2, .98, hw + .2, 1.16); F(hw + .2, 1.16, hw - .24, 1.16); F(hw - .24, 1.16, hw - .24, .98); const p = V(s, z * hw, y + .62); G.box(p[0], p[1], p[2], .5, 1.28, .52, 0, turn(s)); }
  add(G, 0, 0, 0);
}
