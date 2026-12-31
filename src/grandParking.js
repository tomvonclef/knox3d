// Arcs in the north lot above Grand Avenue. See references/parking.md.
// Keep each matched row's midpoints for the lot filler in city.js.
const rows = new Map([
  [-6268,-3685],[-6395,-3946],[-6269,-3785],[-6365,-3887],
  [-6206,-3968],[-6474,-4173],[-6164,-3673]
]);

export function grandParking(X,Z) {
  if (!rows.has(X) || rows.get(X) !== Z) return;
  if (X !== -6268) return [];
  const lines = [];
  // Walk each spine northeast. The axis of each divider is normal to the
  // spine, except where the last truck bays diverge. Left and right
  // give the first divider on each side. Infinity skips that side.
  function row(x,z,from,to,n,pitch,left,right,offset={},lean={}) {
    const step = (to-from)*Math.PI/(180*n);
    for (let i=0; i<=n; i++) {
      const a = from*Math.PI/180+i*step;
      if (i) {
        const ds = pitch + (offset[i] ?? 0) - (offset[i-1] ?? 0);
        const u = x + ds*Math.sin(a-step/2), v = z - ds*Math.cos(a-step/2);
        lines.push([x,z,u,v]);
        x=u; z=v;
      }
      const bearing = a + (lean[i] ?? 0)*Math.PI/180;
      const c=Math.cos(bearing), s=Math.sin(bearing);
      if (i>=left) lines.push([x,z,x-5.28*c,z-5.28*s]);
      if (i>=right) lines.push([x,z,x+5.28*c,z+5.28*s]);
    }
  }
  // Shift hidden dividers between neighboring vehicles where the
  // occupied bays depart from the nominal pitch.
  row(-663.08,-391.47,43,31.4,17,2.81,2,0,{7:.46,13:.34});
  row(-656.1,-372.02,44,32.1,22,2.79,0,0,{1:.12,16:-.25,17:-.56,18:-.91,19:-.84,20:-.34},{19:3.8});
  row(-647.64,-354.44,48,39.6,14,2.8,0,0,{0:-.24});
  row(-629.53,-347.45,45,45,7,2.99,0,Infinity);
  row(-662.68,-420.32,36,31,5,2.7,Infinity,0);
  return lines;
}
