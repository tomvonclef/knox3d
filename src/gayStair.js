// East side of North Gay. Local x points toward Jackson Terminal,
// z back toward Jackson Avenue. The nine runs share four landings
// in plan. Keep the heights distinct for people passing underneath.
const angle = Math.atan2(.64,.768), c = Math.cos(angle), s = Math.sin(angle);
const point = (x,z) => [-8+c*(12.47+x)+s*(z-9.85),-682.7-s*(12.47+x)+c*(z-9.85)];
export function stairFootprint(x,z) {
  return Math.abs((x+8)*c-(z+682.7)*s-12.47)<4.8 &&
    Math.abs((x+8)*s+(z+682.7)*c+9.85)<4.8;
}

export function gayStair(g) {
  const decks = [], walls = [], base = 23.68, top = 30.51, rise = (top-base)/9;
  const concrete = '#aa9280', metal = '#28252a';
  const [X,Z] = point(0,0);
  g?.push(X,0,Z,0,angle,0);
  const box = (x,y,z,w,h,d,col=concrete) => g?.set(col,.83,0,0,5).box(x,y,z,w,h,d);
  const line = (a,b,r) => g?.set(metal,.52,.35).bar(a,b,r,8);
  const world = ([x,y,z]) => { const [u,v] = point(x,z); return [u,y,v]; };
  const deck = (a,b) => decks.push([...world(a),...world(b),1.5]);
  function rail(a,b) {
    const [x,y,z] = a, dx=b[0]-x, dy=b[1]-y, dz=b[2]-z;
    const p = (t,h) => [x+t*dx,y+t*dy+h,z+t*dz];
    const n = Math.ceil(Math.hypot(dx,dz)/.14);
    for (let j=0;j<=n;j++) line(p(j/n,-.06),p(j/n,1.04),j===0||j===n?.026:.014);
    for (const h of [.82,1.04]) line(p(0,h),p(1,h),.025);
    walls.push([...point(x,z),...point(b[0],b[2]),Math.min(y,b[1]),1.05+Math.abs(dy)]);
  }
  box(0,27,0,1.6,7.35,1.6);
  const corners = [[1,1],[-1,1],[-1,-1],[1,-1]];
  for (let i=0;i<=9;i++) {
    const [u,v] = corners[i%4], y=base+rise*i, x=u*1.55, z=v*1.55;
    box(x,y-.15,z,1.5,.3,1.5);
    if (i>0) box(x,y-.32,z,.42,.05,.28,'#ece1c6');
    if (i!==0 && i!==9) rail([2.3*u,y,.8*v],[2.3*u,y,2.3*v]);
    rail([.8*u,y,2.3*v],[2.3*u,y,2.3*v]);
    if (i===9) break;
    const dx=i%2?0:-u, dz=i%2?-v:0;
    const p=(t,d=0,h=0)=>[x+dx*(.75+1.6*t)+u*d*Math.abs(dz),y+t*rise+h,z+dz*(.75+1.6*t)+v*d*Math.abs(dx)];
    deck([x,y,z],p(0));
    deck(p(0),p(1));
    deck(p(1),[x+3.1*dx,y+rise,z+3.1*dz]);
    for(let j=0;j<5;j++) {
      const [a,b,f]=p((j+.5)/5);
      box(a,b+rise/10-.18,f,dx?.32:1.5,.36,dx?1.5:.32);
    }
    rail(p(0,.75),p(1,.75));
    line(p(0,-.66,.9),p(1,-.66,.9),.032);
    for(const t of [.1,.9]) line(p(t,-.66,.9),p(t,-.76,.9),.023);
  }
  // Cantilever out to the opening in the east parapet.
  box(-2.68,top-.16,1.55,.76,.32,1.5);
  deck([-1.55,top,1.55],[-4.52,top,1.55]);
  for (const z of [.8,2.3]) rail([-2.3,top,z],[-3.02,top,z]);
  deck([2.95,base,1.55],[1.55,base,1.55]);
  for (const u of [-1,1]) walls.push([...point(u*.8,-.8),...point(u*.8,.8),23,7.7],
    [...point(-.8,u*.8),...point(.8,u*.8),23,7.7]);
  g?.pop();
  return [decks,walls];
}
