// Jones Street loading pier. u follows the bank upstream and v runs inland.
// Dimensions in references/jones-pier.md. The dock and pipes stand over
// open water, a rock slope and a drive. Only the dock has a walking strip.
const yaw = .567, c = Math.cos(yaw), s = Math.sin(yaw);
const at = (u,h,v) => [947+c*u+s*v,h,318-s*u+c*v];
const rails = [
  [-3.1,3.8,-2.15, -3.1,3.8,9.2],
  [-3.1,3.8,-2.15, 2.2,3.8,-2.15],
  [.64,3.8,-2.15, 1.02,3.8,9.2],
  [-3.1,3.8,9.2, -.43,3.8,9.2],
  [-.43,3.8,9.2, .2,3.72,21],
  [1.02,3.8,9.2, 1.65,3.72,21],
  [.2,3.72,21, .37,3.32,24],
  [1.65,3.72,21, 1.82,3.32,24]
];
const lower = [[-.43,3.8,9.2, .2,3.72,21],[.2,3.72,21, .37,3.32,24]];

export function jonesPierWalk() {
  const decks = [[...at(-.45,3.8,-2.15),...at(-.45,3.8,9.2),5.3]];
  for (const [a,h,b,x,k,z] of lower)
    decks.push([...at(a+.725,h,b),...at(x+.725,k,z),1.45]);
  const walls = rails.map(([a,h,b,x,k,z]) => {
    const [u,,v] = at(a,h,b), [m,,n] = at(x,k,z);
    return [u,v,m,n,Math.min(h,k),1+Math.abs(k-h)];
  });
  for (const [x,z,d,h] of [[-.6,5.73,.13,2.41],[-.6,9.01,.13,2.41],[-1.75,-1.42,1.26,3.4],[-.28,-1.4,1.88,.9]]) {
    const [a,,b] = at(x-d/2,0,z), [p,,q] = at(x+d/2,0,z);
    walls.push([a,b,p,q,3.8,h]);
  }
  return [decks,walls];
}

// The pipes turn around a narrow recess in plan before climbing over
// the drive. The downhill end runs to the eastern edge of the model.
// Two unequal bands over the lane. Lateral offset, top, shoulder
// bevel and underside follow the local survey profile at v=24.1.
const spans = [
  [-.66,.03,10.86,.10,.08],
  [.08,1.31,11.15,.19,.29]
];
const fall = v => (v-24.1)/16.4;
const offset = v => 55.75-2.4*fall(v);
function pipe(i) {
  const d = .65*i, l = 24.1+d;
  const [left,right,top]=spans[i], center=(left+right)/2;
  const cross = v => [offset(v)+center,(10.43+top)/2-.2*fall(v),v];
  return [[1.69-d,4.05,-1.4],[2.72-d,4.05,l],[3.5,4.54,l],[22+d,4.52,l],
    [22+d,4.52,l-1.95],[27-d,4.52,l-1.95],[27-d,4.52,l],
    [55.75+d,4.54,l],cross(l),cross(40.5),
    [52.15+d,8.06,46.8],[47.95+d,8.06,68.4-d*1.57]];
}
const lines = [pipe(0),pipe(1)];

export function jonesPierLevels(W) {
  for (let x=939;x<=1023;x+=2) for (let z=305;z<=351;z+=2) {
    const u = (x-947)*c-(z-318)*s, v = (x-947)*s+(z-318)*c;
    const index = (z+1023)/2*1024+(x+1023)/2;
    let y = W.surf[index];
    if (u>=-3.1 && u<=2.2 && v>=-2.15 && v<=9.2)
      y = Math.max(y,u<=.2 && v>=5.55 ? 6.35 : 3.8);
    for (const [a,h,b,p,k,q] of lower) if (v>=b && v<=q) {
      const t=(v-b)/(q-b), left=a+t*(p-a);
      if (u>=left && u<=left+1.45) y = Math.max(y,h+t*(k-h));
    }
    for (const [i,line] of lines.entries()) for (let j=1;j<line.length;j++) {
      const [a,h,b]=line[j-1], [p,k,q]=line[j];
      if (j===9) {
        const [left,right,top,w,drop]=spans[i], side=u-offset(v);
        const edge=Math.min(side-left,right-side);
        if (v>=b && v<=q && edge>=0)
          y = Math.max(y,top-.2*fall(v)-drop*Math.max(0,1-edge/w));
        continue;
      }
      const len=(p-a)**2+(q-b)**2;
      const t = len ? Math.max(0,Math.min(1,((u-a)*(p-a)+(v-b)*(q-b))/len)) : 1;
      const d = (u-a-t*(p-a))**2+(v-b-t*(q-b))**2;
      if (d<.28**2) y = Math.max(y,h+t*(k-h)+Math.sqrt(.28**2-d));
    }
    W.surf[index] = y;
  }
}

