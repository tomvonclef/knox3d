// World's Fair Park: the round court the Sunsphere stands in, with planted terraces and steps climbing to the Clinch Avenue level, and shrubs on the park's banks.
import { Geo, rng } from './common.js';

export const SITE = [-254, 101]; const Y0 = 15.45, DY = 1, K = 8, NT = 144, FLIGHTS = [[.51, 2.1], [-.63, 1.9]];
function stairs(t) {
  const st = Array.from({ length: 46 }, (_, i) => [11.6 + i * .265, 15.32 + .17 * (i + 1)]);
  st.push([t > 0 ? 29 : 26, st.at(-1)[1]]);
  return st;
}

export function courtWalk() {
  const decks = [], fences = [];
  for (const [t,w] of FLIGHTS) {
    const c = Math.cos(t), s = Math.sin(t), st = stairs(t);
    const edge = (r,v) => [SITE[0]+c*r-s*v, SITE[1]+s*r+c*v];
    const centre = ([r,y]) => { const [x,z] = edge(r,0); return [x,y,z]; };
    decks.push([...centre(st[0]), ...centre(st.at(-2)), 2*w], [...centre(st.at(-2)), ...centre(st.at(-1)), 2*w]);
    for (const v of [-w,w]) for (let i=0; i<st.length-1; i+=5) {
      const [a] = st[i], [b,h] = st[Math.min(i+5,st.length-1)];
      fences.push([...edge(a,v), ...edge(b,v), 14.9, h+1.05-14.9]);
    }
  }
  return [decks,fences];
}

