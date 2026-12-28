// What stands on flat roofs. Unsurveyed roofs get one maker's units set out in rows on the building's own axis, ducts between them, a crop of vents,
// and, by age and size, a stair head, skylights or chimneys. Big pieces draw from any distance; small ones share the street tiles.
import { Geo, rng } from './common.js';
import { Tiles } from './street.js';

const GAL = '#9a9d9b', DK = '#2b2e2f', M = {};
const fan = (G, x, y, z, r) => { G.set('#1c1f20', .85, .1).cyl(x, y + .07, z, r, .16, 8).set('#6b706f', .5, .5); const h = y + .17; G.quad([x - r, h, z + .04], [x + r, h, z + .04], [x + r, h, z - .04], [x - r, h, z - .04]).quad([x - .04, h, z + r], [x + .04, h, z + r], [x + .04, h, z - r], [x - .04, h, z - r]); };
const curb = (G, w, d) => G.set('#56544e', .95).box(0, .14, 0, w + .1, .28, d + .1);
// packaged unit: plain box, coil side in louvers, sloped intake hood, fans on top
const rtu = (w, h, d, fans, hood) => () => { const G = new Geo(); curb(G, w, d); G.part = 1; G.set('#ffffff', .62, .15, 0, 5).box(0, .28 + h / 2, 0, w, h, d); G.part = 0; G.set('#5c6160', .72, .3, 0, 17);
  G.box(w * .27, .28 + h * .5, 0, w * .36, h * .74, d + .03).box(w * .5 + .008, .28 + h * .5, 0, .02, h * .74, d * .8);
  if (hood) G.set('#b1b2ab', .6, .2).quad([-w / 2, .28 + h * .85, -d * .4], [-w / 2 - .5, .28 + h * .42, -d * .4], [-w / 2 - .5, .28 + h * .42, d * .4], [-w / 2, .28 + h * .85, d * .4]).tri([-w / 2, .28 + h * .85, d * .4], [-w / 2 - .5, .28 + h * .42, d * .4], [-w / 2, .28 + h * .42, d * .4]).tri([-w / 2, .28 + h * .85, -d * .4], [-w / 2, .28 + h * .42, -d * .4], [-w / 2 - .5, .28 + h * .42, -d * .4]);
  for (let i = 0; i < fans; i++) fan(G, w * (.5 - .22 * (i * 1.6 + 1)), .28 + h, 0, Math.min(d * .36, .5)); return G; };
