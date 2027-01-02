// Twin houses on 11th above World's Fair Park Drive. See references/roof-layouts/campus.md.
// u runs along the ridge toward the park, v toward Clinch.
const angle = .4065, c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+519.7)*c-(z-26.3)*s,(x+519.7)*s+(z-26.3)*c];
const north = { seed:932, at:[-5197,263], old:[406,18], top:401, peak:43.53, ridge:3.57, cross:6.61,
  left:-.09, right:14.45, tail:7.68, stacks:[[6,3.79,44.84]] };
const south = { seed:875, at:[-5156,349], old:[417,16], top:402, peak:43.39, ridge:12.71, cross:6.74,
  left:.22, right:14.69, tail:17.6, stacks:[[6.17,12.61,44.65],[13.75,12.68,44.55]] };
const match = ([[p],,,,seed]) => [north,south].find(b => seed===b.seed && p[0]===b.at[0] && p[1]===b.at[1]);
const roof = '#969594', trim = '#e2dbcf';

function build(b) {
  const { left, right, top, ridge, peak, cross, tail } = b;
  const faces = [], floor = top/10;
  const quad = (color,a,b,c,d) => faces.push([color,a,b,c],[color,a,c,d]);
  const strip = (a,b) => {
    for (let i=1; i<a.length; i++) quad(roof,a[i-1],b[i-1],b[i],a[i]);
  };
  const row = (v,us,hs) => us.map((u,i) => [u,hs[i],v]);

  // The north eaves wrap the projecting bays. The shoulder above each
  // bay runs into the steep pitch just below the main ridge.
  const z = b===north ? 0 : 9.18;
  const edge = b===north ? [[left,-.15],[5.93,-.15],[6.62,-1.15],[7.18,-1.59],
    [8.43,-1.59],[9.24,-1.45],[10.36,-.24],[10.72,-.22],[right,-.14]] :
    [[left,8.93],[5.91,8.81],[6.53,7.82],[7.18,7.82],[8.43,7.82],[9.47,7.97],
      [10.5,9.13],[10.72,9.16],[right,9.16]];
  const a = edge.map(([u,v]) => [u,40.26,v]);
  const us = edge.map(p => p[0]);
  const base = b===north ? 40.37 : 40.28;
  const d = row(z+.91,us,[base,base,40.74,41.03,41.4,41.16,40.71,base,base]);
  const e = row(z+2.35,us,[42.06,42.06,42.06,42.13,42.97,42.44,42.06,42.06,42.06]);
  const [P,R,U,Q] = row(ridge,[left,cross,9.89,right],[peak,peak,peak,peak]);
  const T = [8.43,43.24,ridge-.25];
  strip(a,d); strip(d,e);
  for (let i=0; i<3; i++) faces.push([roof,e[i],P,e[i+1]]);
  for (let i=5; i<8; i++) faces.push([roof,e[i],U,e[i+1]]);
  faces.push([roof,e[3],P,R],[roof,e[3],R,T],[roof,R,U,T],[roof,T,U,e[5]],
    [roof,e[3],T,e[4]],[roof,e[4],T,e[5]],[roof,e[8],U,Q]);

  // The south gable intersects the main slope in two straight valleys.
  // The shallow pitches on either side run down to the same fascia.
  const low = b===north ? 41.16 : 40.57;
  const bend = ridge+(peak-low)/1.22, run = (peak-low)/.68;
  const [A,B,C,D] = row(bend,[left,cross-run,cross+run,right],[low,low,low,low]);
  const [E,F,G,H,I] = row(tail,[left,cross-run,cross,cross+run,right],
    [40.4,low,peak,low,b===north ? 40.72 : 40.27]);
  quad(roof,P,A,B,R);
  quad(roof,R,C,D,U);
  faces.push([roof,U,D,Q]);
  quad(roof,A,E,F,B);
  quad(roof,C,H,I,D);
  quad(roof,B,F,G,R);
  quad(roof,R,G,H,C);

  const rim = [...a,d.at(-1),e.at(-1),Q,D,I,H,G,F,E,A,P,e[0],d[0]];
  const foot = ([x,,v]) => [x,floor,v];
  for (let i=0; i<rim.length; i++) {
    const p=rim[i], q=rim[(i+1)%rim.length];
    quad(trim,foot(p),p,q,foot(q));
    faces.push([trim,foot(p),foot(q),[8,floor,ridge]]);
  }
  return faces;
}
for (const b of [north,south]) b.faces = build(b);

export function eleventhGables(part,g) {
  const b = match(part);
  if (!b) return false;
  g.push(-519.7,0,26.3,0,angle);
  for (const [color,a,p,q] of b.faces) g.set(color,.9).tri(a,p,q);
  for (const [u,v,h] of b.stacks) {
    g.set('#965f52').box(u,h-1.46,v,.83,2.7,1.25);
    g.set('#eee9db').box(u,h-.055,v,.98,.11,1.4);
  }
  g.pop();
  return true;
}

export function eleventhGableLevels(W) {
  for (const b of [north,south]) {
    const part = W.city.parts.find(p => match(p)===b);
    if (!part) continue;
    if (part[2]===b.old[0] && part[6]===b.old[1]) {
      part[2] = b.top;
      part[6] = Math.round(b.peak*10)-b.top;
      part[7] = [1,157,0,...part[5]];
    }
    for (let x=-521; x<=-499; x+=2) for (let z=19; z<=43; z+=2) {
      const [u,v] = local(x,z);
      let h = -Infinity;
      for (const [,a,p,q] of b.faces) {
        const dx=p[0]-a[0], dz=p[2]-a[2], t=q[0]-a[0], f=q[2]-a[2], det=dx*f-dz*t;
        if (det>=0) continue;
        const i=((u-a[0])*f-(v-a[2])*t)/det, j=((v-a[2])*dx-(u-a[0])*dz)/det;
        if (i>=0 && j>=0 && i+j<=1) h=Math.max(h,a[1]+i*(p[1]-a[1])+j*(q[1]-a[1]));
      }
      for (const [a,p,y] of b.stacks) if (Math.abs(u-a)<=.49 && Math.abs(v-p)<=.7) h=y;
      if (Number.isFinite(h)) W.surf[(z+1023)/2*1024+(x+1023)/2]=h;
    }
  }
}
