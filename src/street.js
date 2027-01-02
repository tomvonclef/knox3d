import { onFlorida } from './floridaStreet.js';
import { onMuroran } from './muroran.js';
import { onNeylandApron } from './neylandMedian.js';
import { mimosaPoint, onMimosa } from './mimosaRoad.js';
import { onCooper } from './cooper.js';
import { summitBulbs, summitFixture, summitMasts, summitSpan } from './summitBridge.js';
import { clearSpot } from './streetClear.js';
import { onWestern, westernMasts } from './westernBridge.js';
import { curbClosed, curbDraw } from './aerialSeeds.js';
import { trimStreetTile } from './meshBuffers.js';
import { depotFixture } from './terminalPlan.js';
import { gayJunction, abutmentClearance, rampFixtureZone, rampLamps } from './jacksonRamps.js';
import { heinsYard } from './heins.js';
import { lotFixtures, lotBulbs } from './jacksonLot.js';
import { onInterstate } from './interstateSign.js';
import { raisedMedians } from './medians.js';
import { hannahIsland } from './hannahIsland.js';
import { blackstockIsland } from './blackstock.js';
import { unsignalizedWalk } from './crossings.js';
import { nelsonRefuge } from './nelsonRefuge.js';
import { summitMedians, willowSplitter } from './eastSummit.js';
import { campusSignals, campusMasts, campusPoint } from './cumberland.js';
import { fifthBulbs } from './fifth.js';
import { onLocustApproach } from './locustApproach.js';
import { onMarion } from './marion.js';
import { onCouncil } from './councilPlace.js';
import { centralBulbs } from './centralRow.js';
import { inMarketRow, marketLamps, marketFence } from './marketGrove.js';
// Street furniture: lamps, signals, awnings, shop signs, meters, hydrants, benches, poles and wires.
// Small models are stamped into one merged mesh per 256 m tile, so every copy can differ and a tile costs one draw.
import { generalLamps } from './generalBuilding.js';
import { dogParkLamps } from './dogPark.js';
import { historyLamps } from './historyCenter.js';
import { sidewalk } from './curbs.js';
import { besideCover } from './covers.js';
import { besideHill } from './hillMedian.js';
import { besideDriveway } from './driveways.js';
import { CLINCH_LAMPS, clinchLamp } from './clinch.js';
import { DAYLIGHT_LAMPS } from './daylight.js';
import { krutchLamps } from './krutchFixtures.js';
import { ST_JOHNS_LAMPS } from './stJohns.js';
import { WALNUT_LAMPS } from './walnut.js';
import { campusLights } from './campusLamps.js';
import { ALUMNI_LAMPS } from './alumni.js';
import { AYRES_LAMPS } from './ayresHall.js';
import { DUNCAN_LAMPS } from './duncan.js';
import { METHODIST_LAMPS } from './methodist.js';
import { BAKER_LAMPS } from './baker.js';
import { MAIN_LAMPS } from './firstBaptist.js';
import { POST_OFFICE_LAMPS } from './postOffice.js';
import { atGroveCrown, groveTrunk } from './marketOak.js';
import { marketFront, seats } from './market.js';
import * as T from 'three';
import { Geo, propMat, patch, rng, U, DECL, clamp } from './common.js';
import { deckProfile, isHenley, isGayBridge, HENLEY_LAMPS, GAY_LAMPS, GAY_LAMP_OFFSET } from './bridge.js';
import { COURT_LAMP, landingLamps } from './civic.js';
import { jacksonCorner } from './jacksonCrossing.js';
import { depotStreet } from './depotStreet.js';
import { cityCountyCrossing } from './land.js';
import { streetTrees, marketTrees, trunkNear, PITS, cathedralTrees, replacedOnWalnut } from './plants.js'; import { busFront, onStation } from './busstation.js';
const HALF = 1024, TS = 256, BK = '#191c1b';
export const inTown = (x, z) => x > -70 && x < 500 && z > -500 && z < 340 || x > -60 && x < 420 && z <= -500 && z > -960;

