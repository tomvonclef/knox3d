// Barrel roof at Cooper Street and Daniels Avenue. u runs away from
// Cooper and v across the arch. See references/roof-layouts/north.md.
import { inside } from './campusPlan.js';

const angle = .587, c = Math.cos(angle), s = Math.sin(angle);
const local = (x, z) => [(x + 437.25) * c - (z + 990.75) * s, (x + 437.25) * s + (z + 990.75) * c];
const matches = ([[ring], , , , seed]) => seed === 122 && ring[0] === -4194 && ring[1] === -9913;
const wall = 29.12;
const barrel = v => 31.596 - .022 * (v - .9) ** 2;
const coping = v => Math.max(barrel(v) + .18, 32 - .017 * (v - .4) ** 2);

export function cooperRoof(part, g) {
  if (!matches(part)) return;
  const ring = part[0][0], point = i => local(ring[i] / 10, ring[i + 1] / 10);
  // Use the four original wall vertices. Interpolate along each short
  // end to avoid a crack where the slightly skewed plan meets the arch.
  const at = ([x, z], [u, v], t) => [x + t * (u - x), z + t * (v - z)];
  const high = ([x, z], h) => [x, h(z), z];
  const edge = (a, b, h, base = () => wall) => {
    g.set('#a96048', .9, 0, 0, 16).quad(high(a, base), high(a, h), high(b, h), high(b, base));
  };
  g.push(-437.25, 0, -990.75, 0, angle);
  let last;
  for (let i = 0; i <= 24; i++) {
    const front = at(point(4), point(2), i / 24);
    const back = at(point(6), point(0), i / 24);
    const lip = at(front, back, .013);
    if (!i || i === 24) {
      const [a, b, d] = i ? [back, lip, front] : [front, lip, back];
      edge(a, b, i ? barrel : coping);
      edge(b, d, i ? coping : barrel);
    }
    if (last) {
      const [a, b, d] = last;
      g.set('#939ca4', .68, .18).quad(high(b, barrel), high(lip, barrel), high(back, barrel), high(d, barrel));
      g.set('#c4b6a0', .87).quad(high(a, coping), high(front, coping), high(lip, coping), high(b, coping));
      edge(front, a, coping);
      edge(b, lip, coping, barrel);
      edge(d, back, barrel);
    }
    last = [front, lip, back];
  }

  // The narrow screen and its rear braces stand above the arch.
  // The survey resolves its upper outline but not the face design.
  g.push(-13.84, 0, 0, 0, .018);
  g.set('#515658', .71, .18).box(0, 33.91, .82, .16, 1.92, 5.44);
  g.box(0, 35.32, -.24, .16, .9, 2.56);
  for (const v of [-1.37, .88, 2.9]) {
    g.bar([0, barrel(v) - .08, v], [0, 33.02, v], .08);
    g.bar([0, 34.83, v], [1.62, barrel(v) - .08, v], .06);
  }
  g.pop();
  g.pop();
  return { lid: 1, bare: 1, y1: wall };
}

export function cooperRoofLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  for (let x = -457; x <= -417; x += 2) for (let z = -1009; z <= -973; z += 2) {
    const [u, v] = local(x, z), k = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    if (inside(part[0][0], x, z)) W.surf[k] = u < -14.75 ? coping(v) : barrel(v);
    // Remove the old overhanging gable only along this building's edge.
    else if (Math.abs(u) < 16 && Math.abs(v) < 10.2 && W.surf[k] > 30 && W.surf[k] < 32)
      W.surf[k] = W.groundAt(x, z);
  }
}
