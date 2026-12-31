// Three stepped flat roofs and a quay downstream of the Jones Street pier.
// u points upstream, v inland. See references/jones-pier.md.
const angle=.425, c=Math.cos(angle), s=Math.sin(angle);
const at = (u,h,v) => [863+c*u+s*v,h,402-s*u+c*v];
const outline = [[-6.4,-5.55],[4.34,-5.55],[4.34,.9],[8.55,.9],[8.55,3.85],
  [4.3,3.85],[4.3,4.2],[-6.4,4.2]];
const plan = outline.flatMap(([u,v]) => {
  const [x,,z]=at(u,0,v);
  return [Math.round(x*10),Math.round(z*10)];
});
// The side apron rises gently to meet the yard by the service rooms.
const apron = v => 3.42+.045*v;
const decks = [[4.34,-5.55,17,.9],[8.55,.9,17,4.2],
  [-6.4,4.2,8.55,8.5],[4.3,3.85,8.55,4.2]];
const level = (a,v) => a<=4.3 ? 3.51 : apron(v);
export function jonesQuayWalk() {
  const floors=decks.map(([a,b,p,q]) => {
    // The raised edge on the river side of the fence is not walkable.
    b=Math.max(-5,b);
    return [...at((a+p)/2,level(a,b),b),...at((a+p)/2,level(a,q),q),p-a];
  });
  const [x,,z]=at(4.3,0,-5), [p,,q]=at(17,0,-5);
  const fences=[[x,z,p,q,apron(-5),5.02-apron(-5)]];
  return [floors,fences];
}

// u and v limits, membrane height, coping height and coping widths on each side.
// At a step the higher wall itself is the rim of the lower roof.
const rooms = [
  [-6.4,-5.55,4.34,1.2,7.59,8.11,.55,.57,.62,.60],
  [-6.4,1.2,4.3,4.2,6.41,6.90,.52,0,.52,.56],
  [4.3,.9,8.55,3.85,6.12,6.57,0,.36,.19,.42]
];
const inside = (u,v,[a,b,p,q]) => u>=a && u<=p && v>=b && v<=q;
const upstream = (x,z) => (x-863)*c-(z-402)*s;
const inland = (x,z) => (x-863)*s+(z-402)*c;

export function quayPart([[r],,,[kind],seed]) {
  return seed===118 && kind===4 && r[0]===plan[0] && r[1]===plan[1];
}
export function quayWalkAt(x,z) {
  if (x<850 || x>885 || z<385 || z>417) return;
  const u=upstream(x,z), v=inland(x,z);
  for (const deck of decks) if (inside(u,v,deck)) return v < -5.13 ? 3.47 : level(deck[0],v);
}

export function jonesQuayLevels(W) {
  const part=W.city.parts.find(([[r],,,[kind],seed]) =>
    seed===118 && kind===4 && r[0]===8635 && r[1]===3942);
  if (!part) return;
  part[0]=[plan.slice()];
  part[2]=81;
  part[6]=0;
  for (let x=851;x<=885;x+=2) for (let z=387;z<=415;z+=2) {
    const u=upstream(x,z), v=inland(x,z), k=(z+1023)/2*1024+(x+1023)/2;
    // Clear just the former diagonal house in the source surface.
    if (Math.abs(W.surf[k]-6.42)<.01 && Math.abs(x-863)<9 && Math.abs(z-402)<9)
      W.surf[k]=W.groundAt(x,z);
    const deck=quayWalkAt(x,z);
    if (deck!==undefined) W.surf[k]=Math.max(deck,W.surf[k]);
    for (const room of rooms) if (inside(u,v,room)) {
      const [a,b,p,q,roof,rim,l,n,r,t]=room;
      W.surf[k]=u<a+l || u>p-r || v<b+n || v>q-t ? rim : roof;
      break;
    }
  }
  for (let x=854;x<=882;x+=4) for (let z=390;z<=414;z+=4) {
    const u=upstream(x,z), v=inland(x,z), k=W.cell(x,z);
    if (rooms.some(r=>inside(u,v,r))) {
      W.cost0[k]=0;
      continue;
    }
    const deck=quayWalkAt(x,z);
    if (deck!==undefined && v>=-5) {
      W.cost0[k]=13;
      W.navH[k]=Math.max(W.groundAt(x,z),deck);
    }
  }
}

export function jonesQuay(g) {
  g.push(863,0,402,0,angle);
  // Concrete quay set against the high room. Match the grade
  // where the coarse terrain rises on the upstream side.
  for (const [a,b,p,q] of decks) {
    const h=level(a,b), k=level(a,q);
    const A=[a,h,b], B=[a,k,q], C=[p,k,q], D=[p,h,b];
    g.set('#b6aea0',.83).quad(A,B,C,D);
    g.set('#8a8376',.82).quad(A,D,[p,-.7,b],[a,-.7,b])
      .quad(B,[a,-.7,q],[p,-.7,q],C)
      .quad(A,[a,-.7,b],[a,-.7,q],B).quad(D,C,[p,-.7,q],[p,-.7,b]);
  }
  g.set('#c1baab',.8).box(10.65,3.3,-5.34,12.7,.34,.42);
  g.set('#888375',.69,.24);
  for (let i=0;i<=6;i++) g.bar([4.34+i*2.1,apron(-5),-5],[4.34+i*2.1,5.02,-5],.046);
  for (const y of [4.1,5.02]) g.bar([4.34,y,-5],[16.94,y,-5],.043);
  for (const [a,b,p,q,h,rim,l,n,r,t] of rooms) {
    const u=(a+p)/2, v=(b+q)/2;
    // Recess the membrane between the elevated masonry edges.
    g.set('#aba393',.89).box(u,1.06,v,p-a,3.94,q-b);
    g.set('#965f42',.79).box(u,(h+3.03)/2,v,p-a,h-3.03,q-b);
    g.set('#b8b4ac',.86).quad([a+l,h+.005,b+n],[a+l,h+.005,q-t],
      [p-r,h+.005,q-t],[p-r,h+.005,b+n]);
    g.set('#c5bbaa',.79);
    for (const [side,w] of [[a+l/2,l],[p-r/2,r]])
      if (w) g.box(side,(h+rim)/2,v,w,rim-h,q-b);
    for (const [side,w] of [[b+n/2,n],[q-t/2,t]])
      if (w) g.box(u+(l-r)/2,(h+rim)/2,side,p-a-l-r,rim-h,w);
  }
  g.pop();
  // The third offshore pile is one span downstream of the other two.
  g.push(864.8,0,367.64,0,.567);
  for (const side of [-1,1]) {
    g.set('#77614c',.75).bar([side*1.23,-.65,1.13],[side*.46,7,0],.25,8);
    g.bar([side*1.18,-.65,0],[side*.62,7,0],.23,8);
  }
  g.set('#d4d1bc',.78).box(0,6.92,0,2.83,.32,.57);
  g.set('#a69e89',.7).box(0,3.93,.21,2.36,.16,.58);
  g.pop();
}