// ---- which roads cross where: used to keep posts off the asphalt
export function roadIndex(W, keep = () => true) {
  const m = new Map(), CS = 32, key = (x, z) => ((x + 2048) / CS | 0) * 4096 + ((z + 2048) / CS | 0);
  for (const r of W.city.roads) { if (r[2] > 4 && r[2] !== 6 || !keep(r)) continue; const p = r[0], hw = r[1] / 20; for (let i = 0; i + 3 < p.length; i += 2) { const s = { ax: p[i] / 10, az: p[i + 1] / 10, bx: p[i + 2] / 10, bz: p[i + 3] / 10, hw, r }, L = Math.hypot(s.bx - s.ax, s.bz - s.az), seen = new Set(); if (L < .1) continue; for (let d = 0; d <= L + 8; d += 8) for (const o of [-hw - 4, 0, hw + 4]) { const t = Math.min(d, L) / L, k = key(s.ax + (s.bx - s.ax) * t - (s.bz - s.az) / L * o, s.az + (s.bz - s.az) * t + (s.bx - s.ax) / L * o); if (!seen.has(k)) { seen.add(k); if (!m.has(k)) m.set(k, []); m.get(k).push(s); } } } }
  // how far a point is outside the nearest road's edge (negative: on it)
  // Generate the same set of potential post, lamp and furniture sites
  // from the map before applying the sidewalk extensions. Otherwise one
  // extra candidate changes the seeded choices on later streets.
  const mappedEdge = (x, z) => { let b = 99; for (const s of m.get(key(x, z)) || []) { const ex = s.bx - s.ax, ez = s.bz - s.az, t = clamp(((x - s.ax) * ex + (z - s.az) * ez) / (ex * ex + ez * ez), 0, 1); b = Math.min(b, Math.hypot(s.ax + ex * t - x, s.az + ez * t - z) - s.hw); }
    return b;
  };
  return { mappedEdge, edge(x, z) {
    const b = mappedEdge(x, z);
    return b < 3 ? Math.max(b, sidewalk(x, z)) : b;
  },
    // which way that road runs there
    along(x, z) { let b = 99, a = 0; for (const s of m.get(key(x, z)) || []) { const ex = s.bx - s.ax, ez = s.bz - s.az, t = clamp(((x - s.ax) * ex + (z - s.az) * ez) / (ex * ex + ez * ez), 0, 1), d = Math.hypot(s.ax + ex * t - x, s.az + ez * t - z) - s.hw; if (d < b) { b = d; a = Math.atan2(-ez, ex); } } return a; } };
}
const FREE = (W, x, z) => Math.abs(x) < 1016 && Math.abs(z) < 1016 && (W.seedSurfAt ?? W.surfAt)(x, z) - W.walkAt(x, z) < 1.3;
// Walk every curb: f(x, z, bearing toward the road, distance along, road).
function kerbs(W, step, off, pick, f) {
  for (const r of W.city.roads) { const st = typeof step === 'function' ? step(r) : step; if (!st || !pick(r)) continue; const p = r[0]; for (const side of [1, -1]) { let acc = st * .5; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, az = p[i + 1] / 10, bx = p[i + 2] / 10, bz = p[i + 3] / 10, L = Math.hypot(bx - ax, bz - az); if (!L) continue; const dx = (bx - ax) / L, dz = (bz - az) / L; while (acc < L) { const o = (r[1] / 20 + off) * side, x = ax + dx * acc - dz * o, z = az + dz * acc + dx * o; f(x, z, Math.atan2(dz * side, -dx * side), acc, r, side); acc += st; } acc -= L; } } }
}
// Lamps: [x, y, z, bearing, kind]. Kinds:
//   0 twin globes, 1 single globe, 2 roadway mast, 3 wooden pole,
//   4 Old City shepherd's crook, 5 riverfront caged globe, 6 Henley parapet mast,
//   7 Gay Street Bridge lanterns, 8 South Gay Street, 9 measured bulb on a landmark.
// The old 2 m surface grid missed the underside clash at the east
// abutment. Reserve its place in the lamp sequence before omitting it.
const underRamp = (x, z) => Math.hypot(x - 685.03, z + 69.82) < .1;
export function lampPlan(W, idx) {
  const out = [...landingLamps], near = new Map(), ok = (x, z, d) => { const i = x / 12 | 0, j = z / 12 | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of near.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(q[0] - x, q[1] - z) < d) return false; const k = i + ',' + j; if (!near.has(k)) near.set(k, []); near.get(k).push([x, z]); return true; };
  const gay = r => /Gay Street/.test(r[3] || ''), put = (x, z, a, k, d) => { { const u = (x - 78) * .41 + (z + 326) * .912, v = (x - 78) * .912 - (z + 326) * .41; if (u > 60 && u < 108 && v > -20 && v < -1.5) { const e = out.length % 2 ? -21 : -.6; x = 78 + .41 * u + .912 * e; z = -326 + .912 * u - .41 * e; } } /* round the grove, not in its lawn */ if (!onStation(x, z) && (curbDraw(x, z, FREE(W, x, z)) || k === 2 && underRamp(x,z)) && idx.mappedEdge(x, z) > .35 && ok(x, z, d)) out.push([x, W.walkAt(x, z), z, a, k < 2 && x > 70 && x < 430 && z < -690 ? 4 : k]); };
  // bridges carry theirs on the rail, whatever the ground is doing underneath
  for (const d of W.city.decks) {
    if (summitSpan(d)) continue; // the mapped inside edges are traffic lanes
    if (isHenley(d) || isGayBridge(d)) {
      const { at, hw, V } = deckProfile(W, d), hen = isHenley(d);
      for (const s of hen ? HENLEY_LAMPS : GAY_LAMPS) for (const sd of [-1, 1]) {
        // On Gay Street the lanterns stand at the inside edge of the sidewalk.
        const p = at(s), [x, y, z] = V(s, (hen ? hw : GAY_LAMP_OFFSET) * sd, p[1]);
        if (ok(x, z, 9)) out.push([x, y, z, Math.atan2(p[4] * sd, -p[3] * sd) + (hen ? 0 : Math.PI / 2), hen ? 6 : 7]);
      }
      continue;
    }
    if (d[1] < 80 || !d[3] && d[1] > 100) continue; const p = d[0], tw = /South Gay|Henley|Clinch|Church/.test(d[3]), st = tw ? 21 : 36; let acc = st * .4, n = 0; for (let i = 0; i + 5 < p.length; i += 3) { const ax = p[i] / 10, az = p[i + 1] / 10, ay = p[i + 2] / 10, L = Math.hypot(p[i + 3] / 10 - ax, p[i + 4] / 10 - az); if (!L) continue; const dx = (p[i + 3] / 10 - ax) / L, dz = (p[i + 4] / 10 - az) / L; while (acc < L) { const y = ay + (p[i + 5] / 10 - ay) * acc / L; for (const sd of tw ? [1, -1] : [n % 2 ? 1 : -1]) { const o = (d[1] / 20 + .3) * sd, x = ax + dx * acc - dz * o, z = az + dz * acc + dx * o; if (Math.abs(x) < 1010 && Math.abs(z) < 1010 && curbDraw(x, z, y - W.groundAt(x, z) > 2) && W.surfAt(x, z) < y + 2.5 && ok(x, z, 9)) out.push([x, y, z, Math.atan2(dz * sd, -dx * sd), tw ? 0 : 2]); } acc += st; n++; } acc -= L; } }
  kerbs(W, 15, .9, r => gay(r) && !r[4], (x, z, a) => put(x, z, a, 0, 9));
  kerbs(W, 21, .9, r => r[2] <= 4 && r[2] > 1 && !gay(r) && r[1] >= 65, (x, z, a, d, r) => { if (inTown(x, z)) put(x, z, a, r[2] === 4 ? 1 : 0, 11); });
  kerbs(W, 12, 5.5, r => r[2] === 6, (x, z, a) => put(x, z, a, 1, 11));
  kerbs(W, r => r[2] < 3 ? 42 : 0, 1.5, () => true, (x, z, a) => { if (!inTown(x, z)) put(x, z, a, 2, 24); });
  // The twin globes on Gay cross the curb. Match the old posts by station
  // along Gay and side, so opposite curbs never get the same replacement.
  // Centers are from the paired LiDAR returns and the 2025 Clinch views.
  // Round back onto the sidewalk where the mapped road is wider.
  const east = [
    [-141, 215.9, -274.71], [-126, 219.37, -266.72], [-115, 224.75, -253.78],
    [-100, 230.98, -239.29], [-85, 237.5, -224.76], [-70, 244.48, -210.56],
    [-55, 250.67, -195.71], [-40, 256.55, -181.67], [-14, 264.85, -163.54],
    [16, 279.19, -131.96], [31, 284.81, -118.6], [46, 291.08, -104.77]
  ], west = [
    [-85, 224.8, -219.23], [-70, 231.17, -204.49], [-55, 236.97, -191.21],
    [-40, 243.31, -177.06], [-14, 252.18, -157.65], [1, 260.27, -139.5],
    [16, 266.28, -126.26], [31, 272.28, -113.07], [46, 278.23, -99.24]
  ];
  const clinchPost = (x, z) => [x, W.walkAt(x, z), z, Math.atan2(.4075, .9132), 8];
  for (let i = 0; i < out.length; i++) {
    const [x, , z, , k] = out[i], u = (x - 271.2) * .9132 - (z + 152.4) * .4075,
      v = (x - 271.2) * .4075 + (z + 152.4) * .9132;
    if (k || v < -143 || v > 48 || Math.min(Math.abs(u + 15.7), Math.abs(u + .9)) > .9) continue;
    const at = (u < -8 ? west : east).find(([s]) => Math.abs(v - s) < 1);
    if (at) out[i] = clinchPost(at[1], at[2]);
  }
  // Additional pairs by the Tennessee Theatre, the Farragut and Krutch Park.
  for (const [x, z] of [[267.1, -158.84], [273.03, -144.99], [254.02, -153.45], [218.5, -233.41]]) {
    if (out.every(p => Math.hypot(p[0] - x, p[2] - z) > 3)) out.push(clinchPost(x, z));
  }
  // At the Bijou the two pairs straddle the marquee. The 2010 and
  // 2022 views put both posts 3 m from the front of the Lamar House.
  const pairs = [[332.90, 27.37, 335.55, 30.21], [339.02, 41.06, 340.83, 41.9],
    [345.14, 54.76, 350.56, 63.46],
    // North of Union. Move the post at Woodruff’s 13 cm in from
    // the measured position to clear the outer edge of the paving.
    [207.05, -294.70, 206.60, -294.55], [200.99, -308.42, 200.28, -308.93],
    [194.93, -322.15, 193.79, -322.50],
    // West side of Gay at Union. The northern post moves 13 cm
    // toward the shops so the base clears the mapped curb.
    [193.51, -288.72, 194.06, -288.74], [199.57, -275, 202.45, -269.56],
    // Bliss. Step back 32 cm from the measured point at the curb.
    [187.45, -302.45, 187.83, -302.91], [181.40, -316.17, 181.41, -317.11],
    // The two posts outside Kress.
    [175.34, -329.89, 175.11, -331], [169.28, -343.61, 168.79, -345.08],
    // The lamp beside the park walk on Summit Hill Drive.
    [103.44, -527.99, 102.88, -528.02]];
  for (const [oldX, oldZ, x, z] of pairs) {
    const i = out.findIndex(p => !p[4] && Math.hypot(p[0] - oldX, p[2] - oldZ) < .1);
    if (i >= 0) out[i] = clinchPost(x, z);
  }
  // The shepherd's crooks follow the planted curb by the Carhart
  // Building and the corners of the four-way stop on Jackson.
  for (const [oldX, oldZ, x, z, yaw] of [
    [179.54, -839.6, 183.835, -841.69, Math.PI + .714],
    [149.56, -810.59, 148.022, -806.388, Math.PI + .659],
    [208.58, -866.81, 216.37, -868.78, -.900796],
    [218.67, -858.30, 217.97, -856.94, .67],
    [202.85, -887.02, 205.12, -883.35, .27152],
    [205.85, -844.12, 215.937, -845.219, .27152],
    [212.11, -824.07, 210.582, -826.124, -2.87007]
  ]) {
    const i = out.findIndex(p => p[4] === 4 && Math.hypot(p[0] - oldX, p[2] - oldZ) < .1);
    if (i >= 0) out[i] = [x, W.walkAt(x, z), z, yaw, 4];
  }
  // The mapped Cumberland centerline does not follow its turn pockets.
  // Move these four generated bases to the campus side of the surveyed
  // curb, retaining the pole order and orientation.
  for (const [oldX, oldZ, u, v] of [[-760.5, 519.6, -20.5, 14.9],
    [-704, 496.9, 40.3, 12.01], [-664.8, 481.9, 82.3, 11.15], [-625.4, 466.1, 124.8, 10.08]]) {
    const i = out.findIndex(([x, , z, , k]) => k === 2 && Math.hypot(x - oldX, z - oldZ) < .1);
    if (i < 0) continue;
    const [x, z] = campusPoint(u, v);
    out[i] = [x, W.groundAt(x, z), z, out[i][3], 2];
  }
  // The viaduct and the Post Office own their fixtures. Replace the old
  // twins with measured bulb centers for both the ground light and the glow.
  // Store the number of skipped random draws on the next post so its banner and
  // every post after it keep the same random choices.
  // At the opposite curb on Gay the two extra posts would stand
  // beside a signal arm and in the marked parking area respectively.
  const replaced = [[67.24, 171.87], [75.85, 191.02], [84.46, 210.17],
    [341.5, 10.16], [364.77, 62.42],
    // The Daylight Building mast and street sign face Union.
    [10.19, -181.5],
    // The Union corner has a signal in front of the Miller’s plaque.
    [205.63, -261.28],
    // St. John's has two crooks and the mast at Cumberland.
    [149.13, 94.77], [140.58, 74.31], [136.65, 97.61],
    // The YWCA has a single high mast and a wayfinding sign on Clinch.
    [88.20, -41.39], [79.40, -60.46], [74.98, -81.86],
    // The Duncan steps have their own measured lamp.
    [46.15, 136.19], [37.55, 117.03],
    // The Walnut Building has a single long arm beside the stairs.
    [115.33, 16.59], [123.75, 35.83],
    // Walnut and Main. A traffic signal stands here.
    [185.98, 189.75],
    // No twin in front of First Baptist on Main.
    [197.17, 244.62],
    // The stop line and the park crossing on Summit Hill Drive.
    [109.76, -514.04], [104.31, -489.03],
    // The Market Street globes between Church and the History Center.
    [189.06, -42.8], [180.48, -61.97], [183.59, -86.37],
    // The History Center uses single globes at both entrances.
    [175.01, -105.53], [190.49, -132.4], [171.31, -123.84]];
  const lamps = [], western = onWestern(W);
  let skipped = 0;
  for (let lamp of out) {
    const hill = lamp[4] < 5 && besideHill(lamp[0], lamp[2]), spot = hill && clearSpot(...(hill[2] ? besideCover(W.cover, hill[0], hill[1]) : [lamp[0], lamp[2]]));
    if (spot && spot[0] !== lamp[0]) lamp = [spot[0], W.walkAt(...spot), spot[1], lamp[3], lamp[4]];
    const [x, y, z, , k] = lamp;
    // The steel signal occupies the History Center corner.
    const cabinet = k === 8 && Math.hypot(x - 252.18, z + 157.65) < .1;
    // The church steps occupy this position in both street views.
    const stair = k === 2 && Math.hypot(x + .31, z - 348.53) < .1;
    // The five measured west curb lights replace two procedural crooks.
    const central = k === 4 && (Math.hypot(x - 237.044, z + 743.993) < .1 ||
      Math.hypot(x - 242.772, z + 723.789) < .1);
    // The surveyed dark mast replaces the procedural crook in the
    // Jackson tree bed. Keep its random draws for the next fixture.
    const jackson = k === 4 && Math.hypot(x-195.86,z+854.59)<.1;
    // Keep four old mast draws in the sequence for other streets.
    const fifth = k === 2 && x > -644 && x < -507 && Math.abs(z + 1021.3 + .601 * (x + 507.2)) < 10;
    // Keep automatic masts off the Coliseum barrier and the shoulder
    // of the connecting ramp. Retain the draws for later lamps.
    const parkway = k === 2 && x > 600 && x < 696 && z > -180 && z < -35 && (underRamp(x,z) ||
      [[602.38,-178.11], [625.25,-142.24], [655.95,-112.56], [694.43,-93.18],
       [661.53,-65.11], [629.80,-36.05]]
        .some(([a,b]) => Math.hypot(x-a, z-b) < .1));
    // Remove procedural masts from the measured Blackstock lanes
    // and the Callaway shoulders and deck, retaining their draws.
    const fork = k === 2 && x < -648 && z < -542 &&
      [[-648.51,-542.63],[-680.15,-562.42],[-697.38,-595.43],[-727.36,-617.37],[-681.02,-578.73],
       [-783.97,-756.77],[-776.10,-794.75],[-798.96,-797.32],[-767.37,-678.28],[-772.89,-715.20],
       [-896.11,-895.32],[-888.98,-853.86],[-868.58,-808.21]]
        .some(([a,b]) => Math.hypot(x-a, z-b) < .1);
    // At Walnut two generated poles sit in the eastbound turn
    // lanes on Neyland. Preserve the draws for the following lamps.
    const walnut = k === 2 && (Math.hypot(x-265.17,z-414.42)<.1 || Math.hypot(x-223.53,z-426.25)<.1);
    // Two surveyed masts light the Summit Hill bridge and its junctions.
    // Those on Western Avenue follow at the end, and streetClear.js lists
    // the other posts that stood in traffic.
    // A twin globe uses three later draws and any other post two.
    if (k < 5 && (summitFixture(x, z) || !spot || curbClosed(x, z)) || k === 2 && western(x, y, z)) {
      skipped += k ? 2 : 3;
      continue;
    }
    if (walnut || fork || parkway || k === 2 && onInterstate(x,z) || rampFixtureZone(x,z) || k < 5 && depotStreet(x, z) || fifth || central || jackson || cabinet || stair || k === 1 && inMarketRow(x, z) || !k && (clinchLamp(x, y, z) || replaced.some(([a, b]) => Math.hypot(x - a, z - b) < .1))) {
      skipped += walnut || k === 1 || k === 4 ? 2 : 3;
      continue;
    }
    // generated lamps move clear of a driveway
    const [mx, mz] = k < 5 ? besideDriveway(W.driveway, x, z) : [x, z], kept = mx === x && mz === z ? lamp : [mx, W.walkAt(mx, mz), mz, lamp[3], k];
    lamps.push(skipped ? [...kept, skipped] : kept);
    skipped = 0;
  }
  for (const [x, y, z] of [...marketLamps(W), ...CLINCH_LAMPS, ...MAIN_LAMPS, ...BAKER_LAMPS, ...METHODIST_LAMPS, ...DUNCAN_LAMPS, ...DAYLIGHT_LAMPS, ...krutchLamps(W), ...AYRES_LAMPS, ...ALUMNI_LAMPS, ...campusLights(W), ...WALNUT_LAMPS, ...ST_JOHNS_LAMPS, ...POST_OFFICE_LAMPS, COURT_LAMP, [79.27, 43.07, -86.36], ...historyLamps(W), ...dogParkLamps(W), ...generalLamps(W), ...centralBulbs(W), ...fifthBulbs(W), ...lotBulbs]) lamps.push([x, y, z, 0, 9]);
  lamps.push([209.67,27.955,-864.57,0,9]); // fluted bell at Central and Jackson
  lamps.push(...rampLamps());
  lamps.push(...summitBulbs(W));
  lamps.push(...westernMasts(W));
  return lamps;
}

