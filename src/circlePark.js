// Volunteer Boulevard at Circle Park Drive. See references/stripes/campus.md.
import plan from './circlePark.json' with { type: 'json' };
import { PAINT } from './crossings.js';
import { inside } from './campusPlan.js';

const [apron, north, south] = plan.map(p => p.flat().map(x => Math.round(10*x)));
export function circleParkTraffic(x,z) {
  if (x < -718 || x > -655 || z < 920) return;
  if (inside(north,x,z) || inside(south,x,z)) return false;
  if (inside(apron,x,z)) return true;
}

// Follow the photographed borders rather than the normal to the road.
// Each pavement ends at its median curb. Only the incoming lanes stop.
const walks = [
  [-687.5,981, -690.6,982.06, -683.32,981.15, 4, [-690.15,978.78,-683.98,978]],
  [-675.1,979, -677.73,979.78, -671.1,978.97, 4],
  [-686.6,1009, -689.76,1008.77, -683.57,1010.3, 3.8],
  [-675.6,1011.4, -678.18,1011.73, -671.98,1012.98, 3.8, [-678.98,1015.36,-673.05,1016.48]],
  [-665.9,996.8, -665.31,992.74, -665.49,1001.98, 4, [-661.35,993.47,-661.35,996.24]]
];

export function circleParkPaint(c,bar) {
  const row = walks.find(([x,z]) => c.x === x && c.z === z);
  if (!row) return false;
  const [,,x,z,u,v,w,stop] = row;
  bar(x,z,u,v,w,null,PAINT.pale);
  if (stop) bar(...stop,.58,null);
  return true;
}
