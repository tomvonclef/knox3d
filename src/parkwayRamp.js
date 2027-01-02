// The earthwork between two flyovers of James White Parkway. Heights and
// midpoints between the parapets from 3DEP. See references/east-side/coliseum-and-fort.md.
import { deckShapes, sampleDeck } from './decks.js';

const stations = [ // x, z, level before the deck lift
  [681.70, -72.50, 20.90], [676.17, -69.52, 20.74], [670.79, -66.35, 20.63],
  [665.58, -62.98, 20.53], [660.53, -59.43, 20.43], [655.62, -55.69, 20.32],
  [650.87, -51.77, 20.22], [646.27, -47.65, 20.11], [641.82, -43.35, 20.01],
  [637.50, -38.86, 19.91], [633.33, -34.19, 19.80], [629.30, -29.34, 19.70],
  [625.40, -24.30, 19.60]
];

const east = ([d, w]) => w === 56 && d.at(-3) === 6817 && d.at(-2) === -725;
const west = ([d, w]) => w === 56 && d[0] === 6254 && d[1] === -243;
export const rampJoint = row => east(row) || west(row);
const lift = .028;
const at = ({ x, z, y, dx, dz }, v, h = 0) => [x + dx*v, y + h, z + dz*v];

function section(x, y, z, dx, dz, w) {
  const row = { x, z, y: y + lift, dx, dz, w };
  row.left = at(row, -w);
  row.right = at(row, w);
  return row;
}

// Read back the exact triangles that carry the lane, including the
// skewed end sections of the two adjoining bridges.
function locate(rows, x, z, cap) {
  if (x < 615 || x > 690 || z < -80 || z > -11) return;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    if (x > a.x + 5 || x < b.x - 5 || z < a.z - 5 || z > b.z + 5) continue;
    for (const [p, q, r] of [[a.left, a.right, b.right], [a.left, b.right, b.left]]) {
      const u = q[0]-p[0], v = q[2]-p[2], w = r[0]-p[0], t = r[2]-p[2], det = u*t-v*w;
      const s = ((x-p[0])*t-(z-p[2])*w)/det, f = ((z-p[2])*u-(x-p[0])*v)/det;
      if (s < -1e-5 || f < -1e-5 || s+f > 1.00001) continue;
      const y = p[1] + s*(q[1]-p[1]) + f*(r[1]-p[1]);
      if (!cap) return y;
      const edge = r === b.left ? s : 1-s-f;
      return y + (Math.min(edge, 1-edge) * (a.w+b.w) <= .26 ? .76 : 0);
    }
  }
}

export function gradeParkwayRamp(W) {
  const left = W.city.decks.find(east), right = W.city.decks.find(west);
  if (!left || !right) return () => undefined;
  // The western joint was sampled on the slope below the bridge.
  // Change the deck source itself so bridge paint follows the new grade.
  right[0][2] = 196;
  right[0][5] = 194;
  const [a, b] = deckShapes([left, right]).D;
  sampleDeck({ ...b, P: b.P.slice(0,3) }, 0, (k, h) => { W.surf[k] = Math.max(W.surf[k], h + lift); });
  const rows = W.parkwayRamp = stations.map(([x,z,h], i) => {
    const p = stations[i - 1], q = stations[i + 1];
    const l = p && q && Math.hypot(q[0]-p[0], q[1]-p[1]);
    const [dx,dz] = !p ? a.side.at(-1) : !q ? b.side[0] : [(p[1]-q[1])/l, (q[0]-p[0])/l];
    return section(x, h, z, dx, dz, p && q ? 5 : 4);
  });
  for (let x = 621; x <= 685; x += 2) for (let z = -77; z <= -21; z += 2) {
    const y = locate(rows, x, z, true);
    if (y !== undefined) W.surf[(z+1023)/2*1024 + (x+1023)/2] = y;
  }
  for (let x = 622; x <= 682; x += 4) for (let z = -74; z <= -22; z += 4) {
    const y = locate(rows, x, z);
    if (y !== undefined) W.navH[W.cell(x,z)] = y;
  }
  // Use the same planes for paint on either side of the skew joints.
  // Pedestrians still pass underneath the two elevated sections.
  const end = (dk, i) => section(...dk.P.at(i), ...dk.side.at(i), dk.w);
  const start = [end(a,-2), rows[0]], finish = [rows.at(-1), end(b,1), end(b,2)];
  return (x, z, cap) => locate(rows, x, z, cap) ??
    (cap ? locate(start, x, z) ?? locate(finish, x, z) : undefined);
}

export function parkwayRamp(W, g, top) {
  const rows = W.parkwayRamp, fences = [];
  if (!rows) return fences;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i-1], b = rows[i], s = 6.25*(i-1), t = 6.25*i;
    const A = [a.left, -a.w, s], B = [a.right, a.w, s], C = [b.right, b.w, t], D = [b.left, -b.w, t];
    top?.(A,B,C,A,C,D);
    for (const side of [-1, 1]) {
      const edge = (r, inset, h) => at(r, side*(r.w-inset), h);
      const [x, , z] = edge(a, .14, 0), [u, , v] = edge(b, .14, 0);
      const base = b.y - 6.2;
      fences.push([x,z,u,v,base,a.y+.76-base]);
      if (!g) continue;
      const profile = r => [edge(r, 0, -6.2), edge(r, 0, .76), edge(r, .25, .76),
        edge(r, .28, .28), edge(r, .41, .08), edge(r, .41, 0)];
      const p = profile(side > 0 ? a : b), q = profile(side > 0 ? b : a);
      for (const r of [a, b]) if (r === rows[0] || r === rows.at(-1)) {
        const end = profile(r).slice(1);
        end.push(edge(r,0,0));
        if ((r === a) !== (side > 0)) end.reverse();
        g.set('#aba495', .91).quad(...end.slice(0,4)).quad(end[0], end[3], end[4], end[5]);
      }
      for (let j = 1; j < p.length; j++) {
        g.set(j === 2 ? '#d2cabc' : '#aba495', .91).quad(p[j-1], q[j-1], q[j], p[j]);
      }
    }
  }
  if (g) for (const r of [rows[0], rows.at(-1)]) {
    const w = r === rows[0] ? r.w : -r.w;
    g.set('#aaa292', .9).quad(at(r,w), at(r,-w), at(r,-w,-6.2), at(r,w,-6.2));
  }
  return fences;
}
