// The two utility poles on the east walk of Central south of the tracks,
// with their transformers, and the cables between them. Read off the owner's
// December 28, 2026 photographs IMG_8370, 8371, 8373 and 8374. The runs that
// cross two photographs agree within 20 cm in height.
import { cornerPoint as A } from './depotPlan.js';
import { front, POLES } from './tracksPlan.js';

const TURN = 38.2 * Math.PI / 180, GRAY = '#6a6964', STEEL = '#8f999f', CAN = '#a2a7aa', GLASS = '#5b4138';
const P = (s, t, y) => { const [x, z] = A(s, t); return [x, y, z]; };
const cable = (g, a, b, sag, r, n = 12) => { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < n; i++) g.bar(p(i / n), p((i + 1) / n), r, 4, 1, true); };
const wire = (g, r, ...q) => { g.set('#17181a', .7, .1); g.hose(q, r, Math.max(8, q.length * 5), 4); };
// Porcelain in sheds on a pin.
const insulator = (g, x, y, z, n = 3) => { g.set(GLASS, .4, .1); for (let i = 0; i < n; i++) g.cyl(x, y + .06 + i * .055, z, .052 - i * .004, .03, 9); g.set('#7b7d7d', .5, .5).cyl(x, y + .02, z, .012, .1, 5); };
// A transformer: tank, lid, number, bushings and its bracket to the pole.
function can(g, x, y, z, r, h, fins) {
  g.set(CAN, .5, .3).cyl(x, y, z, r, h, 20).cyl(x, y + h / 2 + .02, z, r + .02, .05, 20).set('#7e8385', .5, .3).cyl(x, y - h / 2, z, r * .97, .02, 20); g.set('#c8cac8', .4, .1).cyl(x + .1, y + h / 2 + .16, z, .045, .26, 9).cyl(x - .14, y + h / 2 + .13, z + .1, .035, .2, 9);
  g.set('#c8a02c', .6).box(x, y + h * .22, z - r - .004, .2, .1, .012).box(x, y + h * .02, z - r - .004, .13, .09, .012); g.set('#2a2b2c', .7); for (const e of [-.12, 0, .12]) g.box(x + r + .03, y + h * .35, z + e, .08, .06, .05);
  if (fins) { g.set('#8a8f91', .5, .3); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; g.box(x + Math.sin(a) * (r + .09), y - .05, z + Math.cos(a) * (r + .09), .02, h * .72, .2, 0, a); } }
}
const topOf = { gray: 38.5, steel: 38.3 };

