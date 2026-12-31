// The four cruisers rafted together on the upstream end of Basler's
// landing. Stations are fractions of hull length relative to midships.
// These are October 2025 berths. See references/basler.md.
import { Geo } from './common.js';

// x, z, heading, length, beam, forward windshield, upper windshield
const raft = [
  [-107.97,769.83,2.458,33.53,6.80,.136,.040],
  [-104.25,777.14,2.405,28.87,5.78,.187,.027],
  [-100.69,782.92,2.323,23.66,5.40,.139,.058],
  [-99.06,789.19,2.308,16.95,4.30,.210,0]
];

export function baslerFleet() {
  const g = new Geo(), white = '#f2f2ea', rail = '#d2d4ce', glass = '#49433b';
  for (const [i,[x,z,yaw,l,b,front,upper]] of raft.entries()) {
    g.push(x,0,z,0,yaw);
    // A broad transom and swim step. Flare out from the waterline
    // and sweep the raised foredeck into the narrow bows.
    const h = b*.24;
    const shape = [[-.45,.445],[-.41,.48],[-.17,.50],[.07,.50],
      [.25,.43],[.40,.28],[.485,.10],[.50,.03]];
    const y = t => h*(1+.61*t);
    let prev;
    for (const [t,w] of shape) {
      const top = y(t), a = b*w, u = t*l, keel = Math.min(u,.35*l);
      const ring = [[0,-1.2,keel],[-.8*a,-.32,keel],[-a,top-.17,u],[-a,top,u],
        [a,top,u],[a,top-.17,u],[.8*a,-.32,keel]];
      if (prev) for (let j=0;j<ring.length;j++) {
        const k=(j+1)%ring.length;
        g.set(j===2 || j===4 ? rail : white,.44);
        // The keel stops at .35, so the bows close onto one point there.
        if (prev[0][2]===keel && j===0) g.tri(ring[0],ring[1],prev[1]);
        else if (prev[0][2]===keel && k===0) g.tri(prev[j],ring[j],ring[0]);
        else g.quad(prev[j],ring[j],ring[k],prev[k]);
      }
      if (!prev || t===.5) {
        g.set(white,.44);
        for (let j=1;j+1<ring.length;j++) {
          if (prev) g.tri(ring[0],ring[j+1],ring[j]);
          else g.tri(ring[0],ring[j],ring[j+1]);
        }
      }
      prev=ring;
    }
    g.set(i===1?'#ccc8c0':'#c8b69d',.73).box(0,.56,-.474*l,.76*b,.18,.052*l);
    g.set(white,.54).box(0,y(-.4)+.32,-.393*l,.72*b,.69,.062*l);
    // The dark bands across the cabins are curved in plan. Fill
    // the fronts and roofs with a fan from the cabin's aft edge.
    function cabin(low,high,aft,nose,width,color) {
      const edge = [[-1,aft],[-1,nose-.058],[-.7,nose-.022],[0,nose],
        [.7,nose-.022],[1,nose-.058],[1,aft],[-1,aft]];
      const top=([w,t])=>[width*w,high,t*l];
      const foot=([w,t])=>[width*w*1.05,low,(t===aft?t:t+.043)*l];
      for (let j=1;j<edge.length;j++) {
        const p=edge[j-1],q=edge[j];
        g.set(glass,.24,.22).quad(foot(q),top(q),top(p),foot(p));
        g.set(color,.49).bar(foot(p),top(p),.055);
        if (j+1<edge.length) g.tri([0,high,aft*l],top(p),top(q));
      }
    }
    const top=2.05*h;
    g.set(white,.44).box(0,h,(front-.30)*l/2,.82*b,.89*h,(front+.4)*l);
    cabin(1.38*h,top,-.336,front,.376*b,white);
    if (upper) cabin(top,top+.77*h,i===0?-.32:-.221,upper,.327*b,i===2?'#b2bbb4':white);
    g.set(i===3?'#968b84':'#b1aea5',.54).box(0,y(.332)+.048,.332*l,.216*b,.22,.075*l);
    if (i===0) {
      for (const t of [-.173,-.104]) g.set(rail,.54).box(0,top+.77*h+.18,t*l,.21*b,.36,.042*l);
    }
    if (i===1) {
      g.set('#b6b6ad',.65).box(0,top+.055,-.277*l,.58*b,.11,.104*l);
      g.set(glass,.4).box(0,top+.078,-.33*l,.58*b,.16,.26);
    }
    if (i===2) {
      for (const t of [-.18,0]) g.set('#8f9184',.61).box(0,top+.77*h+.05,t*l,.74,.1,.83);
    }
    for (const side of [-1,1]) {
      g.set(rail,.4,.6);
      let last;
      for (const [t,w] of shape.slice(2)) {
        const p=[w*b*side,y(t)+.64,t*l];
        g.bar([p[0],y(t),p[2]],p,.034);
        if (last) g.bar(last,p,.037);
        last=p;
      }
    }
    g.pop();
  }
  return g;
}