export function jonesPier(g,W) {
  g.push(947,0,318,0,yaw);
  // Offshore mooring piles. Both tips and the sloped shoreward legs
  // return above water in the survey.
  for (const [u,v,top] of [[-46.5,-2.38,7.49],[47.65,-2.17,7.89]]) {
    for (const side of [-1,1]) {
      g.set('#71614d',.78).bar([u+side*1.32,-.5,v+1.45],[u+side*.44,top,v],.29,8);
      g.bar([u+side*1.26,-.5,v],[u+side*.72,top-.12,v],.24,8);
    }
    g.set('#d8d5b9',.78).box(u,top-.15,v,2.95,.34,.54);
    g.set('#a39c87',.7).box(u,top-1.03,v+.06,2.48,.21,.47);
  }
  // Pier deck, canopy and sloping approach.
  g.set('#766c60',.82);
  for (const u of [-2.78,1.88]) for (const v of [-1.84,3.8,8.84])
    g.cyl(u,1.55,v,.31,4,9);
  g.set('#aca79c',.81).box(-.45,3.62,3.525,5.3,.36,11.35);
  for (const [a,h,b,x,k,z] of lower) {
    const A=[a,h,b], B=[x,k,z], C=[x+1.45,k,z], D=[a+1.45,h,b];
    const [E,F,G,H] = [A,B,C,D].map(([u,y,v])=>[u,y-.19,v]);
    g.set('#b4aea2',.8).quad(A,B,C,D);
    g.set('#827d6f',.74).quad(E,H,G,F).quad(A,E,F,B).quad(C,G,H,D);
    if (z===24) g.quad(B,F,G,C);
  }
  g.set('#bfcbd1',.7,.15).box(-1.45,6.28,7.375,3.3,.14,3.65);
  for (const u of [-2.93,-.6]) for (const v of [5.73,9.01])
    g.bar([u,3.8,v],[u,6.21,v],.065);
  g.set('#d6bb75',.6,.34);
  const posts = new Set();
  for (const [a,h,b,x,k,z] of rails) {
    const n=Math.ceil(Math.hypot(x-a,z-b)/1.85);
    for (let j=0;j<=n;j++) {
      const u=a+j*(x-a)/n, v=b+j*(z-b)/n, y=h+j*(k-h)/n;
      const key = u.toFixed(3)+','+v.toFixed(3);
      if (!posts.has(key)) g.bar([u,y,v],[u,y+1,v],.042,5,1,true);
      posts.add(key);
    }
    for (const d of [.5,1]) g.bar([a,h+d,b],[x,k+d,z],.037,5,1,true);
  }
  g.set('#736651',.74);
  for (const v of [14,19]) for (const u of [.35,1.4])
    g.cyl(u,1.5,v,.17,4.22,7);
  for (const v of [9,14,19,21]) {
    const u = .44+.05*v;
    g.box(u,3.49,v,2.75,.22,.2);
    const edge = 1.02+.0534*(v-9.2);
    g.box(edge+.61,3.69,v,1.2,.18,.2);
  }
  // The west fender, short upland frame and raised ends of the lines
  // interrupt the square plan at the head.
  for (const v of [-.6,4.68]) {
    g.bar([-4.06,-.4,v],[-4.06,4.84,v],.23,8);
    g.bar([-4.06,3.61,v],[-3.01,3.61,v],.14);
  }
  g.box(-4.06,4.35,2.04,.33,.9,5.72);
  g.set('#e1d9bb',.6,.24);
  for (const u of [.11,1.57]) g.bar([u,3.72,19],[u,6.84,19],.075);
  g.bar([.11,6.84,19],[1.57,6.84,19],.075);
  for (const u of [-2.2,-1.41]) {
    g.bar([u,3.8,-1.4],[u,7.1,-1.4],.21,8);
    g.bar([u,7.1,-1.4],[u+.46,7.1,-1.4],.22,8);
  }
  g.bar([-1.41,4.47,-1.4],[1.68,4.47,-1.4],.22,8);
  // Steel supports beneath the surveyed routes.
  function support(a,b,y,w) {
    const [x,,z] = at(a,0,b), base = W.groundAt(x,z)-.16;
    g.set('#908c7b',.65,.34).box(a,(y+base)/2,b,.23,y-base,.23);
    g.box(a,y,b,w,.17,w);
  }
  for (const a of [4,11,18,23.5,31,38,45,52])
    support(a,a===23.5 ? 22.48 : 24.43,4.19,1.3);
  support(56.09,24.47,4.19,1.38);
  support(53.69,40.5,10.18,1.98);
  support(52.48,46.8,7.7,1.38);
  support(49.26,62.8,7.7,1.38);
  g.set('#e3ded0',.62,.23);
  for (const [i,line] of lines.entries()) for (let j=1;j<line.length;j++) {
    const a = line[j-1], b = line[j];
    if (j===9) {
      // The envelopes flatten across the top and fall off at the two
      // edges. Small individual lines inside each bundle are unresolved.
      const [left,right,top,w,drop]=spans[i];
      const profile = [[left,10.43],[left,top-drop],[left+w,top],
        [right-w,top],[right,top-drop],[right,10.43]];
      const end = v => profile.map(([d,h]) => [offset(v)+d,h-.2*fall(v),v]);
      const A=end(a[2]), B=end(b[2]);
      for (let n=0;n<A.length;n++) {
        const m=(n+1)%A.length;
        g.quad(A[n],B[n],B[m],A[m]);
        if (n>0 && m>0) g.tri(A[0],A[n],A[m]).tri(B[0],B[m],B[n]);
      }
    } else g.bar(a,b,.28,10);
    if (j<=9) g.cyl(...b,.31,.59,8);
    if (j===1) g.cyl(a[0],4.23,a[2],.28,.51,8);
  }
  g.pop();
}
