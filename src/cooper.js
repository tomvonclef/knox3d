// Broadway at Cooper and West Depot. The northern mouth flares around
// the turning lanes. Share the aerial curb with the pavement bake.
import pavement from './cooperPavement.json' with { type: 'json' };

import north from './cooperNorth.json' with { type: 'json' };
import { inside } from './ballparkPlan.js';

// Paired curbs north of I-40, in order along the street. Use their
// midpoint for the paint, leaving the map's seed points in place for
// the spacing of street furniture. Keep fixtures off both approaches.
const outline = [...north.map(r => r.slice(0,2)), ...north.map(r => r.slice(2)).reverse()];
const center = north.flatMap(([a,b,c,d]) => [Math.round((a+c)*5), Math.round((b+d)*5)]);

export function cooperRibbon(road) {
  const p = road[0];
  if (road[3] !== 'Cooper Street' || p[0] !== -3724 || p[1] !== -8298) return road;
  return [[...p.slice(0,2), ...center, ...p.slice(6)], ...road.slice(1)];
}

export function onCooper(x,z) {
  if (x > -451 && x < -372 && z > -957 && z < -834) return inside(outline,x,z);
  return x >= -332 && x <= -282 && z >= -782 && z <= -738 && inside(pavement,x,z);
}

// October 2025. Centers of the first and last stripes, half stripe,
// count and stop bar. The ends nearest the ramps are shorter.
const arms = [
  [[-314.33,-762.86],[-300.44,-762.1],[-.12,1.47],13,[-313.25,-766.12,-304.89,-765.44]],
  [[-315.1,-746.87],[-301.89,-745.88],[-.12,1.46],12,[-310.52,-743.1,-303.6,-742.6]],
  [[-316.42,-760.54],[-317.28,-750.95],[1.46,.12],9,[-320.02,-755.56,-320.4,-751.9]],
  [[-297.8,-759.48],[-298.95,-748.87],[1.46,.13],10,[-294.96,-758.98,-295.64,-751.83]]
];

export function cooperCrossing(x,z,bar) {
  if (x === -299.2 && z === -754.3) return true;
  if (x !== -317.2 || z !== -756) return false;
  for (const [[a,b],[c,d],[u,v],n,stop] of arms) {
    for (let i = 0; i < n; i++) {
      const t = i/(n-1), X = a+(c-a)*t, Z = b+(d-b)*t;
      const k = (i === 0 || i === n-1) ? .78 : 1;
      bar(X-u*k,Z-v*k,X+u*k,Z+v*k,.6,null);
    }
    bar(...stop,.56,null);
  }
  return true;
}