// terraces follow the lie of the land: R[k][i] is how far out tier k's wall stands at angle i
function tiers(W) {
  if (W._tiers) return W._tiers; const g = (t, r) => W.groundAt(SITE[0] + Math.cos(t) * r, SITE[1] + Math.sin(t) * r), th = i => i / NT * Math.PI * 2, R = [];
  for (let k = 0; k < K; k++) { let a = Array.from({ length: NT }, (_, i) => { for (let r = 9; r < 28; r += .2) if (g(th(i), r) >= Y0 + k * DY + .3) return r; return 0; });
    // gaps and jumps are bridged along the inner envelope, so that a tier never dives into the bank
    const on = i => { const d = Math.atan2(Math.sin(th(i)), Math.cos(th(i))); return d > -1.72 && d < 1.45; }, near = (i, m, f) => { let o = null; for (let q = -m; q <= m; q++) { const v = a[(i + q + NT) % NT]; if (v && on((i + q + NT) % NT)) o = o === null ? v : f(o, v); } return o; };
    a = a.map((v, i) => on(i) && (v || k < 6) ? near(i, 5, Math.min) || 0 : 0); for (let s = 0; s < 8; s++) a = a.map((v, i) => { const p = a[(i + NT - 1) % NT] || v, n = a[(i + 1) % NT] || v; return v ? (p + 2 * v + n) / 4 : 0; });
    a = a.map((v, i) => { const x = SITE[0] + Math.cos(th(i)) * (v + .8), z = SITE[1] + Math.sin(th(i)) * (v + .8), d = Math.atan2(Math.sin(th(i)), Math.cos(th(i))); return v && (d > -.9 && d < .9 || W.surfAt(x, z) - W.groundAt(x, z) < 1.4) ? v : 0; }); a = a.map((v, i) => v && Math.cos(th(i)) > 0 && Math.sin(th(i))*v > -5.7 && Math.sin(th(i))*v < 3.3 ? 0 : v); if (k) a = a.map((v, i) => v && R[k - 1][i] ? Math.max(v, R[k - 1][i] + .75) : v); R.push(a); }
  const inFlight = (t, r, pad = 0) => FLIGHTS.some(([a, w]) => { const d = Math.atan2(Math.sin(t - a), Math.cos(t - a)); return Math.abs(d) < 1 && Math.abs(Math.sin(d) * r) < w + pad; }); return W._tiers = { R, th, g, inFlight };
}
export function court(W, add) {
  const { R, th, g, inFlight } = tiers(W), G = new Geo(), at = (i, r, y) => [Math.cos(th(i)) * r, y, Math.sin(th(i)) * r], CON = ['#a39c8e', .92, 0, 0, 15], CAP = ['#b9b2a3', .9, 0, 0, 15], BED = ['#54452f', 1, 0, 0, 5];
  for (let k = 0; k < K; k++) for (let i = 0; i < NT; i++) { const j = (i + 1) % NT, a = R[k][i], b = R[k][j]; if (!a || !b || Math.abs(a - b) > 2.5 || inFlight(th(i + .5), a, .15)) continue; const y = Y0 + (k + 1) * DY, n = R[k + 1], o1 = n && n[i] ? n[i] + .05 : a + 1.5, o2 = n && n[j] ? n[j] + .05 : b + 1.5, lo = Math.min(g(th(i), a), g(th(j), b), y - .5) - .4;
    G.set(...CON).quad(at(i, a, lo), at(j, b, lo), at(j, b, y), at(i, a, y)); G.set(...CAP).quad(at(i, a - .05, y + .07), at(j, b - .05, y + .07), at(j, b + .33, y + .07), at(i, a + .33, y + .07)).quad(at(i, a - .05, y - .08), at(j, b - .05, y - .08), at(j, b - .05, y + .07), at(i, a - .05, y + .07)).quad(at(i, a + .33, y + .07), at(j, b + .33, y + .07), at(j, b + .33, y - .2), at(i, a + .33, y - .2));
    G.set(...BED).quad(at(i, a + .33, y - .09), at(j, b + .33, y - .09), at(j, o2, y + .05), at(i, o1, y + .05));
    for (const [e, r, o] of [[i, a, o1], [j, b, o2]]) { const q = e === i ? (i + NT - 1) % NT : (j + 1) % NT, t = e === i ? th(i - .5) : th(j + .5); if (!R[k][q] || Math.abs(R[k][q] - r) > 2.5 || inFlight(t, r, .15)) G.set(...CON).quad(at(e, r, y - 1.5), at(e, o, y - 1.5), at(e, o, y + .05), at(e, r, y + .05)); } }
  // steps, resting on the slope, between sloped cheek walls with rails
  for (const [t, w] of FLIGHTS) { const c = Math.cos(t), s = Math.sin(t), P = (r, v, y) => [c * r - s * v, y, s * r + c * v];
    // The gridded bank is steeper than a stair. Start out on the court
    // and carry one continuous run over it, clear of the steel shoes.
    const st = stairs(t);
    st.forEach(([a, h], i) => { const b = i + 1 < st.length ? st[i + 1][0] : a + .6; G.set('#aaa394', .93, 0, 0, 15);
      if (i < st.length - 1) G.quad(P(a, -w, h - .17), P(a, w, h - .17), P(a, w, h), P(a, -w, h));
      G.quad(P(a, -w, h), P(a, w, h), P(b, w, h), P(b, -w, h)).set('#77715f', .95).quad(P(a + .005, -w, h + .002), P(a + .005, w, h + .002), P(a + .05, w, h + .002), P(a + .05, -w, h + .002)); });
    for (const v of [-1, 1]) for (let i = 0; i < st.length; i += 5) { const A = st[i], B = st[Math.min(i + 5, st.length - 1)]; if (A === B) break; const o = v * w, u = v * (w + .34); G.set(...CON).quad(P(A[0], o, 14.9), P(B[0], o, 14.9), P(B[0], o, B[1] + .38), P(A[0], o, A[1] + .38)).quad(P(A[0], u, 14.9), P(B[0], u, 14.9), P(B[0], u, B[1] + .38), P(A[0], u, A[1] + .38)); G.set(...CAP).quad(P(A[0], o - v * .04, A[1] + .39), P(B[0], o - v * .04, B[1] + .39), P(B[0], u + v * .04, B[1] + .39), P(A[0], u + v * .04, A[1] + .39));
      // The handrail runs through the posts. Adjacent bars need no end caps.
      const rail = (p, h = 1.05) => P(p[0], (o + u) / 2, p[1] + h);
      G.set('#22302c', .45, .5).bar(rail(A, .38), rail(A), .028, 4).bar(rail(A), rail(B), .03, 4, 1, true);
      if (B === st[st.length - 1]) G.bar(rail(B, .38), rail(B), .028, 4);
    }
  }
  // railing along the upper edge
  { let p0 = null; for (let i = 0; i <= NT; i++) { const k = K - 1, q = R[k][i % NT], t = th(i); if (!q || inFlight(t, q, .4)) { p0 = null; continue; } const p = at(i, q + .15, Y0 + K * DY + .05); G.set('#22302c', .45, .5); if (p0) for (const h of [.45, .75, 1.05]) G.bar([p0[0], p0[1] + h, p0[2]], [p[0], p[1] + h, p[2]], h > 1 ? .032 : .018, h > 1 ? 4 : 3); if (i < NT && i % 2 === 0) G.bar(p, [p[0], p[1] + 1.05, p[2]], .03, 4); p0 = p; } }
  // the round slab the Sunsphere stands on
  G.set('#9d968a', .92, 0, 0, 15).cyl(.85, 15.52, .62, 5.8, 1.02, 60);
  add(G, SITE[0], 0, SITE[1]).name = 'sunsphere_plaza';
}
// [x, z, height] of every shrub: thick on the terraces, and with `banks` in drifts on the park's steeper banks
// round planters on the brick plaza on Summit Hill (built in places.js): x, z, radius
export const SUMMIT = [[26, -425, 2.1], [33.4, -429.3, 2.1], [36.9, -421.6, 1.9], [29.5, -418.1, 1.9]];
export function shrubs(W, edge, banks) {
  const { R, th, inFlight } = tiers(W), draw = rng(61), out = [], y = (x, z) => W.groundAt(x, z);
  for (let k = 0; k < K; k++) for (let i = 0; i < NT; i++) { const a = R[k][i], n = R[k + 1]?.[i]; if (!a || inFlight(th(i), a, 1)) continue; const o = n || a + 1.6, d = (a + .33 + o) / 2; for (let m = 0, c = o - a > 2.4 ? 3 : 1 + (draw() < .25); m < c; m++) { if (draw() < .16) continue; const t = th(i + (draw() - .5) * .9), q = c > 1 ? a + .7 + (o - a - 1) * draw() : d; out.push([SITE[0] + Math.cos(t) * q, SITE[1] + Math.sin(t) * q, .7 + draw() * .65, Y0 + (k + 1) * DY - .15]); } }
  // Preserve the bank and Summit plantings when the court changes.
  const r = rng(70237083);
  const n0 = out.length; for (let i = 0; banks && i < 26000 && out.length - n0 < 2400; i++) { const x = -620 + r() * 560, z = -260 + r() * 640; if (Math.hypot(x - SITE[0], z - SITE[1]) < 26) continue; const s = Math.hypot(y(x + 2, z) - y(x - 2, z), y(x, z + 2) - y(x, z - 2)) / 4; if (s < .24 || s > 1.3) continue; const cl = Math.sin(x * .11 + Math.sin(z * .07) * 2) + Math.sin(z * .13 + x * .05); if (cl < -.1 || y(x, z) < 12.2 || W.surfAt(x, z) - y(x, z) > .8 || edge(x, z) < 2.2) continue; out.push([x, z, .8 + r() * r() * 1.5, null]); }
  // scrub above the rocks along the river
  const n1 = out.length; for (let i = 0; banks && i < 90000 && out.length - n1 < 1100; i++) { const x = -620 + r() * 1620, z = 200 + r() * 800, h = y(x, z); if (h < 1.5 || h > 5.2) continue; const s = Math.hypot(y(x + 2, z) - y(x - 2, z), y(x, z + 2) - y(x, z - 2)) / 4; if (s < .2 || W.surfAt(x, z) - h > .8 || edge(x, z) < 2.2 || Math.hypot(x - 313, z - 438) < 42 || Math.sin(x * .09 + z * .05) + Math.sin(z * .17 - x * .06) < -.5) continue; out.push([x, z, .7 + r() * r() * 1.6, null]); }
  for (const [x, z, q] of SUMMIT) for (let k = 0; k < 5; k++) { const a = k * 1.4 + r(), d = k ? q * .55 : 0; out.push([x + Math.cos(a) * d, z + Math.sin(a) * d, (k ? .55 : 1.1) + r() * .35, y(x, z) + .5]); }
  return out;
}
