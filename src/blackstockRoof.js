// Three gables and the low link on Blackstock west of Van Street.
// Local u runs along the north ridge. See references/roof-layouts/north.md.
const s = .069, c = Math.sqrt(1-s*s);
const world = (u,v) => [-682.4+c*u-s*v, -887.4+s*u+c*v];
const outline = [[.6,.5],[24.9,.5],[24.9,20.5],[24,20.5],[24,31.85],[16.45,31.85],
  [16.45,30.16],[0,30.16],[0,17.08],[8.8,17.08],[8.8,16.33],[.6,16.33]];
const ring = outline.flatMap(p => world(...p).map(x => Math.round(10*x)));
const matches = ([[p], , , ,seed]) => seed === 757 &&
  ((p[0] === -6586 && p[1] === -8857) || (p.length === ring.length && ring.every((x,i) => p[i] === x)));

const north = (u,v) => 30.18 - .077*Math.abs(v-8.47);
const west = (u,v) => 30.65 - .081*Math.abs(v-23.76);
const east = u => 30.04 - .24*Math.abs(u-20);
const link = u => 29.44 - .045*u;
const panels = [
  [.6,24.9,.5,8.47,north,'#cecabc'],
  [.6,24.9,8.47,16.33,north,'#cecabc'],
  [16.45,24.9,16.33,20.5,north,'#cecabc'],
  [8.8,16.45,16.33,17.08,link,'#88756c'],
  [0,16.45,17.08,23.76,west,'#adadae'],
  [0,16.45,23.76,30.16,west,'#adadae'],
  [16.45,20,20.5,31.85,east,'#ecebe2'],
  [20,24,20.5,31.85,east,'#ecebe2']
];

export function blackstockLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 307;
  for (const scale of [2,4]) {
    for (let x = -688+scale/2; x < -652; x += scale) for (let z = -892+scale/2; z < -848; z += scale) {
      const u = (x+682.4)*c+(z+887.4)*s, v = (z+887.4)*c-(x+682.4)*s;
      const p = panels.find(([a,b,d,e]) => u >= a && u <= b && v >= d && v <= e);
      if (scale === 4) {
        if (p) W.cost0[W.cell(x,z)] = 0;
        continue;
      }
      const k = (z+1023)/2*1024+(x+1023)/2;
      if (p) W.surf[k] = p[4](u,v);
      else if (Math.abs(W.surf[k]-30.37) < .01) W.surf[k] = W.groundAt(x,z);
    }
  }
}

export function blackstockRoof(part,g,walls,facade) {
  if (!matches(part)) return false;
  const bottom = part[1]/10-1.5;
  g.push(-682.4,0,-887.4,0,-Math.asin(s));
  const at = ([u,v],y) => [u,y(u,v),v];
  for (const [a,b,d,e,y,color] of panels)
    g.set(color,.8,.13,0,19).quad(at([a,d],y),at([a,e],y),at([b,e],y),at([b,d],y));

  // Keep long facade spans continuous below the sloping gable ends.
  const side = (a,b,y,other = () => 28.5) => {
    const da = y(...a)-other(...a), db = y(...b)-other(...b);
    g.set('#a66c57',.88);
    if (da*db < 0) {
      // The north and east pitches cross twice along the shared edge.
      const mid = at(a.map((x,i) => x+(b[i]-x)*da/(da-db)),y);
      g.tri(at(a,other),at(a,y),mid).tri(mid,at(b,y),at(b,other));
    } else g.quad(at(a,other),at(a,y),at(b,y),at(b,other));
  };
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i+1)%outline.length];
    facade(world(...a),world(...b),bottom,28.5);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) > 6) g.recordWall(walls,...a,...b,bottom,28.5);
  }
  side(outline[0],outline[1],north);
  side(outline[1],[24.9,8.47],north);
  side([24.9,8.47],outline[2],north);
  side(outline[2],outline[3],north);
  side(outline[3],outline[4],east);
  side(outline[4],[20,31.85],east);
  side([20,31.85],outline[5],east);
  side(outline[5],outline[6],east);
  side(outline[6],outline[7],west);
  side(outline[7],[0,23.76],west);
  side([0,23.76],outline[8],west);
  side(outline[8],outline[9],west);
  side(outline[9],outline[10],link);
  side(outline[10],outline[11],north);
  side(outline[11],[.6,8.47],north);
  side([.6,8.47],outline[0],north);

  side([16.45,16.33],outline[10],north,link);
  side(outline[9],[16.45,17.08],west,link);
  side([16.45,17.08],[16.45,16.33],north,link);
  side([16.45,17.08],[16.45,20.5],west,north);
  side([16.45,20.5],[16.45,23.76],west,east);
  side([16.45,23.76],outline[6],west,east);
  side(outline[3],[20,20.5],north,east);
  side([20,20.5],[16.45,20.5],north,east);
  g.pop();
  return true;
}
