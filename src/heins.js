// Heins and Hannah. Digitised in a 600 px NAIP crop starting at
// 235683 E, 3984207 N (NAD83 / UTM 17N). Each pixel covers 30 cm.
const site = (u,v) => [-940 + .3*u, -452 + .3*v];
const runs = [
  // Keep the Hannah entrance between the two runs open.
  [103,158,225,198], [245,204,293,220], [293,220,263,367],
  [263,367,188,348], [94,323,52,312], [52,312,103,158]
];
// The dark and rusty rectangles along the inside edge are visible on
// both flights. Measure the long axes separately from the fence.
const bins = [
  [251,211,269,217], [270,217,287,223], [287,230,283,248],
  [282,251,278,270], [277,274,273,293]
];

export function heinsBarriers(W) {
  const walls = [];
  for (const [u,v,s,t] of runs) {
    const [x,z] = site(u,v), [a,b] = site(s,t);
    const steps = Math.ceil(Math.hypot(a-x,b-z) / 2.9);
    const at = i => [x+(a-x)*i/steps,z+(b-z)*i/steps];
    for (let i=0; i<steps; i++) {
      const p = at(i), q = at(i+1);
      walls.push([...p,...q,Math.min(W.groundAt(...p),W.groundAt(...q)),1.82]);
    }
  }
  return walls;
}

export function heinsYard(g,W) {
  for (const [x,z,a,b,,height] of heinsBarriers(W)) {
    const y = W.groundAt(x,z), h = W.groundAt(a,b);
    const angle = Math.atan2(z-b,a-x), width = Math.hypot(a-x,b-z);
    // Grade-following sheet faces, with a short buried skirt.
    g.set('#696963',.72,.24);
    const p = [x,y-.16,z], q = [a,h-.16,b], r = [a,h+height,b], s = [x,y+height,z];
    g.quad(p,q,r,s).quad(s,r,q,p);
    g.set('#484844',.56,.35).box(x,y+.91,z,.105,2.04,.105)
      .box((a+x)/2,(h+y)/2+height,(z+b)/2,width+.05,.064,.09,0,angle,Math.atan2(h-y,width));
  }
  for (const [u,v,s,t] of bins) {
    const [x,z] = site(u,v), [a,b] = site(s,t);
    const y = W.groundAt((a+x)/2,(z+b)/2), length = Math.hypot(a-x,b-z);
    g.push((a+x)/2,y,(b+z)/2,0,Math.atan2(z-b,a-x));
    g.set('#473c34',.92).box(0,.08,0,length,.24,2.16);
    g.set('#834e38',.72,.23);
    for (const side of [-1,1]) {
      g.box(0,.91,side*1.05,length,1.66,.09).box(side*(length/2-.05),.91,0,.1,1.65,2.05);
      g.set('#604335',.63,.33).box(0,1.76,side*1.05,length,.11,.14).set('#834e38',.72,.23);
    }
    g.pop();
  }
}
