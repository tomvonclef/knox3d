// Parking between Neyland Drive and the river. The bend and trees split
// the two sides of the aisle into four separate runs. See references/parking.md.
// Each station is [divider number, center x, center z, angle in degrees].
const runs = [
  [[0, 613, 244.29, 45], [5, 622.86, 234.43, 42], [10, 631.57, 223.57, 36],
   [15, 639.79, 212.21, 33], [20, 647.07, 200.36, 28], [24, 651.71, 190.21, 22], [27, 654.43, 182.57, 20]],
  [[0, 626.79, 241.93, 45], [5, 636.43, 232.14, 43], [10, 646.3, 221.86, 35],
   [14, 652.93, 212.4, 30], [16, 655.52, 207.68, 28]],
  [[0, 661.57, 111.43, -5], [6, 662.64, 128.14, -1], [12, 662.07, 144.86, 4],
   [16, 660.86, 155.5, 8], [21, 658.29, 169.71, 14]],
  [[0, 673.93, 110.5, -5], [8, 674.43, 132.29, 0], [13, 673.5, 145.64, 4], [19, 670.93, 161.71, 11]]
];

export function landingLot() {
  const lines = [];
  for (const [bank,run] of runs.entries()) {
    let k = 1;
    for (let i = 0; i <= run.at(-1)[0]; i++) {
      if (i > run[k][0]) k++;
      const [n, x, z, a] = run[k-1], [m, u, v, b] = run[k], t = (i-n)/(m-n);
      const cx = x + t*(u-x), cz = z + t*(v-z), angle = (a + t*(b-a))*Math.PI/180;
      // Stop at the grass edge beside the tree, where the mapped
      // lot and the grass overlap. Retain the painted aisle edge.
      const west = 2.38 - (bank === 2 ? [0,0,0,.34,.34,.24,.35,.85,1,1.43,1.43,.49][i] ?? 0 : 0);
      const east = bank === 1 && i === 14 ? 2.18 : 2.38;
      const c = Math.cos(angle), s = Math.sin(angle);
      lines.push([cx-west*c, cz-west*s, cx+east*c, cz+east*s]);
    }
  }
  return lines;
}

// The bank breaks across individual dividers. Follow each face of the
// 4 m height grid, including the diagonal between two grid vertices.
export function landingPaint(lines) {
  const paint = [];
  for (const [x,z,u,v] of lines) {
    const cuts = [];
    for (const [a,b] of [[x,u],[z,v],[x+z,u+v]]) {
      for (let i = Math.ceil(Math.min(a,b)/4)*4; i < Math.max(a,b); i += 4) cuts.push((i-a)/(b-a));
    }
    let p=x, q=z;
    for (const t of [...cuts.sort((a,b)=>a-b),1]) {
      const a = x+t*(u-x), b = z+t*(v-z);
      // Ignore cuts closer than the five-centimeter paint threshold.
      if (Math.hypot(p-a,q-b)<.055 || t<1 && Math.hypot(u-a,v-b)<.055) continue;
      paint.push([p,q,a,b]);
      p=a; q=b;
    }
  }
  return paint;
}

// These eight cars in the southwest row survive the traffic filter.
// Center them in the corresponding bays after the shuffle. Keep the
// seeded choice of which way each car faces.
const occupied = [
  [629.8,227.8,8], [644.8,204.2,18], [645.2,200.8,19], [648.2,199.8,20],
  [648.8,196.2,21], [649.2,193.2,22], [651.8,191.8,23], [653.8,186.8,25]
];

export function landingCars(spots, lines) {
  for (const spot of spots) {
    const [x,z,yaw] = spot;
    if (x < 629 || x > 654 || z < 186 || z > 228 || spot[3] !== undefined) continue;
    const match = occupied.find(([a,b]) => a === x && b === z);
    if (!match) continue;
    const i = match[2], [a,b,c,d] = lines[i], [e,f,g,h] = lines[i+1];
    const angle = Math.atan2(c-a+g-e,d-b+h-f);
    spot[0] = (a+c+e+g)/4;
    spot[1] = (b+d+f+h)/4;
    spot[2] = Math.cos(yaw-angle) >= 0 ? angle : angle+Math.PI;
  }
}
