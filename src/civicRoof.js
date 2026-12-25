// 2016 USGS returns, in the same frame as pipeline/survey_roofs.py.
// The roof rises across the building and each transverse bay sags at
// its seams. The two lower side roofs stay inside the stepped footprint.
export function civicRoof(G) {
  G.push(806,0,-269,0,.522);
  const point = (i,j) => {
    const t = i/16 - 1;
    const seam = Math.cos(Math.PI*j/6);
    return [3.6+23*t,33.1+(7.25-.75*seam*seam)*(1-t*t),-37+142*j/108];
  };
  G.set('#e5e6e2');
  for (let i=0;i<32;i++) {
    for (let j=0;j<108;j++)
      G.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j));
    for (const j of [0,108]) {
      const a=point(i,j), b=point(i+1,j);
      const base = p => [p[0],33.05,p[2]];
      if (j) G.quad(base(a),base(b),b,a);
      else G.quad(base(b),base(a),a,b);
    }
  }
  // Narrow high returns outline the frame above the stage. Section
  // thickness is estimated. Leave the roof visible through the frame.
  G.set('#a3a19a');
  for (const x of [-13.1,3.6,20.3]) {
    G.box(x,48.1,13.8,.42,.6,16.4);
    for (const z of [6,13.8,21.6]) G.box(x,45.2,z,.44,5.6,.44);
  }
  for (const z of [6,13.8,21.6]) G.box(3.6,48.12,z,34,.55,.46);
  G.pop();
}