function grayPole(g, W) {
  const [s, t] = POLES.gray, [x, z] = A(s, t), y = W.groundAt(x, z); g.push(x, 0, z, 0, TURN);
  g.set(GRAY, .9, 0, 0, 15).cyl(0, (y + topOf.gray) / 2, 0, .215, topOf.gray - y, 16, .68); g.set('#3f3f3c', .9); for (let h = y + 3; h < topOf.gray; h += .5) g.cyl((h * 2 | 0) % 2 ? .1 : -.1, h, -.19 + (h - y) * .004, .017, .03, 6, 1, Math.PI / 2);
  // Crossarm along Central's width, a short pair below it, and the cans.
  g.set('#77756c', .9, 0, 0, 15).box(0, 37.93, -.2, 2.4, .13, .11).box(0, 37.2, -.22, 1.2, .07, .07).box(0, 37.05, .22, 1.2, .07, .07); g.set('#85888a', .5, .5).bar([-.75, 37.9, -.2], [0, 37.35, -.18], .018, 4).bar([.75, 37.9, -.2], [0, 37.35, -.18], .018, 4); for (const u of [-1.1, 1.1]) insulator(g, u, 37.99, -.2); insulator(g, 0, 38.5, 0); for (const [u, h] of [[-.5, 37.24], [.5, 37.24], [-.3, 37.09], [.45, 37.09]]) { g.push(u, h, h > 37.2 ? -.22 : .22, .5); insulator(g, 0, 0, 0, 5); g.pop(); }
  can(g, .82, 34.75, 0, .42, 1.42, true); can(g, -.8, 34.7, .06, .4, 1.4); can(g, .02, 34.6, .74, .4, 1.35); g.set('#8d9292', .5, .4); for (const h of [34.3, 35.15]) g.box(0, h, .05, 1.1, .1, .16).box(0, h, .3, .14, .1, .5);
  // Straps, conduit, a cabinet on the far side, a small box and a patch.
  g.set('#a4a6a4', .45, .5); for (const h of [27.15, 27.95]) g.cyl(0, h, 0, .213, .07, 16); g.set('#55564f', .7).cyl(-.17, 28.6, -.12, .018, 8.4, 6).cyl(.12, 29, -.18, .012, 9, 5); g.set('#7f8687', .55, .3).box(-.52, 27.42, .2, .4, .68, .34).box(-.52, 27.77, .2, .43, .03, .38); g.set('#5d6366', .6, .3).box(-.52, 27.42, .025, .36, .62, .012); g.set('#8c9294', .5, .4).hose([[-.38, 27.5, .1], [-.3, 27.58, -.02], [-.21, 27.3, -.1], [-.2, 26.9, -.1]], .03, 10, 6).box(-.36, 26.05, .05, .2, .36, .16).cyl(-.24, 25.1, -.1, .02, 1.6, 6); g.set('#6d776d', .85).cyl(0, 25.5, 0, .217, .45, 16).set('#c9c9c2', .6).box(.04, 25.95, -.215, .09, .12, .01);
  // Street lamp on a bent arm, and an older one on the back.
  g.set('#8b8d8a', .5, .4).hose([[-.1, 32, 0], [-1, 32.35, -.02], [-1.75, 32.72, -.04], [-2.05, 32.7, -.05]], .045, 14, 7).push(-2.4, 32.66, -.05, 0, 0, .1).sph(0, 0, 0, .3, 14, 9, .3).box(0, -.02, 0, .62, .07, .24).cyl(.02, .12, 0, .035, .1, 8).pop(); g.set('#ffe2b4', .4, 0, -30).box(-2.45, 32.585, -.05, .34, .03, .18); g.set('#8f918d', .6, .3).sph(.2, 31.75, .16, .15, 12, 8, 1.6);
  g.pop();
}
function steelPole(g, W) {
  const [s, t] = POLES.steel, [x, z] = A(s, t), y = W.groundAt(x, z); g.push(x, 0, z, 0, TURN);
  g.set(STEEL, .5, .35).cyl(0, (y + topOf.steel) / 2, 0, .235, topOf.steel - y, 16, .5); g.set('#15171b', .6, .15).cyl(0, y + 1.58, 0, .25, 3.1, 16, .97); g.set('#8b9296', .55, .3).cyl(-.27, y + 4.6, .06, .075, 9.2, 10).cyl(-.27, y + 7.6, .06, .095, 3.2, 10); g.set('#17181a', .7).tor(-.3, y + 9.1, .1, .22, .045, 6, 14, .4); g.set('#b9bcb8', .6, .2).box(-.36, y + 8.2, -.05, .16, .26, .16); g.set('#a9afb2', .45, .5); for (const h of [25.6, 28.2, 30, 31.4, 32.8]) g.cyl(0, h, 0, .245 - (h - y) * .007, .05, 16);
  for (const [h, L] of [[38.02, 2.3], [36.05, 2.2]]) { g.set('#8b8f8e', .75, .1).box(0, h, -.16, L, .13, .11); for (const u of [-L / 2 + .12, L / 2 - .12]) insulator(g, u, h + .06, -.16); insulator(g, .32, h + .06, -.16); }
  // Bars with cutouts and arresters, then the ring of three cans.
  g.set('#8d9293', .5, .5); for (const [h, d] of [[35.75, -.25], [35.6, .25], [34.95, -.2]]) g.box(0, h, d, 1.5, .06, .06); for (const [u, h, d] of [[-.68, 35.75, -.25], [-.45, 35.75, -.25], [.4, 35.75, -.25], [.66, 35.75, -.25], [-.6, 35.6, .25], [.55, 35.6, .25], [-.62, 34.95, -.2], [.6, 34.95, -.2]]) { g.push(u, h - .2, d - .08, .35, 0, u * .4); insulator(g, 0, 0, 0, 7); g.pop(); g.set('#c9ccca', .4, .1).box(u, h + .3, d, .1, .16, .1); }
  can(g, .78, 34.15, -.05, .3, 1.12); can(g, -.78, 34.05, -.05, .3, 1.12); can(g, -.05, 34.4, .62, .3, 1.05); g.set('#8d9292', .5, .4); for (const h of [33.8, 34.5]) g.box(0, h, 0, .95, .09, .12).box(0, h, .2, .12, .09, .4); g.set('#17181a', .7).tor(0, 33.35, 0, .4, .035, 7, 22); g.set('#17181a', .7, .1); for (const e of [-1, 1]) g.hose([[e * 1.08, 34.4, -.05], [e * 1.12, 33, 0], [e * .95, 31.4, 0], [e * .5, 31, 0], [e * .12, 30.8, 0]], .018, 14, 4);
  g.set('#b0b2ae', .5, .3).hose([[.1, 30.6, -.1], [.3, 30.8, -.3], [.45, 30.85, -.5]], .03, 8, 6).push(.6, 30.85, -.7, 0, .9).sph(0, 0, 0, .26, 14, 9, .42).pop(); g.set('#ffe2b4', .4, 0, -26).sph(.6, 30.76, -.7, .14, 10, 6, .3); g.pop();
}

