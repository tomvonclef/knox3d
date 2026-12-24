// The raised lawn beside the City County Building. The top of the retaining
// wall stays level as the slope drops toward the river. Its two runs and
// their common height are from the 2016 point cloud, the joints from 2025.
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';

const line = [[213.86, 209.94], [251.45, 240.39], [276.79, 228.04]];
const crest = 31.59, foot = 26.9;

export function courtyardWalk() {
  return line.slice(1).map((b, i) => [...line[i], ...b, foot, crest - foot]);
}

export function courtyard(W, add) {
  const G = new Geo(), random = rng(215);
  for (const [x, z, u, v] of courtyardWalk()) {
    const length = Math.hypot(u - x, v - z), panels = Math.round(length / 3.05);
    G.push(x, 0, z, 0, Math.atan2(z - v, u - x));
    G.set('#958e84', .9).box(length / 2, (foot + crest) / 2, 0, length, crest - foot, .32);
    // Eight-foot formwork with a joint halfway down, on the exposed side.
    for (let i = 0; i < panels; i++) {
      const a = i * length / panels, b = (i + 1) * length / panels;
      const base = W.groundAt(x + (u - x) * i / panels, z + (v - z) * i / panels);
      G.set(shade('#bcb5a8', .95 + .09 * random()), .93, 0, 0, 15);
      G.quad([a, foot, .19], [b - .024, foot, .19], [b - .024, crest, .19], [a, crest, .19]);
      G.set('#938a80');
      for (let y = crest - 1.22; y > base - 1; y -= 1.22) {
        G.quad([a, y, .212], [b, y, .212], [b, y + .023, .212], [a, y + .023, .212]);
      }
    }
    G.pop();
  }
  const m = add(G, 0, 0, 0);
  m.name = 'city_county_building_lawn'; m.material = lit();
}