// ---- models, all with +z toward the road and the curb at the origin
const M = {};
const globe = (G, x, y, z, s = 1) => G.set('#e9e4d4', .35, 0, .12, 9).lathe([[.07, 0], [.21, .13], [.2, .38], [.09, .55]].map(([a, b]) => [a * s, b * s]), 7, x, y, z).set(BK, .5, .5).lathe([[.13 * s, .52 * s], [.02, .78 * s]], 5, x, y, z);
const post = (G, h) => G.set(BK, .55, .4).lathe([[.27, 0], [.26, .18], [.17, .26], [.17, .66], [.09, .82], [.055, h]], 6);
M.twin = () => { const G = new Geo(); post(G, 4.4); G.box(0, 4.05, 0, 1.36, .07, .07).box(0, 4.22, 0, .1, .5, .1); for (const s of [-1, 1]) { G.cyl(s * .62, 4.15, 0, .1, .16, 5, .7, 0, 0, 0, true).quad([s * .56, 4.02, .02], [s * .5, 4.02, .02], [s * .06, 3.5, .02], [s * .06, 3.6, .02]); globe(G, s * .62, 4.22, 0); } return G; };
M.clinch = () => {
  const G = new Geo();
  post(G, 4.81);
  G.box(0, 4.67, 0, .86, .13, .14).cyl(0, 4.85, 0, .056, .38, 8);
  for (const x of [-.34, .34]) {
    G.bar([0, 4.48, 0], [x, 4.63, 0], .041)
      .lathe([[.025, 4.34], [.078, 4.43], [.07, 4.78], [.123, 4.86], [.111, 4.94]], 8, x);
    G.set('#e3e2d7', .28, 0, .12, 9).lathe([[.1, 4.91], [.19, 5.08], [.2, 5.23], [.138, 5.38]], 10, x)
      .set(BK, .52, .43).lathe([[.196, 5.31], [.135, 5.39], [.07, 5.46], [.019, 5.66]], 8, x);
  }
  return G;
};
M.single = () => { const G = new Geo(); post(G, 3.7); globe(G, 0, 3.7, 0, 1.1); return G; };
// Old City shepherd’s crook. Two black rims and a shallow skirt
// surround the glass. A wire cage continues below the bottom rim.
M.crook = () => {
  const G = new Geo(), r = .4;
  const P = i => {
    const t = Math.PI * i / 11;
    return [0, 3.9 + Math.sin(t) * r, r - Math.cos(t) * r];
  };
  post(G, 3.9);
  for (let i = 0; i < 11; i++) G.bar(P(i), P(i + 1), .032, 6, 1, true);
  G.bar(P(11), [0, 3.69, r * 2], .03, 5, 1, true);
  G.push(0, 3.42, r * 2);
  G.lathe([[.258, -.021], [.265, .018], [.177, .056], [.069, .07],
    [.066, .148], [.15, .162], [.166, .195], [.084, .237], [.073, .332], [.03, .372]], 10);
  G.set('#b6b3a6', .29, .17, .12, 9).lathe([[.019, -.222], [.079, -.192],
    [.115, -.111], [.118, .045], [.134, .063], [.129, .162]], 10);
  G.set(BK, .5, .5).lathe([[.164, -.104], [.164, -.088]], 10);
  for (let i = 0; i < 6; i++) {
    G.push(0, 0, 0, 0, i * Math.PI / 3);
    const path = [[.151, .175], [.157, -.113], [.112, -.207], [.013, -.265]];
    for (let j = 1; j < path.length; j++) G.bar([...path[j - 1], 0], [...path[j], 0], .008, 3, 1, true);
    G.pop();
  }
  G.cyl(0, -.268, 0, .019, .037, 6);
  G.pop();
  return G;
};
M.river = () => {
  const G = new Geo();
  G.set(BK, .55, .4).lathe([[.273, 0], [.238, .085], [.127, .163], [.119, .81],
    [.085, .89], [.058, 1.02], [.054, 4.017], [.104, 4.041], [.104, 4.215], [.17, 4.228]], 10);
  G.set('#e6dcc3', .35, .06, .12, 9).lathe([[.156, 4.226], [.168, 4.49], [.142, 4.576],
    [.092, 4.648], [.015, 4.676]], 12);
  G.set(BK, .5, .5);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    G.bar([c * .177, 4.229, s * .177], [c * .177, 4.511, s * .177], .011, 4)
      .bar([c * .177, 4.511, s * .177], [c * .105, 4.641, s * .105], .011, 4)
      .bar([c * .105, 4.641, s * .105], [0, 4.694, 0], .011, 4);
  }
  for (const [r, y] of [[.426, 4.384], [.331, 4.469]]) {
    G.lathe([[r, y], [r, y + .029], [.174, y + .036], [.174, y], [r, y]], 16);
  }
  return G;
};
M.mast = () => { const G = new Geo(); G.set('#8f9391', .55, .55, 0, 5).cyl(0, 4.7, 0, .1, 9.4, 7, .6).cyl(0, .12, 0, .28, .24, 7).bar([0, 9, 0], [0, 9.9, 1.2], .04, 5).bar([0, 9.9, 1.2], [0, 10, 2.5], .035, 5).set('#7d817f', .5, .5).box(0, 9.98, 2.85, .26, .12, .72).set('#fff2d8', .4, 0, .05, 9).box(0, 9.9, 2.9, .18, .04, .44); return G; };
M.pole = () => { const G = new Geo();
  G.part = 1; G.set('#5b4a3b', .95, 0, 0, 5).cyl(0, 5.2, 0, .17, 10.4, 6, .7, 0, 0, 0, true);
  G.part = 0; G.set('#6a5949', .95).box(0, 9.7, 0, 2.3, .1, .1).set('#3b3f41', .5, .3); for (const x of [-1.05, -.4, .4, 1.05]) G.cyl(x, 9.83, 0, .045, .16, 4, .3, 0, 0, 0, true); G.set('#7b807f', .5, .5).cyl(.3, 8.5, 0, .2, .75, 7); return G; };
const head = (G, y, z, ry) => { G.push(0, y, z, 0, ry); G.set('#101211', .6, .2).box(0, 0, 0, .56, 1.28, .05).box(0, 0, .12, .34, 1.06, .2); ['#ff2a16', '#ffae1a', '#21f58a'].forEach((c, i) => { const yy = .34 - i * .34; G.set(c, .35, 0, 0, 10 + i).quad([-.1, yy - .1, .225], [.1, yy - .1, .225], [.1, yy + .1, .225], [-.1, yy + .1, .225]).set('#0c0e0d', .7).quad([-.14, yy + .04, .22], [-.09, yy + .15, .22], [-.09, yy + .15, .42], [-.14, yy + .04, .4]).quad([-.09, yy + .15, .22], [.09, yy + .15, .22], [.09, yy + .15, .42], [-.09, yy + .15, .42]).quad([.14, yy + .04, .22], [.09, yy + .15, .22], [.09, yy + .15, .42], [.14, yy + .04, .4]); }); G.pop(); return G; };
M.signal = () => { const G = new Geo(); G.set(BK, .55, .4).lathe([[.2, 0], [.2, .2], [.09, .3], [.07, 3.9]], 6); head(G, 3.35, .1, 0); head(G, 3.35, -.1, Math.PI); G.set('#141716', .6, .2).box(.24, 2.35, 0, .3, .32, .2).set('#ff7a2a', .4, 0, .9).box(.4, 2.35, 0, .02, .16, .11).set('#c8b21c', .5, .1).box(-.02, 1.15, .1, .1, .16, .06); return G; };
M.meter = () => { const G = new Geo(); G.set('#6c7172', .5, .6).cyl(0, .55, 0, .03, 1.1, 4, 1, 0, 0, 0, true).set('#33393b', .45, .4).box(0, 1.2, 0, .17, .26, .12).box(0, 1.35, 0, .11, .07, .11); return G; };
M.hydrant = () => { const G = new Geo(); G.part = 1; G.set('#ffffff', .5, .1).lathe([[.15, 0], [.15, .05], [.1, .07], [.1, .52], [.14, .54], [.14, .58], [.1, .66], [.03, .74], [.03, .78]], 8).cyl(0, .42, 0, .055, .36, 6, 1, 0, 0, Math.PI / 2).cyl(0, .4, .12, .07, .12, 6, 1, Math.PI / 2); return G; };
M.bench = () => { const G = new Geo(); G.set(BK, .5, .5); for (const x of [-.78, .78]) G.box(x, .22, 0, .05, .44, .44).box(x, .62, -.24, .05, .42, .05); G.set('#6b4a30', .8, 0, 0, 3); for (const z of [-.15, 0, .15]) G.box(0, .46, z, 1.75, .04, .12); for (const y of [.62, .78]) G.box(0, y, -.27, 1.75, .11, .04); return G; };
M.bin = () => { const G = new Geo(); G.set('#1f2422', .6, .35, 0, 5).cyl(0, .45, 0, .27, .9, 9, 1.08).cyl(0, .98, 0, .31, .12, 9, .55).set('#050606', .9).cyl(0, .925, 0, .2, .03, 8); return G; };
M.planter = () => { const G = new Geo(); G.set('#8f877a', .95, 0, 0, 5).cyl(0, .28, 0, .42, .56, 8, 1.22).set('#2b2118', 1).cyl(0, .55, 0, .46, .03, 8); G.part = 1; const r = rng(3); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = .12 + r() * .24; G.set(i % 3 ? '#50642e' : '#ffffff', .95).sph(Math.cos(a) * d, .7 + r() * .2, Math.sin(a) * d, .18 + r() * .1, 5, 3); } return G; };
M.news = () => { const G = new Geo(); G.part = 1; G.set('#ffffff', .45, .1).box(0, .68, 0, .46, .72, .4); G.part = 0; G.set('#23282a', .3, .3).box(0, .78, .205, .34, .3, .02).set('#3a3f40', .6, .5).box(0, .16, 0, .1, .32, .1).box(0, .02, 0, .4, .04, .36); return G; };
M.post = () => { const G = new Geo(); G.set('#8d9190', .5, .6).cyl(0, 1.3, 0, .028, 2.6, 5).set('#e6e3d8', .55, .1).box(0, 2.3, .04, .32, .46, .012); G.part = 1; G.set('#ffffff', .55, .1).box(0, 2.42, .05, .24, .1, .008).box(0, 2.24, .05, .2, .05, .008); return G; };
M.bollard = () => { const G = new Geo(); G.set(BK, .5, .5).lathe([[.12, 0], [.12, .1], [.07, .16], [.065, .78], [.1, .82], [.08, .92], [0, .97]], 7); return G; };
M.table = () => { const G = new Geo(); G.set('#26292a', .45, .6).cyl(0, .72, 0, .42, .03, 10).cyl(0, .36, 0, .03, .72, 5).cyl(0, .02, 0, .22, .03, 8); for (const a of [.4, 2.5, 4.4]) { G.push(Math.cos(a) * .78, 0, Math.sin(a) * .78, 0, -a - Math.PI / 2); G.box(0, .44, 0, .38, .03, .38).box(0, .68, -.18, .38, .26, .03); for (const [x, z] of [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]]) G.box(x, .22, z, .025, .44, .025); G.pop(); } return G; };
M.fence = marketFence;
M.brolly = () => { const G = new Geo(); G.set('#77706a', .5, .4).cyl(0, 1.3, 0, .022, 2.6, 5); G.part = 1; G.set('#ffffff', .9).cyl(0, 2.42, 0, 1.35, .42, 8, .04, 0, 0, 0, true).cyl(0, 2.15, 0, 1.35, .14, 8, 1, 0, 0, 0, true); return G; };
Object.assign(M, PITS);
M.box = () => { const G = new Geo(); G.set('#6f7773', .6, .4, 0, 5).box(0, .62, 0, .8, 1.24, .5).set('#5c6461', .6, .4).box(0, 1.27, 0, .86, .05, .56); return G; };

