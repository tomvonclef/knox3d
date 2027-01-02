// Hall of Fame Drive between Howard Baker Jr. and Historic Preservation.
// Stations follow the straight segment south from the merge. Positive
// offsets are west, toward the turn lane. See references/stripes/east.md.
import { PAINT } from './crossings.js';

const length = Math.hypot(55.4, 96.2), dx = 55.4/length, dz = 96.2/length;
const point = (s,v) => [715.5 + s*dx - v*dz, -253.1 + s*dz + v*dx];

export const coliseumLane = r => r.name === 'Hall of Fame Drive' && !r.br &&
  (r.p[0][0] === 694.2 && r.p[0][1] === -290.9 || r.p[0][0] === 715.5 && r.p[0][1] === -253.1);

// The yellow lines diverge on the approach to Historic Preservation.
// Each row gives the station, east stripe and west stripe.
const yellow = [
  [-23.8,-.96,-.61], [0,-.9,-.56], [18,-.94,-.59], [34,-1,-.65],
  [52,-1.12,-.76], [68,-1.04,-.69], [80,-1.04,-.55], [92,-1.12,-.25],
  [104,-1.18,.05], [119,-1.24,.37], [135,-1.31,.52]
];

// Centroids of the white dashes. The gaps between successive dashes
// differ on the two sides of the road and at the mouth of the drive.
const east = [[-17.3,-4.55],[-5.4,-4.45],[6.6,-4.47],[18.7,-4.53],
  [31,-4.6],[43.3,-4.69],[55.2,-4.8],[66.8,-4.9],[78.9,-4.99],
  [90.7,-4.98],[102.5,-5.01],[114.5,-5.06],[126.4,-5.1]];
const west = [[-20.1,2.55],[-8.2,2.72],[4.2,2.86],[16.3,2.9],[28.4,2.9],
  [36,2.81],[46.9,2.8],[59,2.97],[71.2,3.21],[84,3.56],[95.2,3.82],
  [107.6,4.01],[119.6,4.16],[131,4.32]];

export function coliseumPaint(bar, vert, groundAt) {
  for (const row of [east,west]) {
    for (const [s,v] of row) {
      const half = row === east ? 1.57 : 1.92;
      bar(...point(s-half,v), ...point(s+half,v), .15, null);
    }
  }
  // Two faded dashes precede the solid turn-lane separator.
  for (const [s,v] of [[26.7,6.68],[38.2,6.56]])
    bar(...point(s-1.55,v), ...point(s+1.55,v), .15, null);

  // Keep identical cross-sections through the bends so that the
  // inside edges do not overlap and the outside edges stay closed.
  const line = (path, kind) => {
    const pair = (s,v) => [-.075,.075].map(offset => {
      const [x,z] = point(s,v+offset);
      return [x,groundAt(x,z)+.055,z,[offset,0,.075,-kind],[0,0,0,0]];
    });
    let prev = pair(...path[0]);
    for (let i = 1; i < path.length; i++) {
      const [a,b] = path[i-1], [u,v] = path[i], n = Math.ceil((u-a)/2.5);
      for (let j = 1; j <= n; j++) {
        const next = pair(a+(u-a)*j/n,b+(v-b)*j/n);
        for (const p of [prev[0],prev[1],next[1],prev[0],next[1],next[0]]) vert(...p);
        prev = next;
      }
    }
  };
  for (const i of [1,2]) line(yellow.map(q => [q[0],q[i]]), PAINT.yellow);
  // The modeled curb encroaches on this stripe south of station 95.
  // Fit the stripe just inside the gutter until the road widens again.
  line([[49.7,6.56],[65,6.64],[80,6.97],[95,7.25],[110,7.3],[123,7.51],[134.9,7.77]], PAINT.white);
}
