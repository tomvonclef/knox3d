// Distances here are relative to the center of the steel, heights above the river.
const blue = '#164583', grey = '#979c9e', steel = '#abb1b4';
const radial = (i,r,h) => [r*Math.cos(.108+i*Math.PI/3),h,r*Math.sin(.108+i*Math.PI/3)];

// struts: the blue braces that reach out past the ring walk
export function lowerTower(G,struts,rail) {
  const ring = i => radial(i,7.65,19.02);
  for(let i=0;i<6;i++) {
    const a=ring(i), b=ring(i+1);
    G.set(blue,.49,.42).bar(a,b,.19).bar(radial(i,5.36,19),a,.15);
    struts.set(blue,.49,.42).bar(radial(i,15.42,16.12),radial(i,5.36,19.02),.118)
      .bar(radial(i,14.05,18.605),radial(i,5.36,22.4),.135)
      .bar(radial(i,11.85,22.405),radial(i,5.36,25.76),.14);
    G.set('#8f9293',.9).tri([0,19.12,0],b.map((v,j)=>j===1?19.12:v),a.map((v,j)=>j===1?19.12:v));
    rail([a[0],19.12,a[2]],[b[0],19.12,b[2]]);
    // The low service rooms project beyond the shaft. Block courses
    // continue around the corners, with louvers set into the outer walls.
    G.push(0,0,0,0,-(.108+(i+.5)*Math.PI/3));
    G.set(grey,.94).box(4.74,17.03,0,3.26,3.8,7.36);
    G.set('#81888b',.87);
    for(let j=1;j<18;j++) G.box(6.39,15.2+j*.21,0,.018,.017,7.35);
    for(let j=-8;j<=8;j++) G.box(6.39,17.04,j*.42,.018,3.74,.016);
    G.set('#454c50').box(6.388,18.24,-1.36,.06,.61,.73);
    for(let j=0;j<6;j++) G.set('#bcc0be').box(6.44,18+j*.095,-1.36,.10,.048,.72,.0,0,.22);
    if(i===3) for(const z of [-2.46,1.7]) {
      G.set('#eee8df').box(6.407,17.36,z,.04,.47,.27);
      for(const h of [17.2,17.47]) G.set('#a42220').box(6.432,h,z,.017,.1,.25);
    }
    if(i===2 || i===5) G.set('#555e60').box(6.401,16.42,1.32,.055,2.38,1.28)
      .set('#747b7d').box(6.435,16.4,1.32,.04,2.31,1.18)
      .set(steel).box(6.49,16.39,1.78,.08,.27,.044);
    const c=['#cf6d26','#ae3742','#1764a0','#168551','#ca6229','#e7b920'][i];
    G.set(grey).box(4.09,20.76,0,.43,3.38,4.97);
    G.set(i===0?'#28618d':c,.84).box(4.12,24.04,0,.61,3.28,5.09);
    if(i===3) G.set('#79a549').box(4.44,24.03,-1.36,.035,3.21,2.28);
    for(const h of [19.03,22.42,25.75]) {
      G.set(blue,.48,.41).box(4.65,h,0,.26,.32,5.47);
      // The yellow ticket bay is an open doorway below the entrance lintel.
      if(i===5 && h===22.42) continue;
      for(const side of [-1,1]) G.bar([4.64,h,side*2.59],[4.64,h+3.38,0],.095);
    }
    G.set('#c2c6c7',.68).box(5.7,25.95,0,3.5,.14,7.6);
    G.pop();
  }
}

const strokes = {
  S:'400002424404',U:'0004244440',N:'04004440',P:'0400404202',H:'0004 0242 4044',
  E:'40000444 0232',R:'0400404202 2244',W:'0004224440',L:'000444',
  C:'40000444',O:'0040440400',M:'0400224044',T:'0040 2024'
};
function letters(G,x,y,z) {
  const label='SUNSPHERE WELCOME CENTER';
  for(let i=0;i<label.length;i++) {
    const paths=strokes[label[i]];
    if(!paths) continue;
    for(const path of paths.split(' ')) {
      const p=j=>[x,y+.102-Number(path[j+1])*.051,z-(i-(label.length-1)/2)*.217-(Number(path[j])-2)*.04];
      for(let j=2;j<path.length;j+=2) G.set('#996522',.34,.67).bar(p(j-2),p(j),.014,6);
    }
  }
}

// Broad photovoltaic canopy with a narrower white frame below the panels.
export function entrance(house,canopy) {
  const white='#e5e4df', mid=-1.72;
  house.set('#e6b724').box(4.69,24.09,-1.02,.24,3.04,3.21);
  house.set('#565d63').box(4.8,23.83,-1,.12,2.46,1.96);
  for(const s of [-1,1]) {
    house.set('#31516b',.22,.48).box(4.875,23.82,-1+s*.46,.05,2.34,.88);
    house.set(steel,.35,.55).box(4.96,23.65,-1+s*.11,.063,.65,.046);
    canopy.set(white).box(14.93,25.03,mid+s*2.75,.26,4.14,.23)
      .box(10.24,27.04,mid+s*2.75,9.6,.24,.17);
  }
  canopy.set(white).box(14.94,26.88,mid,.24,.42,5.7);
  letters(canopy,15.083,26.88,mid);
  for(let i=0;i<6;i++) {
    const x=6.2+i*1.75;
    canopy.set(white).box(x,27.25,mid,.15,.16,10.65);
    if(i===5) continue;
    for(let j=0;j<10;j++) {
      const z=mid+(j-4.5)*1.05;
      canopy.set('#bac2cc',.42,.46).box(x+.875,27.39,z,1.73,.09,1.04);
      canopy.set('#192c49',.28,.33).box(x+.875,27.39,z,1.68,.101,.99);
      canopy.set('#607388',.38,.35);
      for(let k=-2;k<=2;k++) canopy.box(x+.875,27.39,z+k*.17,1.68,.107,.009);
    }
  }
}