// what these throw in the shadow map, whose texels are 13 cm wide: a few boxes each, or nothing for the thinnest
const SHADE = {
  twin: G => G.box(0, 2.1, 0, .15, 4.2, .15).box(0, .3, 0, .42, .6, .42).box(0, 4.1, 0, 1.3, .1, .1).box(-.62, 4.5, 0, .38, .5, .38).box(.62, 4.5, 0, .38, .5, .38), crook: G => G.box(0, 2, 0, .15, 4, .15).box(0, .3, 0, .42, .6, .42).box(0, 4.2, .4, .07, .1, .85).box(0, 3.4, .8, .34, .5, .34), river: G => G.box(0, 1.8, 0, .16, 3.7, .16).box(0, .3, 0, .42, .6, .42).box(0, 3.98, 0, .5, .5, .5), single: G => G.box(0, 1.8, 0, .15, 3.7, .15).box(0, .3, 0, .42, .6, .42).box(0, 3.98, 0, .4, .55, .4),
  clinch: G => G.box(0, 2.4, 0, .15, 4.8, .15).box(0, 5, 0, 1.02, .62, .25),
  mast: G => G.box(0, 4.9, 0, .15, 9.8, .15).box(0, 9.98, 1.6, .14, .12, 3.2), pole: G => G.box(0, 5.2, 0, .26, 10.4, .26).box(0, 9.7, 0, 2.3, .12, .12).box(.3, 8.5, 0, .36, .75, .36), signal: G => G.box(0, 1.8, 0, .15, 3.6, .15).box(0, 3.35, 0, .5, 1.25, .3),
  hydrant: G => G.box(0, .35, 0, .24, .7, .24), bin: G => G.box(0, .5, 0, .5, 1, .5), planter: G => G.box(0, .28, 0, .8, .56, .8).box(0, .75, 0, .75, .4, .75), meter: () => {}, post: G => G.box(0, 1.3, 0, .09, 2.6, .05).box(0, 2.3, 0, .32, .46, .04),
};
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const pack = G => { const g = G.done(true), a = g.attributes; return { P: a.position.array, N: a.normal.array, C: a.color.array, M: a.aM.array, X: a.aPart.array, n: a.position.count }; };
// Both ends use the source crossing, even after a curb adjustment. Keep
// neighbouring phases distinct in the exporter's round(material * 40) key.
function signalPhase([X, Z], yaw) {
  const hash = Math.sin(Math.floor(X / 340) * 12.98 + Math.floor(Z / 340) * 78.2) * 43758.5;
  const offset = Math.abs(Math.sin(yaw)) > .7 ? 16 : 0;
  return ((Math.floor(hash * 32) + offset) & 31) * 8 + 4;
}

export class Tiles { // stamps of prototypes, packed small: position f32x3, then normal, colour and material in bytes
  constructor(protos = M, ts = TS, shade = SHADE, onPut = null) { this.t = new Map(); this.p = {}; this.M = protos; this.ts = ts; this.S = shade; this.onPut = onPut; }
  proto(k) { if (!this.p[k]) { const p = this.p[k] = pack(this.M[k]()); if (this.S[k]) { const G = new Geo(); this.S[k](G); p.sh = G.p.length ? pack(G) : 1; } } return this.p[k]; }
  tile(x, z) { const k = Math.floor(x / this.ts) + ',' + Math.floor(z / this.ts); if (!this.t.has(k)) this.t.set(k, { n: 0, a: [], k }); return this.t.get(k); }
  put(k, x, y, z, a = 0, s = 1, tint = null, sy = s, lean = 0, crossing) { if (this.onPut) this.onPut(k, x, y, z, a, s, tint, sy, lean, crossing); const p = typeof k === 'string' ? this.proto(k) : k, t = this.tile(x, z); t.a.push([p, x, y, z, a, s, tint, sy, lean, crossing]); t.n += p.n; }
  geo(G, x, z) { if (!G.p.length) return; const g = G.done(true); const p = { P: g.attributes.position.array, N: g.attributes.normal.array, C: g.attributes.color.array, M: g.attributes.aM.array, X: g.attributes.aPart.array, n: g.attributes.position.count, w: 1 }; const t = this.tile(x, z); t.a.push([p, 0, 0, 0, 0, 1, null, 1, 0]); t.n += p.n; }
  build(mat, scene, list, shadow) {
    const b255 = v => Math.max(0, Math.min(255, Math.round(v * 255))); for (const t of this.t.values()) { // three runs: seen only, seen and casting, casting only
      const A = [[], [], []]; for (const e of t.a) { const h = e[0].sh; A[h ? 0 : 1].push(e); if (h && h !== 1) A[2].push([h, ...e.slice(1)]); } const len = q => q.reduce((a, e) => a + e[0].n, 0), n0 = len(A[0]), n1 = len(A[1]), n2 = len(A[2]); t.n = n0 + n1 + n2; t.a = A.flat(); const P = new Float32Array(t.n * 3), N = new Int8Array(t.n * 4), C = new Uint8Array(t.n * 4), Q = new Uint8Array(t.n * 4); let o = 0;
      // The simplified shadow stamps in the last run follow the order
      // of their visible counterparts, excluding stamps with no shadow.
      const roofUnits = [];
      let shadowStart = n0 + n1;
      for (const [p, x, y, z, a, s, tint, sy, lean, crossing] of t.a) {
        // Lenses are nonmetallic. Carry their phase in the unused metalness byte.
        const phase = crossing && signalPhase(crossing, a);
        if (p.roofUnit) roofUnits.push({ start: o, count: p.n, shadowStart, shadowCount: p.sh.n });
        if (p.sh && p.sh !== 1) shadowStart += p.sh.n;
        const c = Math.cos(a), d = Math.sin(a), wear = .82 + .3 * Math.abs(Math.sin(x * 12.9 + z * 78.2)); for (let i = 0; i < p.n; i++, o++) { const px = (p.P[i * 3] + lean * p.P[i * 3 + 1]) * s, py = p.P[i * 3 + 1] * sy, pz = p.P[i * 3 + 2] * s; P[o * 3] = x + px * c + pz * d; P[o * 3 + 1] = y + py; P[o * 3 + 2] = z - px * d + pz * c; const nx = p.N[i * 3], nz = p.N[i * 3 + 2]; N[o * 4] = (nx * c + nz * d) * 127; N[o * 4 + 1] = p.N[i * 3 + 1] * 127; N[o * 4 + 2] = (-nx * d + nz * c) * 127; const g = p.w ? 1 : wear * (.55 + .45 * Math.min(1, py / .7)), k = tint && p.X[i] ? tint : null; for (let j = 0; j < 3; j++) C[o * 4 + j] = b255(Math.sqrt(p.C[i * 3 + j] * (k ? k[j] : 1) * g)); C[o * 4 + 3] = 255; Q[o * 4] = b255(p.M[i * 4]); Q[o * 4 + 1] = phase && p.M[i * 4 + 3] >= 10 ? phase : b255(p.M[i * 4 + 1]); Q[o * 4 + 2] = b255(p.M[i * 4 + 2] / 8); Q[o * 4 + 3] = b255(p.M[i * 4 + 3] / 20); } }
      const g = new T.BufferGeometry();
      if (roofUnits.length) g.userData.roofUnits = roofUnits;
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('aC', new T.BufferAttribute(C, 4, true)); g.setAttribute('aM', new T.BufferAttribute(Q, 4, true));
      const { end, start, shadowCount } = trimStreetTile(g, n0, n1);
      const m = new T.Mesh(g, mat); m.castShadow = shadow; m.receiveShadow = true; g.computeBoundingSphere(); scene.add(m);
      g.setDrawRange(0, end);
      m.onBeforeShadow = () => g.setDrawRange(start, shadowCount);
      m.onAfterShadow = () => g.setDrawRange(0, end);
      const [i, j] = t.k.split(',').map(Number); if (list) list.push({ x: i * this.ts + this.ts / 2, z: j * this.ts + this.ts / 2, hi: m, lo: new T.Object3D() }); }
  }
}

// Market Square's trees: x, z, and whether an iron fence stands round them. Those north of Wall Avenue (u < -45) grow in a steep lawn without a pit.
// pipeline/2g_walk.mjs reads this and fencedPits
export const squareTrees = W => { const o = []; for (let i = 0; i < W.nTrees; i++) { const x = W.trees.x[i] / 10, z = W.trees.z[i] / 10, u = (x - 78) * .41 + (z + 326) * .912, v = (x - 78) * .912 - (z + 326) * .41; if (u > -45 && u < 58 && !(u > -6 && u < 32) && Math.abs(v) < 20 && !trunkNear(x, z, 3.6) && Math.hypot(x - 80, z + 322) > 9) o.push([x, z, u >= -22]); } return o; };
export const fencedPits = () => streetTrees.filter(t => !t.pit).map(t => [t.x, t.z]).concat(marketTrees.map(([x, z]) => [x, z]));
// The Main Street mid-block crossing has two bollards and a pedestrian
// warning sign. Their bases are estimated from the April 2025 view up
// the entrance walk and the surveyed grade on the City County side.
function entrancePosts(W, S) {
  const G = new Geo();
  for (const [x, z] of [[290.35, 161.99], [287.68, 163.2]]) {
    G.push(x, W.walkAt(x, z), z).set('#454647', .67, .38)
      .cyl(0, .485, 0, .061, 1.07, 10).cyl(0, .006, 0, .108, .038, 10)
      .set('#797c79', .48, .51).cyl(0, 1.023, 0, .063, .016, 10).pop();
  }
  // The photo shows the galvanized back of the sign. Its traffic-facing
  // side uses a conventional pedestrian symbol and arrow.
  const x = 284.85, z = 161.42;
  G.push(x, W.walkAt(x, z), z, 0, .424).set('#999c99', .55, .55)
    .box(0, 1.64, 0, .064, 3.39, .066).box(0, .012, 0, .16, .055, .16)
    .box(-.043, 3.27, 0, .022, .8, .8, Math.PI / 4)
    .box(-.043, 2.49, 0, .022, .265, .59)
    .set('#e5c639', .54).box(-.057, 3.27, 0, .008, .775, .775, Math.PI / 4)
    .box(-.057, 2.49, 0, .008, .24, .565);
  G.set('#252523', .64).cyl(-.064, 3.475, 0, .056, .008, 8, 1, 0, 0, Math.PI / 2);
  const stroke = (y, z, h, d, w) => G.box(-.064, (y + h) / 2, (z + d) / 2, .008, Math.hypot(h - y, d - z), 2 * w, Math.atan2(d - z, h - y));
  stroke(3.41, 0, 3.21, -.048, .044);
  stroke(3.34, -.014, 3.24, .118, .021);
  stroke(3.34, -.014, 3.26, -.148, .021);
  stroke(3.22, -.04, 3.035, .084, .03);
  stroke(3.22, -.04, 3.035, -.163, .03);
  stroke(2.55, .17, 2.43, -.16, .026);
  stroke(2.43, -.16, 2.535, -.107, .025);
  stroke(2.43, -.16, 2.43, -.045, .025);
  G.pop();
  S.geo(G, x, z);
}

