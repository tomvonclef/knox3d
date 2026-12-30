// The eastern tree beside the Jackson lot in December. Both Central
// photographs resolve the lower fork, a broad fan of laterals and
// patches of retained brown foliage in the upper third of the crown.
// The limbs stand all year. The brown leaves show in winter only, and
// trees.js hangs jacksonLeaves on the twigs for the other seasons. In autumn
// they turn brown, like those that are left in December.
import { rng } from './common.js';
import { noGeo, sprays } from './sprays.js';

export const jacksonTrunk = [194.67, -851.21];

// dry takes the brown leaves, and tips the end of each twig on the map.
export function jacksonTree(g, W, dry = g, tips = []) {
  const [x, z] = jacksonTrunk, random = rng(8377), ground = W.walkAt(x, z);
  for (const to of new Set([g, dry])) to.push(x, ground, z);
  const jitter = () => random() - .5;
  const wood = ['#493e38', '#3c3330', '#50453e', '#443936'];
  const browns = ['#744635', '#663e2a', '#88573e', '#583828', '#684632'];
  function branch(a, b, r, end, sides = 5) {
    g.set(wood[Math.floor(random() * wood.length)], .98).bar(a, b, r, sides, end / r, true);
  }
  function spray(p, angle, reach, rise, level, leaves) {
    const q = [p[0] + reach * Math.cos(angle), p[1] + rise, p[2] + reach * Math.sin(angle)];
    const r = [.005, .007, .012, .018, .03][level];
    branch(p, q, r, r * .64, level < 2 ? 3 : 5);
    if (!level) tips.push([x + q[0], ground + q[1], z + q[2]]);
    if (level) {
      // An upright leader and divergent side shoots. Shorten the low
      // fan along its outside edge so the branches clear the street.
      const n = level > 1 || random() < .38 ? 3 : 2;
      for (let j = 0; j < n; j++) {
        const turn = [0, .78, -.78][j] + jitter() * 1.23;
        const f = .46 + random() * .49;
        const u = j === 0 ? 1 : .48 + random() * .52;
        const bud = p.map((x,k) => x + (q[k]-x) * u);
        spray(bud, angle + turn, reach * f + .034, rise * f + .38 * jitter() + .09, level - 1, leaves);
      }
    }
    if (leaves && (level === 0 || level === 1)) {
      // Bent, individually tilted leaves alternate along the last shoot.
      for (let j = 0; j < 8; j++) {
        const t = random(), u = angle + j * 2.4, dx = .059 * Math.cos(u), dz = .059 * Math.sin(u);
        const a = p[0] + (q[0]-p[0])*t, b = p[1] + rise*t, c = p[2] + (q[2]-p[2])*t;
        const y = jitter() * .15;
        dry.set(browns[Math.floor(random() * browns.length)], .96)
          .quad([a,b,c], [a+dx-dz*.63,b+y*.5+.02,c+dz+dx*.63],
            [a+dx*2.4,b+y,c+dz*2.4], [a+dx+dz*.63,b+y*.5-.017,c+dz-dx*.63]);
      }
    }
  }
  const foot = [0, -.16, 0], bole = [.12, 2.47, -.07], fork = [.24, 3.63, -.09];
  branch(foot, bole, .147, .12, 12);
  branch(bole, fork, .124, .097, 10);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    branch([.35 * Math.cos(a), -.025, .35 * Math.sin(a)], [.018,.49,0], .092, .065);
  }
  // Lower limbs run out almost level. Successive forks rise more
  // steeply toward the estimated top, near y = 34 m.
  for (let i = 0; i < 32; i++) {
    const a = i * 2.4 + jitter() * .28, t = i / 31;
    const reach = .94 + .25 * Math.sin(t * Math.PI) - .54 * t + jitter() * .23;
    const root = [.24 + t * .12, fork[1] + 1.77*t, -.09 - t * .12];
    const origin = [fork[0] + Math.cos(a) * reach, root[1] + .38 + .41 * t, fork[2] + Math.sin(a) * reach];
    if (i === 31) branch(fork, root, .091, .046, 8);
    branch(root, origin, .039 + .009 * t, .031, 6);
    const rise = .29 + t * (1.02 + .24 * Math.min(0, Math.sin(a)));
    spray(origin, a + jitter() * .46, reach * 1.27, rise, 4, i > 5 && i % 5 !== 0);
  }
  for (const to of new Set([g, dry])) to.pop();
}
export const jacksonLeaves = W => { const tips = []; jacksonTree(noGeo, W, noGeo, tips); return sprays(tips, .85, 72); };