M.rtuS = rtu(1.7, 1, 1.15, 1, true); M.rtuM = rtu(2.7, 1.35, 1.6, 2, true); M.rtuL = rtu(4.9, 1.9, 2.3, 2, true);
M.cond = () => { const G = new Geo(); G.set('#4c4a45', .95).box(0, .07, 0, 1.05, .14, 1.05); G.part = 1; G.set('#ffffff', .7, .2, 0, 17).box(0, .55, 0, .86, .86, .86); G.part = 0; fan(G, 0, .98, 0, .36); return G; };
M.stack = () => { const G = new Geo(); G.set('#77736a', .85, .1).cyl(0, .06, 0, .17, .12, 5, .45, 0, 0, 0, true).set('#8c8a83', .7, .2).box(0, .38, 0, .1, .76, .1); return G; };
M.mush = () => { const G = new Geo(); G.set('#6b6963', .9).box(0, .24, 0, .62, .48, .62).set(GAL, .5, .5, 0, 5).cyl(0, .58, 0, .5, .24, 7, .45); return G; };
M.goose = () => { const G = new Geo(); G.set(GAL, .5, .5, 0, 5).cyl(0, .4, 0, .12, .8, 5, 1, 0, 0, 0, true).bar([-.04, .8, 0], [.34, .86, 0], .11, 4).bar([.27, .9, 0], [.33, .68, 0], .1, 4); return G; };
M.hatch = () => { const G = new Geo(); G.set('#8d8a82', .8, .1).box(0, .2, 0, .95, .4, 1.15).set(GAL, .5, .5, 0, 5).box(0, .43, 0, 1.05, .07, 1.25).set('#c79b1c', .6, .1); for (const s of [-1, 1]) G.bar([s * .5, .1, .6], [s * .5, 1.3, .6], .025, 3); G.bar([-.5, 1.3, .6], [.5, 1.3, .6], .025, 3); return G; };
M.sky = () => { const G = new Geo(); G.set('#7a766c', .85).box(0, .18, 0, 1.6, .36, 2.5).set('#46545a', .18, .3, 0, 0); G.quad([-.78, .36, -1.2], [-.78, .36, 1.2], [0, .82, 1.2], [0, .82, -1.2]).quad([.78, .36, 1.2], [.78, .36, -1.2], [0, .82, -1.2], [0, .82, 1.2]).tri([-.78, .36, 1.2], [.78, .36, 1.2], [0, .82, 1.2]).tri([.78, .36, -1.2], [-.78, .36, -1.2], [0, .82, -1.2]); G.set('#c3c0b5', .6, .2); for (const z of [-1.2, -.4, .4, 1.2]) for (const s of [-1, 1]) G.bar([s * .79, .37, z], [0, .85, z], .028, 3); G.bar([0, .84, -1.22], [0, .84, 1.22], .035, 3); return G; };
M.dish = () => { const G = new Geo(); G.set('#6b6f6f', .5, .5).cyl(0, .5, 0, .045, 1, 5).box(0, .05, 0, .8, .1, .8).set('#c9c8c0', .5, .1).cyl(.1, 1.15, 0, .52, .1, 10, .3, 0, 0, 1.1).bar([.1, 1.15, 0], [.62, 1.42, 0], .015, 3); return G; };
M.aerial = () => { const G = new Geo(); G.set('#8f9391', .5, .6).cyl(0, 2, 0, .035, 4, 4).box(0, .05, 0, .7, .1, .7); for (let i = 0; i < 4; i++) G.box(0, 2.9 + i * .3, 0, .9 - i * .15, .02, .02); return G; };
M.chim = () => { const G = new Geo(); G.part = 1; G.set('#ffffff', .95, 0, 0, 16).box(0, .9, 0, .95, 1.8, .62).box(0, 1.78, 0, 1.1, .16, .77); G.part = 0; G.set('#3a2c25', .95).box(0, 1.87, 0, .8, .04, .48).set('#8d5236', .9).cyl(-.22, 2.02, 0, .13, .36, 6, .85, 0, 0, 0, true).cyl(.22, 2.02, 0, .13, .36, 6, .85, 0, 0, 0, true); return G; };
// stair head: block walls, a door, a lean-to roof
M.stair = () => { const G = new Geo(); G.part = 1; G.set('#ffffff', .95, 0, 0, 15); const w = 1.35, d = 2, a = 2.7, b = 2.35, q = (...p) => G.quad(...p); q([-w, 0, d], [w, 0, d], [w, a, d], [-w, a, d]); q([w, 0, -d], [-w, 0, -d], [-w, b, -d], [w, b, -d]); q([w, 0, d], [w, 0, -d], [w, b, -d], [w, a, d]); q([-w, 0, -d], [-w, 0, d], [-w, a, d], [-w, b, -d]); G.part = 0;
  G.set('#6f716d', .8, .1).quad([-w - .12, a + .06, d + .2], [w + .12, a + .06, d + .2], [w + .12, b + .04, -d - .1], [-w - .12, b + .04, -d - .1]).box(0, a - .02, d + .2, w * 2 + .24, .16, .04).set('#4f5a58', .6, .2, 0, 5).box(.2, 1.05, d + .01, .95, 2.1, .05).set('#b9b5aa', .8).box(.2, 2.14, d + .02, 1.1, .08, .06).set(DK, .5, .3).box(.2, 2.35, d + .08, .2, .14, .14); return G; };
M.tower = () => { const G = new Geo(); G.set('#4d5150', .8, .3).box(0, .3, 0, 3.7, .12, 3).set('#7f8381', .6, .3, 0, 17).box(0, 1.6, 0, 3.6, 2.5, 2.9).set('#a4a7a3', .6, .3, 0, 5).box(0, 2.95, 0, 3.7, .3, 3); for (const s of [-.9, .9]) { G.set('#8b8f8d', .5, .4).cyl(s, 3.4, 0, .85, .7, 12, 1.08, 0, 0, 0, true).set('#141616', .9).cyl(s, 3.3, 0, .85, .02, 12); } for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) G.set('#4d5150', .8, .3).box(i * 1.6, .15, j * 1.2, .16, .3, .16); return G; };

const UNIT = ['#a8a79f', '#bdb9ab', '#8e938f', '#c9c7bf', '#9c9a8c', '#b4b6b2'], BRK = ['#6a4034', '#755044', '#5a382f', '#857260', '#8f8a7e'];
// their shadows: plain boxes, or nothing for what is thinner than a shadow texel
const bx = (w, h, d, y = 0) => G => G.box(0, y + h / 2, 0, w, h, d), SH = {
  rtuS: bx(1.9, 1.3, 1.15), rtuM: bx(2.9, 1.65, 1.6), rtuL: bx(5.1, 2.2, 2.3), cond: bx(.9, 1, .9), stack: () => { }, mush: bx(.7, .66, .7), goose: () => { }, hatch: bx(1, .46, 1.2), sky: bx(1.6, .55, 2.5), dish: bx(.5, 1.5, .8), aerial: () => { }, chim: bx(1, 2.1, .7),
  stair: bx(2.8, 2.6, 4.2), tower: bx(3.7, 3.7, 3) };