// kit: a set of shop signs from whoever uses the city (README, "Shop signs"). Without one the fronts stay blank
export function buildStreet(W, city, scene, q, idx, kit, { onPut = null } = {}) {
  const { FILL, aspect, GLOW, SIGNS, bladeUV, boardUV, ghostUV, hangSigns, signAtlas, signId } = kit || {};
  const S = new Tiles(M, TS, SHADE, onPut), R = rng(108961731), pick = a => a[(R() * a.length) | 0], n0 = performance.now(); const HY = ['#c9a21a', '#b3261c', '#c9a21a', '#d8d4c8'].map(lin), NB = ['#24548c', '#a02a1c', '#2d6b46', '#c88d1e', '#d9d5ca'].map(lin), FL = ['#b8452a', '#c79a2c', '#8a3f6a', '#d9d0c0', '#5d7a36'].map(lin);
  // lamps, banners on some of them
  const BN = [['#e8661a', '#f3ead6'], ['#23504a', '#e8b53a'], ['#7c2f1d', '#f0dcae'], ['#2d4a78', '#f1ede0']];
  { // light hangs in the air round every lamp head after dark: one draw of points
    const p = [], w = []; for (const [x, y, z, a, k] of city.lamps) { if (k === 3) continue; if (k === 9) { p.push(x, y, z); w.push(1); continue; } if (k === 0 || k === 7 || k === 8) for (const e of [-.62, .62]) { const o = k === 0 ? e : Math.sign(e) * .34; p.push(x + Math.cos(a) * o, y + (k === 7 ? 5.78 : k === 8 ? 5.15 : 4.45), z - Math.sin(a) * o); w.push(1); } else if (k === 1 || k === 5) p.push(x, y + (k === 5 ? 4.4 : 3.95), z), w.push(1.1); else if (k === 6) p.push(x + Math.sin(a) * .32, y + 9.03, z + Math.cos(a) * .32), w.push(1.25); else if (k === 4) p.push(x + Math.sin(a) * .8, y + 3.3, z + Math.cos(a) * .8), w.push(1.1); else p.push(x + Math.sin(a) * 2.85, y + 9.7, z + Math.cos(a) * 2.85), w.push(1.7); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(w, 1)); const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: U, vertexShader: DECL + 'attribute float aS; varying float vK; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); q.xyz*=1.-.5/max(length(q.xyz),1.); gl_Position=projectionMatrix*q; float d=-q.z; vK=uNight*uNight*exp(-d*.0022)*(1.-exp(-d*.12)); gl_PointSize=vK>.01?min(projectionMatrix[1][1]*aS*900./d,220.):0.; if(vK<.01) gl_Position=vec4(2.,2.,2.,1.); }', fragmentShader: 'varying float vK; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(1.-r,0.); gl_FragColor=vec4(vec3(1.,.62,.3)*(a*a*a*.55+a*a*.06)*vK,1.); }' })); m.frustumCulled = false; m.renderOrder = 7; scene.add(m); }
  // Keep light and furniture variation independent. Seed R above is the state after the original lamps.
  const lampRandom = rng(271);
  const bridges = new Set();
  for (const [x, y, z, a, k, skipped = 0] of city.lamps) {
    for (let i = 0; i < skipped; i++) lampRandom();
    if (k === 9) continue;
    if (k === 6 || k === 7) {
      // Keep the banners elsewhere in place. Each old pair used six random draws.
      if (!bridges.has(k)) {
        for (let i = 0; i < (k === 6 ? 25 : 22) * 6; i++) lampRandom();
        bridges.add(k);
      }
      // Henley masts are part of the parapet mesh.
      if (k === 7) S.put('clinch', x, y + .63, z, a);
      continue;
    }
    if (k === 8) {
      S.put('clinch', x, y, z, a);
      // These replace twins. Preserve the sequence of banner choices elsewhere.
      for (let i = 0; i < 3; i++) lampRandom();
      continue;
    }
    // Keep the hooks at the same height as the fabric in civic.js.
    if (k === 5) {
      S.put('river', x, y, z, a);
      lampRandom(); lampRandom();
      continue;
    }
    const s = .97 + lampRandom() * .07; S.put(k === 0 ? 'twin' : k === 1 ? 'single' : k === 4 ? 'crook' : 'mast', x, y - .05, z, a, s, null, s, (lampRandom() - .5) * .012); if (k === 0 && lampRandom() < .34) { const G = new Geo(), [c1, c2] = BN[((x * .004 + z * .006 + 40) | 0) % 4]; G.push(x, y, z, 0, a).set(BK, .5, .5).box(-.34, 3.5, 0, .62, .03, .03).box(-.34, 2.1, 0, .62, .03, .03).set(c1, .9).box(-.36, 2.8, 0, .52, 1.36, .012).set(c2, .9).box(-.36, 2.42, 0, .5, .1, .016).cyl(-.36, 3.05, 0, .17, .017, 12, 1, Math.PI / 2).set(c1, .9).cyl(-.36, 3.05, 0, .1, .02, 10, 1, Math.PI / 2).pop(); S.geo(G, x, z); } }
  // Williams Street, IMG_8351. The acorn globe sits just below the
  // projecting balcony, with a stepped crown and a narrow finial.
  {
    const g = new Geo(), x = -23.239, z = -921.551;
    g.push(x, W.walkAt(x, z), z);
    g.set('#34373c', .63, .33).lathe(
      [
        [.174, -.17],
        [.174, .085],
        [.121, .17],
        [.09, .732],
        [.062, .814],
        [.061, 5.294],
        [.104, 5.327], [.107, 5.387], [.091, 5.407],
        [.102, 5.551], [.126, 5.59], [.126, 5.649],
        [.109, 5.665], [.146, 5.716], [.149, 5.756]
      ],
      16
    );
    g.set('#bdbdb4', .33, .13, .12, 9).lathe([
      [.14, 5.756], [.176, 5.81], [.207, 5.932], [.217, 6.036],
      [.212, 6.124], [.193, 6.193]
    ], 24);
    g.set('#272931', .49, .36).lathe([
      [.225, 6.19], [.234, 6.226], [.225, 6.256], [.191, 6.27],
      [.173, 6.344], [.156, 6.376], [.173, 6.393], [.173, 6.416],
      [.106, 6.498], [.041, 6.53], [.021, 6.63], [.042, 6.652],
      [.018, 6.681], [.004, 6.756]
    ], 20);
    g.box(0, 5.113, -.068, .09, .187, .046);
    g.pop();
    S.geo(g, x, z);
  }
  const heins = new Geo();
  heinsYard(heins, W);
  S.geo(heins, -886, -372);
  const jacksonLot = new Geo();
  lotFixtures(jacksonLot, W);
  S.geo(jacksonLot, 158, -843);
  const island = new Geo();
  blackstockIsland(island);
  S.geo(island, -680, -431);
  const hannah = new Geo();
  hannahIsland(hannah);
  S.geo(hannah, -746, -359);
  const medians = new Geo();
  const garden = new Geo();
  summitMedians(medians, W, garden);
  nelsonRefuge(garden, W);
  S.geo(garden, 855, -816);
  willowSplitter(medians, W);
  S.geo(medians, 620, -785);
  for (const [g, x, z] of raisedMedians(W)) S.geo(g, x, z);
  const summit = new Geo();
  summitMasts(W, summit);
  S.geo(summit, 390, -730);
  const campusBases = campusMasts.map(({ a, curb }) => campusPoint(a, curb));
  const campusHeads = new Geo();
  campusSignals(campusHeads, W);
  S.geo(campusHeads, -700, 485);
  // signals stand at the ends of crosswalks on the bigger streets
  { const used = []; for (const [X, Z] of W.city.cross) {
    const x = X / 10, z = Z / 10;
    // Place the Cooper signal bases behind the four flared ramps.
    if (X === -3082 && Z === -7551 || X === -2992 && Z === -7543) continue;
    if (X === -3172 && Z === -7560) {
      for (const [px,pz,h] of [[-317.6,-763.6,1.49],[-297.4,-763.3,3.05],
        [-298.12,-746.18,-1.66],[-318.83,-748.85,-.1]]) {
        S.put('signal', px, W.walkAt(px,pz)-.03, pz, h, 1, null, 1, 0, [X, Z]);
      }
      continue;
    }
    if (unsignalizedWalk(X, Z)) continue;
    // Unsignalized crossings on the two sides of the Tulip refuge.
    if (X === -6861 && Z === -4261 || X === -6777 && Z === -4415) continue;
    // The West 5th service lane has diagonal hatching without signals.
    if (X === -6508 && Z === -9286) continue;
    // The crossing at Alumni Memorial has a single lamp and no signals.
    if ((X === -5754 && Z === 6962) || (X === -5756 && Z === 6941)) continue;
    // People cross the one-way loop on The Hill without signals.
    if (X === -5622 && Z === 6191 || X === -5881 && Z === 5710 ||
        X === -6449 && Z === 5361) continue;
    // The four approaches to Union and Walnut have stop signs.
    if (Math.hypot(x - 19.52, z + 174.22) < 8) continue;
    // The two crossings in the park under Clinch Avenue have no signals.
    if (X === -2998 && Z === 477 || X === -3376 && Z === 713) continue;
    // The marked crossing to the museum forecourt has no signals.
    if (X === -4618 && Z === 298) continue;
    // Hill at State, beside Craighead-Jackson House, is also unsignalized.
    if (X === 5221 && Z === 1617) continue;
    // The three brick crossings at Willow are unsignalized. A generic
    // mast here would intersect the lamp beside the corner balcony.
    if (Math.hypot(x - 240, z + 756) < 13) continue;
    if (jacksonCorner(x, z) || depotStreet(x, z)) continue;
    if (cityCountyCrossing(x, z)) { entrancePosts(W, S); continue; }
    let b = 3.5, h = null; for (const r of W.city.roads) { if (r[2] > 4) continue; const p = r[0]; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, az = p[i + 1] / 10, ex = p[i + 2] / 10 - ax, ez = p[i + 3] / 10 - az, l2 = ex * ex + ez * ez; if (!l2 || Math.abs(ax - x) + Math.abs(az - z) > 400) continue; const t = clamp(((x - ax) * ex + (z - az) * ez) / l2, 0, 1), d = Math.hypot(ax + ex * t - x, az + ez * t - z); if (d < b) { b = d; const l = Math.sqrt(l2); h = [ex / l, ez / l, r[1] / 20, r[2]]; } } } if (!h || h[2] < 3) continue; for (const s of [-1, 1]) { let px = x - h[1] * (h[2] + .9) * s, pz = z + h[0] * (h[2] + .9) * s; if (!FREE(W, px, pz) || idx.mappedEdge(px, pz) < .25 || busFront(px, pz, true) || used.some(u => Math.hypot(u[0] - px, u[1] - pz) < 5.5)) continue; used.push([px, pz]);
      // Stand behind the wider northeast curb at Locust and Church.
      if (X === 94 && Z === 493 && pz < z) [px,pz] = [6.4,41.96];
      // Set the West 5th and Blackstock signals behind the flared curbs.
      if (X === -7543 && Z === -9477)
        [px, pz] = pz > z ? [-752.1, -934.4] : [-750.4, -959.9];
      if (X === -7731 && Z === -9397)
        [px, pz] = px > x ? [-759, -931.6] : [-790.4, -942.4];
      // The southeast pole at Summit Hill and Hall of Fame stands at the
      // back of the corner, clear of the right-turn lane off the bridge.
      if (Math.hypot(px - 459.15, pz + 735.1) < .1) [px, pz] = [459.27, -727.06];
      if (campusBases.some(([x, z]) => Math.hypot(px - x, pz - z) < 4.8)) continue;
      // The double mast and the two signs are part of bijou.js.
      if (Math.hypot(px - 333.14, pz - 27.72) < .15) continue;
      if (Math.hypot(px - 251.41, pz + 159.56) < .1) continue;
      // Walnut and Cumberland, in stJohns.js.
      if (Math.hypot(px - 137.21, pz - 99.65) < .1 || Math.hypot(px - 135.87, pz - 105.27) < .1 ||
          Math.hypot(px - 150.39, pz - 97.57) < .1 ||
          Math.hypot(px - 155.01, pz - 105.63) < .1) continue;
      if (Math.hypot(px - 70.93, pz + 79.66) < .1) continue;
      // The Locust and Cumberland crossing by the curved federal building.
      if (Math.hypot(px - 48.84, pz - 142.18) < .1 || Math.hypot(px - 37.16, pz - 147.42) < .1 ||
          Math.hypot(px - 58.16, pz - 152.02) < .1 || Math.hypot(px - 47.84, pz - 159.58) < .1) continue;
      // The marked crossings at Walnut and Church have no traffic lights.
      if (Math.hypot(px - 113.97, pz - 12.49) < .1 || Math.hypot(px - 110.03, pz - .31) < .1 ||
          Math.hypot(px - 101.34, pz - 15.96) < .1) continue;
      if (Math.hypot(px - 207.57, pz + 294.09) < .1) continue;
      // The signal nearest Miller’s is set back from the twin post.
      if (Math.hypot(px - 194.03, pz + 288.11) < .1) continue;
      // The three freestanding cabinets opposite the Fidelity Building.
      if (Math.hypot(px - 213.65, pz + 281.33) < .1) continue;
      // The double arm at Walnut and Main is in baker.js.
      if (Math.hypot(px - 187.64, pz - 192.76) < .1) continue;
      // The park crossing has a pedestrian signal and an overhead mast.
      if (Math.hypot(px - 112.81, pz + 516.47) < .1 || Math.hypot(px - 106.19, pz + 525.13) < .1 ||
          Math.hypot(px - 115.80, pz + 508.54) < .1) continue;
      // The arm over the Church Street United Methodist approach is in methodist.js.
      if (Math.hypot(px + 8.86, pz - 297.96) < .1 || Math.hypot(px + 22.81, pz - 304.85) < .1 ||
          Math.hypot(px - 4.96, pz - 296.04) < .1 || Math.hypot(px - 2.77, pz - 287.04) < .1 ||
          Math.hypot(px + 20.56, pz - 273.96) < .1 || Math.hypot(px + 26.06, pz - 271.02) < .1) continue;
      const spot = clearSpot(px, pz);
      if (!spot) continue;
      [px, pz] = besideDriveway(W.driveway, ...spot);
      S.put('signal', px, W.walkAt(px, pz) - .03, pz, Math.atan2(h[0], h[1]), 1, null, 1, 0, [X, Z]); } } }
  // the curb line downtown
  const kn = r => r[2] <= 4 && r[2] > 1 && r[1] >= 65; let hy = 0; const free = (x, z, e = .3) => !onStation(x, z) && curbDraw(x, z, FREE(W, x, z)) && idx.mappedEdge(x, z) > e && !trunkNear(x, z, 1.5);
  for (const [x, z] of [[346.65, 53.9], [349.95, 61.13]]) S.put('grate', x, W.walkAt(x, z), z, .424);
  for (const [x, z] of cathedralTrees) S.put('grate', x, W.walkAt(x, z), z, .424);
  for (const [x, z] of [[194.67, -851.21], [186.60, -844.25]]) {
    S.put('square', x, W.walkAt(x, z), z, .714 + Math.PI / 2, .8);
  }
  for (const [x, z] of marketTrees) S.put('fence', x, W.walkAt(x, z), z, .4225);
  for (const t of streetTrees) {
    if (replacedOnWalnut(t.x, t.z)) continue;
    if (atGroveCrown(t.x, t.z)) {
      const [x, , z] = groveTrunk;
      S.put('mulch', x, W.walkAt(x, z), z, .423);
      continue;
    }
    if (!t.pit) { S.put('fence', t.x, W.walkAt(t.x, t.z), t.z, .4225, 1); continue; } const e = idx.mappedEdge(t.x, t.z), k = t.grass ? 'mulch' : e < .7 ? 'bed' : 'grate'; S.put(k, t.x, W.walkAt(t.x, t.z) - (k === 'bed' ? .02 : 0), t.z, idx.along(t.x, t.z), 1); }
  // The marquee entrance is clear, as is the view from the far corner.
  // Consume the same seeded color, tilt and spacing draws before skipping.
  const furniture = (kind, x, y, z, ...rest) => {
    if (onMimosa(x,z)) {
      [x,z] = mimosaPoint(x,z);
      y = W.walkAt(x,z);
    }
    const hill = besideHill(x, z);
    // No parking lane on West Summit Hill Drive, so no meters either.
    if (!hill || kind === 'meter' && hill[2]) return;
    if (hill[2]) { [x, z] = hill; y = W.walkAt(x, z) - .02; }
    if (summitFixture(x, z) || !clearSpot(x, z) || gayJunction(x,z) || abutmentClearance(x,z) || curbClosed(x, z) || onLocustApproach(x,z) || onMarion(x,z) || onCouncil(x,z) || onFlorida(x,z) || onMuroran(x,z) || onNeylandApron(x,z) || onCooper(x,z)) return;
    // Only the meters belong beside this parking row. Keep generic
    // planters, benches and signs out of the bays and tree openings.
    const depot = depotFixture(x, z);
    if (depot) {
      if (kind !== 'meter') return;
      [x, z] = depot;
      y = W.walkAt(x, z);
    }
    // The generated row follows the old curb through the stone
    // window bases, entry steps and the parking lot exit on Market.
    if (kind === 'bench' && Math.hypot(x - 188.39, z + 43.32) < .1 ||
        kind === 'planter' && [[180.79, -60.3], [176.99, -68.79], [173.19, -77.28]]
          .some(([a, b]) => Math.hypot(x - a, z - b) < .1) ||
        kind === 'meter' && [[182.97, -57.28], [175.12, -74.8], [172.51, -80.64], [167.28, -92.32]]
          .some(([a, b]) => Math.hypot(x - a, z - b) < .1)) return;
    if (kind === 'post' && Math.hypot(x - 341.92, z - 10.14) < .1 ||
        kind === 'bench' && Math.hypot(x - 335.17, z - 33.42) < .1 ||
        kind === 'meter' && Math.hypot(x - 336.69, z - 34.98) < .1) return;
    if (kind === 'planter' && Math.hypot(x - 116.10, z + 533.42) < .1) return;
    // The bin belongs farther up Gay, clear of the park entrance.
    if (kind === 'bin' && Math.hypot(x - 105.13, z + 525.31) < .1) {
      x = 101.70; z = -530.69; y = W.walkAt(x, z);
    }
    // The public lot has its own payment station. Keep the apron and
    // the pavement between the two planting beds clear.
    if (kind === 'meter' && [[163.40, -823.36], [172.56, -832.30], [177.14, -836.77],
          [181.72, -841.24], [190.88, -850.17]].some(([u, v]) => Math.hypot(x - u, z - v) < .1) ||
        kind === 'hydrant' && Math.hypot(x - 185.17, z + 845.65) < .1 ||
        kind === 'post' && Math.hypot(x - 191.83, z + 852.14) < .1) return;
    // Jackson's raised bed, hydrant and driveway are clear of meters.
    if (kind === 'meter' && Math.hypot(x - 144.89, z + 806.06) < .1 ||
        kind === 'bin' && Math.hypot(x - 138.31, z + 801.45) < .1 ||
        kind === 'post' && Math.hypot(x - 151.89, z + 813.17) < .1) return;
    // Leave the Walnut Building's lamp and the end of its railing clear.
    if (kind === 'meter' && (Math.hypot(x - 115.70, z - 18.28) < .1 ||
        Math.hypot(x - 123.39, z - 35.88) < .1)) return;
    // Two angular lamp posts, clear arches and stairs on Middle Drive.
    if (kind === 'post' && (Math.hypot(x + 584.28, z - 702.28) < .1 ||
        Math.hypot(x + 547.59, z - 701.59) < .1 || Math.hypot(x + 539.05, z - 702.52) < .1 ||
        Math.hypot(x + 463.35, z - 703.73) < .1)) return;
    // Avoid the Daylight Building entrance, trash bin and construction fence.
    if (depotStreet(x, z)) return;
    if (kind === 'meter' && (Math.hypot(x + 2.37, z + 209.95) < .1 ||
        Math.hypot(x + 5.02, z + 215.78) < .1) ||
        kind === 'box' && (Math.hypot(x - 8.4, z + 184.48) < .1 || Math.hypot(x - .7, z + 201.41) < .1) ||
        kind === 'post' && (Math.hypot(x + 38.38, z + 155.38) < .1 ||
        Math.hypot(x + 7.01, z + 218.34) < .1)) return;
    // The street clock occupies this spot in front of the awning.
    if (kind === 'meter' && Math.hypot(x - 202.89, z + 303.25) < .1 ||
        kind === 'planter' && Math.hypot(x - 204.09, z + 302.41) < .1) return;
    // Clear the Miller’s signal bases and the two-globe post.
    if (kind === 'meter' && (Math.hypot(x - 205.51, z + 262.43) < .1 ||
        Math.hypot(x - 195.17, z + 285.85) < .1 ||
        Math.hypot(x - 200.34, z + 274.14) < .1) ||
        kind === 'planter' && Math.hypot(x - 201.08, z + 270.59) < .1) return;
    // Meter positions underneath the Union Avenue signal and twin posts.
    if (kind === 'meter' && (Math.hypot(x - 215.82, z + 273.98) < .1 ||
        Math.hypot(x - 218.41, z + 268.12) < .1 || Math.hypot(x - 221.54, z + 261.03) < .1)) return;
    // The crossing on Walnut is clear in both 2025 cathedral views.
    if (kind === 'meter' && (Math.hypot(x - 132.82, z - 87.63) < .1 ||
        Math.hypot(x - 137.78, z - 103.74) < .1 || Math.hypot(x - 135.38, z - 93.5) < .1) ||
        kind === 'planter' && Math.hypot(x - 136.96, z - 102.33) < .1) return;
    if (kind === 'planter' && Math.hypot(x - 43.99, z - 130.41) < .1) return;
    // Keep the library's steps on Church Avenue clear.
    if (kind === 'planter' && Math.hypot(x - 68.3, z - 32.3) < 3.2) return;
    // The Williams walk has a clear apron either side of the single door.
    if (kind === 'bin' && Math.hypot(x + 22.99, z + 928.10) < .1) return;
    if (kind === 'meter' && Math.hypot(x + 22.25, z + 928.37) < .1) return;
    if (kind === 'meter' && Math.hypot(x - 202, z + 883.4) < 1.8) return;
    // The telephoto view has no meter in front of the painted display.
    if (kind === 'meter' && [[205.92,-845.08],[208.49,-865.85],[197.99,-869.53],[196.25,-875.68]]
      .some(([u,v]) => Math.hypot(x-u,z-v)<.1)) return;
    // Neither December view across Central has meters in the crossing.
    if (kind === 'meter' && Math.hypot(x - 206.7, z + 873.7) < 4.5) return;
    // The three bays beside the round courtyard are clear in IMG_8375.
    // Filter after the seeded selections to keep the rest of the block stable.
    if (kind === 'meter' && (Math.hypot(x-194.50,z+881.84)<.1 || Math.hypot(x-201.51,z+890.48)<.1) ||
        kind === 'hydrant' && Math.hypot(x-192.75,z+885.24)<.1) return;
    // Both Williams approaches show an uninterrupted garage apron.
    if (kind === 'meter' && Math.hypot(x+30.22,z+938.39)<.1) return;
    // The old curb raster places these meters in the travel lanes or
    // directly on the east ramps at Central and Jackson.
    if (kind === 'meter' && [[212.70,-853.90],[214.60,-847.79],[216.51,-841.68],
      [218.42,-835.57],[222.75,-862],[227.76,-865.99],[212.08,-865.14]]
      .some(([u,v]) => Math.hypot(x-u,z-v)<.1)) return;
    // The northwest ramp at Jackson is clear. Two generated bins
    // overlapped one another on the bricks beside the stop.
    if (kind === 'bin' && Math.hypot(x - 200.74, z + 857.92) < .15) return;
    // The covered walk at Hanna’s has a balcony post here.
    if (kind === 'meter' && Math.hypot(x - 220.32, z + 829.46) < .1) return;
    // There is a clear walk around the courthouse corner on Walnut.
    if (kind === 'planter' && Math.hypot(x - 188.93, z - 194.82) < .1 ||
        kind === 'meter' && (Math.hypot(x - 186.06, z - 190.71) < .1 ||
        Math.hypot(x - 183.22, z - 184.98) < .1)) return;
    // Clear the memorial, street blades, steps and the lamp on Market.
    if (kind === 'planter' && (Math.hypot(x - 170.41, z + 116.79) < .15 ||
        Math.hypot(x - 174.21, z + 108.3) < .15) ||
        kind === 'meter' && (Math.hypot(x - 173.09, z + 108.95) < .15 ||
        Math.hypot(x - 184.41, z + 130.07) < .15)) return;
    // No parking at the corner ramp or on the Church Avenue plaza.
    if (kind === 'meter' && (Math.hypot(x - 285.06, z + 78.67) < .1 ||
        Math.hypot(x - 279.10, z + 76.35) < .1)) return;
    if (kind === 'meter' && W.driveway?.(x, z, .3)) return;
    [x, z] = besideDriveway(W.driveway, ...besideCover(W.cover, x, z));
    S.put(kind, x, y, z, ...rest);
  };
  kerbs(W, 6.4, .55, kn, (x, z, a, d, r) => { if (inTown(x, z) && r[1] >= 80 && free(x, z) && R() < .6) furniture('meter', x, W.walkAt(x, z), z, a, 1, null, 1, (R() - .5) * .05); });
  kerbs(W, 9.3, 1.3, kn, (x, z, a, d, r) => { if (!free(x, z)) return; const y = W.walkAt(x, z) - .02, t = inTown(x, z), k = R(); if (++hy % 37 === 0) furniture('hydrant', x, y, z, a, 1.05, pick(HY)); else if (k < (t ? .1 : .05)) furniture('post', x, y, z, a + (R() < .5 ? Math.PI / 2 : 0), 1, pick([lin('#b3201a'), lin('#1d1f1f'), lin('#2a6b3a')]), 1, (R() - .5) * .04); else if (!t) { if (k > .985) furniture('box', x, y, z, a, .9 + R() * .3); } else if (k < .2) furniture('bin', x, y, z, a, 1); else if (k < .29) furniture('bench', x, y, z, a + (R() < .5 ? Math.PI : 0), 1); else if (k < .4) furniture('planter', x, y, z, R() * 6, .9 + R() * .35, pick(FL)); else if (k < .435) {
    // Keep the random choices for racks placed inside Blount's garden.
    const n = 1 + (R() * 3 | 0), inGarden = Math.hypot(x - 499.42, z - 182.69) < .2;
    for (let i = 0; i < n; i++) {
      const bearing = a + (R() - .5) * .1, tint = pick(NB);
      if (!inGarden && besideHill(x, z) && !summitFixture(x, z) && !gayJunction(x,z) && !curbClosed(x, z)) S.put('news', x + Math.cos(a) * i * .52, y, z - Math.sin(a) * i * .52, bearing, 1, tint);
    }
  } else if (k < .45 && besideHill(x, z) && !summitFixture(x, z) && clearSpot(x, z) && !curbClosed(x, z) && !onLocustApproach(x,z) && !onMarion(x,z) && !onCouncil(x,z) && !onFlorida(x,z) && !onMuroran(x,z) && !onNeylandApron(x,z) && !onCooper(x,z)) { [x, z] = besideCover(W.cover, x, z, .5); S.put('box', x, y, z, a, 1); } });
  // iron fences round the trees on Market Square
  for (const [x, z, fenced] of squareTrees(W)) S.put(fenced ? 'fence' : 'square', x, W.walkAt(x, z), z, .4225, 1);
  for (const [x, z, a] of seats) S.put('bench', x, W.walkAt(x, z), z, a, 1);
  // awnings, fascia lettering and hanging signs on the shops; faded paint on blank walls
  const sp = [], su = [], sc = [], sn = []; const decal = (c, ux, uy, uz, vx, vy, vz, w, h, uv, col, n) => { const P = (a, b) => [c[0] + ux * a * w / 2 + vx * b * h / 2, c[1] + uy * a * w / 2 + vy * b * h / 2, c[2] + uz * a * w / 2 + vz * b * h / 2]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { sp.push(...P(a, b)); su.push(uv[0] + (a + 1) / 2 * uv[2], uv[1] + (1 - (b + 1) / 2) * uv[3]); sc.push(...col); sn.push(...n); } };
  const AW = [['#7e2318'], ['#1f3c34'], ['#22262a'], ['#b8b09c'], ['#7d2a1e', '#dcd4c2'], ['#2a4a40', '#e2dcc8'], ['#26375c', '#e9e4d6'], ['#5a4632'], ['#96502f', '#d8ceb8']];
  const hung = kit ? hangSigns(city.fronts.filter(f => !marketFront(f.x, f.z)), W, idx.edge) : { at: new Map(), miss: [] }, LIT = [1, 1, 1], blade = (G, x, y, z, nx, nz, id) => { G.push(x, y, z, 0, Math.atan2(nx, nz)).set('#1c1f1f', .5, .6).box(0, .58, .6, .03, .03, 1.2).box(0, 0, .72, .05, 1, 1).pop(); const c = [x + nx * .72, y, z + nz * .72]; for (const s of [-1, 1]) decal([c[0] + nz * .032 * s, y, c[2] - nx * .032 * s], nx * -s, 0, nz * -s, 0, 1, 0, 1, 1, bladeUV(id), LIT, [nz * s, 0, -nx * s]); };
  for (const [f, q] of hung.at) for (const { x, z, w, id, tall } of q) { // the real businesses, each at its own door
    const G = new Geo(), gy = W.walkAt(x + f.nx * 2, z + f.nz * 2), y = Math.max(f.y + clamp(f.g0, 3.4, 6) - .745, gy + 2.75), put = (y, w) => { const h = w / aspect(id); G.push(x, y, z, 0, Math.atan2(f.nx, f.nz)).set('#202224', .6, .3).box(0, 0, .06, w + .08, h + .08, .1).pop(); decal([x + f.nx * .125, y, z + f.nz * .125], f.nz, 0, -f.nx, 0, 1, 0, w, h, boardUV(id), LIT, [f.nx, 0, f.nz]); };
    put(y, w); if (tall && f.H > 14) { const W2 = Math.min(f.L * .85, 2.3 * aspect(id)); put(f.y + f.H - W2 / aspect(id) / 2 - .9, W2); } else if ((id * 7) % 5 < 3 && f.H > 5.5) blade(G, x + f.nz * (w / 2 + .3), y + 1.35, z - f.nx * (w / 2 + .3), f.nx, f.nz, id); S.geo(G, f.x, f.z); }
  const used = new Map(), spare = (x, z, k) => { if (!kit) return -1; for (let i = 0; i < SIGNS.length - FILL; i++) { const id = FILL + (k + i) % (SIGNS.length - FILL), q = used.get(id) || []; if (q.length < 4 && q.every(p => Math.hypot(p[0] - x, p[1] - z) > 170)) { q.push([x, z]); used.set(id, q); return id; } } return -1; };
  for (const f of city.fronts) { if (f.sid > 1 && f.sid !== 2 || f.H < (f.sid < 2 ? 3.9 : 5.5)) continue; const r = rng(f.seed * 31 + 7); r(); r(); const ns = Math.max(1, Math.floor(f.L / 4.4 + .5)), sw = f.L / ns, all = r() < .3, kind = AW[(r() * AW.length) | 0], G = new Geo(), rate = r() < .35 ? 0 : .5; const tx = f.nz, tz = -f.nx, ry = Math.atan2(f.nx, f.nz); let shop = (r() * 32) | 0; const own = hung.at.get(f) || [];
    for (let i = 0; i < ns; i++) { const [x, z, nx, nz] = f.at((i + .5) / ns); const gy = W.walkAt(x + nx * 2, z + nz * 2); if (gy > f.y + 1.2 || W.surfAt(x + nx * 3, z + nz * 3) > f.y + 3) continue; const y = f.y + f.g0 - 1.2, has = (all || r() < rate * .7) && y - gy > 2.1, P = has && !all ? AW[(r() * AW.length) | 0] : kind; if (i % 2 === 0) shop = (shop + 1 + (r() * 5 | 0)) % 32;
      // The 2019 view across Jackson shows open sky above this stretch.
      const jackson = Math.hypot(x - 165.04, z + 807.25) < 6;
      if (has && jackson) { r(); r(); r(); }
      if (has && !jackson) { G.push(x, y, z, 0, Math.atan2(nx, nz)); const w = sw - (all ? .06 : .5), dp = 1.15 + r() * .35, dr = .75 + r() * .25, flat = r() < .16 && !own.some(o => Math.hypot(o.x - x, o.z - z) < 7); if (flat) { G.set('#24292a', .5, .5, 0, 5).box(0, .1, dp / 2, w, .2, dp).set('#3a3f3f', .4, .7).bar([-w * .4, 1.15, .02], [-w * .4, .2, dp * .85], .02, 4).bar([w * .4, 1.15, .02], [w * .4, .2, dp * .85], .02, 4); } else { const n = P.length > 1 ? Math.max(4, Math.round(w / .36)) : Math.max(2, Math.round(w / 1.5)); for (let k = 0; k < n; k++) { const a = -w / 2 + w * k / n, b = a + w / n, sg = P.length > 1 ? 0 : Math.sin(k / n * 3.1) * .03; G.set(P[k % P.length], .92); G.quad([a, .05, .03], [a, .05 - dr - sg, dp], [b, .05 - dr - sg, dp], [b, .05, .03]).quad([a, .05 - dr - sg, dp], [a, -.2 - dr, dp + .01], [b, -.2 - dr, dp + .01], [b, .05 - dr - sg, dp]).quad([b, .04, .03], [b, .04 - dr, dp - .01], [a, .04 - dr, dp - .01], [a, .04, .03]); } G.set(P[0], .92).tri([-w / 2, .05, .03], [-w / 2, .05 - dr, .03], [-w / 2, .05 - dr, dp]).tri([w / 2, .05, .03], [w / 2, .05 - dr, dp], [w / 2, .05 - dr, .03]); } G.pop(); }
      if (i % 2 === 0 && r() < .3 && !own.some(o => Math.hypot(o.x - x, o.z - z) < 7)) { const id = spare(x, z, shop), y = f.y + f.g0 - .745, o = .08; if (id < 0) continue; const w = Math.min(sw * 1.7, .72 * aspect(id)); decal([x + nx * o, y, z + nz * o], tx, 0, tz, 0, 1, 0, w, w / aspect(id), boardUV(id), LIT, [nx, 0, nz]); if (r() < .4 && y - gy > 2.4) blade(G, x + tx * (w / 2 + .3), y + 1.6, z + tz * (w / 2 + .3), nx, nz, id); } }
    S.geo(G, f.x, f.z); }
  for (const [x, y, z, nx, nz, w, name] of city.market.signs) { const id = signId(name); if (w) { const l = Math.min(w, .8 * aspect(id)); decal([x, y, z], nz, 0, -nx, 0, 1, 0, l, l / aspect(id), boardUV(id), LIT, [nx, 0, nz]); } else for (const s of [-1, 1]) decal([x + nz * .032 * s, y, z - nx * .032 * s], nx * -s, 0, nz * -s, 0, 1, 0, .8, .8, bladeUV(id), LIT, [nz * s, 0, -nx * s]); }
  let gi = 0; for (const w of kit && city.blanks || []) { if (gi > 22) break; if (w.L < 9 || w.h1 - w.h0 < 5 || (w.seed * 13) % 5 > 1) continue; const W2 = Math.min(w.L * .8, 13), H2 = Math.min(W2 / 2, (w.h1 - w.h0) * .75), id = gi++ % 6; decal([w.x + w.nx * .05, w.h1 - H2 / 2 - 1.2, w.z + w.nz * .05], w.nz, 0, -w.nx, 0, 1, 0, H2 * 2, H2, ghostUV(id), [1, 1, 1], [w.nx, 0, w.nz]); }
  // The park promenade and loop drive have light standards, not utility
  // poles. Skip these after placement so adjoining wires end at a real post.
  const absentPoles = [
    // The Williams elevation shows a clear curb at the Regas service door.
    [-24.64, -929.53],
    // Middle Drive in front of the Alumni Memorial Building.
    [-583.3, 702.60], [-547.84, 701.99], [-512.9, 706.48], [-475.73, 706.17],
    // The unbroken roofline in all four South College views.
    [-460.86, 639.13], [-428.91, 621.62], [-418.40, 583.90], [-433.64, 550.77],
    // The two Austin Peay approaches show a clear roofline.
    [-636.33, 554.28], [-602.50, 564.76], [-585.02, 590.88], [-565.73, 623.61],
    // The measured east row follows the Central storefronts.
    [203.33, -846.66], [199.07, -861.52], [215.22, -849.66], [225.95, -815.30],
    // No overhead line across the Carhart Building in the Jackson view.
    [151.62, -798.33],
    [-330.68, 106.53], [-332.15, 73], [-328.51, 67.58], [-299.21, 53.62],
    [-289.17, 54.81], [-272.27, 26.97], [-289.88, 21.91], [-274.32, 22.92]
  ];
  // wooden poles and their wires, away from the center, never on a median or at a main road's corner, where the signals stand
  { const done = new Set(), main = roadIndex(W, r => !r[2]); for (const r of W.city.roads) { if (r[2] !== 4 && r[2] !== 3 || r[4] || r[1] < 60) continue; const p = r[0]; let acc = 8, last = null; const side = (r[0][0] * 7 + r[0][1]) % 2 ? 1 : -1; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, az = p[i + 1] / 10, bx = p[i + 2] / 10, bz = p[i + 3] / 10, L = Math.hypot(bx - ax, bz - az); if (!L) continue; const dx = (bx - ax) / L, dz = (bz - az) / L; while (acc < L) { const o = (r[1] / 20 + 1.7) * side; let x = ax + dx * acc - dz * o, z = az + dz * acc + dx * o; acc += 36;
    // The old church wall excluded this point on West Vine. Leave the steps
    // clear before drawing height and lean so the other poles stay put.
    if (Math.hypot(x + 95.83, z + 493.06) < 1) { last = null; continue; }
    if (inTown(x, z) && z > -520 || !free(x, z, .5) || [3, 6].some(k => idx.mappedEdge(x - dz * k * side, z + dx * k * side) < 0) || main.edge(x, z) < 9 || W.groundAt(x, z) < 1 || busFront(x, z, true)) { last = null; continue; } const k = (x / 14 | 0) + ',' + (z / 14 | 0); if (done.has(k)) { last = null; continue; } done.add(k); let y = W.walkAt(x, z) - .1; const a = Math.atan2(-dz, dx) + Math.PI / 2, s = .94 + R() * .14; const lean = (R() - .5) * .03;
    // Both Regas views show a clear run between Williams and Gay.
    // End the wire here, after sampling height and lean for this post.
    if (r[3] === 'West Depot Avenue' && x > -100 && x < 6 || onLocustApproach(x,z) || onMarion(x,z) || onCouncil(x,z) || onFlorida(x,z) || onMuroran(x,z) || onNeylandApron(x,z) || onCooper(x,z)) { last = null; continue; }
    // No pole or wire crosses the museum forecourt. Keep both random draws.
    if (gayJunction(x,z) || rampFixtureZone(x,z) || depotStreet(x, z) || Math.hypot(x + 455.77, z - 28.8) < .5 || absentPoles.some(([u, v]) => Math.hypot(x - u, z - v) < .1)) { last = null; continue; }
    // Offset after the seeded draws so nearby spans keep their posts.
    if (onMimosa(x,z)) {
      [x,z] = mimosaPoint(x,z);
      y = W.walkAt(x,z)-.1;
    }
    // The pole with the downtown directions at Hill and State is dark.
    const tint = Math.hypot(x - 514.69, z - 174.4) < .1 ? lin('#425c91') : null;
    [x, z] = besideDriveway(W.driveway, x, z);
    const depot = depotFixture(x, z);
    if (depot) {
      [x, z] = depot;
      y = W.walkAt(x, z) - .1;
    }
    S.put('pole', x, y, z, a, 1, tint, s, lean); const cur = { x, z, y: y + 9.85 * s, ux: Math.cos(a), uz: -Math.sin(a) }; if (last && Math.hypot(last.x - x, last.z - z) < 60) { const G = new Geo(); G.set('#1a1b1c', .7, .2); for (const [u, dy, sag] of [[-1.05, 0, .7], [-.4, 0, .8], [.4, 0, .75], [1.05, 0, .7], [0, -1.6, 1]]) { let q0 = null; for (let k2 = 0; k2 <= 5; k2++) { const t = k2 / 5, q2 = [last.x + last.ux * u + (x + cur.ux * u - last.x - last.ux * u) * t, last.y + (cur.y - last.y) * t + dy - sag * 4 * t * (1 - t), last.z + last.uz * u + (z + cur.uz * u - last.z - last.uz * u) * t]; if (q0) { const w = u ? .02 : .032; G.quad([q0[0], q0[1] - w, q0[2]], [q2[0], q2[1] - w, q2[2]], [q2[0], q2[1] + w, q2[2]], [q0[0], q0[1] + w, q0[2]]); } q0 = q2; } } S.geo(G, (x + last.x) / 2, (z + last.z) / 2); } last = cur; } acc -= L; } } }
  const mat = propMat({ side: T.DoubleSide, fade: true, vpars: 'attribute vec4 aC; varying float vPh;', fpars: 'varying float vPh;', begin: `vM=aM*vec4(1.,1.,8.,20.); vColor.rgb=aC.rgb*aC.rgb; vPh=aM.y*(255./256.); if(vM.w>9.6&&vM.w<12.4) vM.y=0.;`,
    emis: 'if(vM.w>8.6&&vM.w<9.4) totalEmissiveRadiance+=vec3(4.6,2.75,1.2)*(.3+.7*max(dot(normal,normalize(vViewPosition)),0.))*uNight; if(vM.w>9.6&&vM.w<12.4){ float ph=fract(uTime/26.+vPh), id=floor(vM.w+.5); float on=id<10.5?step(.5,ph):id<11.5?step(.43,ph)*(1.-step(.5,ph)):1.-step(.43,ph); totalEmissiveRadiance+=diffuseColor.rgb*(on*SIGNAL_LIGHT); diffuseColor.rgb*=.12; }' }); mat.userData.paint = true; mat.vertexColors = false; mat.defines = { ...(mat.defines || {}), USE_COLOR: '', SIGNAL_LIGHT: '5.' /* tools/bake.js dims it */ };
  { const big = city.roofs.build(S, city.pip, q); big.build(mat, scene, null, true); }
  S.build(mat, scene, city.trees, q.shadow > 2000);
  if (sp.length) { const g = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', F(sp, 3)); g.setAttribute('normal', F(sn, 3)); g.setAttribute('uv', F(su, 2)); g.setAttribute('color', F(sc, 3)); const m = new T.Mesh(g, patch(new T.MeshStandardMaterial({ map: signAtlas(q.shadow < 1600), vertexColors: true, transparent: true, depthWrite: false, roughness: .7, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), { f: { map_fragment: 'vec4 tx=texture2D(map,vMapUv); diffuseColor*=tx; diffuseColor.rgb*=vColor.rgb;', emissivemap_fragment: `totalEmissiveRadiance+=diffuseColor.rgb*uNight*.7*step(vMapUv.y,${GLOW});` } })); m.receiveShadow = true; m.renderOrder = 2; scene.add(m); }
  if (globalThis.location?.search.includes('dev') && kit) console.log('signs unhung', hung.miss.join(', ')), (globalThis.__signs = [...[...hung.at].flatMap(([f, q]) => q.map(o => [SIGNS[o.id][0], o.x, W.walkAt(o.x + f.nx * 3, o.z + f.nz * 3), o.z, f.nx, f.nz, f.H])), ...city.market.signs.filter(s => s[5]).map(s => [s[6], s[0], W.walkAt(s[0] + s[3] * 3, s[2] + s[4] * 3), s[2], s[3], s[4], 9])]), console.log('street', (performance.now() - n0) | 0, 'ms', [...S.t.values()].reduce((a, t) => a + t.n / 3, 0) | 0, 'tris', JSON.stringify([...S.t.values()].flatMap(t => t.a).reduce((o, [p]) => { const k = Object.keys(S.p).find(k => S.p[k] === p) || 'misc'; o[k] ||= [0, 0]; o[k][0]++; o[k][1] += p.n / 3; return o; }, {})));
}
