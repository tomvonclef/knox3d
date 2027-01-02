// South bank between the two apartment blocks. u runs northeast along
// the guard and v inland, measured from (406,750). See references/riverfront/south-bank.md.
const yaw = .485, c = Math.cos(yaw), s = Math.sin(yaw);
const point = (u,v,y) => [406+c*u+s*v, y, 750-s*u+c*v];
// u, river edge, end of tan paving, walk edge, floor elevation
const sections = [
  [-18,1.48,1.65,5.6,22.02], [-17.45,-.35,1.65,5.6,22],
  [-14.8,-2,1.65,5.6,21.91], [-1.2,-2,1.65,5.6,21.43],
  [5.6,-2,4.96,8.6,21.30], [9.8,-2,4.96,8.6,21.19],
  [21.6,4.53,4.96,8.6,21.15], [24.5,4.53,4.96,8.6,21.04]
];
const guard = 22.48;
// Two groups of three seats in the 2021, 2023 and 2025 flights.
const seats = [-10.1,4.1].flatMap((u,i) => {
  const v = i ? 1.91 : 1.23;
  return [[u-3.12,v-1.46,-.83],[u,v,0],[u+3.12,v-1.46,.83]];
});
// The green patches along the inland walk cast shadows in opposite
// directions in the spring and autumn flights.
const beds = [[-13,4.55],[-.85,4.62],[12.35,6.9]];
const mix = (a,b,t) => a.map((n,i) => n+(b[i]-n)*t);
function elevation(u) {
  const i = sections.findIndex(p => p[0]>=u), a = sections[i-1], b = sections[i];
  return a[4] + (b[4]-a[4])*(u-a[0])/(b[0]-a[0]);
}
function spans(draw) {
  for (let i=1; i<sections.length; i++) draw(sections[i-1], sections[i]);
}

export function riverLookoutWalk() {
  const decks = [], fences = [];
  spans((a,b) => {
    const [u,v,,,h] = a, [x,z,,,y] = b;
    const steps = Math.max(1,Math.ceil(Math.max(Math.abs(v-z),Math.abs(a[3]-b[3]))/.5));
    // Short, parallel strips approximate the two tapered ends.
    for (let i=0; i<steps; i++) {
      const mid = mix(a,b,(i+.5)/steps), w = (mid[1]+mid[3])/2;
      const at = t => { const p = mix(a,b,t); return point(p[0],w,p[4]); };
      decks.push([...at(i/steps),...at((i+1)/steps),mid[3]-mid[1]]);
    }
    const [x0,,z0] = point(u,v), [x1,,z1] = point(x,z);
    fences.push([x0,z0,x1,z1,Math.min(h,y),guard-Math.min(h,y)]);
  });
  for (const [u,v,a] of seats) {
    const at = d => point(u+Math.cos(a)*d,v-Math.sin(a)*d);
    const [x0,,z0] = at(-.96), [x1,,z1] = at(.96);
    fences.push([x0,z0,x1,z1,elevation(u),.81]);
  }
  for (const [u,v] of beds) {
    const [x0,,z0] = point(u-.92,v), [x1,,z1] = point(u+.92,v);
    fences.push([x0,z0,x1,z1,elevation(u),1.8]);
  }
  return [decks,fences];
}

export function riverLookout(g,W) {
  const rail = () => g.set('#463c30',.62,.38);
  const face = () => g.set('#997f69',.94,0,0,15);
  spans((a,b) => {
    const at = (p,i) => point(p[0],p[i],p[4]);
    const [A,B,C] = [1,2,3].map(i=>at(a,i)), [D,E,F] = [1,2,3].map(i=>at(b,i));
    g.set('#c9a383',.92,0,0,16).quad(A,B,E,D);
    g.set('#cec7b6',.95,0,0,15).quad(B,C,F,E);
    const base = p => [p[0],W.groundAt(p[0],p[2])-.8,p[2]];
    face().quad(A,D,base(D),base(A)).quad(C,base(C),base(F),F);
    if (a===sections[0]) face().quad(C,A,base(A),base(C));
    if (b===sections.at(-1)) face().quad(D,F,base(F),base(D));
    const post = (t,top) => {
      const p = mix(A,D,t);
      p[1] = top ? guard : p[1]-.04;
      return p;
    };
    const n = Math.ceil(Math.hypot(A[0]-D[0],A[2]-D[2])/1.9);
    rail().bar(post(0,true),post(1,true),.048,5,1,true);
    for (const f of [.23,.62]) {
      const bar = t => mix(post(t,false),post(t,true),f);
      g.bar(bar(0),bar(1),.022,4,1,true);
    }
    for (let i=a===sections[0]?0:1; i<=n; i++) g.bar(post(i/n,false),post(i/n,true),.045,5,1,true);
  });
  for (const [u,v,a] of seats) {
    const [x,y,z] = point(u,v,elevation(u));
    g.push(x,y,z,0,yaw+a);
    for (const d of [-.73,.73]) rail().box(d,.2,0,.09,.58,.41);
    g.set('#82573a',.85,0,0,3).box(0,.45,0,1.95,.11,.52).box(0,.65,.23,1.95,.36,.07);
    g.pop();
  }
  for (const [u,v] of beds) {
    g.push(...point(u,v,elevation(u)),0,yaw);
    g.set('#a49a86',.94).box(0,.06,0,1.84,.22,1.02);
    g.set('#504133',1).box(0,.17,0,1.66,.04,.84);
    for (let i=0; i<7; i++) {
      const a = i*2.4+u;
      g.set(['#839341','#687b36','#71853c'][i%3],.96)
        .sph(.54*Math.cos(a),.91+.09*i,.36*Math.sin(a),.55-i*.027,6,4,1.45);
    }
    g.pop();
  }
  drainage(g,W);
}

// The two pale sides and darker middle of the drainage apron slope
// sharply. Split each panel at the same 4 m triangles as the ground.
function drainage(g,W) {
  const rows = [
    [750,378.7,379.35,380,380.65], [754.2,377.35,378.8,379.9,381.5],
    [757.4,377.35,378.93,380.2,382.1], [759.8,376.4,379.1,381,384.2],
    [761.1,378.3,379.7,381.8,384.7]
  ];
  const surface = ([x,z]) => [x,W.groundAt(x,z)+.044,z];
  for (let i=1; i<rows.length; i++) for (let j=1; j<=3; j++) {
    const a = rows[i-1], b = rows[i];
    const panel = [[a[j],a[0]],[b[j],b[0]],[b[j+1],b[0]],[a[j+1],a[0]]];
    g.set(j===2 ? '#797a73' : '#c5bfb0', .95, 0, 0, 15);
    for (let x=376; x<=384; x+=4) for (let z=748; z<=760; z+=4) for (const k of [1,-1]) {
      let edge = panel;
      for (const dist of [p=>p[0]-x,p=>p[1]-z,p=>x+4-p[0],p=>z+4-p[1],p=>k*(x+z+4-p[0]-p[1])]) {
        const next = [];
        edge.forEach((p,n) => {
          const q = edge[(n+1)%edge.length], a = dist(p), b = dist(q);
          if (a>=0) next.push(p);
          if (a*b<0) next.push(mix(p,q,a/(a-b)));
        });
        edge = next;
      }
      for (let t=2; t<edge.length; t++) g.tri(surface(edge[0]),surface(edge[t-1]),surface(edge[t]));
    }
  }
}
