// The two road bridges over the Tennessee River and their reflections.
import { Geo } from './common.js';
export const isGayBridge = d => /South Gay/.test(d[3] || '') && d[1] > 90;
const GAY_FIRST = 44.4, GAY_BAY = 76.83;
export const GAY_LAMP_OFFSET = 4.86;
export const GAY_LAMPS = Array.from({ length: 24 }, (_, i) => GAY_FIRST + (i - 1.5) * GAY_BAY / 4);
export const isHenley = d => /Henley/.test(d[3] || '') && d[0].length > 200;
// Pair of lamps at each station, in meters from the north end of the mapped deck.
export const HENLEY_LAMPS = [7, 33, 67, 89.5, 105.6, 128.5, 150.8, 171.5, 199.6, 222.8, 245, 267, 295.9, 318.3, 339, 366.55, 388.8, 410.8, 433.45, 461.5, 490.2, 523.6];
const PIERS = [67, 128.5, 199.6, 295.9, 366.55, 433.45, 490.2], CON = '#c6c1b4', DIM = '#b3aea1';
// The river shows both road bridges upside down: the mirrored ray meets each bridge's upright plane, and what stands there replaces the sky
export const MIRROR = `
vec3 spans(vec3 p, vec3 r, vec3 c){ vec3 lit=uSunCol*.1+uZen*.5+uHor*.35;
 for(int b=0;b<2;b++){ vec2 a=b<1?vec2(37.9,395.):vec2(434.,243.6), e=b<1?vec2(303.5,872.5):vec2(592.4,688.4); vec2 d=normalize(e-a), n=vec2(-d.y,d.x); float dn=dot(r.xz,n); if(abs(dn)<.03) continue; float t=dot(a-p.xz,n)/dn; if(t<1.||t>1400.) continue;
  float u=dot(p.xz+r.xz*t-a,d), y=p.y+r.y*t, w=1.+t*.012, top=b<1?33.6-u*.0125:27.9-u*.0048; if(u<0.||u>length(e-a)||y>top+w) continue; float k=0.;
  if(b<1){ vec2 q=u<128.5?vec2(67.,128.5):u<199.6?vec2(128.5,199.6):u<295.9?vec2(199.6,295.9):u<366.55?vec2(295.9,366.55):u<433.45?vec2(366.55,433.45):vec2(433.45,490.2); float m=abs(2.*(u-q.x)/(q.y-q.x)-1.), hl=(q.y-q.x)*.5, cr=top-4.8, ar=cr-(cr-1.)*m*m*(.65+.35*m*m); k=max(smoothstep(4.+w,3.5-w*.4,(1.-m)*hl),smoothstep(ar-w,ar,y)*mix(1.,.5,smoothstep(ar+2.,ar+4.,y))); k=max(k,smoothstep(top-3.-w,top-2.5,y)); }
  else { float m=abs(fract((u-44.4)/76.83)*2.-1.); k=max(smoothstep(.93-w*.02,.96,m)*step(y,8.4)*.9,smoothstep(top-2.-w,top-1.5,y)); float ar=top-7.35-8.22*m*m; k=max(k,.45*smoothstep(ar-w,ar,y)); }
  k*=1.-smoothstep(top-w,top+w,y); c=mix(c,(b<1?vec3(.5,.48,.43):vec3(.1,.2,.16))*lit,k*.9*(1.-smoothstep(500.,1400.,t))); }
 { // the stone piers of the Gay Street Bridge are long across the river, so the nearest one is met as a box; and the water is dark where it touches them
  vec2 a=vec2(434.,243.6), d=normalize(vec2(592.4,688.4)-a), n=vec2(-d.y,d.x), q=vec2(dot(p.xz-a,d),dot(p.xz-a,n)); float bay=76.83; if(q.x>30.&&q.x<450.&&abs(q.y)<260.){ q.x-=44.4+clamp(floor((q.x-44.4)/bay+.5),0.,5.)*bay; vec2 h=vec2(1.87,6.1), rr=vec2(dot(r.xz,d),dot(r.xz,n)); rr+=vec2(lessThan(abs(rr),vec2(1e-4)))*1e-4; vec2 t1=(-h-q)/rr, t2=(h-q)/rr, lo=min(t1,t2), hi=max(t1,t2); float t=max(lo.x,lo.y), y=p.y+r.y*t, w=.4+t*.03;
   float k=step(t,min(hi.x,hi.y))*step(0.,t)*(1.-smoothstep(8.6-w,8.6+w,y)); c=mix(c,vec3(.27,.2,.15)*lit*(lo.x>lo.y?.8:1.1),k*.85); vec2 o=max(abs(q)-h,0.); c*=1.-.6*exp(-length(o)*.75); } }
 if(uNight>.05){ // after dark: the lamps along both decks, and the lit windows of the north bank, drawn out by the waves
  vec3 g=vec3(0.); for(int b=0;b<2;b++){ vec2 a=b<1?vec2(37.9,395.):vec2(434.,243.6), e=b<1?vec2(303.5,872.5):vec2(592.4,688.4); vec2 d=normalize(e-a), n=vec2(-d.y,d.x); float dn=dot(r.xz,n); if(abs(dn)<.03) continue; float t=dot(a-p.xz,n)/dn; if(t<1.||t>1200.) continue; float u=dot(p.xz+r.xz*t-a,d), y=p.y+r.y*t, w=1.2+t*.011, hy=b<1?42.7-u*.0125:33.7-u*.0048; if(u<0.||u>length(e-a)) continue; float pitch=b<1?22.5:19.21, fu=(fract((u+(b<1?0.:13.2))/pitch)-.5)*pitch; g+=vec3(1.,.62,.3)*2.6*exp(-fu*fu/(w*w))*exp(-(y-hy)*(y-hy)/(w*w*5.)); }
  if(r.z<-.05){ float t=(330.-p.z)/r.z; if(t>1.){ float x=p.x+r.x*t, y=p.y+r.y*t-12.; float b=h21(vec2(floor(x/34.),3.)), H=8.+60.*b*b; vec2 k=vec2(x/6.5,y/4.2); float on=step(.7,h21(floor(k)))*step(0.,y)*step(y,H)*step(-420.,x)*step(x,900.); vec2 f=abs(fract(k)-.5); g+=mix(vec3(1.,.7,.4),vec3(.8,.88,1.),step(.8,h21(floor(k)+9.)))*on*smoothstep(.5,.2,f.x)*.9*exp(-t*.0012); } }
  c+=g*uNight*uNight; }
 return c; }`;
