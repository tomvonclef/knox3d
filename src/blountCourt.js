// 303 Flats. Both courtyards use the northeast wall as their local axis.
// See references/roof-layouts/riverfront.md for the two image dates and level limits.
export const blountFrame = [186, 913.2, .78026248];
const [x0, z0, a] = blountFrame, c = Math.cos(a), s = Math.sin(a);
const uAt = (x,z) => (x-x0)*c - (z-z0)*s;
const vAt = (x,z) => (x-x0)*s + (z-z0)*c;
const deck = 21.22, top = 35.1;

export function blountCorner(G) {
  // The inner west corner projects over the garage, down to the deck.
  G.set('#e7e6de', .86).box(14.5, 34, 12.54, 2.9, 2.2, 6.35);
}

export function blountTerrace(G) {
  // A retaining edge closes the gap to the sloping ground at the west.
  G.push(x0, 0, z0, 0, a);
  // Clip the south corner where the path curves round the courtyard.
  const edge = [[34,61], [58,61], [58,80], [38.5,80], [34,75.5]];
  const at = (i,y) => [edge[i][0], y, edge[i][1]];
  G.set('#e0d2b7', .84);
  for (let i = 1; i < edge.length-1; i++) G.tri(at(0,deck), at(i+1,deck), at(i,deck));
  G.set('#c7b799', .88);
  for (let i = 0; i < edge.length; i++) {
    const j = (i+1) % edge.length;
    G.quad(at(i,deck), at(j,deck), at(j,19), at(i,19));
  }
  G.pop();
}

export function blountWalk(x,z) {
  if (x < 250 || x > 285 || z < 913 || z > 947) return;
  const u = uAt(x,z), v = vAt(x,z);
  if (u >= 34 && u <= 58 && v >= 61 && v <= 80 && v-u <= 41.5) return deck;
}

export function blountLevels(W) {
  for (let z = 907; z <= 917; z += 2) for (let x = 201; x <= 209; x += 2) {
    if (Math.abs(uAt(x,z)-14.5) < 1.45 && Math.abs(vAt(x,z)-12.54) < 3.175) {
      W.surf[(z+1023)/2*1024 + (x+1023)/2] = top;
    }
  }
  // The survey predates the courtyard. Clip the high side of the old
  // grade under the slab, including the vertices of crossing triangles.
  const area = [];
  for (let z = 905; z <= 955; z++) for (let x = 241; x <= 295; x++) {
    if ((x%2 && z%2) || (x%4 === 2 && z%4 === 2)) area.push([x,z,W.groundAt(x,z)]);
  }
  for (let z = 908; z <= 952; z += 4) for (let x = 244; x <= 292; x += 4) {
    const u = uAt(x,z), v = vAt(x,z);
    if (u < 28 || u > 64 || v < 58 || v > 83) continue;
    const k = (z+1024)/4*513 + (x+1024)/4;
    W.ground[k] = Math.min(W.ground[k], deck-.04);
  }
  // Update just the changed samples, keeping the apartment walls and
  // their blocked navigation cells. The top and walk grids have different pitches.
  for (const [x,z,prior] of area) {
    const h = blountWalk(x,z), grade = W.groundAt(x,z);
    if (h === undefined && grade === prior) continue;
    const grid = x%2 ? W.surf : W.navH;
    const k = x%2 ? (z+1023)/2*1024 + (x+1023)/2 : W.cell(x,z);
    if (grid[k] < 24) grid[k] = h ?? grade;
  }
}
