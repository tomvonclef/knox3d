// East Summit Hill at the east end of Nelson Avenue. The 2025 aerial
// shows a brick nose, a grass flare and a level passage across the island.
// Each station gives x and the north and south edges of the curb.
const west = [
  [969.25,-825.79,-825.72], [969.36,-826.26,-825.23], [969.65,-826.61,-824.97],
  [970.1,-826.78,-824.7], [980.6,-826.72,-824.58], [984,-826.71,-824.35],
  [988,-826.64,-823.78], [992,-826.52,-822.98], [996,-826.43,-821.93],
  [999.1,-826.35,-821.34]
];
const east = [
  [1002.82,-826.22,-820.85], [1011.48,-825.94,-820.51],
  [1012.42,-825.8,-820.49], [1013.25,-825.39,-820.48],
  [1013.94,-824.78,-820.47], [1014.45,-823.96,-820.55],
  [1014.8,-823.08,-820.7], [1014.96,-822.08,-820.98], [1014.99,-821.62,-821.55]
];

export function nelsonRefuge(g,W) {
  const curb = '#ddd8c9', grass = '#68704b', brick = '#a56654';
  function island(rows) {
    let last;
    function section(x,a,b,cap) {
      const mid = (a+b)/2, rim = Math.min(.32,(b-a)*.35);
      const fill = x < 980.6 ? brick : grass;
      const v = (z,h) => [x,W.groundAt(x,z)+h,z];
      const points = [v(a,-.08),v(a,.045),v(a+.22*rim,.166),v(a+rim,.177),
        v(mid,fill === brick ? .182 : .198),v(b-rim,.177),v(b-.22*rim,.166),v(b,.045),v(b,-.08)];
      if (last) for (let k=0; k<8; k++) {
        const bed = (k===3 || k===4) && x>970.15 && x<1014.81;
        g.set(bed ? fill : curb,.92,0,0,bed ? fill === grass ? 0 : 16 : 15)
          .quad(last[k],last[k+1],points[k+1],points[k]);
      }
      if (cap) {
        const edge = cap>0 ? points : points.slice().reverse();
        const foot = v(mid,-.08);
        for (let i=0; i<8; i++) g.set(curb,.92,0,0,15).tri(foot,edge[i],edge[i+1]);
      }
      last=points;
    }
    section(...rows[0],-1);
    for(let i=1;i<rows.length;i++){
      const [x,a,b]=rows[i-1], [u,c,d]=rows[i], n=Math.ceil(u-x);
      for(let j=1;j<=n;j++){
        const t=j/n;
        section(x+(u-x)*t,a+(c-a)*t,b+(d-b)*t,i===rows.length-1 && j===n ? 1 : 0);
      }
    }
  }
  island(west);
  island(east);
  // Drape the passage independently, with warning strips at both edges.
  let last;
  for(const [z,warning] of [[-826.3,false],[-826.05,false],[-825.49,true],[-824.5,false],
    [-823.5,false],[-822.5,false],[-821.86,false],[-821.3,true],[-821.1,false]]){
    const row = Array.from({length:5},(_,i)=>{
      const x=999.1+.93*i;
      return [x,W.groundAt(x,z)+.052,z];
    });
    if(last) for(let k=0;k<4;k++) g.set(warning?'#d4a445':curb,.9,0,0,15)
      .quad(last[k],row[k],row[k+1],last[k+1]);
    last=row;
  }
}

export function nelsonPaint(bar) {
  for (let i=0;i<5;i++) {
    const a=1001.3-.076*i, b=1000.81-.05*i;
    const north=-832.14+1.21*i, south=-819.51+1.21*i;
    bar(a-1,north-.04,a+1,north+.04,.59,null);
    bar(b-1,south-.04,b+1,south+.04,.59,null);
  }
  bar(984.04,-820.5,983.91,-813.92,.54,null);
  // A short rise at the north edge of the westbound stop.
  const stop = i => [1017.92 - .05*i,-832.71 + .965*i];
  for (let i=0; i<6; i++) bar(...stop(i),...stop(i+1),.54,null);
  bar(970.42,-820.84,981.04,-820.72,.15,null);
  for (let i=0;i<5;i++) {
    const x=970.44+i*12.19;
    const z=-829.54+Math.max(0,x-987)*.033;
    // Shorten the last dash against the westbound stop.
    bar(x+(i===4 ? -.82 : -1.53),z-.04,x+1.53,z+.04,.14,null);
  }
}
