// Southern Railway frame, shared by the depot meshes and vehicle masks.
export const U = [.79016, -.61291];
export const terminalPoint = (u,v) => [u*U[0]-v*U[1],-800+u*U[1]+v*U[0]];
export const terminalUV = (x,z) => [x*U[0]+(z+800)*U[1],-x*U[1]+(z+800)*U[0]];
export const westDock = { left:-62.1, right:-52.4, back:63, front:80, top:25.05 };
export const tables = [12.6,16,19.4,22.8,26.2,29.6,33,36.4,39.8,43.2,46.6,50];

// Above the freight office, the 4 m terrain grid rolls over the edge
// of the bank. Carry the sidewalk grade out to the ironwork instead.
export const depotPath = { start: -69.8, end: 33.4, curb: -66.44, rail: -62.28, treeRow: -65.61, panels: 60 };
// The mapped carriageway excludes the inset bay on the station side.
export const depotParking = { width: 2.5, pitch: 6.4, first: -63.6, spaces: 15 };
export const depotSlab = (depotPath.end - depotPath.start) / depotPath.panels;
// Source x -> [source z, position along West Depot, estimated radius, optional bank offset].
export const depotTrunks = new Map([
  [-83.4, [-812.3, -58.65, 6.43, -60.84]], [-72.5, [-823.2, -42.94, 4.88]],
  [-64.1, [-828.8, -32.8, 4.1]], [-54.4, [-839.3, -21, 4.3]],
  [-45.4, [-846.1, -9, 4.4]], [-34.4, [-853.5, 4, 3.9]],
  [-22.3, [-858.7, 17, 4.4]], [-13.6, [-864.5, 28, 3.7]]
]);
// Leave the canopy on the bank out of the row of sidewalk openings.
export const curbBack = depotPath.curb + .21;
export const wellEdge = curbBack + 1.75;
export const depotWells = [...depotTrunks.values()]
  .filter(([, , , offset]) => offset === undefined)
  .map(([, u]) => ({ left: u - 1.25, right: u + 1.25 }));
export const depotGrade = u => 29.65 - (u - depotPath.start) * 1.45 / (depotPath.end - depotPath.start);

// The automatic street fixtures follow the edge of the through lanes.
// Preserve their station along the street when moving them to the curb.
export function depotFixture(x, z) {
  if (x < -102 || x > -10 || z < -880 || z > -805) return;
  const [u, v] = terminalUV(x, z);
  const { start, end, curb } = depotPath;
  if (u >= start && u <= end && v < curb && v > curb - depotParking.width)
    return terminalPoint(u, curb + .38);
}

export function terminalParkingConflict(x,z) {
  if (x < -22 || x > 110 || z < -800 || z > -680) return false;
  const [u,v] = terminalUV(x,z);
  // Include the body overhang of cars centered beside the slab.
  return (u > westDock.left-2.7 && u < westDock.right+2.7 &&
          v > westDock.back-2.7 && v < westDock.front+2.7) ||
         (u > -55 && u < 67 && v > 73 && v < 82.9);
}

export function terminalGround(ground,half) {
  // The 4 m grid blended the shed and dock into the yard. Cut beyond
  // the slab by one cell so the diagonal triangles cannot pierce it.
  for (let x=-24;x<=20;x+=4) for (let z=-732;z<=-680;z+=4) {
    const [u,v] = terminalUV(x,z);
    if (u < -68 || u > -46 || v < 57 || v > 84) continue;
    const k = (z+half)/4*513+(x+half)/4;
    ground[k] = Math.min(ground[k],23.72);
  }
}

// Keep the coarse elevation grid from lifting feet above the concrete.
export function terminalWalk(x,z) {
  if (x > -100 && x < -9 && z > -875 && z < -800) {
    const [u,v] = terminalUV(x,z);
    if (u >= depotPath.start && u <= depotPath.end && v >= depotPath.curb && v <= depotPath.rail)
      return depotGrade(u);
  }
  if (x < -22 || x > 110 || z < -800 || z > -680) return;
  const [u,v] = terminalUV(x,z);
  if (u >= westDock.left && u < westDock.right && v >= westDock.back && v <= westDock.front)
    return westDock.top;
  if (u >= westDock.right && u <= 64 && v >= 75.8 && v <= 78.95) return 24.9;
}

// lostTrack: true on mislocated map tracks (one under the parking lot, and the siding 1.3 m off in LiDAR) so scenery.js omits rails there.
export const lostTrack = (x, z) => { const [u, v] = terminalUV(x, z); return u > -112 && u < 80 && v > -22 && v < -13 || u > -62 && u < 134 && v > -9 && v < -5.5; };
