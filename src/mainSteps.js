// Switchback beside the City County Building's north entrance. The upper
// flight returns to the elevated walk. Its side walls continue the walk's
// parapets. The first risers blend into the slightly higher map terrain.
const foot = 8.4, turn = 12.1, end = 15.55;
const front = 8.55, middle = 11.2, back = 16.1;
const low = 31.61, landing = 33.12, high = 35.13, exit = 32.98;
const wall = .24, base = 30.8;
const flights = [
  [front, middle, low, landing, 11],
  [middle, back, high, landing, 13],
];

// Endpoints of the concrete parapets. The centre wall runs down to the
// entrance passage. The turning platform is open to the east at grade.
function walls(segment) {
  for (const [v, h] of [[front, low], [middle, high], [back, high]]) {
    segment(v, foot, h + 1.05, turn, landing + 1.05);
    if (v !== middle) segment(v, turn, landing + 1.05, end, exit + 1.05);
  }
  segment(middle, 7.08, 34.75, foot, 34.75);
  segment(front, 8.06, low + 1.05, foot, low + 1.05);
}

export function mainStepsWalk() {
  const decks = [], fences = [];
  const c = Math.cos(.424), s = Math.sin(.424);
  const point = (u, y, v) => [298.75 + c * u + s * v, y, 185.9 - s * u + c * v];
  for (const [a, b, lo, hi] of flights) {
    const v = (a + b) / 2;
    decks.push([...point(foot - .025, lo, v), ...point(turn + .025, hi, v), b - a]);
  }
  const v = (front + back) / 2;
  decks.push([...point(turn, landing, v), ...point(end, exit, v), back - front]);
  walls((z, a, h, b, k) => {
    const [x0, , z0] = point(a, h, z), [x1, , z1] = point(b, k, z);
    fences.push([x0, z0, x1, z1, base, Math.max(h, k) - base]);
  });
  return { decks, fences };
}

// Draw in the portico's local axes, with u east and v toward the river.
export function mainSteps(G) {
  const steel = '#9c9e99', concrete = '#b8b4aa';
  for (const [a, b, lo, hi, n] of flights) {
    const width = b - a, v = (a + b) / 2, run = (turn - foot) / n;
    for (let i = 0; i < n; i++) {
      const u = foot + (i + .5) * run, y = lo + (hi - lo) * (i + .5) / n;
      G.set(i % 2 ? '#aba9a6' : '#afaead', .91).box(u, (y + base) / 2, v, run, y - base, width - .12);
      G.set('#75716b').box(u - Math.sign(hi - lo) * (run / 2 - .032), y + .004, v, .05, .01, width - wall);
    }
    // Stainless rails stand clear of the concrete, with brackets returning
    // to the cheek wall and a short horizontal run at each landing.
    for (const side of [-1, 1]) {
      const z = v + side * (width / 2 - .245);
      G.set(steel, .29, .78).bar([foot, lo + .91, z], [turn, hi + .91, z], .027, 6)
        .box(foot - .21, lo + .91, z, .42, .05, .05);
      if (Math.abs(z - middle) > .3) G.box(turn + .18, hi + .91, z, .36, .05, .05);
      for (const t of [.06, .5, .94]) {
        const u = foot + t * (turn - foot), y = lo + t * (hi - lo);
        G.box(u, y + .87, z, .032, .1, .032).box(u, y + .83, z + side * .07, .035, .035, .14);
      }
    }
  }
  const a = [turn, landing, front], b = [turn, landing, back];
  const c = [end, exit, back], d = [end, exit, front];
  const down = ([u, , v]) => [u, base, v];
  G.set('#ada9a2', .91).quad(a, b, c, d).quad(d, c, down(c), down(d));
  const lowStep = landing - (landing - low) / (2 * flights[0][4]);
  G.quad(a, [turn, lowStep, front], [turn, lowStep, middle], [turn, landing, middle]);
  walls((v, x, h, u, k) => {
    const p = v - wall / 2, q = v + wall / 2;
    G.set(concrete, .89, 0, 0, 15)
      .quad([x, base, p], [x, h, p], [u, k, p], [u, base, p])
      .quad([x, base, q], [u, base, q], [u, k, q], [x, h, q])
      .quad([x, h, p], [x, h, q], [u, k, q], [u, k, p]);
    if (x < foot) G.quad([x, base, p], [x, base, q], [x, h, q], [x, h, p]);
    if (u === end || v === middle && u === turn) G.quad([u, base, p], [u, k, p], [u, k, q], [u, base, q]);
    if (x === foot) {
      G.set('#7b7974');
      for (const z of [p - .012, q + .012]) G.quad([x, h - 1.04, z], [x, h - 1.01, z], [u, k - 1.01, z], [u, k - 1.04, z]);
    }
  });
}