export class Roofs {
  constructor(lin) { this.l = []; this.measured = []; this.lin = lin; }
  add(P, y, H, sid, seed, an, col, stone) { this.l.push([P, y, H, sid, seed, an, col, stone]); }
  // small: the street's own tiles. Returns the tiles that hold the big pieces.
  build(small, pip, q) {
    const big = new Tiles(M, 512, SH), sm = Object.fromEntries(['cond', 'stack', 'mush', 'goose', 'hatch', 'dish', 'aerial'].map(k => [k, big.proto(k)])), lin = this.lin; let nu = 0;
    // Small condensers share their prototype with the street tiles.
    for (const k of ['cond', 'rtuS', 'rtuM', 'rtuL', 'tower']) big.proto(k).roofUnit = true;
    const finish = lin('#b4b6b2');
    for (const [kind, x, y, z, angle, scale, height] of this.measured) {
      big.put(kind, x, y, z, angle, scale, finish, height);
      if (big.proto(kind).roofUnit) nu++;
    }
    for (const [P, y, H, sid, seed, an, col] of this.l) { const ux = Math.cos(an), uz = -Math.sin(an), R = rng((seed * 7919 | 0) + 13); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, A = 0; const r = P[0]; for (let i = 0; i < r.length; i++) { const p = r[i], b = r[(i + 1) % r.length], u = p.x * ux + p.y * uz, v = -p.x * uz + p.y * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); A += p.x * b.y - b.x * p.y; } A = Math.abs(A / 2); if (A < 45) continue;
      const at = (u, v) => [u * ux - v * uz, u * uz + v * ux], used = [], pick = a => a[(R() * a.length) | 0];
      const fits = (u, v, w, d, m = .75) => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const [x, z] = at(u + i * (w / 2 + m), v + j * (d / 2 + m)); if (!pip(x, z, P)) return false; } return !used.some(([a, b, c, e]) => Math.abs(a - u) < (c + w) / 2 + .35 && Math.abs(b - v) < (e + d) / 2 + .35); };
      const put = (S, k, u, v, w, d, t = 0, s = 1, tint = null, m) => { if (!fits(u, v, w, d, m)) return false; used.push([u, v, w, d]); const [x, z] = at(u, v); S.put(k, x, y, z, an + t, s, tint); return true; };
      const W = u1 - u0, D = v1 - v0, old = sid === 0 || sid === 1, uk = .75 + .4 * R(), ut = lin(pick(UNIT)).map(q2 => q2 * uk), wall = old ? lin(pick(BRK)) : lin(pick(['#a8a294', '#b9b3a4', '#8c8980']));
      const tryN = (n, f) => { for (let i = 0; i < n; i++) if (f(u0 + W * (.04 + .92 * R()), v0 + D * (.04 + .92 * R()))) return true; return false; };
      if (A > 150 && H > 6.5 && R() < .78) tryN(24, (u, v) => put(big, 'stair', u, v0 + D * (R() < .5 ? .16 : .84) + (v - v0 - D / 2) * .1, 2.9, 4.4, R() < .5 ? 0 : Math.PI, 1, wall, .15));
      // Preserve the following seeded placements on roofs that passed
      // the former tank eligibility test but never received a tank.
      if (old && H > 13 && H < 40 && A > 260) R();
      if (old && H < 26 && R() < .42) { const n = 1 + (R() * 3 | 0), v = v0 + D * (.3 + .4 * R()), c = u0 + W * (.25 + .5 * R()); for (let i = 0; i < n; i++) put(big, 'sky', c + (i - n / 2) * 3.4, v, 1.7, 2.6); }
      if (old && H < 24 && R() < .6) for (let i = 0, n = 1 + (R() * 3 | 0); i < n; i++) { const e = R() < .5; tryN(10, (u, v) => put(big, 'chim', e ? u : (R() < .5 ? u0 + .95 : u1 - .95), e ? (R() < .5 ? v0 + .8 : v1 - .8) : v, .9, .6, e ? 0 : Math.PI / 2, .85 + R() * .4, wall, -.1)); }
      // units in one or two rows, all from one maker; a duct runs behind the larger ones
      const n = Math.min(q.shadow > 2000 ? 22 : 12, Math.round(A / (110 + 130 * R()) * (sid === 5 ? 1.2 : 1))), kind = A < 260 ? (R() < .55 ? 'cond' : 'rtuS') : A < 1100 ? pick(['rtuS', 'rtuM', 'rtuM', 'cond']) : pick(['rtuM', 'rtuL', 'rtuL']), [uw, ud] = { cond: [1, 1], rtuS: [2.3, 1.2], rtuM: [3.3, 1.7], rtuL: [5.5, 2.4] }[kind], rows = n > 5 ? 2 + (R() * 2 | 0) : 1, gap = uw + .5 + R() * R() * (A > 900 ? 14 : 4), turn = R() < .5 ? 0 : Math.PI; let left = Math.max(n, R() < .6 ? 1 : 0);
      for (let k = 0; k < rows && left; k++) { const v = v0 + D * ((k + .5 + (R() - .5) * .5) / rows), m = Math.min(left, Math.max(1, Math.ceil(n / rows))), s = u0 + W * (.12 + .3 * R()), got = []; for (let i = 0; i < m; i++) { const u = s + i * gap + (R() - .5) * .3; if (u > u1) break; const alt = kind !== 'cond' && R() < .16; if (alt ? put(big, 'cond', u, v, 1.1, 1.1, 0, 1, ut) : put(big, kind, u, v + (R() - .5) * .25, uw, ud, turn, .94 + R() * .1, ut)) { got.push(u); left--; nu++; } }
        if (got.length > 1 && kind !== 'cond' && R() < .75) { const dv = v + (ud / 2 + .75) * (R() < .5 ? 1 : -1), a = got[0], b = got.at(-1), w = kind === 'rtuL' ? .8 : .5, L = b - a; if (L < 40 && fits((a + b) / 2, dv, L, w, .2)) { const [x, z] = at((a + b) / 2, dv), G = new Geo(); used.push([(a + b) / 2, dv, L, w]); G.push(x, y, z, 0, an).set('#a5a8a4', .5, .45, 0, 5).box(0, .3 + w / 2, 0, L, w, w); G.set('#7f8381', .5, .5); for (let c = -L / 2; c <= L / 2 + .01; c += Math.max(2, L / Math.ceil(L / 2.6))) G.box(c, .3 + w / 2, 0, .06, w + .08, w + .08); G.set('#4c4a45', .95).box(0, .15, 0, L * .98, .3, w * .5); for (const u of got) G.set('#a5a8a4', .5, .45, 0, 5).box(u - (a + b) / 2, .3 + w / 2, (v - dv) * .5, w * .9, w * .8, Math.abs(v - dv) - .2); G.pop(); small.geo(G, x, z); } } }
      // vents follow the pipes below, so they come in loose lines
      const nv = Math.min(q.shadow > 2000 ? 18 : 8, Math.round(A / 55 * (.6 + .8 * R()))); let lu = 0, lv = 0, run = 0; for (let i = 0; i < nv; i++) { if (!run) { lu = u0 + W * R(); lv = v0 + D * R(); run = 1 + (R() * 4 | 0); } run--; const t = R(), k = t < .56 ? 'stack' : t < .76 ? 'mush' : t < .9 ? 'goose' : 'cond'; put(small, sm[k], lu, lv, .5, .5, R() * 6.28, .8 + R() * .45, k === 'cond' ? ut : null, .15); lu += (R() - .3) * 5; lv += (R() - .5) * 1.2; }
      if (A > 200 && R() < .5) tryN(8, (u, v) => put(small, sm.hatch, u, v, 1.2, 1.4)); if (R() < .3) tryN(6, (u, v) => put(small, sm.dish, u, v, 1.1, 1.1, R() * 6.28)); if (R() < .2) tryN(6, (u, v) => put(small, sm.aerial, u, v, .8, .8, R() * 3, .8 + R() * .5));
      // gas line on sleepers
      if (A > 220 && R() < .65) { const v = v0 + D * (.15 + .7 * R()), a = u0 + W * .12, b = u0 + W * (.5 + .4 * R()); let ok = true; for (let u = a; u < b; u += 2) { const [x, z] = at(u, v); if (!pip(x, z, P)) ok = false; } if (ok) { const [x, z] = at((a + b) / 2, v), G = new Geo(), L = b - a; G.push(x, y, z, 0, an).set(R() < .5 ? '#b08d2a' : '#7e7a72', .7, .2).bar([-L / 2, .22, 0], [L / 2, .22, 0], .045, 4).set('#4b3a2b', .95); for (let c = -L / 2 + .4; c < L / 2; c += 2.6) G.box(c, .09, 0, .16, .18, .5); G.pop(); small.geo(G, x, z); } }
    } this.n = nu; return big; }
}
