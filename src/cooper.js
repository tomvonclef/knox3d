// Broadway at Cooper and West Depot. The northern mouth flares around
// the turning lanes. Share the aerial curb with the pavement bake.
import pavement from './cooperPavement.json' with { type: 'json' };

export function onCooper(x,z) {
  if (x < -332 || x > -282 || z < -782 || z > -738) return false;
  let inRoad = false;
  for (let i = 0, j = pavement.length-1; i < pavement.length; j = i++) {
    const [a,b] = pavement[i], [c,d] = pavement[j];
    if ((b>z) !== (d>z) && x < a + (c-a)*(z-b)/(d-b)) inRoad = !inRoad;
  }
  return inRoad;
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
