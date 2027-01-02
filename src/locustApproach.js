// Locust looking north from Church. The one mapped lane omits the
// striped space on the west side. See references/stripes/downtown.md.
import stations from './locustApproach.json' with { type: 'json' };

const point = (u,t) => [1.6+.917*u-.399*t,52.6-.399*u-.917*t];
export function onLocustApproach(x,z) {
  if (x < -40 || x > 9 || z < -36 || z > 55) return false;
  const u = .917*(x-1.6)-.399*(z-52.6), t = -.399*(x-1.6)-.917*(z-52.6);
  if (t < stations[0][0] || t > stations.at(-1)[0]) return false;
  const i = Math.max(1,stations.findIndex(row => row[0]>=t));
  const [a,w,e] = stations[i-1], [b,v,h] = stations[i], f = (t-a)/(b-a);
  return u >= w+f*(v-w) && u <= e+f*(h-e);
}

export function locustApproach(bar) {
  const line = (u,t,v,s,width) => bar(...point(u,t),...point(v,s),width,null);
  // Skewed zebra. Keep the bars almost parallel to Locust.
  for (let i=-8; i<=10; i++) {
    const u = .118+.611*i, t = 6.55-.29*u;
    line(u+.055,t-1.43,u-.055+(i===-8 ? .15 : 0),t+1.43,.30);
  }
  line(-.46,12.68,6.18,12.78,.59);

  // Two striped areas with a break at the entrance. The far end
  // beyond the second band is hidden by the elevated walkway.
  line(-.48,9.4,-.48,18.4,.18);
  line(-.44,28.6,-.67,53.2,.18);
  line(-3.92,28.6,-.44,28.6,.18);
  for (let i=0; i<6; i++) {
    const t=11.9+i*1.31;
    line(-4.08,t+2.02,-.50,t-1.46,.22);
  }
  for (let i=0; i<22; i++) {
    const t=28.15+i*1.22;
    const left=Math.max(-3.92,-2+(t-53.2)/.93);
    const right=Math.min(-.44-.009*(t-28.6),-2+(t-28.6)/.93);
    if (left < right) line(left,t-.93*(left+2),right,t-.93*(right+2),.22);
  }
  for (const t of [15.7,33.9,49.2,64.7,80.5]) {
    const u = 3.38-.008*t;
    line(u,t,u-.025,t+3.05,.14);
  }
}
