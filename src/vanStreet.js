// Warehouse east of Van Street. The north addition and the red roofs
// drain in different directions. See references/roof-layouts/north.md.
const angle = Math.atan(.075), c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [-602.2+c*u-s*v,-876.1+s*u+c*v];
const matches = ([[p], , , ,seed]) => seed === 928 && p[0] === -6046 && p[1] === -8443;
const north = (u,v) => 24.58+.084*v;
const white = u => 25.55-.106*u;
const main = u => 25.85-.051*u;
const link = (u,v) => 25.2-.012*v;
const low = (u,v) => 22.4+.059*v;
const middle = (u,v) => 25.95-.05*v;
const south = u => 25.38-.042*u;

// u and v bounds, pitch and roof covering.
const panels = [
  [0,13.8,0,8,north,'#596674'],
  [13.8,20.6,0,8,white,'#d5d7d1'],
  [0,20.6,8,31.9,main,'#586570'],
  [20.6,30,18.6,23.1,link,'#ab7770'],
  [30,35.3,12.3,17.6,low,'#93746e'],
  [30,38.7,17.6,23.1,low,'#93746e'],
  [20.6,43.85,23.1,31.9,middle,'#a97971'],
  [22.05,43.85,31.9,32.3,middle,'#a97971'],
  [22.05,36.55,32.3,38.35,south,'#a65f57'],
  [22.05,32.2,38.35,39.8,south,'#cfd1cd'],
  [32.2,36.55,38.35,39.8,south,'#a65f57']
];
export function vanLevels(W) {
  if (!W.city.parts.some(matches)) return;
  for (let x = -607; x <= -557; x += 2) for (let z = -877; z <= -831; z += 2) {
    const u = (x+602.2)*c+(z+876.1)*s, v = (z+876.1)*c-(x+602.2)*s;
    const p = panels.find(([a,b,d,e]) => u >= a && u <= b && v >= d && v <= e);
    if (p) W.surf[(z+1023)/2*1024+(x+1023)/2] = p[4](u,v);
  }
}

export function vanRoof(part,g,walls,facade) {
  if (!matches(part)) return false;
  const bottom = part[1]/10-1.5;
  g.push(-602.2,0,-876.1,0,-angle);
  // Draw only exposed faces at steps. The long outer walls continue
  // down from the fascia to the foundation.
  const side = (a,b,y,other) => {
    const lo = other ?? (() => 23);
    const top = (p,f) => [p[0],f(...p),p[1]];
    const da = y(...a)-lo(...a), db = y(...b)-lo(...b);
    g.set(other ? '#7f7c75' : '#c9b699',.88);
    if (da*db < 0) {
      // The two pitches swap sides at their intersection.
      const t = da/(da-db), mid = top(a.map((q,i) => q+t*(b[i]-q)),y);
      g.tri(top(a,lo),top(a,y),mid).tri(mid,top(b,y),top(b,lo));
    } else g.quad(top(a,lo),top(a,y),top(b,y),top(b,lo));
    if (!other) {
      facade(world(...a),world(...b),bottom,23);
      if (Math.hypot(a[0]-b[0],a[1]-b[1]) > 6) g.recordWall(walls,...a,...b,bottom,23);
    }
  };
  for (const [a,b,d,e,y,color] of panels) {
    const p = (u,v) => [u,y(u,v),v];
    g.set(color,.82).quad(p(a,d),p(a,e),p(b,e),p(b,d));
  }
  side([0,0],[13.8,0],north);
  side([13.8,0],[20.6,0],white);
  side([20.6,0],[20.6,8],white);
  side([20.6,8],[20.6,18.6],main);
  side([20.6,18.6],[30,18.6],link);
  side([30,18.6],[30,12.3],low);
  side([30,12.3],[35.3,12.3],low);
  side([35.3,12.3],[35.3,17.6],low);
  side([35.3,17.6],[38.7,17.6],low);
  side([38.7,17.6],[38.7,23.1],low);
  side([38.7,23.1],[43.85,23.1],middle);
  side([43.85,23.1],[43.85,32.3],middle);
  side([43.85,32.3],[36.55,32.3],middle);
  side([36.55,32.3],[36.55,39.8],south);
  side([36.55,39.8],[22.05,39.8],south);
  side([22.05,39.8],[22.05,32.3],south);
  side([22.05,32.3],[22.05,31.9],middle);
  side([22.05,31.9],[20.6,31.9],middle);
  side([20.6,31.9],[0,31.9],main);
  side([0,31.9],[0,8],main);
  side([0,8],[0,0],north);
  side([13.8,0],[13.8,8],north,white);
  side([0,8],[13.8,8],main,north);
  side([13.8,8],[20.6,8],main,white);
  side([20.6,23.1],[20.6,18.6],link,main);
  side([30,18.6],[30,23.1],link,low);
  side([30,23.1],[20.6,23.1],link,middle);
  side([30,23.1],[38.7,23.1],middle,low);
  side([20.6,23.1],[20.6,31.9],main,middle);
  side([36.55,32.3],[22.05,32.3],middle,south);
  g.pop();
  return true;
}
