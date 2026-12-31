// Finds street furniture, signals, poles and trees that stand in a traffic
// lane, on the ground or on a bridge. tools/lanes.mjs prints them and
// test/lanes.test.js compares them with test/lanes.json.
import { Group } from 'three';
import { sidewalk } from '../src/curbs.js';
import { deckShapes } from '../src/decks.js';
import { buildStreet, lampPlan, roadIndex, Tiles } from '../src/street.js';
import { summitSpan } from '../src/summitBridge.js';
import { westernSpans } from '../src/westernBridge.js';

// Lamps come from the plan. Their models, tree pits and fences have no
// place of their own here.
const KINDS = new Set(['signal', 'meter', 'hydrant', 'bench', 'bin', 'post', 'planter', 'news', 'box', 'pole']);
const LAMPS = ['twin globes', 'single globe', 'mast', , 'crook', 'river lamp', , , 'Gay Street lamp'];

// Everything fixed to the street: [kind, x, y, z].
export function fixtures(W) {
  const index = roadIndex(W), lamps = lampPlan(W, index), all = [];
  // Kinds 6 and 7 are part of a parapet, and 9 is only the bulb.
  for (const [x, y, z, , k] of lamps) if (LAMPS[k]) all.push([LAMPS[k], x, y, z]);
  const put = Tiles.prototype.put;
  Tiles.prototype.put = function (kind, x, y, z, ...rest) {
    if (KINDS.has(kind)) all.push([kind, x, y, z]);
    return put.call(this, kind, x, y, z, ...rest);
  };
  try {
    buildStreet(W, { lamps, fronts: [], market: { signs: [] }, roofs: { build: () => new Tiles() }, trees: [] },
      new Group(), { shadow: 4096 }, index, null);
  } finally {
    Tiles.prototype.put = put;
  }
  for (let i = 0; i < W.nTrees; i++) {
    const x = W.trees.x[i] / 10, z = W.trees.z[i] / 10;
    all.push(['tree', x, W.walkAt(x, z), z]);
  }
  return all;
}

// `kerb` is the decoded kerb.webp, one byte per half meter. 128 is the curb
// and each 1/42 m farther into the pavement adds one.
export function laneFinder(W, kerb) {
  const paved = (x, z) => {
    if (Math.abs(x) >= 1023 || Math.abs(z) >= 1023) return -3;
    return (kerb[Math.floor((z + 1024) * 2) * 4096 + Math.floor((x + 1024) * 2)] - 128) * 3 / 127;
  };
  const { D } = deckShapes(W.city.decks);
  // Western Avenue is measured, so all but the outer 1.2 m with its parapet
  // and gutter counts. Elsewhere use the mapped lanes: the decks also carry
  // sidewalks and parking. The Summit Hill slab has its own curbs.
  const measured = new Set(westernSpans(D));
  const spans = D.filter(d => !summitSpan(d.src) && d.src[2] < 5);
  const onDeck = (x, y, z) => spans.some(d => {
    const { P, lo, hi, side, box } = d;
    if (!measured.has(d) && !W.inTraffic(x, z)) return false;
    if (x < box[0] - 4 || x > box[1] + 4 || z < box[2] - 4 || z > box[3] + 4) return false;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], ex = b[0] - a[0], ez = b[2] - a[2], l = Math.hypot(ex, ez);
      const t = ((x - a[0]) * ex + (z - a[2]) * ez) / (l * l);
      if (!(t >= 0 && t <= 1) || Math.abs(a[1] + t * (b[1] - a[1]) - y) > 1) continue;
      const v = ((x - a[0]) * -ez + (z - a[2]) * ex) / l * Math.sign(-ez * side[i][0] + ex * side[i][1]);
      if (v > lo[i - 1] + t * (lo[i] - lo[i - 1]) + 1.2 && v < hi[i - 1] + t * (hi[i] - hi[i - 1]) - 1.2) return true;
    }
    return false;
  });
  // Between the curbs of the Summit Hill slab and its two approaches, in
  // the frame of references/summit-hill.md. The parkway runs underneath.
  const summit = (x, y, z) => {
    const u = .91726 * (x - 351.1) - .39826 * (z + 699.5), v = .39826 * (x - 351.1) + .91726 * (z + 699.5);
    return u > -17 && u < 112 && v > (u + v / 2 > 2 ? -14.1 : 0) && v < 8.75 && y > W.groundAt(x, z) - .5 &&
      Math.abs(W.surfAt(x, z) - y) < 1;
  };
  // Returns 'deck', 'road' or nothing.
  return (x, y, z) => {
    if (onDeck(x, y, z)) return 'deck';
    if (summit(x, y, z)) return 'deck';
    if (Math.abs(y - W.groundAt(x, z)) > 1) return;
    if (W.inTraffic(x, z) && paved(x, z) > .3 && !(sidewalk(x, z) > 0)) return 'road';
  };
}

export const inLanes = (W, kerb) => {
  const lane = laneFinder(W, kerb);
  return fixtures(W).flatMap(([kind, x, y, z]) => {
    const on = lane(x, y, z);
    return on ? [{ kind, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, on }] : [];
  });
};

// Accepted places are listed under the reason for each: { reason: [[kind, x, z]] }.
export const unlisted = (found, accepted) => {
  const known = Object.values(accepted).flat();
  return found.filter(o => !known.some(([kind, x, z]) => kind === o.kind && Math.hypot(x - o.x, z - o.z) < .06));
};