export function tracksPoles(g, W) {
  grayPole(g, W); steelPole(g, W);
  const [gs, gt] = POLES.gray, [ss, st] = POLES.steel, rail = (o, y) => P(-15.7 + o, 42, y), n = [-(st - gt), ss - gs], L = Math.hypot(...n), side = (o) => [n[0] / L * o, n[1] / L * o], k = (at, o, y) => { const [a, b] = side(o); return P(at[0] + a, at[1] + b, y); };
  g.set('#191a1c', .7, .1);
  // Over the tracks from the pole by the mill: three on the crossarms and a
  // pair below them, then on to the steel pole.
  for (const [o, y, y0] of [[1.1, 38.2, 38.94], [0, 38.75, 39.04], [-1.1, 38.2, 38.94]]) { cable(g, rail(o, y0), P(gs + o, gt - .2, y - .02), .55, .013, 14); cable(g, P(gs + o, gt - .2, y - .02), P(ss + o, st - .16, 38.27), .35, .013, 8); }
  cable(g, rail(.1, 35.15), P(gs - .2, gt, 33.82), .35, .013, 14); cable(g, rail(.12, 35.05), P(gs - .2, gt, 33.7), .4, .021, 14); cable(g, P(gs, gt, 32.35), k([ss, st], .1, 31.45), .55, .042, 10); cable(g, P(gs + .15, gt, 32.2), k([ss, st], -.12, 31.2), .5, .02, 10); for (const [o, y0, y1] of [[.35, 34, 34.9], [-.35, 33.9, 34.9], [.2, 33.1, 33.3]]) cable(g, k([gs, gt], o, y0), k([ss, st], o, y1), .4, .013, 8);
  // Five heavy service cables to the weatherheads of the Melting Pot.
  const head = (u, o, y) => { const [x, z] = front(u, o); return [x, y, z]; }; for (const [i, [y0, y1, sag, r]] of [[33.55, 31.35, .75, .022], [33.45, 31.2, .78, .022], [33.3, 31.05, .72, .022], [33.1, 31.1, .95, .026], [32.95, 30.95, .92, .026]].entries()) { const a = P(gs - .22, gt - .05 + i * .04, y0), b = head(.35 + i * .05, .35 + i * .06, y1); cable(g, a, b, sag, r, 14); }
  // Loops of slack where they part at the pole.
  for (let i = 0; i < 7; i++) { const a = i * .9, q = (u, y, v) => P(gs + u, gt + v, y); wire(g, .013 + (i % 3) * .004, q(-.2, 33.6 - i * .11, 0), q(-.75 - .1 * Math.sin(a), 33.55 + .15 * Math.cos(a), .1), q(-1.05, 33.05 - .08 * i, .05 * Math.sin(a)), q(-.6, 32.75 - .05 * i, -.1), q(.1, 32.6 + .06 * i, -.25), q(.5, 33.1 - .05 * i, -.1)); }
  for (const e of [[-.8, 34], [.82, 34.05], [.02, 33.95]]) wire(g, .02, P(gs + e[0], gt, e[1]), P(gs + e[0] * .95, gt, 33.6), P(gs + e[0] * .5, gt, 33.3), P(gs, gt - .2, 33.35));
  // Light lines across the street: to the roof of the Melting Pot, and one
  // with its splice hanging loose.
  const roof = (u, y) => { const [x, z] = front(u, -.3); return [x, y, z]; }; g.set('#191a1c', .7, .1); cable(g, P(gs, gt, 31.7), roof(14.5, 33.3), .35, .009, 12); cable(g, P(gs, gt, 31.45), roof(17.6, 33.7), .45, .012, 12); cable(g, P(gs, gt, 31.3), roof(20.6, 33.75), .5, .008, 12); wire(g, .02, P(gs - .1, gt, 31.6), P(gs - 1, gt + .45, 31.3), P(gs - 1.35, gt + .6, 30.8), P(gs - 1.9, gt + .85, 30.75), P(gs - 2.6, gt + 1.2, 30.98));
  // From the steel pole over the street toward Jackson.
  for (const [u, y0, y1] of [[24.5, 32.1, 33.8], [31, 31.3, 33.9]]) cable(g, P(ss, st, y0), roof(u, y1), .5, .012, 10);
  // Two guys down to one anchor by the mural’s corner. The guard of the
  // second has slid up its wire.
  { const foot = P(-8.55, 75.3, W.groundAt(...A(-8.55, 75.3))); for (const [y, a, b] of [[37.9, .015, .145], [34.1, .26, .48]]) { const head = P(gs + .2, gt, y), q = k => foot.map((v, i) => v + (head[i] - v) * k); g.set('#8f9393', .5, .5).bar(q(0), q(1), .007, 5); g.set('#c39a26', .6).bar(q(a), q(b), .028, 7); } }

}
