// Finds bridge piers and other supports that stand in a street, on a railroad
// track or on a service road. It cuts the finished shapes 1.5 m above the
// ground under every bridge, so it also sees the piers that landmarks draw
// themselves. tools/piers.mjs prints the list and test/piers.test.js compares
// it with test/piers.json.
import * as T from 'three';
import { deckShapes } from '../src/decks.js';
import { roadIndex } from '../src/street.js';

// Height of the cut, the room a deck leaves above it, and how far inside the
// curb or a service road's edge a support has to reach before it counts, in meters.
const CUT = 1.5, ROOM = 2, INSIDE = .3;
// A support counts as on a track this close to its middle.
const TRACK = 1.8;
// Shorter faces are railings, cars and rocks.
const TALL = 1;

// The height of the highest deck above a point, looked up in squares of 8 m.
function deckFinder(W) {
  const squares = new Map(), key = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8);
  for (const { P, w } of deckShapes(W.city.decks).D) for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], reach = w + 8;
    for (let x = Math.min(a[0], b[0]) - reach; x <= Math.max(a[0], b[0]) + reach; x += 8) {
      for (let z = Math.min(a[2], b[2]) - reach; z <= Math.max(a[2], b[2]) + reach; z += 8) {
        const k = key(x, z);
        if (!squares.has(k)) squares.set(k, []);
        squares.get(k).push([a, b, w]);
      }
    }
  }
  return (x, z) => {
    let top = -Infinity;
    for (const [a, b, w] of squares.get(key(x, z)) ?? []) {
      const ex = b[0] - a[0], ez = b[2] - a[2];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[2]) * ez) / (ex * ex + ez * ez || 1)));
      if (Math.hypot(a[0] + ex * t - x, a[2] + ez * t - z) < w + .5) top = Math.max(top, a[1] + (b[1] - a[1]) * t);
    }
    return top;
  };
}

// Where the tall faces under the bridges meet the cut: [x, z, x, z].
function cuts(W, solid) {
  const above = deckFinder(W), out = [], v = new T.Vector3();
  for (const mesh of solid) {
    mesh.updateMatrixWorld();
    const { position } = mesh.geometry.attributes, { index } = mesh.geometry;
    for (let i = 0; i < (index ?? position).count; i += 3) {
      const q = [0, 1, 2].map(k => v.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(mesh.matrixWorld).toArray());
      const x = (q[0][0] + q[1][0] + q[2][0]) / 3, z = (q[0][2] + q[1][2] + q[2][2]) / 3;
      if (Math.max(Math.abs(x), Math.abs(z)) > 1020) continue;
      const y = W.groundAt(x, z) + CUT, low = Math.min(q[0][1], q[1][1], q[2][1]), high = Math.max(q[0][1], q[1][1], q[2][1]);
      if (low > y || high < y || high - low < TALL || above(x, z) < y + ROOM) continue;
      const ends = [];
      for (let k = 0; k < 3; k++) {
        const a = q[k], b = q[(k + 1) % 3];
        if (a[1] > y === b[1] > y) continue;
        const t = (y - a[1]) / (b[1] - a[1]);
        ends.push(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t);
      }
      if (ends.length === 4) out.push(ends);
    }
  }
  return out;
}

// How far a point lies inside the nearest of some mapped lines, if it is
// inside any. Each line has its points in decimeters and how far it reaches to
// either side.
function within(lines) {
  const pieces = lines.flatMap(([p, reach]) => Array.from({ length: p.length / 2 - 1 }, (_, k) => {
    const [ax, az, bx, bz] = p.slice(2 * k, 2 * k + 4).map(v => v / 10);
    return { ax, az, ex: bx - ax, ez: bz - az, reach, far: Math.hypot(bx - ax, bz - az) + reach };
  }));
  return (x, z) => pieces.reduce((most, { ax, az, ex, ez, reach, far }) => {
    if (Math.abs(x - ax) > far || Math.abs(z - az) > far) return most;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
    return Math.max(most, reach - Math.hypot(x - ax - ex * t, z - az - ez * t));
  }, 0);
}

// The supports that stand in the way on the ground, one row for each: its
// center, what it stands on and how far it reaches inside. Takes what
// drawnCity() gives.
export function inTheWay({ W, solid }) {
  const sections = cuts(W, solid), street = roadIndex(W, road => !road[4] && road[2] < 5);
  const service = W.city.roads.filter(road => !road[4] && road[2] >= 5).map(road => [road[0], road[1] / 20]);
  return [
    ...supports(sections, 'street', (x, z) => -street.edge(x, z), INSIDE),
    ...supports(sections, 'track', within(W.extra.rails.map(rail => [rail[0], TRACK])), 0),
    ...supports(sections, 'service road', within(service), INSIDE)
  ];
}

function supports(sections, on, depth, least) {
  const found = [];
  for (const [a, b, c, d] of sections) {
    // Look every half meter, so that nothing fits between.
    const steps = Math.ceil(Math.hypot(c - a, d - b) * 2) || 1;
    const inside = Math.max(...Array.from({ length: steps + 1 }, (_, k) => depth(a + (c - a) * k / steps, b + (d - b) * k / steps)));
    if (inside > least) found.push({ box: [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)], inside });
  }
  // Join the faces of one support.
  for (let i = 0; i < found.length; i++) for (let j = found.length - 1; j > i; j--) {
    const p = found[i].box, q = found[j].box;
    if (p[0] > q[2] + 1 || q[0] > p[2] + 1 || p[1] > q[3] + 1 || q[1] > p[3] + 1) continue;
    found[i] = { box: [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])], inside: Math.max(found[i].inside, found[j].inside) };
    found.splice(j, 1);
    j = found.length;
  }
  return found.map(({ box, inside }) => ({ on, x: (box[0] + box[2]) / 2, z: (box[1] + box[3]) / 2, inside }));
}

// Whether a support is one of those listed in test/piers.json, as on, x, z.
export const isKnown = ({ on, x, z }, known) => known.some(k => k[0] === on && Math.hypot(x - k[1], z - k[2]) < 2);
