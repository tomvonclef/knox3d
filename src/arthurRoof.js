// East side of Arthur Street, south of Callaway Avenue. Roof outline,
// slopes and equipment from USGS 2016 returns and the 2025 NAIP image.
const angle = .164, c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [-939 + c*u + s*v, -856 - s*u + c*v];
const coping = 41.56, thickness = .46;
// The rear parapet rises for ten metres behind the south wing.
const raised = [4.3,14.65,31.55,32.5];
const perimeter = d => [
  [-28.75+d,-11.18+d], [8.58+d,-11.18+d], [8.58+d,-13.92+d], [27.12-d,-13.92+d],
  [27.12-d,14-d], [17.07-d,14-d], [17.07-d,32.46-d], [-8.24+d,32.46-d],
  [-8.24+d,14-d], [-28.75+d,14-d]
];
const outer = perimeter(0), inner = perimeter(thickness);
const ring = outer.flatMap(p => world(...p).map(x => Math.round(10*x)));
const matches = ([[p], , , , seed]) => seed === 492 && p.length === ring.length && ring.every((x,i) => p[i] === x);
const strips = p => [
  [p[2][0],p[3][0],p[2][1],p[1][1]],
  [p[0][0],p[3][0],p[0][1],p[4][1]],
  [p[7][0],p[6][0],p[5][1],p[6][1]]
];
const footprint = strips(outer), membrane = strips(inner);
const breaks = [-10,1.4,13.65];
const height = v => v < -10 ? 41.007 - .012*(v+10) :
  v < 13.65 ? 41.235 - .02*Math.abs(v-1.4) : 40.99 + .01*(v-13.65);

// Centre, width, depth and top of the sixteen housings. Skip isolated
// high returns with no corresponding feature in the aerial.
const units = [
  [-24.75,-2.56,2,1.68,42.58], [-21.36,-6.6,2,1.75,42.4], [-17.46,7.66,1.7,1.95,42.66],
  [-13.62,-2.75,1.44,1.36,42.35], [-12.18,-5.71,1.45,1.3,42.48], [-9.34,5.43,1.95,1.55,42.57],
  [-5.94,9.34,2,1.48,42.43], [2.98,4.42,2,1.77,42.54], [10.64,-5.49,2,1.75,42.41],
  [21.13,-5.66,1.87,1.67,42.44], [15.26,8.08,2.13,1.63,42.51], [19.51,7.91,1.91,1.58,42.47],
  [.5,15.05,1.92,1.8,42.35], [-.76,26.15,2,1.62,42.52], [9.55,28.4,2.2,1.58,42.24],
  [13.19,26.14,2,1.75,42.41]
];

export function arthurLevels(W) {
  const part = W.city.parts.find(([[p], , , , seed]) => seed === 492 && p[0] === -9674 && p[1] === -8624);
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 416;
  for (const step of [2,4]) {
    for (let z = -880+step/2; z < -812; z += step) for (let x = -976+step/2; x < -900; x += step) {
      const u = (x+939)*c - (z+856)*s, v = (x+939)*s + (z+856)*c;
      const inside = ([a,b,d,e]) => u >= a && u <= b && v >= d && v <= e;
      const building = footprint.some(inside);
      if (step === 4) {
        if (building) W.cost0[W.cell(x,z)] = 0;
        continue;
      }
      const i = (z+1023)/2*1024 + (x+1023)/2;
      if (inside(raised)) { W.surf[i] = 42.01; continue; }
      if (!building) {
        if (Math.abs(W.surf[i]-40.88) < .01) W.surf[i] = W.groundAt(x,z);
        continue;
      }
      W.surf[i] = membrane.some(inside) ? height(v) : coping;
      for (const [a,b,w,d,y] of units)
        if (Math.abs(u-a) <= w/2 && Math.abs(v-b) <= d/2) W.surf[i] = y;
    }
  }
  // Restore the north parking aisle, the east verge and the higher
  // ground beside the rear wing where the old walls crossed them.
  for (const [x,z] of [[-938,-870],[-934,-870],[-950,-866]]) W.cost0[W.cell(x,z)] = 13;
  for (const [x,z] of [[-910,-870],[-910,-866],[-910,-858],[-910,-854],[-910,-850],[-918,-838],
    [-918,-826],[-934,-822],[-930,-822],[-926,-822],[-922,-822]]) W.cost0[W.cell(x,z)] = 17;
}

export function arthurRoof(part, g, walls, facade) {
  if (!matches(part)) return false;
  const bottom = part[1]/10 - 1.5;
  g.push(-939,0,-856,0,angle);
  const point = ([u,v],y) => [u,y,v];
  for (let i = 0; i < outer.length; i++) {
    const j = (i+1)%outer.length, a = outer[i], b = outer[j], p = inner[i], q = inner[j];
    facade(world(...a),world(...b),bottom,coping);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) > 6) g.recordWall(walls,...a,...b,bottom,coping);
    g.set('#d6d4c9',.72).quad(point(a,coping),point(p,coping),point(q,coping),point(b,coping));
    g.set('#cccbbf',.84).quad(point(q,40.94),point(q,coping),point(p,coping),point(p,40.94));
  }
  for (const [a,b,d,e] of membrane) {
    const cuts = [d,...breaks.filter(v => v > d && v < e),e];
    for (let j = 1; j < cuts.length; j++) {
      const u = cuts[j-1], v = cuts[j];
      g.set('#efeee8',.83).quad([a,height(u),u],[a,height(v),v],[b,height(v),v],[b,height(u),u]);
    }
  }
  const [a,b,d,e] = raised;
  g.set('#d6d4c9',.72).box((a+b)/2,41.57,(d+e)/2,b-a,.88,e-d);
  for (const [u,v,w,d,y] of units) g.roofUnit(() => {
    const low = height(v)-.03;
    g.set('#8a8d87',.72,.18).box(u,(low+y-.09)/2,v,w-.08,y-low-.09,d-.08);
    g.set('#bcbeb7',.66,.22).box(u,y-.045,v,w,.09,d);
  });
  g.pop();
  return true;
}
