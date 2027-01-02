// Where a divided street becomes one roadway, each half of the map has its own
// yellow line along the inside, and the two don't meet. Here the last meters of
// those lines are left out, and the line that is there is drawn instead.
// Measured in the October 2025 aerial. See references/stripes/riverfront.md
// and references/stripes/north.md.

// The yellow line on the left of a half is left out for the first (from its
// start) or last (to its end) meters: [x, z, which end, meters].
const without = [
  [-945.1, -267.7, 0, 66], [-948.9, -269, 1, 66], // Western Avenue at the bridge over I-40
  [-264.1, 964.8, 0, 24], [-264.1, 964.8, 1, 24], // Neyland Drive at the railroad crossing
];
export function ownYellow(r, s) {
  return r.one && without.some(([x, z, end, far]) => {
    const p = end ? r.p.at(-1) : r.p[0];
    return p[0] === x && p[1] === z && (end ? r.L - s : s) < far;
  });
}

// The double yellow line from the stop line to the bridge.
const western = [[-984.2, -293.9], [-967.5, -282.4], [-948.6, -270]];

export function westernYellow(bar) {
  for (let i = 1; i < western.length; i++) {
    const [[a, b], [c, d]] = [western[i - 1], western[i]], l = Math.hypot(c - a, d - b);
    for (const o of [-.15, .15]) bar(a - (d - b) / l * o, b + (c - a) / l * o, c - (d - b) / l * o, d + (c - a) / l * o, .12, null, 5);
  }
}
