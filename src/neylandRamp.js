// The south ramp crosses the lower parking lot below the video board.
// Work in the stadium's field axes. Along it, s increases downhill and
// d runs across the deck. Heights are relative to Shields-Watkins Field.
const C = 1 / Math.hypot(1, .27), S = .27 * C;
const START = 7.67, END = 87.5, HALF = 5.75, TOP = 20.74, FOOT = 9, THICK = .64;
const at = (s, d = 0) => [130.38 + s * S + d * C, TOP + (FOOT - TOP) * (s - START) / (END - START), s * C - d * S];
const left = at(START, -HALF), right = at(START, HALF);
const landing = [[120.95, TOP, -7.7], [right[0], TOP, -7.7], right, left, [120.95, TOP, left[2]]];

// Heights on the two edges of the lot, from the ground returns under
// the sides of the deck. The map originally joined its top to the lot.
const grade = [[-12, 1.1, .96], [-4, 1.4, 1.96], [5, 1.57, 2.91], [20, 3.2, 4.13],
  [40, 5.19, 5.67], [57, 6.66, 6.6], [72, 7.97, 7.78], [85, 8.97, 8.93]];
function below(s, d) {
  let i = 1;
  while (i < grade.length - 1 && grade[i][0] < s) i++;
  const a = grade[i - 1], b = grade[i], t = (s - a[0]) / (b[0] - a[0]);
  const edge = j => a[j] + (b[j] - a[j]) * t;
  return edge(1) + (edge(2) - edge(1)) * Math.max(0, Math.min(1, .5 + d / 12));
}

function rampAxes(st) {
  const c = Math.cos(st.a), q = Math.sin(st.a);
  return (x, z) => {
    const u = (x - st.cx) * c + (z - st.cz) * q - 130.38, v = (z - st.cz) * c - (x - st.cx) * q;
    return [u * S + v * C, u * C - v * S];
  };
}

// Reject stalls running into the toe of the ramp, before any become
// tailgate tents. Allow both vehicles and tents in the higher clearance.
export function rampBlocksParking(W) {
  const st = W.city.stadium, local = rampAxes(st);
  return (x, z) => {
    const [s, d] = local(x, z);
    if (s < START || s > END + 1.2 || Math.abs(d) > HALF + 1.25) return false;
    return st.y + at(Math.min(s, END))[1] - THICK - W.groundAt(x, z) < 2.9;
  };
}

export function lowerNeylandGround(W) {
  const st = W.city.stadium, local = rampAxes(st);
  // First lower grid vertices. Then remove the false hill from the
  // underlying walk cells. The ramp itself is a separate walk surface.
  for (const offset of [0, 2]) {
    for (let x = -424 + offset; x <= -336; x += 4) for (let z = 932 + offset; z <= 1024; z += 4) {
      const [s, d] = local(x, z);
      if (s < -10 || s > 85 || Math.abs(d) > 10) continue;
      if (offset === 0) {
        const k = (z + 1024) / 4 * 513 + (x + 1024) / 4, h = st.y + below(s, d);
        // Ease into the original fill under the seating at the top landing.
        const weight = Math.min(1, (s + 10) / 6, (d + 10 + Math.max(0, s - 10)) / 9);
        if (W.ground[k] > h + .22) W.ground[k] += weight * (h - W.ground[k]);
      } else {
        const k = W.cell(x, z), h = W.groundAt(x, z);
        if (W.cost0[k] && W.navH[k] > h + .45) W.navH[k] = h;
      }
    }
  }
}

function rails(segment) {
  for (const d of [-HALF, HALF]) for (let i = 0; i < 10; i++) {
    const a = START + (END - START) * i / 10, b = START + (END - START) * (i + 1) / 10;
    segment(at(a, d), at(b, d));
  }
  segment(landing[0], landing[1]);
  segment(landing[1], landing[2]);
  segment(landing[4], landing[3]);
}

export function neylandWalk(W) {
  const st = W.city.stadium, c = Math.cos(st.a), q = Math.sin(st.a), decks = [], walls = [];
  const world = ([x, y, z]) => [st.cx + c * x - q * z, st.y + y, st.cz + q * x + c * z];
  const strip = (a, b, width) => decks.push([...world(a), ...world(b), width]);
  strip(at(START), at(END), HALF * 2);
  // The landing is square to the field, with its outside corner clipped
  // where the incline starts. The short strip closes the oblique joint.
  const mid = (right[2] - 7.7) / 2;
  strip([120.95, TOP, mid], [right[0], TOP, mid], right[2] + 7.7);
  strip([120.95, TOP, left[2] - 1.5], [left[0], TOP, left[2] - 1.5], 3.03);
  strip([at(START - 3.2)[0], TOP, at(START - 3.2)[2]], at(START), HALF * 2);
  rails((a, b) => {
    const [x, y, z] = world(a), [u, h, v] = world(b);
    walls.push([x, z, u, v, Math.min(y, h), 1.17 + Math.abs(y - h)]);
  });
  return [decks, walls];
}

// Draw with the stadium mesh builder, keeping this file free of imports
// so the terrain reader and the walk generator use the same measurements.
export function neylandRamp(G, gnd) {
  const shift = ([x, y, z], h) => [x, y + h, z];
  const slab = (points, joint) => {
    const down = points.map(p => shift(p, -THICK));
    G.set('#a6a097', .86, 0, 0, 15);
    for (let i = 1; i + 1 < points.length; i++) {
      G.tri(points[0], points[i + 1], points[i]).tri(down[0], down[i], down[i + 1]);
    }
    for (let i = 0; i < points.length; i++) {
      if (i === joint) continue;
      const j = (i + 1) % points.length;
      G.quad(points[i], points[j], down[j], down[i]);
    }
  };
  slab(landing, 2);
  slab([left, right, at(END, HALF), at(END, -HALF)], 0);
  for (let i = 0; i < 8; i++) {
    const s = START + 10 * i;
    G.set('#97938b', .88, 0, 0, 15).bar(shift(at(s, -5.51), -.94), shift(at(s, 5.51), -.94), .68);
    for (const d of [-4.29, 4.29]) {
      const [x, y, z] = at(s, d), foot = gnd(x, z) - .63;
      G.box(x, (foot + y - 1) / 2, z, .81, y - 1 - foot, .82);
    }
  }
  rails((a, b) => {
    G.set('#be6623', .52, .32).bar(shift(a, 1.17), shift(b, 1.17), .056, 5, 1, true);
    G.set('#817d74', .53, .29);
    for (const h of [.19, .57, .92]) G.bar(shift(a, h), shift(b, h), .038, 4, 1, true);
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2);
    for (let i = 0; i < n; i++) {
      const p = a.map((v, j) => v + (b[j] - v) * i / n);
      G.bar(p, shift(p, 1.17), .056, 5, 1, true);
    }
  });
}
