// Cumberland terrace and diagonal approach. Heights and stair count are
// estimates. Use the same stations for treads, rails and walking surfaces.
import { mossman, entrance } from './cumberlandPlan.js';

export const landing = 27.6;
const [cx,cz,angle] = mossman, c = Math.cos(angle), s = Math.sin(angle);
const turn = .365, C = Math.cos(turn), S = Math.sin(turn), half = 2.4;
const start = 9.5, tread = .45, rise = .16, count = 24;
const end = start+count*tread, toe = landing-count*rise;
const side = d => d*S/C;
const apron = [[-21.45,entrance[0],37.8,42],[entrance[0],entrance[1],entrance[3],42],
  [entrance[1],27,37.8,42],[-16,8,42,48.25+half/C]];
const road = (t,d) => [8+t*C-d*S,48.25+t*S+d*C];
const point = (x,z) => [cx+x*c+z*s,cz-x*s+z*c];
const steps = (t,d) => point(...road(t,d));
const brick = '#955e4d', stone = '#c6b697', cap = '#d7cbb2';
const walls = [[8,42,27,42],[27,42,27,37.8],[8,42,8,48.25-half/C],
  [-16,48.25+half/C,8,48.25+half/C]];

// Remove the pre-construction bank under the lower flight. Sample only
// the four-metre vertices supporting the treads and the foot landing.
export function gradeMossman(W) {
  for (const [x,y] of [[-576,25.48],[-572,24.02],[-568,23.33]]) {
    for (const z of [416,420,424]) {
      const i = (z+1024)/4*513+(x+1024)/4;
      W.ground[i] = Math.min(W.ground[i],y);
    }
  }
}

export function mossmanWalkHeight(x,z,ground) {
  if (x < -623 || x > -561 || z < 400 || z > 435) return;
  const u = (x-cx)*c-(z-cz)*s, v = (x-cx)*s+(z-cz)*c;
  for (const [l,r,a,b] of apron)
    if (u>=l && u<=r && v>=a && v<=b) return Math.max(landing,ground(x,z));
  if (u<8) return;
  const t = (u-8)*C+(v-48.25)*S, d = (v-48.25)*C-(u-8)*S;
  if (Math.abs(d)<=half && t<end+3) {
    if (t>=end) return toe+(ground(...steps(end+3,d))-toe)*(t-end)/3;
    return landing-rise*Math.max(0,1+Math.floor((t-start)/tread));
  }
}

export function mossmanWalk(W) {
  const decks = [], fences = [];
  const deck = ([x,z],y,[X,Z],Y,w) => decks.push([x,y,z,X,Y,Z,w]);
  for (const [l,r,a,b] of apron)
    deck(point(l,(a+b)/2),landing,point(r,(a+b)/2),landing,b-a);
  for (const [x,z,X,Z] of walls) fences.push([...point(x,z),...point(X,Z),23,5.1]);
  deck(steps(0,0),landing,steps(start,0),landing,2*half);
  deck(steps(start,0),landing,steps(end,0),toe,2*half);
  const foot = steps(end+3,0);
  deck(steps(end,0),toe,foot,W.groundAt(...foot),2*half);
  for (const d of [-half,half]) fences.push([...steps(side(d),d),...steps(end,d),23,5.1]);
  fences.push([...steps(start,0),...steps(end,0),toe,landing-toe+1]);
  return [decks,fences];
}

export function mossmanPlaza(G,W) {
  const h = landing;
  for (const [l,r,a,b] of apron)
    G.set(stone).quad([l,h,a],[l,h,b],[r,h,b],[r,h,a]);
  function retain(x,z,X,Z,lip) {
    const w = Math.hypot(X-x,Z-z);
    G.push(x,0,z,0,Math.atan2(z-Z,X-x));
    G.set(brick,.8,0,0,16).quad([0,23,0],[w,23,0],[w,h,0],[0,h,0]);
    if (lip) {
      G.box(w/2,h+.18,0,w,.36,.31);
      G.set(cap).box(w/2,h+.42,0,w,.12,.4);
    }
    G.pop();
  }
  for (const edge of walls) retain(...edge,true);
  retain(-21.45,42,-16,42);
  retain(-16,42,-16,48.25+half/C);
  retain(-21.45,37.8,-21.45,42);
  G.push(8,0,48.25,0,-turn);
  G.set(stone).quad([side(-half),h,-half],[side(half),h,half],[start,h,half],[start,h,-half]);
  for (let i=0; i<count; i++) {
    const t = start+i*tread, y = h-(i+1)*rise;
    G.set(stone).quad([t,y,-half],[t,y,half],[t+tread,y,half],[t+tread,y,-half]);
    G.set(cap).quad([t,y,half],[t,y,-half],[t,y+rise,-half],[t,y+rise,half]);
  }
  const foot = d => [end+3,W.groundAt(...steps(end+3,d))+.012,d];
  for (let i=0; i<8; i++) {
    const d = half*(i/4-1), D = d+half/4;
    G.set(stone).quad([end,toe,d],[end,toe,D],foot(D),foot(d));
  }
  for (const d of [-half,half]) {
    const face = [[end,22,d],[end+3,22,d],foot(d),[end,toe,d]];
    G.set(stone).quad(...(d>0 ? face : face.reverse()));
  }
  const slope = Math.atan2(toe-h,end-start);
  for (const d of [-half,0,half]) {
    if (d) {
      const t = side(d);
      G.set(brick,.8,0,0,16);
      for (const [a,b,y,Y] of [[t,start,h,h],[start,end,h,toe]]) {
        const z = d+Math.sign(d)*.14;
        for (const sign of [-1,1]) {
          const v = z+sign*.14;
          const face = [[a,23,v],[b,23,v],[b,Y+.25,v],[a,y+.25,v]];
          G.quad(...(sign>0 ? face : face.reverse()));
        }
        const k = Math.atan2(Y-y,b-a);
        G.set(cap).box((a+b)/2,(y+Y)/2+.3,z,Math.hypot(b-a,Y-y),.12,.32,0,0,k);
        G.set(brick,.8,0,0,16);
      }
      const z = d+Math.sign(d)*.14;
      G.quad([end,23,z+.14],[end,23,z-.14],[end,toe+.25,z-.14],[end,toe+.25,z+.14]);
    }
    G.set('#393b39',.42,.46);
    for (let i=0; i<=count; i+=3)
      G.box(start+i*tread,h-i*rise+.39,d,.065,1.18,.065);
    G.box((start+end)/2,(h+toe)/2+.98,d,Math.hypot(end-start,h-toe)+.32,.075,.075,0,0,slope);
  }
  G.pop();
}