export function deckProfile(W, d) {
  const P = []; let L = 0;
  for (let i = 0; i < d[0].length; i += 3) { const q = [d[0][i] / 10, d[0][i + 2] / 10, d[0][i + 1] / 10]; if (i) { const p = P.at(-1); L += Math.hypot(q[0] - p[0], q[2] - p[2]); } P.push([...q, L]); }
  const at = s => { let i = 0; while (i < P.length - 2 && P[i + 1][3] < s) i++; const a = P[i], b = P[i + 1], l = b[3] - a[3], t = (s - a[3]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
  const hw = d[1] / 20 + 1.2, V = (s, o, y) => { const p = at(s); return [p[0] - p[4] * o, y, p[2] + p[3] * o]; }, gnd = s => { const p = at(s); return Math.max(W.groundAt(p[0], p[2]), -4.5); }, turn = s => { const p = at(s); return Math.atan2(-p[4], p[3]); };
  return { L, at, hw, V, gnd, turn };
}

// Stations in meters from the north end. A wider solid panel crosses
// each pier, with a lantern on either edge. The 2025 west view shows
// ten rounded openings between ordinary posts.
export function henleyPanels(L) {
  const anchors = [0, ...HENLEY_LAMPS, L];
  const posts = [];
  for (let i = 0; i < anchors.length; i++) {
    const s = anchors[i], width = PIERS.includes(s) ? 3.78 : .684;
    if (i) {
      const prev = posts.at(-1);
      const a = prev.s + prev.width / 2, b = s - width / 2;
      const n = Math.max(1, Math.round((b - a + .684) / 5.57));
      for (let k = 1; k < n; k++) posts.push({ s: a - .342 + (b - a + .684) * k / n, width: .684 });
    }
    posts.push({ s, width });
  }
  return posts;
}

export function henleyParapet(G, profile) {
  const { L, at, V, hw, turn } = profile;
  const posts = henleyPanels(L);
  for (const side of [-1, 1]) {
    const pt = (s, y, o) => V(s, side * (hw + o), at(s)[1] + y);
    for (let i = 0; i < posts.length; i++) {
      const { s, width } = posts[i], wide = width > 1;
      G.push(...pt(s, 0, 0), 0, turn(s));
      G.set('#d2cbbd', .92, 0, 0, 15).box(0, .652, 0, width, 1.17, .56);
      if (HENLEY_LAMPS.includes(s)) {
        // Keep the mast in the bridge silhouette beyond street prop
        // range. Its inward light still uses the shared night plan.
        G.set('#333339', .54, .46).box(0, 1.424, 0, .388, .44, .38)
          .cyl(0, 5.343, 0, .098, 7.536, 7, .63, 0, 0, 0, true);
        for (const h of [5.25, 7.45]) G.box(0, h, -side * .14, .045, .045, .33);
        G.box(0, 9.11, -side * .24, .2, .13, .57)
          .set('#fff2d8', .4, 0, -.15).box(0, 9.03, -side * .32, .17, .04, .34);
      }
      for (const d of wide ? [-1, 1] : [0]) {
        G.set('#c1baad', .92, 0, 0, 15).cyl(d * .857, .706, side * .311, .199, .089, 10, 1, Math.PI / 2);
        if (!d && HENLEY_LAMPS.includes(s)) continue;
        const x = d * 1.656;
        G.set('#383737', .54, .42).box(x, 1.37, 0, .395, .301, .333);
        G.set('#f4ead4', .41, 0, -.46).box(x, 1.356, side * .17, .293, .202, .025);
      }
      G.pop();
      if (!i) continue;
      const prev = posts[i - 1], a = prev.s + prev.width / 2, b = s - width / 2;
      // Profile strips follow the longitudinal grade from post to post.
      const band = (u, v, y, o, h, z) => G.quad(pt(u, y, o), pt(v, y, o), pt(v, h, z), pt(u, h, z));
      G.set('#c6c1b4', .92, 0, 0, 15);
      const start = prev.s;
      band(start, s, -.75, .35, .1, .35);
      band(start, s, -1.5, -.3, -.75, .35);
      band(start, s, .1, .35, .1, -.265);
      band(start, s, -.65, .385, -.57, .385);
      band(a, b, .1, .16, .345, .16);
      band(a, b, .1, -.16, .345, -.16);
      band(a, b, .345, -.16, .345, .16);
      band(a, b, .963, .2, 1.151, .2);
      band(a, b, 1.151, .2, 1.151, -.2);
      band(a, b, 1.151, -.2, .963, -.2);
      band(a, b, .963, -.2, .963, .2);
      const n = Math.max(2, Math.round((b - a) / .482)), step = (b - a) / n;
      for (let j = 0; j < n; j++) {
        const u = a + j * step, v = u + step, l = u + .235 * step, r = v - .235 * step;
        for (const o of [-.16, .16]) {
          band(u, l, .345, o, .963, o);
          band(r, v, .345, o, .963, o);
          G.tri(pt(l, .835, o), pt(l, .963, o), pt(l + step * .144, .963, o));
          G.tri(pt(r, .835, o), pt(r, .963, o), pt(r - step * .144, .963, o));
        }
        for (const [x, sign] of [[l, 1], [r, -1]]) {
          G.quad(pt(x, .345, -.16), pt(x, .345, .16), pt(x, .835, .16), pt(x, .835, -.16));
          const y = x + sign * step * .144;
          G.quad(pt(x, .835, -.16), pt(x, .835, .16), pt(y, .963, .16), pt(y, .963, -.16));
        }
      }
    }
  }
}

// Henley Street Bridge, six open-spandrel concrete arches on broad piers.
export function henley(W, add) {
  const d = W.city.decks.find(isHenley); if (!d) return;
  const G = new Geo(), { L, at, hw, V, gnd, turn } = deckProfile(W, d);
  // The river piers stand 199.6, 295.9, 366.55 and 433.45 m along the LiDAR parapet line.
  // The second land pier lies in the median between the two carriageways of Neyland Drive.
  // Keep the two ribs centered under the surveyed deck.
  const con = (c = CON) => G.set(c, .92, 0, 0, 15), rib = 6.1, wet = s => s > 180 && s < 440;
  PIERS.forEach((s, k) => {
    const p = at(s), water = wet(s), g = water ? -.75 : gnd(s) - 1.5, top = p[1] - 1.46, h = top - g;
    if (h < 3) return;
    G.push(p[0], 0, p[2], 0, turn(s));
    con(DIM).box(0, top - .53, 0, 4.9, 1.1, 2 * hw - .45);
    if (!water) {
      con().box(0, g + h / 2, 0, 4.6, h, 2 * rib + 3.5);
      G.pop(); return;
    }
    // Solid below the openings. The projecting face of each pier sweeps out at the waterline.
    con(DIM).box(0, (g + 7.9) / 2, 0, 3.3, 7.9 - g, 2 * rib);
    // Its underside is 2 cm below that of the pier, or the two flicker.
    G.set('#756b5a', .95, 0, 0, 15).box(0, -.25, 0, 6.7, 1.04, 21.6);
    // Both 2025 views show a pair of low fixtures on each southern
    // sill and a short ladder on its north face. See J14.
    if (s === 366.55 || s === 433.45) {
      for (const side of [-1, 1]) {
        const z = side * 1.74;
        G.set('#343239', .62, .25).box(-1.16, 7.976, z, .64, .16, .68)
          .box(-1.16, 8.13, z, .43, .26, .57, 0, 0, -.43)
          .set('#ccc8c2', .46).box(-1.363, 8.223, z, .03, .13, .37, 0, 0, -.43);
      }
      G.set('#4a4844', .65, .25);
      for (const z of [3.12, 3.69]) {
        G.box(-1.84, 7.96, z, .06, 4.25, .06);
        for (const y of [6.08, 7.74]) G.box(-1.73, y, z, .24, .055, .06);
      }
      for (let i = 0; i < 8; i++) G.box(-1.84, 6.04 + i * .3, 3.405, .05, .043, .58);
      G.box(-1.84, 10.06, 3.405, .06, .06, .6);
    }
    for (const z of [-1, 1]) {
      con().box(0, g + h / 2, z * rib, 4.7, h, 3.3);
      for (const x of [-1, 1]) con().box(x * 2.04, g + h / 2, z * 7.63, .67, h, .7);
      const profile = [[.25, 10.45], [.68, 10.45], [1, 9.75], [1.5, 9.25], [2.2, 8.91], [3.2, 8.72], [top, 8.22]];
      const pt = (i, x, inside) => [x * 1.75, profile[i][0], z * (inside ? 7.7 : profile[i][1])];
      for (let i = 1; i < profile.length; i++) {
        con(i < 3 ? '#8f8069' : CON).quad(pt(i - 1, -z), pt(i - 1, z), pt(i, z), pt(i, -z));
        for (const x of [-1, 1]) {
          const a = x !== z;
          G.quad(pt(i - 1, x, a), pt(i - 1, x, !a), pt(i, x, !a), pt(i, x, a));
        }
      }
      // The pale pier face has two narrow construction joints. The
      // foot is darker up to the water stain above the projecting base.
      const front = y => 8.72 - .5 * (y - 3.2) / (top - 3.2);
      for (const y of [7.44, 15.18, top - 3.5]) {
        G.set('#a8a193', .94).box(0, y, z * front(y), 3.49, .025, .024);
      }
      if (k === 2 || k === 3) {
        // Arched channel light recess, red lens and projecting shelf.
        const f = front(8.44);
        G.set('#201e20', .82).box(0, 8.427, z * f, .444, .824, .054)
          .cyl(0, 8.839, z * f, .222, .054, 14, 1, Math.PI / 2);
        G.set('#54504a', .57, .4).box(0, 8.011, z * (f + .102), .485, .044, .271)
          .box(0, 7.877, z * (f + .092), .059, .257, .163)
          .cyl(0, 8.087, z * (f + .078), .125, .101, 8);
        G.set('#e53517', .4, .1, 2).cyl(0, 8.186, z * (f + .078), .099, .1, 10);
      }
      // Maintenance ladder visible at the north pier in the west view.
      if (k === 2 && z === 1) {
        G.set('#b2ac99', .55, .38);
        for (const x of [1.856, 2.195]) {
          G.cyl(x, 2.59, 8.206, .025, 4.68, 6);
          for (const y of [.69, 2.31, 4.53]) G.box(x, y, 8.078, .048, .05, .294);
        }
        for (let i = 0; i < 15; i++) G.cyl(2.025, .51 + i * .3048, 8.207, .019, .341, 5, 1, 0, 0, Math.PI / 2);
      }
    }
    G.pop();
  });
  for (let k = 0; k + 1 < PIERS.length; k++) {
    const a = PIERS[k], b = PIERS[k + 1], S = b - a, bays = Math.round((S - 4.2) / 5.45), n = bays * 2;
    // The main arch has a shallow crown 1.8 m thick, and turns down more steeply at its feet.
    const crown = at((a + b) / 2)[1] - 3, foot = s => wet(s) ? 1.15 : gnd(s) + .5;
    const ya = foot(a), yb = foot(b), arch = t => {
      const q = (2 * t - 1) ** 2;
      return crown - (crown - (t < .5 ? ya : yb)) * q * (.65 + .35 * q);
    };
    const depth = t => 1.78 + 2.95 * (2 * t - 1) ** 2;
    for (const z of [-1, 1]) {
      let prev;
      for (let i = 0; i <= n; i++) {
        const t = i / n, s = a + S * t, y = arch(t), pt = (o, h) => V(s, z * rib + o, h);
        const row = [pt(-1.3, y), pt(1.3, y), pt(1.3, y - depth(t)), pt(-1.3, y - depth(t))];
        if (prev) for (let j = 0; j < 4; j++) {
          const f = (j + 1) % 4;
          con(j === 2 ? DIM : CON).quad(prev[j], prev[f], row[f], row[j]);
        }
        prev = row;
      }
    }
    // One solid column per rib. Each floor beam reaches out over the full width of both footways.
    for (let i = 1; i < bays; i++) {
      const s = a + 2.1 + (S - 4.2) * i / bays, t = (s - a) / S, p = at(s), y = arch(t) - .32, beam = p[1] - 2.55;
      G.push(p[0], 0, p[2], 0, turn(s));
      con(DIM).box(0, beam + .55, 0, .82, 1.1, 2 * hw - .6);
      if (beam > y) for (const z of [-1, 1]) con().box(0, (beam + y) / 2, z * rib, .83, beam - y + .12, 2.35);
      // The last two ties north of the south river pier are in adjacent
      // bays in both 2025 views. See K14 in references/riverfront/bridges.md.
      const tie = b === 433.45 && i >= bays - 2 ? i === bays - 2 : i % 2 === 1;
      if (tie) con(DIM).box(0, arch(t) - depth(t) / 2, 0, .83, .95, 2 * rib - 2.35);
      G.pop();
    }
  }
  henleyParapet(G, { L, at, V, hw, turn });
  add(G, 0, 0, 0).name = 'henley_street_bridge';
}

const GAY_RUNOUT = 7;
export function gayBridgeWalk(W) {
  const decks = [], fences = [], d = W.city.decks.find(isGayBridge);
  if (!d) return [decks, fences];
  const { L, hw, V, at } = deckProfile(W, d);
  const rail = (s, e, z, h) => {
    const a = V(s, z, at(s)[1]), b = V(e, z, at(e)[1]);
    fences.push([a[0], a[2], b[0], b[2], Math.min(a[1], b[1]), h + Math.abs(a[1] - b[1])]);
  };
  for (const [s, sign] of [[0, 1], [L, -1]]) {
    const y = at(s)[1], outer = s - sign * GAY_RUNOUT, inner = s + sign * 8;
    decks.push([...V(outer, 0, y), ...V(inner, 0, y), hw * 2]);
    for (const side of [-1, 1]) rail(outer, s, side * (hw - .3), 1.27);
  }
  for (const side of [-1, 1]) for (let i = -2; i < 22; i++) {
    const s = GAY_FIRST + GAY_BAY * i / 4;
    rail(s, s + GAY_BAY / 4, side * GAY_LAMP_OFFSET, .63);
  }
  return [decks, fences];
}

// Gay Street Bridge. The two approaches each end halfway across an arch.
// A complete span has twelve 21 ft panels and four lamp pairs.
export function gayBridge(W, add) {
  const d = W.city.decks.find(isGayBridge); if (!d) return;
  const G = new Geo(), { L, at, V, hw, turn, gnd } = deckProfile(W, d);
  const rib = 3.74, green = '#447f70', web = '#305e52', shade = '#214d41';
  const steel = (c = green) => G.set(c, .58, .3, 0, 5);
  const rod = (a, b, w) => G.bar(a, b, w, 4, 1, true);
  // The ground falls away along the sides of the road. Retain the approaches
  // behind the abutments and carry the footway walls to the first metal railing.
  for (const [s, sign] of [[0, 1], [L, -1]]) {
    const p = at(s), l = GAY_RUNOUT;
    G.push(p[0], p[1], p[2], 0, turn(s));
    G.set('#746255', .9, 0, 0, 13).box(sign * (6 - l) / 2, -4.8, 0, l + 6, 9.35, 2 * hw - .18);
    G.set('#878579', .94, 0, 0, 15).box(-sign * l / 2, -.095, 0, l, .24, hw * 2);
    for (const side of [-1, 1]) {
      const z = side * (hw - .31);
      G.set('#695c50', .94, 0, 0, 13).box(-sign * l / 2, .49, z, l, 1.1, .49);
      G.set('#897f71', .91, 0, 0, 15).box(-sign * l / 2, 1.07, z, l, .13, .55);
      G.box(-sign * .39, .66, z, .76, 1.34, .71).box(-sign * .39, 1.37, z, .86, .14, .81);
    }
    G.pop();
  }
  // The low lattice portals span the two lanes. The laser picked up both top rails.
  for (const s of [6.45, 466.95]) {
    const p = at(s), half = GAY_LAMP_OFFSET;
    G.push(p[0], p[1], p[2], 0, turn(s));
    steel(shade);
    for (const h of [6.12, 6.6]) G.box(0, h, 0, .13, .094, 2 * half + .16);
    for (let i = 0; i < 25; i++) {
      const z = half * (2 * i / 25 - 1), next = z + 2 * half / 25;
      rod([0, 6.12, z], [0, 6.6, next], .031);
      rod([0, 6.6, z], [0, 6.12, next], .031);
    }
    for (const z of [-1, 1]) {
      G.box(0, 3.32, z * half, .14, 6.7, .14).box(0, .36, z * half, .4, .72, .4);
      const curve = i => {
        const a = i * Math.PI / 16;
        return [0, 4.93 + 1.17 * Math.sin(a), z * (half - 1.17 + 1.17 * Math.cos(a))];
      };
      for (let i = 0; i < 8; i++) rod(curve(i), curve(i + 1), .04);
      for (const [dy, dz, r] of [[.28, .31, .22], [.16, .64, .12], [.61, .16, .11]]) {
        G.tor(0, 6.12 - dy, z * (half - dz), r, .014, 3, 14, 0, Math.PI / 2);
      }
    }
    G.pop();
  }
  // LiDAR picks out the coping and both raised bearing blocks, 90 cm higher.
  for (let k = 0; k < 6; k++) {
    const s = GAY_FIRST + k * GAY_BAY, p = at(s), top = k < 3 ? 8.44 : 7.62;
    const wet = k >= 2 && k <= 4, base = wet ? -.85 : gnd(s) - 5;
    G.push(p[0], 0, p[2], 0, turn(s));
    // Battered masonry with rounded ends, a narrow ledge and a dark waterline.
    if (top > gnd(s)) {
      const lay = (y0, y1, r0, r1, c, lid = false) => {
        const outline = (y, r) => {
          const ring = [];
          for (const z of [-1, 1]) for (let i = 0; i <= 6; i++) {
            const a = Math.PI * i / 6;
            ring.push([-z * r * Math.cos(a), y, z * (4.32 + r * Math.sin(a))]);
          }
          return ring;
        };
        const A = outline(y0, r0), B = outline(y1, r1);
        G.set(c, .91, 0, 0, 13);
        for (let i = 0; i < A.length; i++) {
          const j = (i + 1) % A.length;
          G.quad(A[i], A[j], B[j], B[i]);
          if (lid) G.tri(B[i], B[j], [0, y1, 0]).tri(A[j], A[i], [0, y0, 0]);
        }
      };
      if (wet) lay(base, .48, 1.99, 1.96, '#514133');
      lay(wet ? .48 : base, top - .29, 1.96, 1.63, '#765949');
      lay(top - .29, top, 1.76, 1.76, '#977764', true);
      for (const z of [-rib, rib]) {
        G.set('#977764', .91, 0, 0, 13).box(0, top + .44, z, 2.63, .88, 2.31);
        steel(shade).box(0, top + .98, z, 1.82, .2, 1.4);
        steel().box(0, top + 1.2, z, 1.48, .25, 1.1);
        for (const x of [-1, 1]) rod([x * .63, top + 1.32, z], [x * .2, top + 3.3, z], .14);
      }
    }
    G.pop();
  }
  const panel = GAY_BAY / 12;
  // Slotted concrete curbs carry the lanterns and separate the footways from traffic.
  for (const side of [-1, 1]) {
    const z = side * GAY_LAMP_OFFSET;
    const P = (s, h) => V(s, z, at(s)[1] + h);
    for (let i = -6; i < 66; i++) {
      const s = GAY_FIRST + panel * i, a = P(s, .48), b = P(s + panel, .48);
      const dx = b[0] - a[0], dz = b[2] - a[2], dy = b[1] - a[1];
      G.set('#898578', .93, 0, 0, 15);
      G.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.hypot(dx, dy, dz) + .025, .3, .46, 0, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz)));
      const p = P(s + panel / 2, .19);
      G.box(p[0], p[1], p[2], .75, .34, .4, 0, turn(s));
    }
  }
  // Lower chord ordinates read at each panel joint. End posts stand on the masonry.
  const depth = [15.57, 13.12, 11.19, 9.56, 8.34, 7.61, 7.35];
  let prev;
  for (let i = -6; i <= 66; i++) {
    const s = GAY_FIRST + panel * i, p = at(s);
    const j = Math.abs(i % 12), n = Math.min(j, 12 - j);
    const lo = p[1] - depth[n], hi = p[1] - 1.86;
    const pt = (z, t) => V(s, z * rib, lo + (hi - lo) * t);
    G.push(p[0], 0, p[2], 0, turn(s));
    steel(web).box(0, hi + .09, 0, .33, .62, hw * 2 - .18);
    steel().box(0, lo, 0, .29, .31, rib * 2);
    for (const z of [-1, 1]) {
      const bottom = n ? lo : (i < 36 ? 8.44 : 7.62) + 1.2;
      steel().box(0, (bottom + hi) / 2, z * rib, n ? .25 : .48, hi - bottom, n ? .35 : .57);
      if (!n) {
        G.set('#921f1c', .7, .1).box(0, lo + 2.2, z * (rib + .32), .54, .57, .12);
        steel(shade).box(0, lo + 1.86, z * (rib + .42), .59, .09, .39);
      }
    }
    G.pop();
    for (const z of [-1, 1]) {
      steel(shade);
      if (n <= 1) rod(pt(z, 0), pt(-z, 1), .09);
      if (!prev) continue;
      rod(prev(z, 0), pt(-z, 0), .083);
      // The first two panels either side of a pier brace at half height.
      steel(web);
      if (n === 1) {
        rod(prev(z, 0), pt(z, .5), .11);
        rod(prev(z, 1), pt(z, .5), .11);
      } else if (prev.n === 1) {
        rod(prev(z, .5), pt(z, 0), .11);
        rod(prev(z, .5), pt(z, 1), .11);
      } else rod(prev(z, n > prev.n ? 1 : 0), pt(z, n > prev.n ? 0 : 1), .115);
      steel(green);
      const A = prev(z, 0), B = pt(z, 0), C = pt(z, 1), D = prev(z, 1);
      rod(D, C, .25);
      const dx = B[0] - A[0], dz = B[2] - A[2], dy = B[1] - A[1], l = Math.hypot(dx, dz);
      G.push((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, 0, Math.atan2(-dz, dx), Math.atan2(dy, l));
      G.box(0, 0, 0, Math.hypot(l, dy) + .07, .58, .48);
      steel(web).box(0, -.31, 0, Math.hypot(l, dy) + .07, .07, .63);
      G.pop();
    }
    // Six longitudinal stringers visible between the floor beams from the greenway.
    if (prev) for (let j = -5; j <= 5; j += 2) {
      const offset = j * .54;
      steel(web);
      rod(V(s - panel, offset, prev.y + .2), V(s, offset, hi + .2), .2);
    }
    pt.n = n; pt.y = hi; prev = pt;
  }
  add(G, 0, 0, 0).name = 'gay_street_bridge';
}
